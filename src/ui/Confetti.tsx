import * as styles from './confetti.css';

export const Confetti = () => (
  <div className={styles.field} aria-hidden="true">
    {styles.pieces.map((piece) => <span key={piece} className={piece} />)}
  </div>
);
