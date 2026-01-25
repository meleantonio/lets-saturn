import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';

// GET /api/clients - List all clients
export async function GET() {
  try {
    const prisma = await getSeededPrisma();
    const clients = await prisma.client.findMany({
      include: {
        documents: {
          select: { id: true },
        },
        reports: {
          select: { id: true, status: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const clientsWithCounts = clients.map((client) => ({
      ...client,
      documentCount: client.documents.length,
      reportCount: client.reports.length,
      documents: undefined,
      reports: undefined,
    }));

    return NextResponse.json({ success: true, data: clientsWithCounts });
  } catch (error) {
    console.error('Error fetching clients:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch clients' },
      { status: 500 }
    );
  }
}

// POST /api/clients - Create a new client
export async function POST(request: NextRequest) {
  try {
    const prisma = await getSeededPrisma();
    const body = await request.json();
    const { name, email, phone, address, dateOfBirth, notes } = body;

    if (!name || name.trim() === '') {
      return NextResponse.json(
        { success: false, error: 'Client name is required' },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        name: name.trim(),
        email: email?.trim() || null,
        phone: phone?.trim() || null,
        address: address?.trim() || null,
        dateOfBirth: dateOfBirth || null,
        notes: notes?.trim() || null,
        status: 'data_gathering',
      },
    });

    return NextResponse.json({ success: true, data: client }, { status: 201 });
  } catch (error) {
    console.error('Error creating client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create client' },
      { status: 500 }
    );
  }
}
