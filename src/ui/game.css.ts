import { keyframes, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../shimana-ui/theme/contract.css';
import { type } from '../theme/sasshite';

const MOTION = '(prefers-reduced-motion: no-preference)';

export const page = style({
  maxWidth: '35rem',
  margin: '0 auto',
  padding: `${vars.space[3]} ${vars.layout.gutter} ${vars.space[10]}`,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: vars.space[4],
  wordBreak: 'auto-phrase',
  overflowWrap: 'anywhere',
});

export const header = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[3],
  minHeight: vars.size.touch,
});

export const logo = style({
  margin: 0,
  fontFamily: type.marker,
  fontSize: vars.fontSize['2xl'],
  fontWeight: vars.fontWeight.regular,
  lineHeight: vars.lineHeight.tight,
  fontFeatureSettings: '"palt"',
});

export const meta = style({ margin: 0, fontSize: vars.fontSize.sm, fontVariantNumeric: 'tabular-nums' });

export const helpLink = style({
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: vars.size.touch,
  marginInlineStart: 'auto',
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.semibold,
  textUnderlineOffset: '0.25em',
});

export const label = style({
  margin: 0,
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.semibold,
  lineHeight: vars.lineHeight.heading,
  // 切り替え後に読み上げ位置を移すためのフォーカスで、操作する要素ではない。
  selectors: { '&:focus': { outline: 'none' } },
});

export const note = style({ margin: 0, fontSize: vars.fontSize.sm, textWrap: 'pretty' });

/* お題とNGワード */

export const topic = style({ display: 'grid', gap: vars.space[2] });

const topicWordBase = style({
  margin: 0,
  fontWeight: type.heavy,
  lineHeight: vars.lineHeight.tight,
  letterSpacing: vars.letterSpacing.tight,
  fontFeatureSettings: '"palt"',
});
export const topicWord = styleVariants({
  short: [topicWordBase, { fontSize: type.topic }],
  long: [topicWordBase, { fontSize: type.topicLong }],
});

const strike = style({
  textDecorationLine: 'line-through',
  textDecorationColor: vars.color.accent,
  textDecorationThickness: '0.1em',
});
export const topicUsed = strike;

export const ng = style({ display: 'flex', alignItems: 'baseline', gap: vars.space[2] });
export const ngLabel = style([label, { flexShrink: 0 }]);
export const ngList = style({ display: 'flex', flexWrap: 'wrap', gap: vars.space[2], margin: 0, padding: 0, listStyle: 'none' });

const shake = keyframes({
  '25%': { transform: 'translateX(-4px)' },
  '50%': { transform: 'translateX(4px)' },
  '75%': { transform: 'translateX(-2px)' },
});

const ngWordBase = style({
  padding: `${vars.space[1]} ${vars.space[3]}`,
  background: vars.color.foreground,
  color: vars.color.surface,
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.bold,
  lineHeight: vars.lineHeight.heading,
});
export const ngWord = styleVariants({
  idle: [ngWordBase],
  used: [ngWordBase, {
    background: vars.color.accent,
    '@media': { [MOTION]: { animation: `${shake} ${vars.motion.slow} ${vars.motion.easeInOut}` } },
  }],
});

/* フリップ */

const boardBase = style({
  display: 'grid',
  gridTemplateRows: 'auto 1fr auto',
  gap: vars.space[3],
  marginBlock: vars.space[1],
  padding: vars.space[4],
  background: vars.color.surface,
  scrollMarginBlock: vars.space[3],
});

// 説明を送った時点で答えの分まで広げ、答えが出た瞬間に入力欄が動かないようにする。
export const board = styleVariants({
  empty: [boardBase, { minHeight: '11rem' }],
  used: [boardBase, { minHeight: '15.5rem' }],
});

export const boardHead = style({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: vars.space[3] });

export const slots = style({ display: 'flex', gap: vars.space[1], margin: 0, padding: 0, listStyle: 'none' });
const slotBase = style({
  width: vars.space[6],
  height: vars.space[6],
  padding: vars.space[1],
  strokeWidth: 3,
  border: `${vars.border.width} solid ${vars.color.border}`,
});
export const slot = styleVariants({
  rest: [slotBase],
  current: [slotBase, { border: `${vars.border.strongWidth} solid ${vars.color.foreground}` }],
});

export const boardBody = style({
  display: 'grid',
  alignContent: 'center',
  justifyItems: 'center',
  gap: vars.space[4],
  textAlign: 'center',
});

export const boardEmpty = style({ margin: 0, textWrap: 'balance' });

export const quoted = style({ margin: 0, fontSize: vars.fontSize.sm, overflowWrap: 'anywhere', textWrap: 'balance' });

export const answerRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.space[4],
  minHeight: '5rem',
});

const write = keyframes({ from: { clipPath: 'inset(-20% 100% -20% 0)' }, to: { clipPath: 'inset(-20% 0 -20% 0)' } });

export const answerText = style({
  display: 'block',
  fontFamily: type.marker,
  lineHeight: vars.lineHeight.tight,
  textWrap: 'balance',
});
export const writingIn = style({
  '@media': { [MOTION]: { animation: `${write} 520ms linear 160ms backwards` } },
});
export const answerSize = styleVariants({
  short: { fontSize: type.answer },
  middle: { fontSize: type.answerLong },
  long: { fontSize: vars.fontSize['2xl'] },
  longest: { fontSize: vars.fontSize.xl },
});
export const answerFrame = style({ position: 'relative', margin: 0, minWidth: 0 });
export const answerCross = style({ width: vars.space[12], height: vars.space[12], flexShrink: 0, strokeWidth: 7 });

