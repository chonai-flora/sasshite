import * as z from 'zod';
import { ATTEMPT_LIMIT } from '../game/rules';
import type { Attempt } from '../game/rules';

const record = z.object({
  playId: z.uuidv4(),
  attempts: z.array(z.object({
    hint: z.string(),
    answer: z.string(),
    alternatives: z.array(z.string()),
    thought: z.string(),
    correct: z.boolean(),
  })).max(ATTEMPT_LIMIT),
});

export type PlayRecord = { playId: string; attempts: readonly Attempt[] };

const keyOf = (puzzle: number) => `sasshite:v1:${puzzle}`;

export const loadRecord = (puzzle: number): PlayRecord => {
  try {
    const raw = localStorage.getItem(keyOf(puzzle));
    const parsed = record.safeParse(raw === null ? null : JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // 保存領域が使えない、または壊れている場合は新しいプレイとして始める。
  }
  return { playId: crypto.randomUUID(), attempts: [] };
};

export const saveRecord = (puzzle: number, value: PlayRecord) => {
  try {
    localStorage.setItem(keyOf(puzzle), JSON.stringify(value));
  } catch {
    // 保存できなくても、このタブの中では遊び続けられる。
  }
};
