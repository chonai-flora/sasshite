import type { Ref } from 'react';
import { ATTEMPT_LIMIT, isFinished } from '../game/rules';
import type { Attempt } from '../game/rules';
import * as styles from './game.css';
import { Encircle, Mark, Scribble } from './marks';

const sizeOf = (answer: string) => {
  if (answer.length <= 4) return styles.answerSize.short;
  if (answer.length <= 6) return styles.answerSize.middle;
  return answer.length <= 9 ? styles.answerSize.long : styles.answerSize.longest;
};

const Slots = ({ attempts, revealing }: { attempts: readonly Attempt[]; revealing: boolean }) => (
  <ol className={styles.slots} aria-label="推理の結果">
    {Array.from({ length: ATTEMPT_LIMIT }, (_, index) => {
      const attempt = attempts[index];
      const current = revealing ? index === attempts.length - 1 : index === attempts.length && !isFinished(attempts);
      // 答えを書き終える前に正誤が見えないよう、採点中の回には印を出さない。
      const marked = attempt && !(revealing && current);
      return (
        <li key={index} className={styles.slot[current ? 'current' : 'rest']}>
          {marked && <Mark correct={attempt.correct} />}
          <span className={styles.srOnly}>{attempt ? (attempt.correct ? '正解' : 'はずれ') : 'まだ'}</span>
        </li>
      );
    })}
  </ol>
);

const Answered = ({ attempt, fresh }: { attempt: Attempt; fresh: boolean }) => (
  <>
    <div className={styles.boardBody}>
      <p className={styles.quoted}>「{attempt.hint}」</p>
      <div className={styles.answerRow}>
        <p className={styles.answerFrame}>
          <span className={`${styles.answerText} ${sizeOf(attempt.answer)} ${fresh ? styles.writingIn : ''}`}>{attempt.answer}</span>
          {attempt.correct && <Encircle drawn={fresh} />}
        </p>
        {!attempt.correct && <span className={styles.answerCross}><Mark correct={false} drawn={fresh} /></span>}
        <span className={styles.srOnly}>{attempt.correct ? '正解' : 'はずれ'}</span>
      </div>
    </div>
    <div className={`${styles.boardFoot} ${fresh ? styles.afterAnswer : ''}`}>
      <p className={styles.thought}>{attempt.thought}</p>
      {attempt.alternatives.length > 0 && (
        <p className={styles.candidates}>ほかの候補: {attempt.alternatives.join('、')}</p>
      )}
    </div>
  </>
);

export const AnswerBoard = ({ attempts, sendingHint, fresh, revealing, boardRef }: {
  attempts: readonly Attempt[];
  sendingHint?: string;
  fresh: boolean;
  revealing: boolean;
  boardRef: Ref<HTMLElement>;
}) => {
  const latest = attempts.at(-1);
  return (
    <section className={styles.board[latest || sendingHint !== undefined ? 'used' : 'empty']} aria-labelledby="board-heading" ref={boardRef}>
      <div className={styles.boardHead}>
        <h2 className={styles.label} id="board-heading">AIの答え</h2>
        <Slots attempts={attempts} revealing={revealing} />
      </div>
      {sendingHint !== undefined ? (
        <div className={styles.boardBody}>
          <p className={styles.quoted}>「{sendingHint}」</p>
          <div className={styles.answerRow}><Scribble /></div>
        </div>
      ) : latest ? (
        <Answered key={attempts.length} attempt={latest} fresh={fresh} />
      ) : (
        <div className={styles.boardBody}>
          <p className={styles.boardEmpty}>AIはお題を知りません。説明だけを読んで、ここに答えを書きます。</p>
        </div>
      )}
    </section>
  );
};
