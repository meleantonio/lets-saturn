import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

// Allowed file types and their extensions
const ALLOWED_TYPES: Record<string, string[]> = {
  'application/pdf': ['pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/msword': ['doc'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
  'application/vnd.ms-excel': ['xls'],
  'text/plain': ['txt'],
  'text/markdown': ['md'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
};

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

// POST /api/documents - Upload a new document
export async function POST(request: NextRequest) {
  try {
    const prisma = await getSeededPrisma();
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const clientId = formData.get('clientId') as string | null;
    const category = formData.get('category') as string | null;
    const description = formData.get('description') as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    if (!clientId) {
      return NextResponse.json(
        { success: false, error: 'Client ID is required' },
        { status: 400 }
      );
    }

    // Verify client exists
    const client = await prisma.client.findUnique({ where: { id: clientId } });
    if (!client) {
      return NextResponse.json(
        { success: false, error: 'Client not found' },
        { status: 404 }
      );
    }

    // Validate file type
    const allowedExtensions = ALLOWED_TYPES[file.type];
    if (!allowedExtensions) {
      return NextResponse.json(
        { success: false, error: `File type ${file.type} is not allowed` },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File size exceeds 50MB limit' },
        { status: 400 }
      );
    }

    // Get file extension from original name
    const originalName = file.name;
    const extension = originalName.split('.').pop()?.toLowerCase() || '';
    
    // Generate unique filename
    const uniqueId = uuidv4();
    const filename = `${uniqueId}.${extension}`;

    // Ensure upload directory exists
    const uploadDir = join(process.cwd(), 'uploads', clientId);
    await mkdir(uploadDir, { recursive: true });

    // Write file to disk
    const filePath = join(uploadDir, filename);
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    // Determine file type category
    let fileType = 'other';
    if (['pdf'].includes(extension)) fileType = 'pdf';
    else if (['doc', 'docx'].includes(extension)) fileType = 'docx';
    else if (['xls', 'xlsx'].includes(extension)) fileType = 'xlsx';
    else if (['txt', 'md'].includes(extension)) fileType = 'txt';
    else if (['jpg', 'jpeg', 'png'].includes(extension)) fileType = 'image';

    // Save document record to database
    const document = await prisma.document.create({
      data: {
        clientId,
        filename: originalName,
        fileType,
        filePath: `uploads/${clientId}/${filename}`,
        fileSize: file.size,
        category: category || 'other',
        description: description || null,
        isParsed: false,
      },
    });

    return NextResponse.json({ success: true, data: document }, { status: 201 });
  } catch (error) {
    console.error('Error uploading document:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload document' },
      { status: 500 }
    );
  }
}
