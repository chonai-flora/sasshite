import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { dateLabelOf, puzzleNumberAt, puzzleOf } from '../game/rules';
import { Game } from './Game';
import * as styles from './game.css';
import { useQuota } from './useQuota';
import type { QuotaState } from './useQuota';

const quotaText = (quota: QuotaState) => {
  switch (quota.kind) {
    case 'loading':
      return '今月のAIの推理回数を確認しています。';
    case 'unknown':
      return '今月のAIの推理回数を確認できませんでした。';
    case 'ready':
      return `今月のAIの推理 残り${quota.value.remaining.toLocaleString('ja-JP')}回/${quota.value.limit.toLocaleString('ja-JP')}回`;
    default: {
      const exhaustive: never = quota;
      return exhaustive;
    }
  }
};

export const App = () => {
  const [today] = useState(() => puzzleNumberAt(new Date()));
  const [number, setNumber] = useState(today);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const puzzle = puzzleOf(number);
  const { quota, refresh } = useQuota();
  if (!puzzle) return null;

  const select = (next: number) => {
    // 切り替え後の見出しへフォーカスを移すため、先に描画を終わらせる。
    flushSync(() => setNumber(next));
    window.scrollTo(0, 0);
    headingRef.current?.focus({ preventScroll: true });
  };

  return (
    <main className={styles.page}>
      <header className={styles.monitorTop}>
        <div className={styles.header}>
        <h1 className={styles.logo}>察して！</h1>
        <p className={styles.meta}>#{number} {dateLabelOf(number)}</p>
        <a className={styles.helpLink} href="#howto">遊び方</a>
        </div>
      </header>
      <Game
        key={number}
        number={number}
        today={today}
        puzzle={puzzle}
        headingRef={headingRef}
        quotaEmpty={quota.kind === 'ready' && quota.value.remaining === 0}
        onSent={refresh}
        onSelect={select}
      />
      <footer className={styles.footerBand}>
        <div className={styles.footer}>
        <p className={styles.note}>{quotaText(quota)}</p>
        <p className={styles.note}>
          推理はさくらのAI Engine(gpt-oss-120b)が行います。AIに渡すのは説明と外れた答えだけで、お題は伝えていません。正解かどうかはゲームのルールで判定します。
        </p>
        </div>
      </footer>
    </main>
  );
};
