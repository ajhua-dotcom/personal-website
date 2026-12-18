// Persistent counter for resume clicks, stored in Upstash Redis via its REST API.
// Accepts either the Vercel Marketplace env names (KV_REST_API_*) or Upstash's own.
// Without credentials (local dev) it falls back to an in-memory count that resets on restart.

const KEY = 'resume:clicks';

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

let memoryCount = 0;

async function redis(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(url!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Redis ${command[0]} failed: ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

export const counterIsPersistent = Boolean(url && token);

export async function incrementResumeClicks(): Promise<number> {
  if (!counterIsPersistent) return ++memoryCount;
  return Number(await redis(['INCR', KEY]));
}

export async function getResumeClicks(): Promise<number> {
  if (!counterIsPersistent) return memoryCount;
  return Number((await redis(['GET', KEY])) ?? 0);
}
