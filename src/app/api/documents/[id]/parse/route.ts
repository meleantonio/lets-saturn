import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { parseDocument } from '@/lib/ai/parser';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/documents/[id]/parse - Parse a document with AI
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    // Get the document
    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    // Check if API key is configured
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your-anthropic-api-key-here') {
      return NextResponse.json(
        { success: false, error: 'Anthropic API key not configured' },
        { status: 500 }
      );
    }

    // Parse the document
    const parsedData = await parseDocument(
      document.filePath,
      document.fileType,
      document.category
    );

    // Update the document with parsed data
    const updatedDocument = await prisma.document.update({
      where: { id },
      data: {
        parsedData: JSON.stringify(parsedData),
        isParsed: true,
      },
    });

    // Also update the client's profile with merged data from all parsed documents
    const allParsedDocs = await prisma.document.findMany({
      where: {
        clientId: document.clientId,
        isParsed: true,
      },
    });

    // Merge all parsed data into client profile
    if (allParsedDocs.length > 0) {
      const mergedProfile = mergeClientProfile(allParsedDocs.map(d => ({
        category: d.category,
        parsedData: d.parsedData ? JSON.parse(d.parsedData) : null,
      })).filter(d => d.parsedData));

      await prisma.client.update({
        where: { id: document.clientId },
        data: {
          profile: JSON.stringify(mergedProfile),
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: {
        ...updatedDocument,
        parsedData,
      },
    });
  } catch (error) {
    console.error('Error parsing document:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to parse document' 
      },
      { status: 500 }
    );
  }
}

// Helper function to merge parsed data from multiple documents
function mergeClientProfile(documents: Array<{ category: string; parsedData: Record<string, unknown> }>) {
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
