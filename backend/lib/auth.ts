import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { prisma } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'fairo_secret_key_change_in_production_2026';
const TOKEN_NAME = 'fairo_session';

export interface UserPayload {
  userId: string;
  email: string;
  role: string;
  name: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: UserPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): UserPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserPayload;
  } catch (error) {
    return null;
  }
}

export function getSessionFromCookies(): UserPayload | null {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAdminApi(): Promise<{ user: UserPayload } | { error: string; status: number }> {
  const session = getSessionFromCookies();
  if (!session) {
    return { error: 'Unauthorized: Admin authentication required', status: 401 };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user || user.role !== 'admin' || user.status !== 'active') {
    return { error: 'Forbidden: Admin privilege required', status: 403 };
  }

  return { user: session };
}
