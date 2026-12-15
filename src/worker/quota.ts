import { DurableObject } from 'cloudflare:workers';

export const PLAY_REQUEST_LIMIT = 5;
const JST_OFFSET = 9 * 60 * 60 * 1000;

export const publicLimit = (value: string) => (/^\d{1,4}$/.test(value) ? Math.min(Number(value), 3000) : 0);

export const monthOf = (now: Date) => new Date(now.getTime() + JST_OFFSET).toISOString().slice(0, 7);

export type Reservation = 'allowed' | 'limit' | 'playLimit';

export class AiQuota extends DurableObject<Env> {
  reserve(playId: string, now = new Date()): Reservation {
    const limit = publicLimit(this.env.AI_PUBLIC_LIMIT);
    const month = monthOf(now);
    const { kv } = this.ctx.storage;
    return this.ctx.storage.transactionSync(() => {
      const usedKey = `used/${month}`;
      const playKey = `play/${month}/${playId}`;
      const used = kv.get<number>(usedKey) ?? 0;
      const played = kv.get<number>(playKey) ?? 0;
      if (used >= limit) return 'limit';
      if (played >= PLAY_REQUEST_LIMIT) return 'playLimit';
      kv.put(usedKey, used + 1);
      kv.put(playKey, played + 1);
      return 'allowed';
    });
  }

  remaining(now = new Date()) {
    const limit = publicLimit(this.env.AI_PUBLIC_LIMIT);
    const used = this.ctx.storage.kv.get<number>(`used/${monthOf(now)}`) ?? 0;
    return { limit, remaining: Math.max(limit - used, 0) };
  }
}
