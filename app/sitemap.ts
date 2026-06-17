import { MetadataRoute } from 'next';

const BASE = 'https://ethiobanks.com';

const BANKS = [
  'commercial-bank-ethiopia','awash-bank','dashen-bank','bank-of-abyssinia',
  'wegagen-bank','united-bank','nib-international-bank','lion-international-bank',
  'cooperative-bank-oromia','oromia-international-bank','berhan-bank',
  'bunna-international-bank','abay-bank','addis-international-bank',
  'debub-global-bank','enat-bank','zamzam-bank','hijra-bank','development-bank-ethiopia',
];

const TICKERS = ['CBE','AWB','ETHTEL','EPACK','ENASH'];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    { url: BASE,            priority: 1.0,  changeFrequency: 'hourly'  as const },
    { url: `${BASE}/rates`,    priority: 1.0,  changeFrequency: 'hourly'  as const },
    { url: `${BASE}/rankings`, priority: 0.9,  changeFrequency: 'daily'   as const },
    { url: `${BASE}/market`,   priority: 0.9,  changeFrequency: 'hourly'  as const },
    { url: `${BASE}/services`, priority: 0.8,  changeFrequency: 'weekly'  as const },
    { url: `${BASE}/banks`,    priority: 0.8,  changeFrequency: 'daily'   as const },
    { url: `${BASE}/market/bonds`, priority: 0.7, changeFrequency: 'daily' as const },
    { url: `${BASE}/market/ipos`,  priority: 0.7, changeFrequency: 'daily' as const },
  ];

  const bankPages = BANKS.map(slug => ({
    url: `${BASE}/banks/${slug}`,
    priority: 0.7,
    changeFrequency: 'daily' as const,
  }));

  const tickerPages = TICKERS.map(ticker => ({
    url: `${BASE}/market/${ticker}`,
    priority: 0.7,
    changeFrequency: 'hourly' as const,
  }));

  return [...staticPages, ...bankPages, ...tickerPages];
}
