import { NextRequest, NextResponse } from 'next/server';
import { scrapeAllBanks, computeRankings } from '@/lib/scrapers/engine';

export const runtime   = 'nodejs';
export const maxDuration = 300; // 5 min max for Vercel Pro

export async function GET(req: NextRequest) {
  // Protect cron endpoint — Vercel sets Authorization header automatically
  // but we also support a manual CRON_SECRET for testing
  const authHeader = req.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  const isVercelCron = authHeader === `Bearer ${process.env.CRON_SECRET}`;
  const isManual     = req.nextUrl.searchParams.get('secret') === cronSecret;

  if (!isVercelCron && !isManual) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    console.log(`🕐 Cron: scraping all banks at ${new Date().toISOString()}`);

    const result = await scrapeAllBanks();
    console.log(`✅ Scrape complete: ${result.banks} banks processed`);

    // Compute rankings after scraping
    const rankings = await computeRankings();
    console.log(`✅ Rankings computed:`, rankings);

    return NextResponse.json({
      success:   true,
      timestamp: new Date().toISOString(),
      scrape:    result,
      rankings,
    });
  } catch (err: any) {
    console.error('Cron scrape error:', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
