import { dateLabelOf, isFinished, otherPuzzleNumbers, puzzleOf, titleOf } from '../game/rules';
import type { Attempt } from '../game/rules';
import { Button } from '../shimana-ui/ui/button/Button';
import * as styles from './game.css';
import { loadRecord } from './storage';

const progressOf = (attempts: readonly Attempt[]) => {
  if (attempts.length === 0) return '未挑戦';
  return isFinished(attempts) ? titleOf(attempts) : '途中';
};

export const OtherPuzzles = ({ today, current, onSelect }: {
  today: number;
  current: number;
  onSelect: (number: number) => void;
}) => {
  const numbers = otherPuzzleNumbers(today, current);
  if (numbers.length === 0) return null;
  return (
    <section aria-labelledby="others-heading">
      <h2 className={styles.sectionTitle} id="others-heading">ほかの日のお題で遊ぶ</h2>
      <ul className={styles.otherList}>
        {numbers.map((number) => (
          <li key={number}>
            <Button variant="ghost" size="lg" fullWidth className={styles.other} onClick={() => onSelect(number)}>
              <span>#{number} {puzzleOf(number)?.answer.label}</span>
              <span className={styles.otherMeta}>
                {number === today ? '今日' : dateLabelOf(number)}・{progressOf(loadRecord(number).attempts)}
              </span>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
};
