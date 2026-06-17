import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { getAuthUser, requireAuth } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  const authError = requireAuth(user);
  if (authError) return authError;

  try {
    const alerts = await prisma.rateAlert.findMany({
      where: { userId: user!.sub, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(alerts.map(a => ({
      ...a,
      targetRate: Number(a.targetRate),
    })));
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const user = await getAuthUser(req);
  const authError = requireAuth(user);
  if (authError) return authError;

  try {
    const body = await req.json();
    const { bankId, currencyCode, targetRate, direction, channel } = body;

    if (!bankId || !currencyCode || !targetRate || !direction || !channel) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const alert = await prisma.rateAlert.create({
      data: {
        userId: user!.sub,
        bankId,
        currencyCode: currencyCode.toUpperCase(),
        targetRate,
        direction,
        channel,
      },
    });

    return NextResponse.json({ ...alert, targetRate: Number(alert.targetRate) }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
