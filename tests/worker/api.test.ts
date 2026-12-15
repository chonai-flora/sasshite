/// <reference types="@cloudflare/vitest-plugin/types" />
import { runInDurableObject } from 'cloudflare:test';
import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const ENDPOINT = 'https://api.ai.sakura.ad.jp/v1/chat/completions';
const upstream = vi.fn<typeof fetch>();
const quotaStub = () => env.AI_QUOTA.getByName('sasshite-public');

const send = (fields: Record<string, unknown> = {}, playId: string = crypto.randomUUID()) =>
  exports.default.fetch('http://example.com/api/guess', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ playId, puzzle: 1, hints: ['白雪姫が毒入りのを食べた'], wrongAnswers: [], ...fields }),
  });

const mockModel = (content: unknown) => {
  upstream.mockImplementationOnce(async (url, init) => {
    expect(url).toBe(ENDPOINT);
    expect(init?.method).toBe('POST');
    // Workersは既定でredirect: 'error'を受け付けず、送信前に例外になる。
    expect(init?.redirect).toBe('manual');
    return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(content) } }] });
  });
};

beforeEach(async () => {
  upstream.mockReset().mockRejectedValue(new Error('unexpected upstream call'));
  vi.stubGlobal('fetch', upstream);
  await runInDurableObject(quotaStub(), async (_instance, ctx) => {
    await ctx.storage.deleteAll();
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it('AIの答えをルールで判定して返す', async () => {
  mockModel({ answer: '林檎', alternatives: ['毒'], thought: '白雪姫ならあれ' });
  const response = await send();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    kind: 'guess', answer: '林檎', alternatives: ['毒'], thought: '白雪姫ならあれ', correct: true,
  });
});

it('AIには説明と外れた答えだけを送り、お題とNGワードは送らない', async () => {
  mockModel({ answer: 'トマト', alternatives: [], thought: '赤い野菜かな' });
  await send({ hints: ['ニュートン', '白雪姫'], wrongAnswers: ['重力'] });
  const body = String(upstream.mock.calls[0]?.[1]?.body);
  expect(body).toContain('ニュートン');
  expect(body).toContain('重力');
  for (const word of ['りんご', '林檎', '青森', '果物']) expect(body).not.toContain(word);
});

it('NGワードを含む説明は、過去の説明でも拒否し、枠を使わない', async () => {
  for (const hints of [['赤い果実'], ['ニュートン', 'a-o-m-o-r-i']]) {
    const response = await send({ hints, wrongAnswers: hints.slice(1).map(() => '梨') });
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ kind: 'unavailable', code: 'ngWord' });
  }
  expect(upstream).not.toHaveBeenCalled();
  expect(await quotaStub().remaining()).toEqual({ limit: 2, remaining: 2 });
});

it('不正な入力と未来のお題は拒否する', async () => {
  for (const fields of [
    { hints: [' '] }, { hints: ['あ'.repeat(31)] }, { hints: ['a', 'b'], wrongAnswers: [] },
    { puzzle: 9999 }, { extra: true },
  ]) {
    expect((await send(fields)).status).toBe(400);
  }
  const crossSite = await exports.default.fetch('http://example.com/api/guess', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
    body: '{}',
  });
  expect(crossSite.status).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
});

it('月の上限に達したらAIを呼ばない', async () => {
  mockModel({ answer: '梨', thought: 'たぶん' });
  mockModel({ answer: '梨', thought: 'たぶん' });
  const results = await Promise.all([send(), send(), send()].map(async (response) => (await response).status));
  expect([...results].sort()).toEqual([200, 200, 429]);
  expect(upstream).toHaveBeenCalledTimes(2);
  expect(await quotaStub().remaining()).toEqual({ limit: 2, remaining: 0 });
});

it('1プレイの回数を超えたら断る', async () => {
  const id = crypto.randomUUID();
  await runInDurableObject(quotaStub(), async (_instance, ctx) => {
    const month = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 7);
    ctx.storage.kv.put(`play/${month}/${id}`, 5);
  });
  const response = await send({}, id);
  expect(await response.json()).toEqual({ kind: 'unavailable', code: 'playLimit' });
});

it('AIの出力が形式に合わなければinvalidOutputにする', async () => {
  mockModel({ answer: 'あ'.repeat(30), thought: '長すぎる' });
  const response = await send();
  expect(response.status).toBe(502);
  expect(await response.json()).toEqual({ kind: 'unavailable', code: 'invalidOutput' });
});

it('独り言と候補の違反は切り詰め、答えを生かす', async () => {
  mockModel({ answer: 'りんご', alternatives: ['あ'.repeat(30), '梨', 1, '桃', '柿'], thought: '🍎'.repeat(50) });
  const response = await send();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    kind: 'guess', answer: 'りんご', alternatives: ['梨', '桃'], thought: `${'🍎'.repeat(39)}…`, correct: true,
  });
});

it('AIの混雑はproviderBusyにする', async () => {
  upstream.mockResolvedValueOnce(new Response('busy', { status: 429 }));
  expect(await (await send()).json()).toEqual({ kind: 'unavailable', code: 'providerBusy' });
});

it('残り回数を返す', async () => {
  const response = await exports.default.fetch('http://example.com/api/quota');
  expect(await response.json()).toEqual({ limit: 2, remaining: 2 });
});
