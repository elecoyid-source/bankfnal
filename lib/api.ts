// All API calls go to /api/v1/* — Next.js Route Handlers (same domain, no CORS)

const BASE = '/api/v1';

async function get<T>(path: string, params?: Record<string, string>): Promise<T> {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const url = new URL(path, origin);
  if (params) Object.entries(params).forEach(([k,v]) => v && url.searchParams.set(k,v));
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const res = await fetch(url.toString(), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (res.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
    window.location.href = '/account';
  }
  if (!res.ok) { const e = await res.json().catch(()=>({error:'Request failed'})); throw new Error(e.error || `HTTP ${res.status}`); }
  return res.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type':'application/json', ...(token?{Authorization:`Bearer ${token}`}:{}) },
    body: JSON.stringify(body),
  });
  if (!res.ok) { const e = await res.json().catch(()=>({error:'Request failed'})); throw new Error(e.error || `HTTP ${res.status}`); }
  return res.json();
}

async function del(path: string): Promise<void> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
  await fetch(`${BASE}${path}`, { method:'DELETE', headers: token?{Authorization:`Bearer ${token}`}:{} });
}

export const api = {
  getLatestRates: (currency='USD', bank?: string) => get<any[]>(`${BASE}/rates/latest`, {currency,...(bank?{bank}:{})}),
  getBestRates:   () => get<any[]>(`${BASE}/rates/best`),
  getRateHistory: (bankSlug:string, currency:string, from?:string, to?:string) => get<any[]>(`${BASE}/rates/history/${bankSlug}/${currency}`, {...(from?{from}:{}),...(to?{to}:{})}),
  getBanks:       () => get<any[]>(`${BASE}/banks`),
  getBank:        (slug:string) => get<any>(`${BASE}/banks/${slug}`),
  getBankServices:(slug:string) => get<any[]>(`${BASE}/banks/${slug}/services`),
  getRankings:    () => get<any[]>(`${BASE}/banks/rankings`),
  getSecurities:  () => get<any[]>(`${BASE}/market/securities`),
  getMarketMovers:() => get<any>(`${BASE}/market/movers`),
  getBonds:       () => get<any[]>(`${BASE}/market/bonds`),
  getIpos:        () => get<any>(`${BASE}/market/ipos`),
  getMarketPrices:(ticker:string, limit=365) => get<any>(`${BASE}/market/prices/${ticker}`,{limit:String(limit)}),
  getLcComparison:() => get<any[]>(`${BASE}/services/lc`),
  getLoanComparison:() => get<any[]>(`${BASE}/services/loans`),
  getAlerts:      () => get<any[]>(`${BASE}/alerts`),
  createAlert:    (data:any) => post<any>('/alerts', data),
  deleteAlert:    (id:string) => del(`/alerts/${id}`),
  createCheckout: (tier:string) => post<any>('/subscriptions/checkout', {tier}),
  getProfile:     () => get<any>(`${BASE}/auth/profile`),
  login: async (email:string, password:string) => {
    const data = await post<any>('/auth/login', {email,password});
    if (data.access_token && typeof window!=='undefined') localStorage.setItem('access_token', data.access_token);
    return data;
  },
  register: async (email:string, password:string, name:string) => {
    const data = await post<any>('/auth/register', {email,password,name});
    if (data.access_token && typeof window!=='undefined') localStorage.setItem('access_token', data.access_token);
    return data;
  },
};
