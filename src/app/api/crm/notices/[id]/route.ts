import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getCollection } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { serverError, validateObjectId } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const idError = validateObjectId(id);
    if (idError) return idError;

    const body = await request.json();
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    const fields = ['title', 'category', 'audience', 'content', 'pinned', 'status'];
    for (const f of fields) {
      if (body[f] !== undefined) updates[f] = body[f];
    }

    const noticesCol = await getCollection('notices');
    const result = await noticesCol.updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ success: false, error: 'Notice not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Notice updated.' });
  } catch (error) {
    return serverError('Failed to update notice', error);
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
    const idError = validateObjectId(id);
    if (idError) return idError;

    const noticesCol = await getCollection('notices');
    const result = await noticesCol.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ success: false, error: 'Notice not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Notice deleted.' });
  } catch (error) {
    return serverError('Failed to delete notice', error);
  }
}
