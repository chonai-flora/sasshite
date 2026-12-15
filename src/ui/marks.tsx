import * as styles from './marks.css';

const CIRCLE = 'M58 5C26 0 5 20 5 49c0 29 20 46 47 46 28 0 44-20 43-47C94 22 74 5 42 9';
const CROSS = ['M13 15c25 22 50 46 75 70', 'M86 12C62 37 37 63 12 89'] as const;

const PETALS = 9;
const petalPoint = (index: number, radius: number) => {
  const angle = (index / PETALS) * Math.PI * 2 - Math.PI / 2;
  return `${(50 + Math.cos(angle) * radius).toFixed(1)} ${(50 + Math.sin(angle) * radius).toFixed(1)}`;
};
const FLOWER = `M${petalPoint(0, 33)}${Array.from({ length: PETALS }, (_, index) =>
  `Q${petalPoint(index + 0.5, 60)} ${petalPoint(index + 1, 33)}`).join('')}`;
const SWIRL = 'M50 50c5-5 10 3 4 8-9 7-20-2-17-13 4-15 25-17 33-3 7 14-3 31-20 31-18 0-29-16-25-33';

export const Mark = ({ correct, drawn = false }: { correct: boolean; drawn?: boolean }) => (
  <svg className={styles.mark} viewBox="0 0 100 100" aria-hidden="true">
    {(correct ? [CIRCLE] : CROSS).map((d, index) => (
      <path key={d} className={drawn ? styles.drawn[index === 0 ? 'first' : 'second'] : styles.pen} d={d} />
    ))}
  </svg>
);

// 答えを丸で囲む。語の長さに合わせて縦横比を変えるので、線の太さは拡大の影響を受けないようにする。
export const Encircle = ({ drawn }: { drawn: boolean }) => (
  <svg className={styles.encircle} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path className={drawn ? styles.drawn.circle : styles.pen} d={CIRCLE} />
  </svg>
);

export const FlowerMark = ({ drawn }: { drawn: boolean }) => (
  <svg className={styles.flower} viewBox="0 0 100 100" aria-hidden="true">
    <path className={drawn ? styles.drawn.swirl : styles.pen} d={SWIRL} />
    <path className={drawn ? styles.drawn.petals : styles.pen} d={FLOWER} />
  </svg>
);

const X_LOGO = 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z';
export const XLogo = () => (
  <svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d={X_LOGO} />
  </svg>
);

export const Scribble = () => (
  <svg className={styles.scribble} viewBox="0 0 160 40" aria-hidden="true">
    <path
      className={styles.writing}
      d="M6 24c8-18 18-18 17-3s-9 13-4 0 20-16 19 0-8 12-3 0 21-15 20 1-9 11-3-1 20-14 20 1-8 11-3 0 21-15 20 0-8 12-2 1 19-14 21 0c1 7 8 6 18-1"
      pathLength={1}
    />
  </svg>
);
