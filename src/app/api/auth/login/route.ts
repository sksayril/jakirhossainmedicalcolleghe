import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import {
  createSessionToken,
  setSessionCookie,
  verifyPassword,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const adminsCol = await getCollection('admins');
    const admin = await adminsCol.findOne({ email });

    if (!admin || !admin.passwordHash || !verifyPassword(password, String(admin.passwordHash))) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    if (admin.status === 'Inactive') {
      return NextResponse.json(
        { success: false, error: 'This admin account is deactivated. Contact Super Admin.' },
        { status: 403 }
      );
    }

    const now = new Date();
    await adminsCol.updateOne(
      { _id: admin._id },
      { $set: { lastLoginAt: now, updatedAt: now } }
    );

    const adminId = admin._id.toString();
    const token = createSessionToken({
      _id: adminId,
      email: String(admin.email),
      name: String(admin.name),
      role: String(admin.role || 'Admin'),
    });

    const response = NextResponse.json({
      success: true,
      message: 'Signed in successfully.',
      admin: {
        _id: adminId,
        name: admin.name,
        email: admin.email,
        phone: admin.phone || '',
        designation: admin.designation || 'Administrator',
        department: admin.department || 'Administration',
        role: admin.role || 'Admin',
        status: admin.status || 'Active',
        lastLoginAt: now.toISOString(),
      },
    });

    setSessionCookie(response, token);
    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Login failed';
    console.error('Admin login error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication error occurred.', details: message },
      { status: 500 }
    );
  }
}