const appear = keyframes({ from: { opacity: 0 } });
const after = (delay: string) => style({
  '@media': { [MOTION]: { animation: `${appear} ${vars.motion.slow} ${vars.motion.easeOut} ${delay} backwards` } },
});
export const afterAnswer = after('1250ms');
export const resultIn = after('0ms');

export const boardFoot = style({
  display: 'grid',
  gap: vars.space[1],
  minHeight: '3rem',
  fontSize: vars.fontSize.sm,
  textAlign: 'center',
  textWrap: 'balance',
});
export const thought = style({ margin: 0 });
export const candidates = style({ margin: 0, color: vars.color.foregroundMuted });

/* 入力 */

export const form = style({ display: 'grid', gap: vars.space[2] });
export const fieldHead = style({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: vars.space[3] });
export const counter = style({ margin: 0, fontSize: vars.fontSize.sm, fontVariantNumeric: 'tabular-nums' });
export const counterOver = style([counter, { color: vars.color.destructive, fontWeight: vars.fontWeight.bold }]);

export const textarea = style({
  display: 'block',
  width: '100%',
  padding: vars.space[3],
  border: `${vars.border.strongWidth} solid ${vars.color.foreground}`,
  borderRadius: 0,
  background: vars.color.surface,
  color: vars.color.foreground,
  fontSize: vars.fontSize.lg,
  lineHeight: vars.lineHeight.heading,
  resize: 'none',
  fieldSizing: 'content',
  minHeight: '4.75rem',
  scrollMarginBlockEnd: vars.space[20],
  selectors: {
    '&::placeholder': { color: vars.color.foregroundMuted, opacity: 1 },
    '&:focus-visible': { outline: `${vars.border.strongWidth} solid ${vars.color.foreground}`, outlineOffset: 0 },
    '&[aria-invalid="true"]': { borderColor: vars.color.accent, outlineColor: vars.color.accent },
    '&:read-only': { background: vars.color.surfaceSubtle },
  },
});

// 空のときは、gridの隙間だけが残らないようにする。
export const statusLine = style({
  margin: 0,
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.bold,
  textWrap: 'pretty',
  selectors: { '&:empty': { marginBlockStart: `calc(${vars.space[3]} * -1)` } },
});
export const fieldNote = style({ margin: 0, minHeight: '1.5rem', fontSize: vars.fontSize.sm });
export const fieldError = style([fieldNote, { color: vars.color.destructive, fontWeight: vars.fontWeight.bold }]);
export const submit = style({ minHeight: '3.25rem', borderRadius: 0, fontSize: vars.fontSize.lg, fontWeight: vars.fontWeight.bold });

/* これまでの説明 */

export const attempts = style({ display: 'grid', gap: vars.space[3], margin: `${vars.space[2]} 0 0`, padding: 0, listStyle: 'none' });
export const attempt = style({ display: 'grid', gridTemplateColumns: `${vars.space[8]} minmax(0, 1fr)`, gap: vars.space[3] });
export const attemptMark = style({ width: vars.space[8], height: vars.space[8], padding: vars.space[1], background: vars.color.surface, strokeWidth: 3.5 });
export const attemptHint = style({ margin: 0, fontSize: vars.fontSize.sm, overflowWrap: 'anywhere' });
export const attemptAnswer = style({
  margin: 0,
  fontFamily: type.marker,
  fontSize: vars.fontSize.xl,
  lineHeight: vars.lineHeight.heading,
  textWrap: 'balance',
});

/* 結果 */

export const result = style({ display: 'grid', gap: vars.space[5] });
export const titleRow = style({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: vars.space[4] });
export const title = style({
  margin: 0,
  fontSize: type.topicLong,
  fontWeight: type.heavy,
  lineHeight: vars.lineHeight.tight,
  letterSpacing: vars.letterSpacing.tight,
  selectors: { '&:focus': { outline: 'none' } },
});
export const lead = style({ margin: `${vars.space[2]} 0 0` });
export const share = style({ display: 'grid', gap: vars.space[3] });
export const shareText = style({
  margin: 0,
  padding: vars.space[3],
  background: vars.color.surfaceSubtle,
  fontFamily: vars.font.sans,
  fontSize: vars.fontSize.sm,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

/* ほかの日のお題 */

export const otherList = style({ margin: `${vars.space[2]} 0 0`, padding: 0, listStyle: 'none', borderBlockStart: `${vars.border.width} solid ${vars.color.foreground}` });
export const other = style({
  minHeight: vars.size.controlLg,
  justifyContent: 'space-between',
  gap: vars.space[3],
  paddingInline: 0,
  borderRadius: 0,
  borderBlockEndColor: vars.color.foreground,
});
export const otherMeta = style({ fontSize: vars.fontSize.sm, fontWeight: vars.fontWeight.regular });

/* 遊び方とフッター */

export const back = style({ borderRadius: 0 });

export const section = style({ display: 'grid', gap: vars.space[2], wordBreak: 'normal', scrollMarginBlockStart: vars.space[4] });
export const sectionTitle = style({ margin: 0, fontSize: vars.fontSize.lg, fontWeight: vars.fontWeight.bold, lineHeight: vars.lineHeight.heading });
export const rules = style({ margin: 0, paddingInlineStart: vars.space[5], fontSize: vars.fontSize.sm });
export const examples = style({ display: 'grid', gap: vars.space[2], margin: 0 });
export const exampleText = style({ margin: 0, fontSize: vars.fontSize.sm });
export const exampleTerm = style({ fontSize: vars.fontSize.sm, fontWeight: vars.fontWeight.semibold });

export const footer = style({
  display: 'grid',
  gap: vars.space[1],
  paddingBlockStart: vars.space[4],
  borderBlockStart: `${vars.border.width} solid ${vars.color.border}`,
  color: vars.color.foregroundMuted,
  wordBreak: 'normal',
});

export const srOnly = style({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
});
