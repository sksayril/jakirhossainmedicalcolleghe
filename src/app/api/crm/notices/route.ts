import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/auth';
import { serializeDocs, serverError } from '@/lib/apiHelpers';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const noticesCol = await getCollection('notices');
    const notices = await noticesCol
      .find({})
      .sort({ pinned: -1, createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      notices: serializeDocs(notices),
    });
  } catch (error) {
    return serverError('Failed to fetch notices', error);
  }
}

export async function POST(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const content = String(body.content || '').trim();

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'Notice title and content are required.' },
        { status: 400 }
      );
    }

    const noticesCol = await getCollection('notices');
    const now = new Date();
    const doc = {
      title,
      category: String(body.category || 'Academic Circular').trim(),
      audience: String(body.audience || 'All').trim(),
      content,
      pinned: Boolean(body.pinned),
      status: String(body.status || 'Published').trim(),
      publishedBy: admin?.name || 'Admin',
      createdAt: now,
      updatedAt: now,
    };

    const result = await noticesCol.insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        message: 'Notice published successfully.',
        notice: { ...doc, _id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error) {
    return serverError('Failed to publish notice', error);
  }
}
