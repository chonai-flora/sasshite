import { useState } from 'react';
import type { Ref } from 'react';
import type { Puzzle } from '../game/puzzles';
import { BEST_TITLE, shareTextOf, titleOf, totalChars } from '../game/rules';
import type { Attempt } from '../game/rules';
import { Button } from '../shimana-ui/ui/button/Button';
import * as styles from './game.css';
import { FlowerMark } from './marks';

export const Result = ({ number, puzzle, attempts, fresh, titleRef }: {
  number: number;
  puzzle: Puzzle;
  attempts: readonly Attempt[];
  fresh: boolean;
  titleRef: Ref<HTMLHeadingElement>;
}) => {
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle');
  const solved = attempts.some((attempt) => attempt.correct);
  const title = titleOf(attempts);
  const shareText = shareTextOf(number, attempts, location.origin);

  const copy = () => {
    navigator.clipboard.writeText(shareText).then(() => setCopied('done'), () => setCopied('failed'));
  };

  return (
    <section className={`${styles.result} ${fresh ? styles.resultIn : ''}`} aria-labelledby="result-heading">
      <div className={styles.titleRow}>
        <div>
          <h2 className={`${styles.title} ${fresh ? styles.stampIn : ''}`} id="result-heading" ref={titleRef} tabIndex={-1}>{title}</h2>
          {!solved && <p className={styles.lead}>「{puzzle.answer.label}」は伝わりませんでした。</p>}
        </div>
        {title === BEST_TITLE.label && <FlowerMark drawn={fresh} />}
      </div>
      <dl className={styles.scores}>
        <div className={styles.score}>
          <dt className={styles.scoreName}>{solved ? '正解した回' : '挑戦した回数'}</dt>
          <dd className={styles.scoreValue}>{attempts.length}<span className={styles.scoreUnit}>{solved ? '回目' : '回'}</span></dd>
        </div>
        <div className={styles.score}>
          <dt className={styles.scoreName}>合計文字数</dt>
          <dd className={styles.scoreValue}>{totalChars(attempts)}<span className={styles.scoreUnit}>文字</span></dd>
        </div>
      </dl>
      <div className={styles.share}>
        <pre className={styles.shareText}>{shareText}</pre>
        <Button size="lg" fullWidth className={styles.submit} onClick={copy}>
          {copied === 'done' ? 'コピーしました' : '結果をコピーする'}
        </Button>
        <p className={styles.statusLine} role="status">
          {copied === 'failed' ? 'コピーできませんでした。上の文を選んでコピーしてください。' : ''}
        </p>
      </div>
      <p className={styles.note}>次のお題は明日0時(日本時間)に出ます。</p>
    </section>
  );
};
