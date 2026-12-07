import { NextResponse } from 'next/server';
import { ObjectId, WithId, Document } from 'mongodb';

export function serializeDoc<T extends Document>(doc: WithId<T>) {
  return {
    ...doc,
    _id: doc._id.toString(),
  };
}

export function serializeDocs<T extends Document>(docs: WithId<T>[]) {
  return docs.map(serializeDoc);
}

export function validateObjectId(id: string): NextResponse | null {
  if (!id || !ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, error: 'Invalid record ID.' },
      { status: 400 }
    );
  }
  return null;
}

export function serverError(context: string, error: unknown): NextResponse {
  const message = error instanceof Error ? error.message : 'Database error';
  console.error(`${context}:`, error);
  return NextResponse.json(
    { success: false, error: `${context}.`, details: message },
    { status: 500 }
  );
}
