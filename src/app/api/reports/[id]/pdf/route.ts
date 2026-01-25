import { NextRequest, NextResponse } from 'next/server';
import { renderToBuffer } from '@react-pdf/renderer';
import { getSeededPrisma } from '@/lib/db';
import { ReportPDF } from '@/lib/pdf/report-template';
import { ReportContent } from '@/types';
import { DEFAULT_FIRM_DETAILS } from '@/lib/pdf/legal-content';
import React from 'react';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/reports/[id]/pdf - Generate and download PDF
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    // Fetch report with client info and latest version
    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        client: {
          select: { id: true, name: true, email: true },
        },
        versions: {
          orderBy: { version: 'desc' },
          take: 1,
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, error: 'Report not found' },
        { status: 404 }
      );
    }

    // Get the latest version content
    const latestVersion = report.versions[0];
    if (!latestVersion) {
      return NextResponse.json(
        { success: false, error: 'No report content found' },
        { status: 404 }
      );
    }

    // Parse the content
    let content: ReportContent;
    try {
      content = JSON.parse(latestVersion.content);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid report content format' },
        { status: 500 }
      );
    }

    // Format the date
    const reportDate = new Date(latestVersion.createdAt).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    // Generate the PDF
    const pdfBuffer = await renderToBuffer(
      React.createElement(ReportPDF, {
        title: report.title,
        clientName: report.client.name,
        adviserName: latestVersion.createdBy || 'Financial Adviser',
        reportDate: reportDate,
        content: content,
        firm: DEFAULT_FIRM_DETAILS,
      })
    );

    // Create filename
    const sanitizedClientName = report.client.name.replace(/[^a-zA-Z0-9]/g, '_');
    const sanitizedTitle = report.title.replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${sanitizedClientName}_${sanitizedTitle}_v${report.currentVersion}.pdf`;

    // Return the PDF with appropriate headers
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': pdfBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate PDF' },
      { status: 500 }
    );
  }
}
