import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getCollection } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { serializeDocs, serverError, validateObjectId } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const adminsCol = await getCollection('admins');
    const admins = await adminsCol
      .find({}, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      admins: serializeDocs(admins),
    });
  } catch (error) {
    return serverError('Failed to fetch admin accounts', error);
  }
}

export async function PATCH(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const id = String(body.id || '');
    const idError = validateObjectId(id);
    if (idError) return idError;

    if (id === admin?.sub && body.status === 'Inactive') {
      return NextResponse.json(
        { success: false, error: 'You cannot deactivate your own active session.' },
        { status: 400 }
      );
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (body.role) updates.role = String(body.role);
    if (body.status) updates.status = String(body.status);

    const adminsCol = await getCollection('admins');
    await adminsCol.updateOne({ _id: new ObjectId(id) }, { $set: updates });

    return NextResponse.json({ success: true, message: 'Admin account updated.' });
  } catch (error) {
    return serverError('Failed to update admin account', error);
  }
}
