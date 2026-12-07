import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getCollection } from '@/lib/mongodb';
import { hashPassword, requireAdmin } from '@/lib/auth';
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
    const allowedFields = [
      'rollNo',
      'wbuhsRegNo',
      'name',
      'email',
      'phone',
      'guardianName',
      'guardianPhone',
      'dob',
      'gender',
      'bloodGroup',
      'category',
      'quota',
      'course',
      'batch',
      'phase',
      'neetScore',
      'neetAir',
      'neetRollNo',
      'state',
      'address',
      'hostelStatus',
      'hostelRoom',
      'admissionStage',
      'documents',
      'status',
      'notes',
    ];

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updates[key] = body[key];
      }
    }

    if (body.password && String(body.password).trim()) {
      const pw = String(body.password).trim();
      if (pw.length < 4) {
        return NextResponse.json(
          { success: false, error: 'Student portal password must be at least 4 characters.' },
          { status: 400 }
        );
      }
      updates.passwordHash = hashPassword(pw);
      updates.portalEnabled = true;
    }

    const studentsCol = await getCollection('students');
    const result = await studentsCol.updateOne(
      { _id: new ObjectId(id) },
      { $set: updates }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Student not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Student record updated.',
    });
  } catch (error) {
    return serverError('Failed to update student', error);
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

    const studentsCol = await getCollection('students');
    const result = await studentsCol.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { success: false, error: 'Student not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    return serverError('Failed to delete student', error);
  }
}
