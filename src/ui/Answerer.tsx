import * as styles from './answerer.css';

export type Mood = 'listening' | 'startled' | 'thinking' | 'answering' | 'correct' | 'wrong';

const SIGN = { listening: '', startled: 'NG', thinking: '？', answering: '！', correct: '', wrong: '' } as const satisfies Record<Mood, string>;

const Eyes = ({ mood, gaze }: { mood: Mood; gaze: number }) => {
  switch (mood) {
    case 'correct':
      return <path className={styles.line} d="M70 84q9-13 18 0M112 84q9-13 18 0" />;
    case 'wrong':
      return <path className={styles.line} d="M71 72l15 8-15 8M129 72l-15 8 15 8" />;
    case 'startled':
      return (
        <>
          <circle className={styles.white} cx="79" cy="84" r="11" /><circle className={styles.white} cx="121" cy="84" r="11" />
          <circle cx="79" cy="84" r="3.5" /><circle cx="121" cy="84" r="3.5" />
          <path className={styles.line} d="M64 69l12-4M136 69l-12-4" />
        </>
      );
    case 'thinking':
      return (
        <>
          <g className={styles.pondering}><ellipse cx="83" cy="81" rx="6" ry="8" /><ellipse cx="125" cy="81" rx="6" ry="8" /></g>
          <path className={styles.line} d="M68 69q8-5 16-2M114 66q9-3 17 2" />
        </>
      );
    case 'answering':
      return (
        <>
          <ellipse cx="79" cy="84" rx="6.5" ry="9" /><ellipse cx="121" cy="84" rx="6.5" ry="9" />
          <path className={styles.line} d="M66 66l20 4M134 66l-20 4" />
        </>
      );
    case 'listening':
      return (
        <g transform={`translate(${gaze * 14 - 7} 4)`}>
          <g className={styles.blink}><ellipse cx="79" cy="82" rx="6" ry="8" /><ellipse cx="121" cy="82" rx="6" ry="8" /></g>
        </g>
      );
    default: {
      const exhaustive: never = mood;
      return exhaustive;
    }
  }
};

// 表情は状態の言い換えで、文字でも同じことを伝えているため読み上げから外す。gazeは入力の進み具合(0〜1)。
export const Answerer = ({ mood, gaze }: { mood: Mood; gaze: number }) => (
  <svg className={styles.figure} viewBox="0 0 200 124" aria-hidden="true">
    <g className={styles.body[mood]}>
      <g className={styles.sign[SIGN[mood] === '' && mood === 'listening' ? 'down' : 'up']}>
        <path className={styles.stick} d="M100 46V22" />
        <circle className={styles.plate} cx="100" cy="17" r="17" />
        {SIGN[mood] !== '' && <text className={styles.signText[mood === 'startled' ? 'small' : 'large']} x="100" y="17">{SIGN[mood]}</text>}
        {mood === 'correct' && <circle className={styles.pen} cx="100" cy="17" r="9" />}
        {mood === 'wrong' && <path className={styles.pen} d="M93 10l14 14M107 10L93 24" />}
      </g>
      <path className={styles.face} d="M46 124V92c0-32 22-52 54-52s54 20 54 52v32z" />
      <path className={styles.hat} d="M74 34h52l4 20H70z" />
      <path className={styles.hatBand} d="M71.4 47h57.2l1.4 7H70z" />
      <path className={styles.hat} d="M58 53h84v7H58z" />
      <Eyes mood={mood} gaze={gaze} />
      {mood === 'wrong' && <path className={styles.sweat} d="M144 62c6 8 8 11 8 15a8 8 0 0 1-16 0c0-4 2-7 8-15z" />}
    </g>
  </svg>
);

export const Hands = () => (
  <>
    <span className={styles.hand.left} aria-hidden="true" />
    <span className={styles.hand.right} aria-hidden="true" />
  </>
);
