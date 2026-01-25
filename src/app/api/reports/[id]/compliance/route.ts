import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { checkReportCompliance } from '@/lib/ai/compliance-checker';
import { ReportContent } from '@/types';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// POST /api/reports/[id]/compliance - Run compliance check on a report
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Fetch the report with its latest version content
    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        client: {
          select: { id: true, name: true },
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

    const latestVersion = report.versions[0];
    if (!latestVersion?.content) {
      return NextResponse.json(
        { success: false, error: 'Report has no content to check' },
        { status: 400 }
      );
    }

    // Parse the report content
    let content: ReportContent;
    try {
      content = JSON.parse(latestVersion.content) as ReportContent;
    } catch {
      return NextResponse.json(
        { success: false, error: 'Failed to parse report content' },
        { status: 400 }
      );
    }

    // Run the compliance check
    const complianceResult = await checkReportCompliance({
      reportId: id,
      content,
      clientName: report.client.name,
    });

    // Store the compliance result in the database
    await prisma.complianceCheck.create({
      data: {
        reportId: id,
        reportVersion: report.currentVersion,
        overallStatus: complianceResult.overallStatus,
        overallScore: complianceResult.overallScore,
        summary: complianceResult.summary,
        suitability: complianceResult.fcaAssessmentSummary.suitability,
        disclosure: complianceResult.fcaAssessmentSummary.disclosure,
        totalCritical: complianceResult.totalIssues.critical,
        totalWarning: complianceResult.totalIssues.warning,
        totalInfo: complianceResult.totalIssues.info,
        results: JSON.stringify(complianceResult),
      },
    });

    return NextResponse.json({
      success: true,
      data: complianceResult,
    });
  } catch (error) {
    console.error('Error running compliance check:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to run compliance check' },
      { status: 500 }
    );
  }
}

// GET /api/reports/[id]/compliance - Get the latest compliance check result
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    // Fetch the latest compliance check for this report
    const latestCheck = await prisma.complianceCheck.findFirst({
      where: { reportId: id },
      orderBy: { createdAt: 'desc' },
    });

    if (!latestCheck) {
      return NextResponse.json({
        success: true,
        data: null,
        message: 'No compliance check has been run yet. Use POST to run a check.',
      });
    }

    // Parse and return the full results
    const complianceResult = JSON.parse(latestCheck.results);

    return NextResponse.json({
      success: true,
      data: complianceResult,
      meta: {
        checkedAt: latestCheck.createdAt,
        reportVersion: latestCheck.reportVersion,
      },
    });
  } catch (error) {
    console.error('Error fetching compliance result:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch compliance result' },
      { status: 500 }
    );
  }
}
