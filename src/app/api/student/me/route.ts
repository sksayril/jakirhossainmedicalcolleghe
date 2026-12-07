import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getCollection } from '@/lib/mongodb';
import {
  getStudentSession,
  hashPassword,
  requireStudent,
  verifyPassword,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getStudentSession(request);
    if (!session || !ObjectId.isValid(session.sub)) {
      return NextResponse.json({ success: true, authenticated: false });
    }

    const studentsCol = await getCollection('students');
    const student = await studentsCol.findOne(
      { _id: new ObjectId(session.sub) },
      { projection: { passwordHash: 0 } }
    );

    if (!student) {
      return NextResponse.json({ success: true, authenticated: false });
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      student: { ...student, _id: student._id.toString() },
    });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : 'Database error';
    return NextResponse.json(
      { success: false, authenticated: false, error: details },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { student: session, errorResponse } = await requireStudent(request);
  if (errorResponse || !session) return errorResponse!;

  try {
    const body = await request.json();
    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '').trim();

    if (!currentPassword || newPassword.length < 4) {
      return NextResponse.json(
        {
          success: false,
          error: 'Current password and a new password (min 4 characters) are required.',
        },
        { status: 400 }
      );
    }

    const studentsCol = await getCollection('students');
    const student = await studentsCol.findOne({ _id: new ObjectId(session.sub) });

    if (!student || !student.passwordHash || !verifyPassword(currentPassword, String(student.passwordHash))) {
      return NextResponse.json(
        { success: false, error: 'Current password is incorrect.' },
        { status: 401 }
      );
    }

    await studentsCol.updateOne(
      { _id: new ObjectId(session.sub) },
      {
        $set: {
          passwordHash: hashPassword(newPassword),
          portalEnabled: true,
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({
      success: true,
      message: 'Student portal password updated successfully.',
    });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : 'Update failed';
    return NextResponse.json({ success: false, error: details }, { status: 500 });
  }
}
