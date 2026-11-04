import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!id || !ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid enquiry ID.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status, notes } = body;

    const updateFields: any = {
      updatedAt: new Date(),
    };

    if (status !== undefined) updateFields.status = status;
    if (notes !== undefined) updateFields.notes = notes;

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
  } catch (error: any) {
    console.error('Error updating enquiry in MongoDB:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update enquiry.', details: error?.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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
  } catch (error: any) {
    console.error('Error deleting enquiry from MongoDB:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete enquiry.', details: error?.message },
      { status: 500 }
    );
  }
}

