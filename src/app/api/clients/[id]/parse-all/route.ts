import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { parseDocument } from '@/lib/ai/parser';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/clients/[id]/parse-all - Parse all unparsed documents for a client
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    // Check if API key is configured
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your-anthropic-api-key-here') {
      return NextResponse.json(
        { success: false, error: 'Anthropic API key not configured' },
        { status: 500 }
      );
    }

    // Get the client and their unparsed documents
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        documents: {
          where: { isParsed: false },
        },
      },
    });

    if (!client) {
      return NextResponse.json(
        { success: false, error: 'Client not found' },
        { status: 404 }
      );
    }

    if (client.documents.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          parsed: 0,
          failed: 0,
          results: [],
          message: 'No unparsed documents to process',
        },
      });
    }

    const results: Array<{
      documentId: string;
      filename: string;
      success: boolean;
      error?: string;
    }> = [];

    // Parse each document sequentially to avoid rate limits
    for (const document of client.documents) {
      try {
        const parsedData = await parseDocument(
          document.filePath,
          document.fileType,
          document.category
        );

        // Update the document with parsed data
        await prisma.document.update({
          where: { id: document.id },
          data: {
            parsedData: JSON.stringify(parsedData),
            isParsed: true,
          },
        });

        results.push({
          documentId: document.id,
          filename: document.filename,
          success: true,
        });
      } catch (error) {
        console.error(`Error parsing document ${document.id}:`, error);
        results.push({
          documentId: document.id,
          filename: document.filename,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    // After all documents are parsed, merge into client profile
    const allParsedDocs = await prisma.document.findMany({
      where: {
        clientId: id,
        isParsed: true,
      },
    });

    if (allParsedDocs.length > 0) {
      const mergedProfile = mergeClientProfile(
        allParsedDocs
          .map((d) => ({
            category: d.category,
            parsedData: d.parsedData ? JSON.parse(d.parsedData) : null,
          }))
          .filter((d) => d.parsedData)
      );

      await prisma.client.update({
        where: { id },
        data: {
          profile: JSON.stringify(mergedProfile),
        },
      });
    }

    const successCount = results.filter((r) => r.success).length;
    const failedCount = results.filter((r) => !r.success).length;

    return NextResponse.json({
      success: true,
      data: {
        parsed: successCount,
        failed: failedCount,
        results,
        message: `Parsed ${successCount} of ${results.length} documents${
          failedCount > 0 ? ` (${failedCount} failed)` : ''
        }`,
      },
    });
  } catch (error) {
    console.error('Error in batch parse:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to parse documents',
      },
      { status: 500 }
    );
  }
}

// Helper function to merge parsed data from multiple documents
function mergeClientProfile(
  documents: Array<{ category: string; parsedData: Record<string, unknown> }>
) {
  const profile: Record<string, unknown> = {
    objectives: [],
    financialFacts: [],
    riskStatements: [],
    keyDates: [],
    constraints: [],
    clientQuotes: [],
    lastUpdated: new Date().toISOString(),
  };

  for (const doc of documents) {
    const data = doc.parsedData;

    if (Array.isArray(data.clientObjectives)) {
      (profile.objectives as unknown[]).push(...data.clientObjectives);
    }
    if (Array.isArray(data.financialFacts)) {
      (profile.financialFacts as unknown[]).push(...data.financialFacts);
    }
    if (Array.isArray(data.riskStatements)) {
      (profile.riskStatements as unknown[]).push(...data.riskStatements);
    }
    if (Array.isArray(data.keyDates)) {
      (profile.keyDates as unknown[]).push(...data.keyDates);
    }
    if (Array.isArray(data.constraints)) {
      (profile.constraints as string[]).push(...(data.constraints as string[]));
    }
    if (Array.isArray(data.clientQuotes)) {
      (profile.clientQuotes as string[]).push(...(data.clientQuotes as string[]));
    }
  }

  // Deduplicate string arrays
  profile.constraints = [...new Set(profile.constraints as string[])];
  profile.clientQuotes = [...new Set(profile.clientQuotes as string[])];

  return profile;
}
