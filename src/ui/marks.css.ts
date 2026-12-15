import { keyframes, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../shimana-ui/theme/contract.css';

const MOTION = '(prefers-reduced-motion: no-preference)';

export const mark = style({ width: '100%', height: '100%', overflow: 'visible' });

export const encircle = style({
  position: 'absolute',
  insetBlock: '-0.9rem',
  insetInline: '-1.5rem',
  width: 'calc(100% + 3rem)',
  height: 'calc(100% + 1.8rem)',
  overflow: 'visible',
  pointerEvents: 'none',
  strokeWidth: 5,
});

export const flower = style({ width: vars.space[20], height: vars.space[20], flexShrink: 0, overflow: 'visible', strokeWidth: 4 });

export const pen = style({
  fill: 'none',
  stroke: vars.color.accent,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  vectorEffect: 'non-scaling-stroke',
});

// 線の長さは描画時の大きさで変わるので、足りて見える程度に長めのpxで指定する。描き終わると破線の指定は消える。
const draw = (length: number) => keyframes({
  from: { strokeDasharray: `${length}px ${length}px`, strokeDashoffset: `${length}px`, opacity: 0 },
  '1%': { opacity: 1 },
  to: { strokeDasharray: `${length}px ${length}px`, strokeDashoffset: 0, opacity: 1 },
});

// フリップを出して一拍おいてから採点する。時間はgame.css.tsのflipInと揃える。
const strokes = {
  circle: { length: 900, duration: '420ms', delay: '850ms' },
  first: { length: 90, duration: '140ms', delay: '850ms' },
  second: { length: 90, duration: '140ms', delay: '1010ms' },
  swirl: { length: 260, duration: '450ms', delay: '200ms' },
  petals: { length: 420, duration: '650ms', delay: '650ms' },
};

export const drawn = styleVariants(strokes, ({ length, duration, delay }) => [pen, {
  '@media': {
    [MOTION]: { animation: `${draw(length)} ${duration} ${vars.motion.easeOut} ${delay} backwards` },
  },
}]);

export const scribble = style({ width: '10rem', maxWidth: '100%', height: 'auto' });

const write = keyframes({
  '0%': { strokeDashoffset: 1 },
  '65%, 80%': { strokeDashoffset: 0 },
  '100%': { strokeDashoffset: -1 },
});

export const writing = style({
  fill: 'none',
  stroke: vars.color.foreground,
  strokeWidth: 3.5,
  strokeLinecap: 'round',
  '@media': {
    [MOTION]: { strokeDasharray: '1 1', animation: `${write} 1800ms ${vars.motion.easeInOut} infinite` },
  },
});
