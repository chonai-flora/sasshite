import type { Ref } from 'react';
import type { Puzzle } from '../game/puzzles';
import type { Violation } from '../game/rules';
import * as styles from './game.css';

export const PuzzleCard = ({ puzzle, heading, headingRef, violation }: {
  puzzle: Puzzle;
  heading: string;
  headingRef: Ref<HTMLHeadingElement>;
  violation?: Violation;
}) => {
  const { label } = puzzle.answer;
  const size = styles.topicWord[label.length <= 4 ? 'short' : 'long'];
  return (
    <section className={styles.monitor} aria-labelledby="puzzle-heading">
      <div className={styles.topic}>
      <h2 className={styles.topicLabel} id="puzzle-heading" ref={headingRef} tabIndex={-1}>{heading}</h2>
      <p className={violation?.kind === 'answer' ? `${size} ${styles.topicUsed}` : size}>{label}</p>
      <div className={styles.ng}>
        <h3 className={styles.ngLabel} id="ng-heading">NGワード</h3>
        <ul className={styles.ngList} aria-labelledby="ng-heading">
          {puzzle.ng.map((word) => (
            <li
              key={word.label}
              className={styles.ngWord[violation?.kind === 'ng' && violation.label === word.label ? 'used' : 'idle']}
            >
              {word.label}
            </li>
          ))}
        </ul>
      </div>
      <p className={styles.note}>お題もNGワードも使わずに説明してください。</p>
      </div>
    </section>
  );
};
