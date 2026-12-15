import { useEffect, useState } from 'react';
import type { UnavailableCode } from '../ai/protocol';
import { isFinished } from '../game/rules';
import { postGuess } from './api';
import { loadRecord, saveRecord } from './storage';
import type { PlayRecord } from './storage';
import { type } from '../theme/sasshite';

export type SendStatus = { kind: 'idle' } | { kind: 'sending' } | { kind: 'failed'; code: UnavailableCode };

// 答えを書く動きの途中で書体が切り替わらないよう、先に読み込む。遅い回線では待ちすぎない。
const loadAnswerFont = (answer: string) => Promise.race([
  document.fonts.load(`1rem ${type.marker}`, answer).catch(() => []),
  new Promise((resolve) => setTimeout(resolve, 800)),
]);

export const useDailyGame = (puzzle: number, onSent: () => void) => {
  const [record, setRecord] = useState<PlayRecord>(() => loadRecord(puzzle));
  const [status, setStatus] = useState<SendStatus>({ kind: 'idle' });

  useEffect(() => saveRecord(puzzle, record), [puzzle, record]);

  const submit = async (hint: string) => {
    if (status.kind === 'sending' || isFinished(record.attempts)) return false;
    setStatus({ kind: 'sending' });
    const result = await postGuess({
      playId: record.playId,
      puzzle,
      hints: [...record.attempts.map((attempt) => attempt.hint), hint],
      wrongAnswers: record.attempts.map((attempt) => attempt.answer),
    });
    onSent();
    if (result.kind === 'unavailable') {
      setStatus({ kind: 'failed', code: result.code });
      return false;
    }
    const { answer, alternatives, thought, correct } = result;
    await loadAnswerFont(answer);
    setRecord((current) => ({
      ...current,
      attempts: [...current.attempts, { hint, answer, alternatives, thought, correct }],
    }));
    setStatus({ kind: 'idle' });
    return true;
  };

  return { attempts: record.attempts, status, submit };
};
