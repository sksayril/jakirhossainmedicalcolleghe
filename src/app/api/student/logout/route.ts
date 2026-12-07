import { NextResponse } from 'next/server';
import { clearStudentSessionCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    message: 'Signed out of Student Portal.',
  });
  clearStudentSessionCookie(response);
  return response;
}
