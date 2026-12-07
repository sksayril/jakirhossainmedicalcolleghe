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
    const search = searchParams.get('search')?.trim() || '';
    const department = searchParams.get('department')?.trim() || 'All';
    const category = searchParams.get('category')?.trim() || 'All';

    const query: Record<string, unknown> = {};
    if (department !== 'All') query.department = department;
    if (category !== 'All') query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
        { designation: { $regex: search, $options: 'i' } },
        { nmcId: { $regex: search, $options: 'i' } },
      ];
    }

    const facultyCol = await getCollection('faculty');
    const faculty = await facultyCol.find(query).sort({ createdAt: -1 }).toArray();

    return NextResponse.json({
      success: true,
      faculty: serializeDocs(faculty),
    });
  } catch (error) {
    return serverError('Failed to fetch faculty directory', error);
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const department = String(body.department || '').trim();

    if (!name || !department) {
      return NextResponse.json(
        { success: false, error: 'Faculty name and department are required.' },
        { status: 400 }
      );
    }

    const facultyCol = await getCollection('faculty');
    const now = new Date();
    const doc = {
      name,
      designation: String(body.designation || 'Assistant Professor').trim(),
      department,
      category: String(body.category || 'Clinical').trim(),
      qualification: String(body.qualification || 'MD / MS').trim(),
      nmcId: String(body.nmcId || '').trim(),
      phone: String(body.phone || '').trim(),
      email: String(body.email || '').trim().toLowerCase(),
      experienceYears: Number(body.experienceYears || 5),
      status: String(body.status || 'Active').trim(),
      createdAt: now,
      updatedAt: now,
    };

    const result = await facultyCol.insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        message: 'Faculty member added successfully.',
        member: { ...doc, _id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error) {
    return serverError('Failed to add faculty member', error);
  }
}
