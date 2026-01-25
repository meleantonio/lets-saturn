import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { unlink } from 'fs/promises';
import { join } from 'path';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/documents/[id] - Get a single document
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;
    
    const document = await prisma.document.findUnique({
      where: { id },
      include: { client: { select: { id: true, name: true } } },
    });

    if (!document) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: document });
  } catch (error) {
    console.error('Error fetching document:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch document' },
      { status: 500 }
    );
  }
}

// PUT /api/documents/[id] - Update document metadata
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;
    const body = await request.json();
    const { category, description, parsedData, isParsed } = body;

    const existingDoc = await prisma.document.findUnique({ where: { id } });
    if (!existingDoc) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    const document = await prisma.document.update({
      where: { id },
      data: {
        category: category || existingDoc.category,
        description: description !== undefined ? description : existingDoc.description,
        parsedData: parsedData !== undefined ? JSON.stringify(parsedData) : existingDoc.parsedData,
        isParsed: isParsed !== undefined ? isParsed : existingDoc.isParsed,
      },
    });

    return NextResponse.json({ success: true, data: document });
  } catch (error) {
    console.error('Error updating document:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update document' },
      { status: 500 }
    );
  }
}

// DELETE /api/documents/[id] - Delete a document
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    const document = await prisma.document.findUnique({ where: { id } });
    if (!document) {
      return NextResponse.json(
        { success: false, error: 'Document not found' },
        { status: 404 }
      );
    }

    // Delete file from disk
    try {
      const filePath = join(process.cwd(), document.filePath);
      await unlink(filePath);
    } catch (fileError) {
      console.warn('Could not delete file:', fileError);
      // Continue even if file doesn't exist
    }

    // Delete record from database
    await prisma.document.delete({ where: { id } });

    return NextResponse.json({ 
      success: true, 
      data: { message: 'Document deleted successfully' } 
    });
  } catch (error) {
    console.error('Error deleting document:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete document' },
      { status: 500 }
    );
  }
}
