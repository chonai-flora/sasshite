import { guessResponse, quotaResponse } from '../ai/protocol';
import type { GuessResponse, QuotaResponse } from '../ai/protocol';

type GuessBody = { playId: string; puzzle: number; hints: readonly string[]; wrongAnswers: readonly string[] };

export const postGuess = async (body: GuessBody): Promise<GuessResponse> => {
  try {
    const response = await fetch('/api/guess', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const parsed = guessResponse.safeParse(await response.json());
    return parsed.success ? parsed.data : { kind: 'unavailable', code: 'providerError' };
  } catch {
    return { kind: 'unavailable', code: 'providerError' };
  }
};

export const getQuota = async (): Promise<QuotaResponse | null> => {
  try {
    const response = await fetch('/api/quota');
    if (!response.ok) return null;
    const parsed = quotaResponse.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
};
