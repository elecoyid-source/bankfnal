export interface Bank {
  id: string;
  slug: string;
  name: string;
  shortCode: string;
  bankType: 'state_owned' | 'private' | 'cooperative' | 'islamic';
  logoUrl?: string;
  websiteUrl?: string;
  isActive: boolean;
}

export interface CurrencyRate {
  currencyCode: string;
  buyingRate: number;
  sellingRate: number;
  midRate: number;
  spread: number;
}

export interface BankRate {
  bank: Bank;
  rates: CurrencyRate[];
  rateDate: string;
  scrapedAt: string;
  isVerified: boolean;
  changePercent?: number;
}

export interface BestRate {
  currency: string;
  bestBuy: { bank: Bank; rate: number };
  bestSell: { bank: Bank; rate: number };
  marketAverage: number;
  marketHigh: number;
  marketLow: number;
}

export interface BankRanking {
  bank: Bank;
  rankPosition: number;
  rankDate: string;
  rateScore: number;
  spreadScore: number;
  serviceScore: number;
  digitalScore: number;
  reviewScore: number;
  overallScore: number;
}

export interface MarketSecurity {
  id: string;
  ticker: string;
  companyName: string;
  instrumentType: 'equity' | 'government_bond' | 'corporate_bond' | 't_bill' | 'money_market';
  sector: string;
  listedDate: string;
  isActive: boolean;
}

export interface MarketPrice {
  security: MarketSecurity;
  priceDate: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume: number;
  turnover: number;
  changePct: number;
}

export interface BankService {
  bankId: string;
  bank?: Bank;
  serviceType: string;
  feeValue: number;
  feeUnit: 'percent' | 'flat_etb' | 'flat_usd';
  effectiveDate: string;
}

export interface RateAlert {
  id: string;
  bankId: string;
  currencyCode: string;
  targetRate: number;
  direction: 'above' | 'below';
  channel: 'email' | 'sms' | 'telegram';
  isTriggered: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  tier: 'free' | 'pro' | 'business' | 'enterprise';
  subscriptionExpiresAt?: string;
}

export type Currency = 'USD' | 'EUR' | 'GBP' | 'SAR' | 'AED' | 'CNY' | 'JPY' | 'CHF';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}
