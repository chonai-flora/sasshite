import { useRef, useState } from 'react';
import type { Ref } from 'react';
import { flushSync } from 'react-dom';
import { HINT_LIMIT, charCount, dateLabelOf, findViolation, isFinished } from '../game/rules';
import type { Puzzle } from '../game/puzzles';
import { Button } from '../shimana-ui/ui/button/Button';
import { AnswerBoard } from './AnswerBoard';
import { AttemptList } from './AttemptList';
import type { Mood } from './Answerer';
import * as styles from './game.css';
import { HintForm } from './HintForm';
import { HowTo } from './HowTo';
import { OtherPuzzles } from './OtherPuzzles';
import { PuzzleCard } from './PuzzleCard';
import { Result } from './Result';
import { useDailyGame } from './useDailyGame';

// フリップを出して○×を付け終えるまでの時間。marks.css.tsのcircleの終わりに合わせる。
const REVEAL_MS = 1300;

const waitForReveal = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  ? Promise.resolve()
  : new Promise((resolve) => setTimeout(resolve, REVEAL_MS));

export const Game = ({ number, today, puzzle, headingRef, quotaEmpty, onSent, onSelect }: {
  number: number;
  today: number;
  puzzle: Puzzle;
  headingRef: Ref<HTMLHeadingElement>;
  quotaEmpty: boolean;
  onSent: () => void;
  onSelect: (number: number) => void;
}) => {
  const { attempts, status, submit } = useDailyGame(number, onSent);
  const [hint, setHint] = useState('');
  // 再訪で復元した記録は、採点の動きを付けずに出す。
  const [fresh, setFresh] = useState(false);
  // 採点が終わるまで入力欄を残す。先に結果へ切り替えると、○×より前に正解だと分かってしまう。
  const [revealing, setRevealing] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const finished = isFinished(attempts) && !revealing;
  const violation = finished ? undefined : findViolation(hint, puzzle);
  const latest = attempts.at(-1);

  const moodOf = (): Mood => {
    if (status.kind === 'sending') return 'thinking';
    if (revealing) return 'answering';
    if (violation) return 'startled';
    if (latest && (finished || hint === '')) return latest.correct ? 'correct' : 'wrong';
    return 'listening';
  };

  const handleSubmit = async () => {
    boardRef.current?.scrollIntoView({ block: 'nearest' });
    if (!await submit(hint.trim())) return;
    setFresh(true);
    setRevealing(true);
    await waitForReveal();
    flushSync(() => {
      setHint('');
      setRevealing(false);
    });
    boardRef.current?.scrollIntoView({ block: 'nearest' });
    // 終わると入力欄ごと消えるため、行き場を失うフォーカスを称号へ移す。
    titleRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <PuzzleCard
        puzzle={puzzle}
        heading={number === today ? '今日のお題' : `${dateLabelOf(number)}のお題`}
        headingRef={headingRef}
        violation={violation}
      />
      <AnswerBoard
        attempts={attempts}
        sendingHint={status.kind === 'sending' ? hint.trim() : undefined}
        mood={moodOf()}
        gaze={Math.min(charCount(hint) / HINT_LIMIT, 1)}
        fresh={fresh}
        revealing={revealing}
        boardRef={boardRef}
      />
      <p className={styles.srOnly} role="status">
        {status.kind === 'sending' && 'AIが考えています。'}
        {fresh && status.kind === 'idle' && latest && `AIの答えは「${latest.answer}」。${latest.correct ? '正解' : 'はずれ'}。`}
      </p>
      <div className={styles.desk}>
        <div className={styles.inner}>
          {finished ? (
            <Result number={number} puzzle={puzzle} attempts={attempts} fresh={fresh} titleRef={titleRef} />
          ) : (
            <HintForm
              hint={hint}
              onChange={setHint}
              violation={violation}
              round={revealing ? attempts.length : attempts.length + 1}
              status={status}
              revealing={revealing}
              quotaEmpty={quotaEmpty}
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>
      <div className={styles.floor}>
        {finished ? (
          <>
            {attempts.length > 1 && <AttemptList heading="各回の記録" attempts={attempts} />}
            <OtherPuzzles today={today} current={number} onSelect={onSelect} />
          </>
        ) : (
          <>
            {!revealing && <AttemptList heading="これまでの説明" attempts={attempts.slice(0, -1)} />}
            {/* 推理中に切り替えると、枠だけ使って答えが記録されないため止める。 */}
            {number !== today && (
              <Button
                variant="outline"
                size="lg"
                className={styles.back}
                disabled={status.kind === 'sending' || revealing}
                onClick={() => onSelect(today)}
              >
                今日のお題に戻る
              </Button>
            )}
          </>
        )}
        <HowTo />
      </div>
    </>
  );
};
