import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

export interface AuthPayload {
  userId: string;
  sessionId: string;
}

export function generateToken(payload: AuthPayload): string {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '24h' });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as AuthPayload;
  } catch {
    return null;
  }
}

export function getAuthToken(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export function validateApiSecret(secret: string): boolean {
  return secret === process.env.API_SECRET;
}