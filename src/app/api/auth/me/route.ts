import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getCollection } from '@/lib/mongodb';
import {
  createSessionToken,
  getAdminSession,
  hashPassword,
  requireAdmin,
  setSessionCookie,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const adminsCol = await getCollection('admins');
    const session = await getAdminSession(request);

    if (!session || !ObjectId.isValid(session.sub)) {
      const adminCount = await adminsCol.countDocuments({});
      return NextResponse.json({
        success: true,
        authenticated: false,
        hasAdminAccounts: adminCount > 0,
      });
    }

    const admin = await adminsCol.findOne(
      { _id: new ObjectId(session.sub) },
      { projection: { passwordHash: 0 } }
    );

    if (!admin) {
      return NextResponse.json({
        success: true,
        authenticated: false,
        hasAdminAccounts: (await adminsCol.countDocuments({})) > 0,
      });
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      admin: {
        ...admin,
        _id: admin._id.toString(),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Database connection error';
    console.error('Session check error:', error);
    return NextResponse.json(
      { success: false, authenticated: false, error: message },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { admin, errorResponse } = await requireAdmin(request);
  if (errorResponse || !admin) return errorResponse!;

  try {
    const body = await request.json();
    const update: Record<string, unknown> = { updatedAt: new Date() };

    if (body.name) update.name = String(body.name).trim();
    if (body.phone !== undefined) update.phone = String(body.phone).trim();
    if (body.designation !== undefined) update.designation = String(body.designation).trim();
    if (body.department !== undefined) update.department = String(body.department).trim();
    if (body.newPassword) {
      const pw = String(body.newPassword);
      if (pw.length < 6) {
        return NextResponse.json(
          { success: false, error: 'New password must be at least 6 characters.' },
          { status: 400 }
        );
      }
      update.passwordHash = hashPassword(pw);
    }

    const adminsCol = await getCollection('admins');
    await adminsCol.updateOne({ _id: new ObjectId(admin.sub) }, { $set: update });

    const updated = await adminsCol.findOne(
      { _id: new ObjectId(admin.sub) },
      { projection: { passwordHash: 0 } }
    );

    const response = NextResponse.json({
      success: true,
      message: 'Profile updated successfully.',
      admin: updated ? { ...updated, _id: updated._id.toString() } : null,
    });

    if (updated) {
      const token = createSessionToken({
        _id: updated._id.toString(),
        email: String(updated.email),
        name: String(updated.name),
        role: String(updated.role || 'Admin'),
      });
      setSessionCookie(response, token);
    }

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Update failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
