import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, email, neetScore, state, course, message, source, status, notes } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: 'Name and Phone number are required fields.' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection('enquiries');

    const newEnquiry = {
      name: String(name).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : '',
      neetScore: neetScore ? String(neetScore).trim() : '',
      state: state ? String(state).trim() : 'West Bengal',
      course: course ? String(course).trim() : 'MBBS Program',
      message: message ? String(message).trim() : '',
      source: source || 'Admission Enquiry Form',
      status: status || 'New', // New | Contacted | Follow-Up | Admitted | Closed
      notes: notes ? String(notes).trim() : '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await collection.insertOne(newEnquiry);

    return NextResponse.json(
      {
        success: true,
        message: 'Enquiry submitted successfully. Our admission team will contact you soon.',
        enquiryId: result.insertedId,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : 'Database error';
    console.error('Error saving enquiry to MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to submit enquiry. Please call our direct helpline.',
        details,
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.trim() || '';
    const status = searchParams.get('status')?.trim() || '';
    const limit = parseInt(searchParams.get('limit') || '200', 10);

    const db = await getDatabase();
    const collection = db.collection('enquiries');

    const query: Record<string, unknown> = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
        { neetScore: { $regex: search, $options: 'i' } },
        { course: { $regex: search, $options: 'i' } },
      ];
    }

    const enquiries = await collection
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    // Map _id to string
    const sanitized = enquiries.map((item) => ({
      ...item,
      _id: item._id.toString(),
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
      updatedAt: item.updatedAt ? new Date(item.updatedAt).toISOString() : new Date().toISOString(),
    }));

    // Calculate quick stats
    const totalCount = await collection.countDocuments({});
    const newCount = await collection.countDocuments({ status: 'New' });
    const contactedCount = await collection.countDocuments({ status: 'Contacted' });
    const admittedCount = await collection.countDocuments({ status: 'Admitted' });

    return NextResponse.json({
      success: true,
      count: sanitized.length,
      stats: {
        total: totalCount,
        new: newCount,
        contacted: contactedCount,
        admitted: admittedCount,
      },
      enquiries: sanitized,
    });
  } catch (error: unknown) {
    const details = error instanceof Error ? error.message : 'Database connection error';
    console.error('Error fetching enquiries from MongoDB:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch enquiries.',
        details,
        enquiries: [],
      },
      { status: 500 }
    );
  }
}

