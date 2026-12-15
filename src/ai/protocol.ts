import * as z from 'zod';
import { ANSWER_LIMIT, ATTEMPT_LIMIT, HINT_LIMIT, charCount } from '../game/rules';

const hint = z.string().trim().min(1).refine((value) => charCount(value) <= HINT_LIMIT);
const answerText = z.string().trim().min(1).max(ANSWER_LIMIT);
const ALTERNATIVE_LIMIT = 2;
const THOUGHT_LIMIT = 40;

export const guessRequest = z.strictObject({
  playId: z.uuidv4().transform((id) => id.toLowerCase()),
  puzzle: z.int().min(1).max(100_000),
  hints: z.array(hint).min(1).max(ATTEMPT_LIMIT),
  wrongAnswers: z.array(answerText).max(ATTEMPT_LIMIT - 1),
}).refine((input) => input.wrongAnswers.length === input.hints.length - 1);

export const modelGuess = z.object({
  answer: answerText,
  alternatives: z.array(answerText).max(ALTERNATIVE_LIMIT),
  thought: z.string().trim().min(1).refine((value) => charCount(value) <= THOUGHT_LIMIT),
});

const clipThought = (text: string) => {
  const chars = [...text.trim()];
  return chars.length <= THOUGHT_LIMIT ? chars.join('') : `${chars.slice(0, THOUGHT_LIMIT - 1).join('')}…`;
};

// 飾りの項目の違反で推理ごと捨てると枠が無駄になるため、answer以外は収まる形に直してから検証する。
export const modelOutput = z.object({
  answer: z.string(),
  alternatives: z.array(z.unknown()).catch([]),
  thought: z.string(),
}).transform(({ answer, alternatives, thought }) => ({
  answer,
  alternatives: alternatives.flatMap((value) => {
    const parsed = answerText.safeParse(value);
    return parsed.success ? [parsed.data] : [];
  }).slice(0, ALTERNATIVE_LIMIT),
  thought: clipThought(thought),
})).pipe(modelGuess);

const unavailableCode = z.enum([
  'disabled', 'limit', 'playLimit', 'timeout', 'providerBusy', 'providerError',
  'invalidOutput', 'quotaError', 'invalidRequest', 'ngWord',
]);

export const guessResponse = z.discriminatedUnion('kind', [
  modelGuess.extend({ kind: z.literal('guess'), correct: z.boolean() }),
  z.strictObject({ kind: z.literal('unavailable'), code: unavailableCode }),
]);

export const quotaResponse = z.strictObject({ limit: z.int().min(0), remaining: z.int().min(0) });

export type GuessRequest = z.output<typeof guessRequest>;
export type ModelGuess = z.output<typeof modelGuess>;
export type GuessResponse = z.output<typeof guessResponse>;
export type QuotaResponse = z.output<typeof quotaResponse>;
export type UnavailableCode = z.output<typeof unavailableCode>;

export const unavailableMessages = {
  disabled: 'AIの推理を休止しています。',
  limit: '今月のAIの推理回数を使い切りました。来月またどうぞ。',
  playLimit: 'このお題で送れる回数を超えました。',
  timeout: '時間内にAIの答えが届きませんでした。もう一度送ってください。',
  providerBusy: 'AIが混み合っています。少し待ってから送ってください。',
  providerError: 'AIに接続できませんでした。もう一度送ってください。',
  invalidOutput: 'AIの答えを読み取れませんでした。もう一度送ってください。',
  quotaError: 'AIの推理回数を確認できませんでした。',
  invalidRequest: '送信内容を読み取れませんでした。',
  ngWord: 'お題かNGワードが含まれています。',
} as const satisfies Record<UnavailableCode, string>;
