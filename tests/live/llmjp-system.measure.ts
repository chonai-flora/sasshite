import { INSTRUCTIONS } from '../../src/worker/sakura';

// 記事用の追加計測。3リクエスト。llm-jpでsystemの指示が入力に入らない原因が、reasoning_effortやresponse_formatの指定かを切り分ける。
const token = process.env.SAKURA_AI_TOKEN?.trim();
if (!token) throw new Error('SAKURA_AI_TOKENが必要です');
const user = { role: 'user', content: JSON.stringify({ hints: ['丸くて甘い'], wrongAnswers: [] }) };
const system = { role: 'system', content: INSTRUCTIONS };
const rows = [];
for (const [name, messages, extra] of [
  ['systemあり、最小の指定', [system, user], {}],
  ['systemなし、最小の指定', [user], {}],
  ['systemあり、json_objectだけ', [system, user], { response_format: { type: 'json_object' } }],
] as const) {
  const response = await fetch('https://api.ai.sakura.ad.jp/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    body: JSON.stringify({ model: 'llm-jp-3.1-8x13b-instruct4', messages, max_tokens: 1024, temperature: 0.4, ...extra }),
    signal: AbortSignal.timeout(30_000),
  });
  const body = JSON.parse(await response.text());
  rows.push({ name, status: response.status, promptTokens: body.usage?.prompt_tokens, content: body.choices?.[0]?.message?.content });
}
console.log(JSON.stringify(rows, null, 2));
