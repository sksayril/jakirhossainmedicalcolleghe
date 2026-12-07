import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

export const ADMIN_COOKIE_NAME = 'jhmcri_admin_token';
export const STUDENT_COOKIE_NAME = 'jhmcri_student_token';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const AUTH_SECRET =
  process.env.ADMIN_AUTH_SECRET ||
  'jhmcri-crm-secret-2026-jakirhossiandata-secure-key';

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  exp: number;
}

export interface StudentSessionPayload {
  sub: string;
  rollNo: string;
  email: string;
  name: string;
  batch: string;
  exp: number;
}

/**
 * Hashes a plain-text password using scrypt with a random 16-byte salt.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Verifies a plain-text password against a stored `salt:hash` string.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;

  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

function signData(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(encodedPayload)
    .digest('base64url');
}

/**
 * Creates a signed session token for an authenticated admin user.
 */
export function createSessionToken(admin: {
  _id: string;
  email: string;
  name: string;
  role: string;
}): string {
  const payload: AdminSessionPayload = {
    sub: admin._id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signData(encoded);
  return `${encoded}.${signature}`;
}

/**
 * Verifies and decodes a signed session token. Returns null if invalid or expired.
 */
export function verifySessionToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signData(encoded);
  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length) return null;
  if (!crypto.timingSafeEqual(sigBufA, sigBufB)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as AdminSessionPayload;
    if (!parsed.sub || !parsed.email || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getAdminSession(request?: NextRequest): Promise<AdminSessionPayload | null> {
  if (request) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Guards an admin API route. Returns the verified session or a 401 JSON response.
 */
export async function requireAdmin(request: NextRequest): Promise<{
  admin: AdminSessionPayload | null;
  errorResponse: NextResponse | null;
}> {
  const admin = await getAdminSession(request);
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in as admin.' },
        { status: 401 }
      ),
    };
  }
  return { admin, errorResponse: null };
}

function signObject(payload: object): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  return `${encoded}.${signData(encoded)}`;
}

function verifySignedObject<T extends { exp?: number }>(
  token: string | undefined | null
): T | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = signData(encoded);
  const sigBufA = Buffer.from(providedSig, 'utf8');
  const sigBufB = Buffer.from(expectedSig, 'utf8');
  if (sigBufA.length !== sigBufB.length) return null;
  if (!crypto.timingSafeEqual(sigBufA, sigBufB)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createStudentSessionToken(student: {
  _id: string;
  rollNo: string;
  email?: string;
  name: string;
  batch: string;
}): string {
  const payload: StudentSessionPayload = {
    sub: student._id,
    rollNo: student.rollNo,
    email: student.email || '',
    name: student.name,
    batch: student.batch,
    exp: Date.now() + SESSION_TTL_MS,
  };
  return signObject(payload);
}

export function verifyStudentSessionToken(
  token: string | undefined | null
): StudentSessionPayload | null {
  const parsed = verifySignedObject<StudentSessionPayload>(token);
  if (!parsed || !parsed.sub || !parsed.rollNo) return null;
  return parsed;
}

export function setStudentSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(STUDENT_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export function clearStudentSessionCookie(response: NextResponse): void {
  response.cookies.set(STUDENT_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getStudentSession(
  request?: NextRequest
): Promise<StudentSessionPayload | null> {
  if (request) {
    const token = request.cookies.get(STUDENT_COOKIE_NAME)?.value;
    return verifyStudentSessionToken(token);
  }
  const cookieStore = await cookies();
  const token = cookieStore.get(STUDENT_COOKIE_NAME)?.value;
  return verifyStudentSessionToken(token);
}

export async function requireStudent(request: NextRequest): Promise<{
  student: StudentSessionPayload | null;
  errorResponse: NextResponse | null;
}> {
  const student = await getStudentSession(request);
  if (!student) {
    return {
      student: null,
      errorResponse: NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in to Student Portal.' },
        { status: 401 }
      ),
    };
  }
  return { student, errorResponse: null };
}
