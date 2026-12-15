import { createVar, keyframes, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../shimana-ui/theme/contract.css';
import { set, type } from '../theme/sasshite';

const MOTION = '(prefers-reduced-motion: no-preference)';

// 場面ごとに地の色を変え、出題モニター、スタジオ、解答席、その下の資料の順に積む。
export const page = style({ wordBreak: 'auto-phrase', overflowWrap: 'anywhere' });
export const inner = style({ position: 'relative', maxWidth: '35rem', margin: '0 auto', paddingInline: vars.layout.gutter });

const monitorColors = { background: set.monitor, color: set.monitorText };
export const monitorTop = style([monitorColors]);
export const monitor = style([monitorColors, { paddingBlockEnd: vars.space[8] }]);

export const header = style([inner, {
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[3],
  minHeight: vars.space[12],
}]);

export const logo = style({
  margin: 0,
  fontFamily: type.marker,
  fontSize: vars.fontSize['2xl'],
  fontWeight: vars.fontWeight.regular,
  lineHeight: vars.lineHeight.tight,
  fontFeatureSettings: '"palt"',
  color: set.desk,
  transform: 'rotate(-3deg)',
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
  selectors: { '&:focus-visible': { outlineColor: set.desk } },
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

export const topic = style([inner, { display: 'grid', gap: vars.space[1] }]);
export const topicLabel = style([label, { color: set.desk }]);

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

export const ng = style({ display: 'flex', alignItems: 'baseline', gap: vars.space[2], marginBlock: vars.space[1] });
export const ngLabel = style([label, { flexShrink: 0 }]);
export const ngList = style({ display: 'flex', flexWrap: 'wrap', gap: vars.space[2], margin: 0, padding: 0, listStyle: 'none' });

const shake = keyframes({
  '25%': { transform: 'translateX(-4px)' },
  '50%': { transform: 'translateX(4px)' },
  '75%': { transform: 'translateX(-2px)' },
});

const ngWordBase = style({
  padding: `${vars.space[1]} ${vars.space[3]}`,
  background: set.desk,
  color: vars.color.foreground,
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.bold,
  lineHeight: vars.lineHeight.heading,
});
export const ngWord = styleVariants({
  idle: [ngWordBase],
  used: [ngWordBase, {
    background: vars.color.accent,
    color: vars.color.accentForeground,
    '@media': { [MOTION]: { animation: `${shake} ${vars.motion.slow} ${vars.motion.easeInOut}` } },
  }],
});

/* フリップ */

// 角度そのものを動かすため、型付きのカスタムプロパティにする。要素を回すと大きな画面で帯の端が見える。
const rayAngle = createVar({ syntax: '<angle>', inherits: false, initialValue: '-4.5deg' });
const sweep = keyframes({ to: { vars: { [rayAngle]: '13.5deg' } } });
const studioBase = style({
  position: 'relative',
  // 回答者の負の余白が相殺されて、場面ごと上へずれるのを防ぐ。
  display: 'flow-root',
  paddingBlockEnd: vars.space[6],
  background: set.studio,
  selectors: {
    // 放射の帯。はみ出しはclipで切り、上にはみ出す回答者の札は残す。
    '&::before': {
      content: '',
      position: 'absolute',
      inset: 0,
      background: `repeating-conic-gradient(from ${rayAngle} at 50% 5rem, ${set.studioRay} 0 9deg, transparent 9deg 18deg)`,
    },
  },
});
export const studio = styleVariants({
  still: [studioBase],
  turning: [studioBase, {
    '@media': {
      [MOTION]: {
        selectors: { '&::before': { animation: `${sweep} 900ms linear infinite` } },
      },
    },
  }],
});

const boardBase = style({
  position: 'relative',
  display: 'grid',
  gridTemplateRows: 'auto 1fr auto',
  gap: vars.space[2],
  padding: vars.space[4],
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  boxShadow: `0 6px 0 ${set.boardEdge}`,
  scrollMarginBlockStart: vars.space[10],
});
// 説明を送った時点で答えの分まで広げ、答えが出た瞬間に入力欄が動かないようにする。
export const board = styleVariants({
  empty: [boardBase, { minHeight: '8rem' }],
  used: [boardBase, { minHeight: '15rem' }],
});

const flip = keyframes({
  from: { transform: 'perspective(50rem) rotateX(-88deg)' },
  '65%': { transform: 'perspective(50rem) rotateX(14deg)' },
  to: { transform: 'perspective(50rem) rotateX(0)' },
});
export const flipIn = style({
  transformOrigin: '50% 100%',
  '@media': { [MOTION]: { animation: `${flip} 420ms ${vars.motion.easeOut}` } },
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

export const answerText = style({
  display: 'block',
  fontFamily: type.marker,
  lineHeight: vars.lineHeight.tight,
  textWrap: 'balance',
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
export const afterAnswer = after('1200ms');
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

/* 解答席 */

export const desk = style({
  position: 'relative',
  paddingBlock: `${vars.space[3]} ${vars.space[6]}`,
  background: set.desk,
  borderBlockStart: `${vars.space[2]} solid ${set.deskEdge}`,
});

export const form = style({ display: 'grid', gap: vars.space[2] });
export const fieldHead = style({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: vars.space[3] });
export const counter = style({ margin: 0, fontSize: vars.fontSize.sm, fontVariantNumeric: 'tabular-nums' });
export const counterOver = style([counter, { color: vars.color.destructive, fontWeight: vars.fontWeight.bold }]);

export const textarea = style({
  display: 'block',
  width: '100%',
  padding: vars.space[3],
  border: `${vars.border.strongWidth} solid ${vars.color.foreground}`,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.foreground,
  fontSize: vars.fontSize.lg,
  lineHeight: vars.lineHeight.heading,
  resize: 'none',
  fieldSizing: 'content',
  minHeight: '4.75rem',
  // キーボードを出したとき、上の回答者と下のボタンまで見える位置で止める。
  scrollMarginBlock: `16rem ${vars.space[20]}`,
  selectors: {
    '&::placeholder': { color: vars.color.foregroundMuted, opacity: 1 },
    '&:focus-visible': { outline: `${vars.border.strongWidth} solid ${vars.color.foreground}`, outlineOffset: 0 },
    '&[aria-invalid="true"]': { borderColor: vars.color.accent, outlineColor: vars.color.accent },
    '&:read-only': { background: vars.color.background },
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

// 早押しボタン。押せる間だけ出っ張り、押した後と押せない間は沈む。
const PRESS = '5px';
const sunk = { transform: `translateY(${PRESS})`, boxShadow: `0 0 0 ${set.buttonEdge}` };
export const submit = style({
  minHeight: '3.5rem',
  marginBlockEnd: PRESS,
  borderRadius: vars.radius.lg,
  background: vars.color.accent,
  boxShadow: `0 ${PRESS} 0 ${set.buttonEdge}`,
  fontSize: vars.fontSize.xl,
  fontWeight: type.heavy,
  transitionProperty: 'transform, box-shadow, background-color',
  selectors: {
    '&:hover:not(:disabled)': { background: vars.color.accent },
    '&:active:not(:disabled)': sunk,
    '&[aria-disabled="true"]': sunk,
    '&:disabled': { ...sunk, opacity: 1, background: set.deskEdge, color: vars.color.foregroundMuted },
  },
});

/* これまでの説明 */

export const attempts = style({ display: 'grid', gap: vars.space[4], margin: `${vars.space[2]} 0 0`, padding: 0, listStyle: 'none' });
export const attempt = style({ display: 'grid', justifyItems: 'start', gap: vars.space[1] });
export const attemptHint = style({ margin: 0, fontSize: vars.fontSize.sm });
export const attemptAnswer = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.space[3],
  margin: 0,
  padding: `${vars.space[2]} ${vars.space[4]}`,
  borderRadius: vars.radius.sm,
  background: vars.color.surface,
  boxShadow: `0 3px 0 ${set.boardEdge}`,
  fontFamily: type.marker,
  fontSize: vars.fontSize.xl,
  lineHeight: vars.lineHeight.heading,
});
export const attemptMark = style({ width: vars.space[6], height: vars.space[6], flexShrink: 0, strokeWidth: 4 });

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
const stamp = keyframes({ from: { opacity: 0, transform: 'scale(1.6) rotate(-6deg)' }, '70%': { opacity: 1, transform: 'scale(0.96)' } });
export const stampIn = style({
  transformOrigin: '20% 50%',
  '@media': { [MOTION]: { animation: `${stamp} 320ms ${vars.motion.easeOut}` } },
});
export const scores = style({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: vars.space[2], margin: 0 });
export const score = style({ padding: `${vars.space[2]} ${vars.space[3]}`, borderRadius: vars.radius.md, background: set.monitor, color: set.monitorText });
export const scoreName = style({ fontSize: vars.fontSize.sm });
export const scoreValue = style({
  margin: 0,
  color: set.desk,
  fontSize: type.topicLong,
  fontWeight: type.heavy,
  lineHeight: vars.lineHeight.tight,
  fontVariantNumeric: 'tabular-nums',
});
export const scoreUnit = style({ marginInlineStart: vars.space[1], fontSize: vars.fontSize.md, fontWeight: vars.fontWeight.bold });
export const lead = style({ margin: `${vars.space[2]} 0 0` });
export const share = style({ display: 'grid', gap: vars.space[3] });
export const shareButton = style({ justifySelf: 'start' });
export const shareText = style({
  margin: 0,
  padding: vars.space[3],
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  fontFamily: vars.font.sans,
  fontSize: vars.fontSize.sm,
  whiteSpace: 'pre-wrap',
  overflowWrap: 'anywhere',
});

/* ほかの日のお題 */

export const otherList = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))',
  gap: vars.space[3],
  margin: `${vars.space[2]} 0 0`,
  padding: 0,
  listStyle: 'none',
});
export const other = style({
  minHeight: vars.space[16],
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: vars.space[2],
  paddingInline: vars.space[3],
  background: vars.color.surface,
  boxShadow: `0 4px 0 ${set.boardEdge}`,
  selectors: {
    '&:hover:not(:disabled)': { background: vars.color.surface },
    '&:active:not(:disabled)': { transform: 'translateY(4px)', boxShadow: `0 0 0 ${set.boardEdge}` },
  },
});
export const otherMeta = style({ fontSize: vars.fontSize.xs, fontWeight: vars.fontWeight.regular });

/* 遊び方とフッター */

export const floor = style([inner, { display: 'grid', gap: vars.space[8], paddingBlock: vars.space[6] }]);
export const back = style({ background: vars.color.surface });

export const section = style({ display: 'grid', gap: vars.space[2], wordBreak: 'normal', scrollMarginBlockStart: vars.space[4] });
export const sectionTitle = style({ margin: 0, fontSize: vars.fontSize.lg, fontWeight: vars.fontWeight.bold, lineHeight: vars.lineHeight.heading });
export const rules = style({ margin: 0, paddingInlineStart: vars.space[5], fontSize: vars.fontSize.sm });
export const examples = style({ display: 'grid', gap: vars.space[2], margin: 0 });
export const exampleText = style({ margin: 0, fontSize: vars.fontSize.sm });
export const exampleTerm = style({ fontSize: vars.fontSize.sm, fontWeight: vars.fontWeight.semibold });

export const footerBand = style([monitorColors, { paddingBlock: vars.space[6] }]);
export const footer = style([inner, { display: 'grid', gap: vars.space[1], wordBreak: 'normal' }]);

export const srOnly = style({
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
});
