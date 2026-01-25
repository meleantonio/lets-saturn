import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/reports/[id] - Get a report with all versions
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        client: {
          select: { id: true, name: true, email: true },
        },
        versions: {
          orderBy: { version: 'desc' },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, error: 'Report not found' },
        { status: 404 }
      );
    }

    // Parse content from latest version
    const latestVersion = report.versions[0];
    const content = latestVersion?.content ? JSON.parse(latestVersion.content) : null;

    return NextResponse.json({
      success: true,
      data: {
        ...report,
        content,
      },
    });
  } catch (error) {
    console.error('Error fetching report:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch report' },
      { status: 500 }
    );
  }
}

// PUT /api/reports/[id] - Update report (creates new version)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;
    const body = await request.json();
    const { content, status, changes, createdBy } = body;

    const report = await prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, error: 'Report not found' },
        { status: 404 }
      );
    }

    // If content is being updated, create a new version
    if (content) {
      const newVersion = report.currentVersion + 1;

      await prisma.$transaction([
        prisma.reportVersion.create({
          data: {
            reportId: id,
            version: newVersion,
            content: JSON.stringify(content),
            changes: changes || `Updated to version ${newVersion}`,
            createdBy: createdBy || 'Adviser',
          },
        }),
        prisma.report.update({
          where: { id },
          data: {
            currentVersion: newVersion,
            status: status || report.status,
          },
        }),
      ]);
    } else if (status) {
      // Just update status
      await prisma.report.update({
        where: { id },
        data: { status },
      });
    }

    // Fetch updated report
    const updatedReport = await prisma.report.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { version: 'desc' },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: updatedReport,
    });
  } catch (error) {
    console.error('Error updating report:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update report' },
      { status: 500 }
    );
  }
}

// DELETE /api/reports/[id] - Delete a report
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    const report = await prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, error: 'Report not found' },
        { status: 404 }
      );
    }

    await prisma.report.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      data: { message: 'Report deleted successfully' },
    });
  } catch (error) {
    console.error('Error deleting report:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete report' },
      { status: 500 }
    );
  }
}
