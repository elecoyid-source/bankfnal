import type { Metadata } from 'next';
import { Sora, Space_Mono, Noto_Sans_Ethiopic } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { Navbar } from '@/components/layout/Navbar';
import { LiveTicker } from '@/components/layout/LiveTicker';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from 'sonner';

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const spaceMono = Space_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '700'],
  display: 'swap',
});

const notoEthiopic = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  variable: '--font-ethiopic',
  weight: ['400', '500'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'EthioBanks.com — Ethiopian Bank Exchange Rates & Capital Markets',
    template: '%s | EthioBanks.com',
  },
  description:
    'Compare real-time exchange rates, service fees, and ESX capital market data from all 19 Ethiopian banks. Get the best USD, EUR, and GBP rates in Ethiopia.',
  keywords: [
    'Ethiopian bank exchange rate',
    'CBE USD rate today',
    'Ethiopia forex rate',
    'ESX stock price',
    'Ethiopian capital market',
    'bank LC charges Ethiopia',
    'የኢትዮጵያ ባንክ ምንዛሬ',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_ET',
    url: 'https://ethiobanks.com',
    siteName: 'EthioBanks.com',
    title: 'EthioBanks.com — Ethiopian Banking Intelligence Platform',
    description: 'Real-time exchange rates from all 19 Ethiopian banks, ESX market data, and fee comparisons.',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EthioBanks.com',
    description: 'Ethiopian bank exchange rates, ESX stock prices, and fee comparisons.',
  },
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://ethiobanks.com' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${spaceMono.variable} ${notoEthiopic.variable}`}>
      <body className="bg-bg font-sans text-gray-900 antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <LiveTicker />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <Toaster position="top-right" richColors />
        </Providers>
      </body>
    </html>
  );
}
