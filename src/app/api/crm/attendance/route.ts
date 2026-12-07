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
    const date = searchParams.get('date')?.trim() || '';
    const batch = searchParams.get('batch')?.trim() || '';
    const department = searchParams.get('department')?.trim() || '';

    const query: Record<string, unknown> = {};
    if (date) query.date = date;
    if (batch && batch !== 'All') query.batch = batch;
    if (department && department !== 'All') query.department = department;

    const attendanceCol = await getCollection('attendance');
    const records = await attendanceCol
      .find(query)
      .sort({ date: -1, updatedAt: -1 })
      .limit(300)
      .toArray();

    // Also compute recent sessions summary
    const recentSessions = await attendanceCol
      .aggregate([
        {
          $group: {
            _id: { date: '$date', batch: '$batch', department: '$department' },
            total: { $sum: 1 },
            present: {
              $sum: {
                $cond: [{ $in: ['$status', ['Present', 'On Duty']] }, 1, 0],
              },
            },
            absent: {
              $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
            },
            facultyName: { $first: '$facultyName' },
          },
        },
        { $sort: { '_id.date': -1 } },
        { $limit: 12 },
      ])
      .toArray();

    return NextResponse.json({
      success: true,
      records: serializeDocs(records),
      sessions: recentSessions.map((s) => ({
        date: s._id.date,
        batch: s._id.batch,
        department: s._id.department,
        total: s.total,
        present: s.present,
        absent: s.absent,
        facultyName: s.facultyName || 'Faculty',
      })),
    });
  } catch (error) {
    return serverError('Failed to fetch attendance records', error);
  }
}

export async function POST(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const date = String(body.date || new Date().toISOString().slice(0, 10)).trim();
    const batch = String(body.batch || '2026-27').trim();
    const department = String(body.department || 'Anatomy').trim();
    const sessionType = String(body.sessionType || 'Lecture / Theory').trim();
    const facultyName = String(body.facultyName || admin?.name || 'Faculty').trim();
    const records = Array.isArray(body.records) ? body.records : [];

    if (records.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No student attendance entries provided.' },
        { status: 400 }
      );
    }

    const attendanceCol = await getCollection('attendance');
    const now = new Date();

    const ops = records.map(
      (rec: {
        studentId: string;
        rollNo?: string;
        studentName: string;
        status: string;
        remarks?: string;
      }) => ({
        updateOne: {
          filter: {
            date,
            batch,
            department,
            studentId: String(rec.studentId),
          },
          update: {
            $set: {
              date,
              batch,
              department,
              sessionType,
              facultyName,
              studentId: String(rec.studentId),
              rollNo: String(rec.rollNo || ''),
              studentName: String(rec.studentName || ''),
              status: String(rec.status || 'Present'),
              remarks: String(rec.remarks || ''),
              markedBy: admin?.email || 'admin',
              updatedAt: now,
            },
            $setOnInsert: {
              createdAt: now,
            },
          },
          upsert: true,
        },
      })
    );

    await attendanceCol.bulkWrite(ops);

    return NextResponse.json({
      success: true,
      message: `Saved attendance for ${records.length} student(s) on ${date}.`,
    });
  } catch (error) {
    return serverError('Failed to save attendance', error);
  }
}
