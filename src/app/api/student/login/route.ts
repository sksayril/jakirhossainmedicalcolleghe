import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import {
  createStudentSessionToken,
  setStudentSessionCookie,
  verifyPassword,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const identifier = String(body.identifier || body.rollNo || body.email || '').trim();
    const password = String(body.password || '');

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, error: 'Roll Number (or Email) and Password are required.' },
        { status: 400 }
      );
    }

    const studentsCol = await getCollection('students');
    const student = await studentsCol.findOne({
      $or: [
        { rollNo: { $regex: `^${escapeRegex(identifier)}$`, $options: 'i' } },
        { email: identifier.toLowerCase() },
      ],
    });

    if (!student || !student.passwordHash) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid credentials or student portal password not set by Admin yet.',
        },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, String(student.passwordHash))) {
      return NextResponse.json(
        { success: false, error: 'Incorrect password. Please try again.' },
        { status: 401 }
      );
    }

    if (student.status === 'Suspended') {
      return NextResponse.json(
        { success: false, error: 'Student account is suspended. Contact Dean Office.' },
        { status: 403 }
      );
    }

    const studentId = student._id.toString();
    const token = createStudentSessionToken({
      _id: studentId,
      rollNo: String(student.rollNo),
      email: String(student.email || ''),
      name: String(student.name),
      batch: String(student.batch || '2026-27'),
    });

    const { passwordHash: _omit, ...safeStudent } = student;
    void _omit;

    const response = NextResponse.json({
      success: true,
      message: 'Signed in to Student Portal.',
      student: { ...safeStudent, _id: studentId },
    });

    setStudentSessionCookie(response, token);
    return response;
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : 'Login error';
    console.error('Student login error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to sign in.', details },
      { status: 500 }
    );
  }
}
