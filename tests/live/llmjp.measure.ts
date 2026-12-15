import { modelOutput } from '../../src/ai/protocol';
import { isCorrect, puzzleOf } from '../../src/game/rules';
import { INSTRUCTIONS } from '../../src/worker/sakura';

// 記事用の追加計測。bun --env-file=.dev.vars tests/live/llmjp.measure.ts で実行し、10リクエストを消費する。
// llm-jpにsystemの指示が届いているかを入力トークン数で確かめ、指示をuserに移した場合の出力を見る。
const token = process.env.SAKURA_AI_TOKEN?.trim();
if (!token) throw new Error('SAKURA_AI_TOKENが必要です');

const ask = async (model: string, hint: string, place: 'system' | 'user') => {
  const input = JSON.stringify({ hints: [hint], wrongAnswers: [] });
  const start = performance.now();
  const response = await fetch('https://api.ai.sakura.ad.jp/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({
      model,
      messages: place === 'system'
        ? [{ role: 'system', content: INSTRUCTIONS }, { role: 'user', content: input }]
        : [{ role: 'user', content: `${INSTRUCTIONS}\n\n${input}` }],
      response_format: { type: 'json_object' }, reasoning_effort: 'low', max_tokens: 1024, temperature: 0.4,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  const body = JSON.parse(await response.text());
  return { model, hint, place, ms: Math.round(performance.now() - start), status: response.status, promptTokens: body.usage?.prompt_tokens, content: String(body.choices?.[0]?.message?.content) };
};

const parse = (content: string) => {
  try {
    return modelOutput.safeParse(JSON.parse(content));
  } catch {
    return undefined;
  }
};

const rows: unknown[] = [
  await ask('gpt-oss-120b', '丸くて甘い', 'system'),
  await ask('llm-jp-3.1-8x13b-instruct4', '丸くて甘い', 'system'),
];
for (const [number, hint] of [
  [1, '白雪姫が毒入りのを食べた'], [1, '丸くて甘い'], [2, '入ると出られなくなる机'], [2, '四角くて暖かい'],
  [8, 'たまやと叫びながら見上げる'], [8, '大きくて音がする'], [14, 'コンビニ弁当を渡す前に店員が使う'], [14, '四角くて便利な機械'],
] as const) {
  const row = await ask('llm-jp-3.1-8x13b-instruct4', hint, 'user');
  const parsed = parse(row.content);
  const puzzle = puzzleOf(number);
  rows.push({ ...row, puzzle: puzzle?.answer.label, valid: parsed?.success ?? false, correct: parsed?.success && puzzle ? isCorrect(parsed.data.answer, puzzle) : undefined });
}
console.log(JSON.stringify(rows, null, 2));
