import { NextRequest, NextResponse } from 'next/server';
import { getSeededPrisma } from '@/lib/db';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/clients/[id] - Get a single client with all details
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;
    
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        documents: {
          orderBy: { createdAt: 'desc' },
        },
        reports: {
          include: {
            versions: {
              orderBy: { version: 'desc' },
              take: 1,
            },
          },
          orderBy: { updatedAt: 'desc' },
        },
      },
    });

    if (!client) {
      return NextResponse.json(
        { success: false, error: 'Client not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: client });
  } catch (error) {
    console.error('Error fetching client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch client' },
      { status: 500 }
    );
  }
}

// PUT /api/clients/[id] - Update a client
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;
    const body = await request.json();
    const { name, email, phone, address, dateOfBirth, notes, status, profile } = body;

    const existingClient = await prisma.client.findUnique({
      where: { id },
    });

    if (!existingClient) {
      return NextResponse.json(
        { success: false, error: 'Client not found' },
        { status: 404 }
      );
    }

    const client = await prisma.client.update({
      where: { id },
      data: {
        name: name?.trim() || existingClient.name,
        email: email !== undefined ? email?.trim() || null : existingClient.email,
        phone: phone !== undefined ? phone?.trim() || null : existingClient.phone,
        address: address !== undefined ? address?.trim() || null : existingClient.address,
        dateOfBirth: dateOfBirth !== undefined ? dateOfBirth : existingClient.dateOfBirth,
        notes: notes !== undefined ? notes?.trim() || null : existingClient.notes,
        status: status || existingClient.status,
        profile: profile !== undefined ? JSON.stringify(profile) : existingClient.profile,
      },
    });

    return NextResponse.json({ success: true, data: client });
  } catch (error) {
    console.error('Error updating client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update client' },
      { status: 500 }
    );
  }
}

// DELETE /api/clients/[id] - Delete a client
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const prisma = await getSeededPrisma();
    const { id } = await params;

    const existingClient = await prisma.client.findUnique({
      where: { id },
    });

    if (!existingClient) {
      return NextResponse.json(
        { success: false, error: 'Client not found' },
        { status: 404 }
      );
    }

    await prisma.client.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, data: { message: 'Client deleted successfully' } });
  } catch (error) {
    console.error('Error deleting client:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete client' },
      { status: 500 }
    );
  }
}
