import { SignJWT, jwtVerify } from 'jose';
import { NextRequest } from 'next/server';

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback-secret-change-in-production-min-64-chars!!'
);

export interface JwtPayload {
  sub: string;
  email: string;
  tier: string;
  iat?: number;
  exp?: number;
}

export async function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(secret);
}

export async function signRefreshToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): Promise<string> {
  const refreshSecret = new TextEncoder().encode(
    process.env.JWT_REFRESH_SECRET || 'refresh-secret-change-in-production!!'
  );
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(refreshSecret);
}

export async function verifyToken(token: string): Promise<JwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JwtPayload;
  } catch {
    return null;
  }
}

export async function getAuthUser(req: NextRequest): Promise<JwtPayload | null> {
  const authHeader = req.headers.get('Authorization');
  const token = authHeader?.replace('Bearer ', '').trim();
  if (!token) return null;
  return verifyToken(token);
}

export function requireAuth(user: JwtPayload | null) {
  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
