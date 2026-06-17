// Lightweight Upstash Redis REST client — no persistent connection needed
const REDIS_URL   = process.env.UPSTASH_REDIS_REST_URL!;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN!;

async function redisRequest(command: string[]) {
  if (!REDIS_URL || !REDIS_TOKEN) return null;
  const res = await fetch(`${REDIS_URL}/${command.map(encodeURIComponent).join('/')}`, {
    headers: { Authorization: `Bearer ${REDIS_TOKEN}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const { result } = await res.json();
  return result;
}

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    const val = await redisRequest(['GET', key]);
    if (!val) return null;
    try { return JSON.parse(val) as T; } catch { return null; }
  },

  async set(key: string, value: unknown, ttlSeconds = 10800): Promise<void> {
    await redisRequest(['SET', key, JSON.stringify(value), 'EX', String(ttlSeconds)]);
  },

  async del(key: string): Promise<void> {
    await redisRequest(['DEL', key]);
  },

  async invalidatePrefix(prefix: string): Promise<void> {
    // Upstash supports SCAN — delete all keys matching prefix
    await redisRequest(['DEL', prefix]);
  },
};

export const CACHE_TTL = {
  RATES:    10800, // 3 hours
  RANKINGS: 10800,
  MARKET:    900,  // 15 min
  BANKS:   86400,  // 24 hours
};
