import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getCollection } from '@/lib/mongodb';
import { requireStudent } from '@/lib/auth';
import { serializeDocs, serverError } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { student: session, errorResponse } = await requireStudent(request);
  if (errorResponse || !session) return errorResponse!;

  try {
    const [studentsCol, feesCol, attendanceCol, noticesCol] = await Promise.all([
      getCollection('students'),
      getCollection('fees'),
      getCollection('attendance'),
      getCollection('notices'),
    ]);

    const student = await studentsCol.findOne(
      { _id: new ObjectId(session.sub) },
      { projection: { passwordHash: 0 } }
    );

    if (!student) {
      return NextResponse.json(
        { success: false, error: 'Student record not found.' },
        { status: 404 }
      );
    }

    const studentId = student._id.toString();
    const rollNo = String(student.rollNo || '');

    const [fees, attendance, notices] = await Promise.all([
      feesCol
        .find({ $or: [{ studentId }, { rollNo }] })
        .sort({ createdAt: -1 })
        .toArray(),
      attendanceCol
        .find({ $or: [{ studentId }, { rollNo }] })
        .sort({ date: -1 })
        .limit(200)
        .toArray(),
      noticesCol
        .find({
          status: 'Published',
          audience: { $in: ['All', 'Students'] },
        })
        .sort({ pinned: -1, createdAt: -1 })
        .limit(30)
        .toArray(),
    ]);

    const feeSummary = fees.reduce(
      (acc, f) => {
        const totalAmt = Number(f.amount || 0);
        const paidAmt = Number(f.paidAmount ?? (f.status === 'Paid' ? totalAmt : 0));
        acc.totalBilled += totalAmt;
        acc.totalPaid += paidAmt;
        acc.totalPending += Math.max(0, totalAmt - paidAmt);
        return acc;
      },
      { totalBilled: 0, totalPaid: 0, totalPending: 0 }
    );

    const totalClasses = attendance.length;
    const attendedClasses = attendance.filter(
      (a) => a.status === 'Present' || a.status === 'On Duty'
    ).length;

    return NextResponse.json({
      success: true,
      student: { ...student, _id: studentId },
      fees: serializeDocs(fees),
      feeSummary,
      attendance: serializeDocs(attendance),
      attendanceSummary: {
        totalClasses,
        attendedClasses,
        percentage:
          totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0,
      },
      notices: serializeDocs(notices),
    });
  } catch (error) {
    return serverError('Failed to load student portal data', error);
  }
}
