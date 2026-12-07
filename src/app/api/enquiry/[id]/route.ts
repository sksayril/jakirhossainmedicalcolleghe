import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid enquiry ID.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status, notes, followUpDate, counselorName } = body;

    const updateFields: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (status !== undefined) updateFields.status = status;
    if (notes !== undefined) updateFields.notes = notes;
    if (followUpDate !== undefined) updateFields.followUpDate = followUpDate;
    if (counselorName !== undefined) updateFields.counselorName = counselorName;

    const db = await getDatabase();
    const collection = db.collection('enquiries');

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateFields }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Enquiry not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Enquiry updated successfully.',
    });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : 'Database error';
    console.error('Error updating enquiry in MongoDB:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update enquiry.', details },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid enquiry ID.' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection('enquiries');

    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Enquiry not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Enquiry deleted successfully.',
    });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : 'Database error';
    console.error('Error deleting enquiry from MongoDB:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete enquiry.', details },
      { status: 500 }
    );
  }
}

