import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization');
  const isManual   = req.nextUrl.searchParams.get('secret') === cronSecret;

  if (authHeader !== `Bearer ${cronSecret}` && !isManual) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const today = new Date(); today.setHours(0,0,0,0);

    const alerts = await prisma.rateAlert.findMany({
      where: { isActive: true, isTriggered: false },
      include: { user: true },
    });

    let dispatched = 0;

    for (const alert of alerts) {
      const rate = await prisma.exchangeRate.findFirst({
        where: { bankId: alert.bankId, currencyCode: alert.currencyCode, rateDate: today },
      });
      if (!rate) continue;

      const current = Number(rate.sellingRate);
      const target  = Number(alert.targetRate);
      const triggered =
        (alert.direction === 'above' && current >= target) ||
        (alert.direction === 'below' && current <= target);

      if (!triggered) continue;

      // Send email via SendGrid
      if (alert.channel === 'email' && alert.user.email) {
        await fetch('https://api.sendgrid.com/v3/mail/send', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
            'Content-Type':  'application/json',
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: alert.user.email }] }],
            from:    { email: process.env.EMAIL_FROM || 'noreply@ethiobanks.com', name: 'EthioBanks.com' },
            subject: `Rate Alert: ${alert.currencyCode} is now ${current.toFixed(2)} ETB`,
            content: [{
              type:  'text/html',
              value: `
                <h2>Your EthioBanks Rate Alert Triggered!</h2>
                <p><strong>${alert.currencyCode}</strong> sell rate is now <strong>${current.toFixed(2)} ETB</strong></p>
                <p>Your target: ${alert.direction} ${target} ETB</p>
                <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/rates">View live rates →</a></p>
                <hr/>
                <small>EthioBanks.com · <a href="${process.env.NEXT_PUBLIC_APP_URL}/alerts">Manage alerts</a></small>
              `,
            }],
          }),
        });
      }

      // Telegram
      if (alert.channel === 'telegram' && alert.user.telegramChatId && process.env.TELEGRAM_BOT_TOKEN) {
        await fetch(
          `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: alert.user.telegramChatId,
              text: `🔔 EthioBanks Alert\n${alert.currencyCode} sell rate: *${current.toFixed(2)} ETB*\nTarget: ${alert.direction} ${target}\n[View rates](${process.env.NEXT_PUBLIC_APP_URL}/rates)`,
              parse_mode: 'Markdown',
            }),
          }
        );
      }

      await prisma.rateAlert.update({
        where: { id: alert.id },
        data:  { isTriggered: true, triggeredAt: new Date() },
      });
      dispatched++;
    }

    return NextResponse.json({ success: true, checked: alerts.length, dispatched });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
