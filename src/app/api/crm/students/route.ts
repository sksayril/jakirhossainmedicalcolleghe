import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { hashPassword, requireAdmin } from '@/lib/auth';
import { serializeDocs, serverError } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const batch = searchParams.get('batch')?.trim() || 'All';
    const phase = searchParams.get('phase')?.trim() || 'All';
    const quota = searchParams.get('quota')?.trim() || 'All';
    const status = searchParams.get('status')?.trim() || 'All';

    const query: Record<string, unknown> = {};
    if (batch !== 'All') query.batch = batch;
    if (phase !== 'All') query.phase = phase;
    if (quota !== 'All') query.quota = quota;
    if (status !== 'All') query.status = status;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { neetRollNo: { $regex: search, $options: 'i' } },
        { wbuhsRegNo: { $regex: search, $options: 'i' } },
      ];
    }

    const studentsCol = await getCollection('students');
    const students = await studentsCol
      .find(query, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      students: serializeDocs(students),
    });
  } catch (error) {
    return serverError('Failed to fetch students', error);
  }
}

export async function POST(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Student name and phone number are required.' },
        { status: 400 }
      );
    }

    const studentsCol = await getCollection('students');
    const batch = String(body.batch || '2026-27').trim();
    const yearPrefix = batch.slice(0, 4) || '2026';

    let rollNo = String(body.rollNo || '').trim();
    if (!rollNo) {
      const count = await studentsCol.countDocuments({});
      rollNo = `JHMCRI-${yearPrefix}-${String(count + 1).padStart(3, '0')}`;
    }

    const rawPassword = String(body.password || '').trim();
    if (rawPassword && rawPassword.length < 4) {
      return NextResponse.json(
        { success: false, error: 'Student portal password must be at least 4 characters.' },
        { status: 400 }
      );
    }

    const now = new Date();
    const doc: Record<string, unknown> = {
      rollNo,
      wbuhsRegNo: String(body.wbuhsRegNo || '').trim(),
      name,
      email: String(body.email || '').trim().toLowerCase(),
      phone,
      guardianName: String(body.guardianName || '').trim(),
      guardianPhone: String(body.guardianPhone || '').trim(),
      dob: String(body.dob || '').trim(),
      gender: String(body.gender || 'Male').trim(),
      bloodGroup: String(body.bloodGroup || 'O+').trim(),
      category: String(body.category || 'General').trim(),
      quota: String(body.quota || 'State Quota').trim(),
      course: String(body.course || 'MBBS').trim(),
      batch,
      phase: String(body.phase || 'Phase I (Pre-Clinical)').trim(),
      neetScore: String(body.neetScore || '').trim(),
      neetAir: String(body.neetAir || '').trim(),
      neetRollNo: String(body.neetRollNo || '').trim(),
      state: String(body.state || 'West Bengal').trim(),
      address: String(body.address || '').trim(),
      hostelStatus: String(body.hostelStatus || 'Day Scholar').trim(),
      hostelRoom: String(body.hostelRoom || '').trim(),
      admissionStage: String(body.admissionStage || 'Enrolled').trim(),
      documents: body.documents || {
        neetScoreCard: true,
        admitCard: true,
        marksheets: true,
        domicile: false,
        medicalFitness: false,
        antiRagging: false,
      },
      status: String(body.status || 'Active').trim(),
      notes: String(body.notes || '').trim(),
      portalEnabled: Boolean(rawPassword),
      ...(rawPassword ? { passwordHash: hashPassword(rawPassword) } : {}),
      createdBy: admin?.email || 'admin',
      createdAt: now,
      updatedAt: now,
    };

    const result = await studentsCol.insertOne(doc);
    const { passwordHash: _omit, ...safeDoc } = doc;
    void _omit;

    return NextResponse.json(
      {
        success: true,
        message: 'Student enrolled successfully.',
        student: { ...safeDoc, _id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error) {
    return serverError('Failed to create student record', error);
  }
}
