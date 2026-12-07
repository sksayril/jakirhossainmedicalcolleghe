import { NextRequest, NextResponse } from 'next/server';
import { getCollection } from '@/lib/mongodb';
import {
  createSessionToken,
  hashPassword,
  setSessionCookie,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const password = String(body.password || '');
    const designation = String(body.designation || 'College Administrator').trim();
    const department = String(body.department || 'Administration').trim();
    const requestedRole = String(body.role || 'Admin').trim();

    if (!name || !email || !password) {
      return NextResponse.json(
        { success: false, error: 'Full name, email, and password are required.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    const adminsCol = await getCollection('admins');
    const existing = await adminsCol.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An admin account with this email already exists.' },
        { status: 409 }
      );
    }

    const totalAdmins = await adminsCol.countDocuments({});
    const allowedRoles = [
      'Super Admin',
      'Admin',
      'Admissions Officer',
      'Academic Coordinator',
      'Accounts Admin',
      'Hostel Warden',
    ];
    const role =
      totalAdmins === 0
        ? 'Super Admin'
        : allowedRoles.includes(requestedRole)
        ? requestedRole
        : 'Admin';

    const now = new Date();
    const newAdmin = {
      name,
      email,
      phone,
      designation,
      department,
      role,
      passwordHash: hashPassword(password),
      status: 'Active',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    const result = await adminsCol.insertOne(newAdmin);
    const adminId = result.insertedId.toString();

    const token = createSessionToken({
      _id: adminId,
      email,
      name,
      role,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: 'Admin account created successfully.',
        admin: {
          _id: adminId,
          name,
          email,
          phone,
          designation,
          department,
          role,
          status: 'Active',
          createdAt: now.toISOString(),
        },
      },
      { status: 201 }
    );

    setSessionCookie(response, token);
    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Signup failed';
    console.error('Admin signup error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create admin account.', details: message },
      { status: 500 }
    );
  }
}
