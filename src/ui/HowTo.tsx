import { ATTEMPT_LIMIT } from '../game/rules';
import * as styles from './game.css';

export const HowTo = () => (
  <section className={styles.section} id="howto" aria-labelledby="howto-heading">
    <h2 className={styles.sectionTitle} id="howto-heading">遊び方</h2>
    <ul className={styles.rules}>
      <li>説明を読んだAIがお題を答えたら正解です。{ATTEMPT_LIMIT}回まで挑戦できます。</li>
      <li>お題とNGワードは、ひらがな、カタカナ、ローマ字、英語で書いても使ったことになります。</li>
    </ul>
    <h3 className={styles.label}>説明の例(お題が「消しゴム」のとき)</h3>
    <dl className={styles.examples}>
      <div>
        <dt className={styles.exampleTerm}>良い例「書き間違えたときにこする」</dt>
        <dd className={styles.exampleText}>短くて、ほかのものに当てはまりにくい</dd>
      </div>
      <div>
        <dt className={styles.exampleTerm}>惜しい例「白くて四角い」</dt>
        <dd className={styles.exampleText}>当てはまるものが多い</dd>
      </div>
    </dl>
  </section>
);
