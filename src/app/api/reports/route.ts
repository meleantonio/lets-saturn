import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { generateReport, GenerateReportOptions, DocumentReference } from '@/lib/ai/generator';

// POST /api/reports - Generate a new report
export async function POST(request: NextRequest) {
  try {
    const prisma = await getSeededPrisma();
    const body = await request.json();
    const {
      clientId,
      title,
      recommendation,
      adviserName,
      firmName,
      fcaNumber,
      meetingDate,
    } = body;

    if (!clientId) {
      return NextResponse.json(
        { success: false, error: 'Client ID is required' },
        { status: 400 }
      );
    }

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

    // Prepare document references for source citations
    const documents: DocumentReference[] = client.documents
      .filter(doc => doc.isParsed && doc.parsedData)
      .map(doc => ({
        id: doc.id,
        filename: doc.filename,
        category: doc.category,
        parsedData: doc.parsedData ? JSON.parse(doc.parsedData) : undefined,
      }));

    // Prepare options for report generation
    const options: GenerateReportOptions = {
      client: {
        name: client.name,
        dateOfBirth: client.dateOfBirth || undefined,
        profile,
      },
      recommendation: recommendation || {
        productType: 'SIPP',
        provider: 'To be specified',
        amount: 0,
      },
      adviserName: adviserName || 'Financial Adviser',
      firmName: firmName || 'Financial Planning Ltd',
      fcaNumber: fcaNumber || '000000',
      meetingDate: meetingDate || new Date().toLocaleDateString('en-GB'),
      documents,
    };

    // Generate the report content
    const reportContent = await generateReport(options);

    // Create the report in the database
    const report = await prisma.report.create({
      data: {
        clientId,
        title: title || `Suitability Report - ${new Date().toLocaleDateString('en-GB')}`,
        status: 'draft',
        currentVersion: 1,
        versions: {
          create: {
            version: 1,
            content: JSON.stringify(reportContent),
            changes: 'Initial AI-generated draft',
            createdBy: adviserName || 'System',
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
        ...report,
        content: reportContent,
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
