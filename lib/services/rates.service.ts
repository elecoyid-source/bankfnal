import { prisma } from '@/lib/db/prisma';
import { cache, CACHE_TTL } from '@/lib/db/cache';

export async function getLatestRates(currency = 'USD', bankSlug?: string) {
  const cacheKey = `rates:latest:${currency}:${bankSlug ?? 'all'}`;
  const cached = await cache.get<any[]>(cacheKey);
  if (cached) return cached;

  const today = new Date(); today.setHours(0,0,0,0);
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);

  const bankFilter = bankSlug ? { bank: { slug: bankSlug } } : { bank: { isActive: true } };

  let rates = await prisma.exchangeRate.findMany({
    where: { currencyCode: currency, rateDate: today, ...bankFilter },
    include: { bank: true },
    orderBy: { bank: { name: 'asc' } },
  });

  if (!rates.length) {
    rates = await prisma.exchangeRate.findMany({
      where: { currencyCode: currency, rateDate: yesterday, ...bankFilter },
      include: { bank: true },
      orderBy: { bank: { name: 'asc' } },
    });
  }

  const prevRates = await prisma.exchangeRate.findMany({
    where: { currencyCode: currency, rateDate: yesterday, bankId: { in: rates.map(r => r.bankId) } },
  });

  const result = rates.map(r => {
    const prev = prevRates.find(p => p.bankId === r.bankId);
    const changePercent = prev
      ? Number((((Number(r.sellingRate) - Number(prev.sellingRate)) / Number(prev.sellingRate)) * 100).toFixed(4))
      : 0;
    return {
      bank: r.bank,
      rates: [{ currencyCode: r.currencyCode, buyingRate: Number(r.buyingRate), sellingRate: Number(r.sellingRate), midRate: Number(r.midRate), spread: Number(r.spread) }],
      rateDate: r.rateDate,
      scrapedAt: r.scrapedAt,
      isVerified: r.isVerified,
      changePercent,
    };
  });

  await cache.set(cacheKey, result, CACHE_TTL.RATES);
  return result;
}

export async function getBestRates() {
  const cacheKey = 'rates:best';
  const cached = await cache.get<any[]>(cacheKey);
  if (cached) return cached;

  const currencies = ['USD','EUR','GBP','SAR','AED','CNY'];
  const results = await Promise.all(currencies.map(async (currency) => {
    const rates = await getLatestRates(currency);
    if (!rates.length) return null;

    const valid = rates.filter(r => r.rates[0]);
    if (!valid.length) return null;

    const bySell = [...valid].sort((a,b) => a.rates[0].sellingRate - b.rates[0].sellingRate);
    const byBuy  = [...valid].sort((a,b) => b.rates[0].buyingRate  - a.rates[0].buyingRate);
    const sells  = valid.map(r => r.rates[0].sellingRate);

    return {
      currency,
      bestSell:      { bank: bySell[0].bank, rate: bySell[0].rates[0].sellingRate },
      bestBuy:       { bank: byBuy[0].bank,  rate: byBuy[0].rates[0].buyingRate  },
      marketAverage: sells.reduce((a,b)=>a+b,0) / sells.length,
      marketHigh:    Math.max(...sells),
      marketLow:     Math.min(...sells),
    };
  }));

  const filtered = results.filter(Boolean);
  await cache.set(cacheKey, filtered, CACHE_TTL.RATES);
  return filtered;
}

export async function getRateHistory(bankSlug: string, currency: string, from?: string, to?: string) {
  const bank = await prisma.bank.findUnique({ where: { slug: bankSlug } });
  if (!bank) return [];

  const fromDate = from ? new Date(from) : new Date(Date.now() - 30 * 86400000);
  const toDate   = to   ? new Date(to)   : new Date();

  const rows = await prisma.exchangeRate.findMany({
    where: { bankId: bank.id, currencyCode: currency, rateDate: { gte: fromDate, lte: toDate } },
    orderBy: { rateDate: 'asc' },
  });

  return rows.map(r => ({
    date: r.rateDate,
    buyingRate: Number(r.buyingRate), sellingRate: Number(r.sellingRate),
    midRate: Number(r.midRate),       spread: Number(r.spread),
  }));
}

export async function upsertRate(data: {
  bankId: string; currencyCode: string;
  buyingRate: number; sellingRate: number;
  rateDate: Date; source?: string;
}) {
  const midRate = (data.buyingRate + data.sellingRate) / 2;
  const spread  = data.sellingRate - data.buyingRate;

  const result = await prisma.exchangeRate.upsert({
    where: { bankId_currencyCode_rateDate: { bankId: data.bankId, currencyCode: data.currencyCode, rateDate: data.rateDate } },
    update:  { buyingRate: data.buyingRate, sellingRate: data.sellingRate, midRate, spread, scrapedAt: new Date() },
    create:  { bankId: data.bankId, currencyCode: data.currencyCode, buyingRate: data.buyingRate, sellingRate: data.sellingRate, midRate, spread, rateDate: data.rateDate, source: (data.source ?? 'scraped') as any },
  });

  // Bust cache
  await cache.del(`rates:latest:USD:all`);
  await cache.del(`rates:best`);
  return result;
}
