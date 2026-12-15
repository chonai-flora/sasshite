import type { Ref } from 'react';
import type { Puzzle } from '../game/puzzles';
import { BEST_TITLE, shareTextOf, titleOf, totalChars, xPostUrlOf } from '../game/rules';
import type { Attempt } from '../game/rules';
import { Button } from '../shimana-ui/ui/button/Button';
import * as styles from './game.css';
import { FlowerMark, XLogo } from './marks';

export const Result = ({ number, puzzle, attempts, fresh, titleRef }: {
  number: number;
  puzzle: Puzzle;
  attempts: readonly Attempt[];
  fresh: boolean;
  titleRef: Ref<HTMLHeadingElement>;
}) => {
  const solved = attempts.some((attempt) => attempt.correct);
  const title = titleOf(attempts);
  const shareText = shareTextOf(number, attempts, location.origin);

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
        <Button asChild size="lg" className={styles.shareButton}>
          <a href={xPostUrlOf(shareText)} target="_blank" rel="noopener noreferrer" aria-label="Xで共有する"><XLogo />共有する</a>
        </Button>
      </div>
      <p className={styles.note}>次のお題は明日0時(日本時間)に出ます。</p>
    </section>
  );
};
