import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { suggestRecommendation, ClientData, DocumentReference } from '@/lib/ai/generator';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/clients/[id]/suggest-recommendation - Get AI-suggested recommendation
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    // Get client with profile and documents
    const client = await prisma.client.findUnique({
      where: { id },
      include: { documents: true },
    });

    if (!client) {
      return NextResponse.json(
        { success: false, error: 'Client not found' },
        { status: 404 }
      );
    }

    // Check if API key is configured
    if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your-anthropic-api-key-here') {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Anthropic API key not configured. Please add your API key to the .env file.',
          suggestion: null,
        },
        { status: 500 }
      );
    }

    // Parse client profile
    const profile = client.profile ? JSON.parse(client.profile) : {};

    // Prepare client data
    const clientData: ClientData = {
      name: client.name,
      dateOfBirth: client.dateOfBirth || undefined,
      profile,
    };

    // Prepare document references
    const documents: DocumentReference[] = client.documents
      .filter(doc => doc.isParsed && doc.parsedData)
      .map(doc => ({
        id: doc.id,
        filename: doc.filename,
        category: doc.category,
        parsedData: doc.parsedData ? JSON.parse(doc.parsedData) : undefined,
      }));

    // Check if we have enough data to make a meaningful suggestion
    const hasProfile = profile && Object.keys(profile).length > 0;
    const hasParsedDocuments = documents.length > 0;

    if (!hasProfile && !hasParsedDocuments) {
      return NextResponse.json({
        success: true,
        data: {
          suggestion: null,
          warning: 'No parsed client data available. Please upload and parse documents first for AI-powered suggestions.',
          dataQuality: {
            hasObjectives: false,
            hasFinancialFacts: false,
            hasRiskProfile: false,
            parsedDocumentCount: 0,
          },
        },
      });
    }

    // Generate AI suggestion
    const suggestion = await suggestRecommendation(clientData, documents);

    return NextResponse.json({
      success: true,
      data: {
        suggestion,
        clientName: client.name,
      },
    });
  } catch (error) {
    console.error('Error generating recommendation suggestion:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate suggestion',
      },
      { status: 500 }
    );
  }
}
