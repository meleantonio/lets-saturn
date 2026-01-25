import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { generateReportDirectly, ClientData, DocumentReference } from '@/lib/ai/generator';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/clients/[id]/generate-report - Generate a report directly using AI analysis
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id: clientId } = await params;
    const body = await request.json();
    const {
      adviserName = 'David Thompson',
      firmName = 'Financial Planning Ltd',
      fcaNumber = '123456',
      meetingDate = new Date().toISOString().split('T')[0],
    } = body;

    // Get client with profile and documents
    const client = await prisma.client.findUnique({
      where: { id: clientId },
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
        { success: false, error: 'Anthropic API key not configured. Please add your API key to the .env file.' },
        { status: 500 }
      );
    }

    // Parse client profile
    const profile = client.profile ? JSON.parse(client.profile) : {};

    // Check if we have enough data
    const hasProfile = profile && Object.keys(profile).length > 0;
    const hasParsedDocuments = client.documents.some(d => d.isParsed && d.parsedData);

    if (!hasProfile && !hasParsedDocuments) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Insufficient client data. Please upload and parse documents before generating a report.',
          requiresData: true,
        },
        { status: 400 }
      );
    }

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

    console.log(`Generating report for ${client.name} with ${documents.length} parsed documents...`);

    // Generate the report directly using deep analysis
    const { content: reportContent, analysis } = await generateReportDirectly({
      client: clientData,
      documents,
      adviserName,
      firmName,
      fcaNumber,
      meetingDate,
    });

    console.log(`Report generated with ${analysis.recommendations.length} recommendation(s). Confidence: ${analysis.confidence}`);

    // Create the report in the database
    const report = await prisma.report.create({
      data: {
        clientId,
        title: `Suitability Report - ${client.name}`,
        status: 'draft',
        currentVersion: 1,
        versions: {
          create: {
            version: 1,
            content: JSON.stringify({
              ...reportContent,
              _analysis: analysis, // Store the analysis for reference
            }),
            changes: 'AI-generated report using Claude Opus 4.5 deep analysis',
            createdBy: adviserName,
          },
        },
      },
      include: {
        versions: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        report: {
          id: report.id,
          title: report.title,
          status: report.status,
          currentVersion: report.currentVersion,
          createdAt: report.createdAt,
        },
        analysis: {
          recommendationCount: analysis.recommendations.length,
          recommendations: analysis.recommendations.map(r => ({
            id: r.id,
            priority: r.priority,
            productType: r.productType,
            provider: r.provider,
            amount: r.amount,
          })),
          overallStrategy: analysis.overallStrategy,
          confidence: analysis.confidence,
          dataGaps: analysis.dataGaps,
        },
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error generating report:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate report',
      },
      { status: 500 }
    );
  }
}
