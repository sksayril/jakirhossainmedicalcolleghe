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
    const status = searchParams.get('status')?.trim() || 'All';
    const feeType = searchParams.get('feeType')?.trim() || 'All';

    const query: Record<string, unknown> = {};
    if (status !== 'All') query.status = status;
    if (feeType !== 'All') query.feeType = feeType;
    if (search) {
      query.$or = [
        { studentName: { $regex: search, $options: 'i' } },
        { rollNo: { $regex: search, $options: 'i' } },
        { receiptNo: { $regex: search, $options: 'i' } },
        { transactionRef: { $regex: search, $options: 'i' } },
      ];
    }

    const feesCol = await getCollection('fees');
    const records = await feesCol.find(query).sort({ createdAt: -1 }).toArray();
    const allRecords = await feesCol.find({}).toArray();

    const summary = allRecords.reduce(
      (acc, r) => {
        const amount = Number(r.amount || 0);
        const paid = Number(r.paidAmount ?? (r.status === 'Paid' ? amount : 0));
        acc.totalBilled += amount;
        acc.totalCollected += paid;
        acc.totalPending += Math.max(0, amount - paid);
        return acc;
      },
      { totalBilled: 0, totalCollected: 0, totalPending: 0 }
    );

    return NextResponse.json({
      success: true,
      summary,
      fees: serializeDocs(records),
    });
  } catch (error) {
    return serverError('Failed to fetch fee records', error);
  }
}

export async function POST(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const studentName = String(body.studentName || '').trim();
    const amount = Number(body.amount || 0);

    if (!studentName || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Student name and valid fee amount are required.' },
        { status: 400 }
      );
    }

    const feesCol = await getCollection('fees');
    const count = await feesCol.countDocuments({});
    const receiptNo =
      String(body.receiptNo || '').trim() ||
      `JHM-REC-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

    const paidAmount =
      body.paidAmount !== undefined
        ? Number(body.paidAmount)
        : body.status === 'Pending'
        ? 0
        : amount;

    const derivedStatus =
      body.status ||
      (paidAmount >= amount ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending');

    const now = new Date();
    const doc = {
      receiptNo,
      studentId: String(body.studentId || '').trim(),
      rollNo: String(body.rollNo || '').trim(),
      studentName,
      batch: String(body.batch || '2026-27').trim(),
      feeType: String(body.feeType || 'Tuition Fee (Semester)').trim(),
      semester: String(body.semester || 'Semester 1').trim(),
      amount,
      paidAmount,
      paymentMode: String(body.paymentMode || 'NEFT/RTGS').trim(),
      transactionRef: String(body.transactionRef || '').trim(),
      dueDate: String(body.dueDate || '').trim(),
      paidDate:
        String(body.paidDate || '').trim() ||
        (paidAmount > 0 ? now.toISOString().slice(0, 10) : ''),
      status: derivedStatus,
      remarks: String(body.remarks || '').trim(),
      recordedBy: admin?.email || 'admin',
      createdAt: now,
      updatedAt: now,
    };

    const result = await feesCol.insertOne(doc);

    return NextResponse.json(
      {
        success: true,
        message: 'Fee record saved successfully.',
        fee: { ...doc, _id: result.insertedId.toString() },
      },
      { status: 201 }
    );
  } catch (error) {
    return serverError('Failed to create fee record', error);
  }
}
