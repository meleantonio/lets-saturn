import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { readFile, stat } from 'fs/promises';
import { join } from 'path';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// Content type mapping for different file types
const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xls: 'application/vnd.ms-excel',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ppt: 'application/vnd.ms-powerpoint',
  txt: 'text/plain',
  md: 'text/markdown',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  csv: 'text/csv',
  json: 'application/json',
};

// GET /api/documents/[id]/download - Download document file
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    // Get document metadata from database
    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    // Build full file path
    const filePath = join(process.cwd(), document.filePath);

    // Check if file exists
    try {
      await stat(filePath);
    } catch {
      return NextResponse.json(
        { success: false, error: 'File not found on disk' },
        { status: 404 }
      );
    }

    // Read file content
    const fileBuffer = await readFile(filePath);

    // Determine content type from file extension
    const extension = document.filename.split('.').pop()?.toLowerCase() || '';
    const contentType = CONTENT_TYPES[extension] || 'application/octet-stream';

    // Check if this should be viewed inline or downloaded
    const searchParams = request.nextUrl.searchParams;
    const download = searchParams.get('download') === 'true';

    // Set disposition based on file type and query param
    const isViewable = ['pdf', 'txt', 'md', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(extension);
    const disposition = download || !isViewable
      ? `attachment; filename="${encodeURIComponent(document.filename)}"`
      : `inline; filename="${encodeURIComponent(document.filename)}"`;

    // Return file with appropriate headers
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': disposition,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Error downloading document:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to download document' },
      { status: 500 }
    );
  }
}
