import { guessRequest } from '../ai/protocol';
import type { GuessRequest, GuessResponse, ModelGuess, QuotaResponse } from '../ai/protocol';
import type { Puzzle } from '../game/puzzles';
import { findViolation, isCorrect, puzzleNumberAt, puzzleOf } from '../game/rules';
import { readJson } from './json';
import { publicLimit } from './quota';
import { askSakura, SAKURA_MODEL } from './sakura';
import type { AskResult } from './sakura';
export { AiQuota } from './quota';

type WorkerEnv = Env & { SAKURA_AI_TOKEN?: string };

const QUOTA_NAME = 'sasshite-public';
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

const json = (payload: GuessResponse | QuotaResponse, status = 200) =>
  Response.json(payload, { status, headers: { 'cache-control': 'no-store' } });

const unavailable = (code: Extract<GuessResponse, { kind: 'unavailable' }>['code'], status: number) =>
  json({ kind: 'unavailable', code }, status);

const timeoutMs = (value: string) => {
  const ms = Number(value);
  return Number.isInteger(ms) && ms >= 500 && ms <= 30_000 ? ms : 8000;
};

// ローカル確認用。最新の説明に「試験用」を含むと正解を返す。
const fixtureGuess = (input: GuessRequest, puzzle: Puzzle): ModelGuess => input.hints.at(-1)?.includes('試験用')
  ? { answer: puzzle.answer.label, alternatives: ['試験用の候補'], thought: 'これは分かった、あれでしょ' }
  : { answer: 'てすと', alternatives: [], thought: 'うーん、まだ絞りきれない' };

const isSameOrigin = (request: Request, url: URL) => {
  const origin = request.headers.get('origin');
  return (origin === null || origin === url.origin) && request.headers.get('sec-fetch-site') !== 'cross-site';
};

const parseInput = async (request: Request): Promise<GuessRequest | null> => {
  if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') return null;
  try {
    return guessRequest.parse(await readJson(request.body, 4096));
  } catch {
    return null;
  }
};

const guess = async (request: Request, env: WorkerEnv, url: URL): Promise<Response> => {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });
  if (!isSameOrigin(request, url)) return unavailable('invalidRequest', 400);
  const input = await parseInput(request);
  if (input === null || input.puzzle > puzzleNumberAt(new Date())) return unavailable('invalidRequest', 400);
  const puzzle = puzzleOf(input.puzzle);
  if (!puzzle) return unavailable('invalidRequest', 400);
  if (input.hints.some((hint) => findViolation(hint, puzzle))) return unavailable('ngWord', 400);

  const fixture = env.AI_MODE === 'fixture' && LOCAL_HOSTS.includes(url.hostname);
  const token = env.SAKURA_AI_TOKEN?.trim() ?? '';
  if (!fixture && (env.AI_MODE !== 'sakura' || token === '')) return unavailable('disabled', 503);
  if (publicLimit(env.AI_PUBLIC_LIMIT) === 0) return unavailable('limit', 429);

  try {
    const reserved = await env.AI_QUOTA.getByName(QUOTA_NAME).reserve(input.playId);
    if (reserved !== 'allowed') return unavailable(reserved, 429);
  } catch {
    console.warn({ event: 'aiQuota', outcome: 'storageError' });
    return unavailable('quotaError', 503);
  }

  const start = performance.now();
  const result: AskResult = fixture
    ? { kind: 'guess', guess: fixtureGuess(input, puzzle) }
    : await askSakura(input.hints, input.wrongAnswers, token, AbortSignal.timeout(timeoutMs(env.AI_TIMEOUT_MS)));
  if (!fixture) {
    console.info({
      event: 'aiGuess', model: SAKURA_MODEL, elapsedMs: Math.round(performance.now() - start), outcome: result.kind,
      ...(result.kind === 'unavailable' ? { code: result.code } : { correct: isCorrect(result.guess.answer, puzzle) }),
    });
  }
  if (result.kind === 'unavailable') return unavailable(result.code, 502);
  return json({ kind: 'guess', ...result.guess, correct: isCorrect(result.guess.answer, puzzle) });
};

const quota = async (request: Request, env: WorkerEnv) => {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { allow: 'GET' } });
  try {
    return json(await env.AI_QUOTA.getByName(QUOTA_NAME).remaining());
  } catch {
    return new Response(null, { status: 503 });
  }
};

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/guess') return guess(request, env, url);
    if (url.pathname === '/api/quota') return quota(request, env);
    if (url.pathname.startsWith('/api/')) return new Response(null, { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<WorkerEnv>;
