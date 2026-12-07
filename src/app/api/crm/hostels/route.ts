import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { serializeDocs, serverError } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const blockName = searchParams.get('blockName')?.trim() || 'All';

    const query: Record<string, unknown> = {};
    if (blockName !== 'All') query.blockName = blockName;

    const hostelsCol = await getCollection('hostels');
    const rooms = await hostelsCol.find(query).sort({ blockName: 1, roomNumber: 1 }).toArray();

    return NextResponse.json({
      success: true,
      rooms: serializeDocs(rooms),
    });
  } catch (error) {
    return serverError('Failed to fetch hostel rooms', error);
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const blockName = String(body.blockName || '').trim();
    const roomNumber = String(body.roomNumber || '').trim();

    if (!blockName || !roomNumber) {
      return NextResponse.json(
        { success: false, error: 'Hostel block name and room number are required.' },
        { status: 400 }
      );
    }

    const hostelsCol = await getCollection('hostels');
    const now = new Date();
    const occupants = Array.isArray(body.occupants) ? body.occupants : [];
    const doc = {
      blockName,
      roomNumber,
      floor: String(body.floor || '1st Floor').trim(),
      roomType: String(body.roomType || 'Twin Sharing (AC)').trim(),
      capacity: Number(body.capacity || 2),
      occupants,
      wardenName: String(body.wardenName || '').trim(),
      wardenPhone: String(body.wardenPhone || '').trim(),
      annualFee: Number(body.annualFee || 120000),
      status: String(body.status || 'Available').trim(),
      createdAt: now,
      updatedAt: now,
    };

    const result = await hostelsCol.insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        message: 'Hostel room created successfully.',
        room: { ...doc, _id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error) {
    return serverError('Failed to create hostel room', error);
  }
}
