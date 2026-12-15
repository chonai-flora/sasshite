import type { Attempt } from '../game/rules';
import * as styles from './game.css';
import { Mark } from './marks';

export const AttemptList = ({ heading, attempts }: { heading: string; attempts: readonly Attempt[] }) => {
  if (attempts.length === 0) return null;
  return (
    <section aria-labelledby="attempts-heading">
      <h2 className={styles.sectionTitle} id="attempts-heading">{heading}</h2>
      <ol className={styles.attempts}>
        {attempts.map((attempt, index) => (
          <li key={index} className={styles.attempt}>
            <p className={styles.attemptHint}>「{attempt.hint}」</p>
            <p className={styles.attemptAnswer}>
              <span>{attempt.answer}</span>
              <span className={styles.attemptMark}><Mark correct={attempt.correct} /></span>
              <span className={styles.srOnly}>{attempt.correct ? '正解' : 'はずれ'}</span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
};
