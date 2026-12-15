import { keyframes, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../shimana-ui/theme/contract.css';
import { set, type } from '../theme/sasshite';

const MOTION = '(prefers-reduced-motion: no-preference)';

// 下端をフリップの裏へ隠し、上端の札を出題モニターへはみ出させる。
export const figure = style({
  position: 'relative',
  display: 'block',
  width: '11rem',
  height: 'auto',
  margin: `calc(${vars.space[8]} * -1) auto calc(${vars.space[3]} * -1)`,
  overflow: 'visible',
  fill: vars.color.foreground,
  pointerEvents: 'none',
});

const bob = keyframes({ '0%, 100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } });
const jump = keyframes({
  '0%, 100%': { transform: 'none' },
  '30%': { transform: 'translateY(-8px)' },
  '55%': { transform: 'none' },
  '75%': { transform: 'translateY(-4px)' },
});
const flinch = keyframes({ '25%': { transform: 'translateX(-5px)' }, '50%': { transform: 'translateX(5px)' }, '75%': { transform: 'translateX(-3px)' } });
const droop = keyframes({ from: { transform: 'none' } });

const bodyBase = style({ transformOrigin: '50% 100%' });
const moving = (animation: string) => ({ '@media': { [MOTION]: { animation } } });
export const body = styleVariants({
  listening: [bodyBase],
  startled: [bodyBase, moving(`${flinch} 260ms ease-in-out`)],
  thinking: [bodyBase, moving(`${bob} 1400ms ease-in-out infinite`)],
  answering: [bodyBase],
  correct: [bodyBase, moving(`${jump} 620ms ease-in-out 2`)],
  wrong: [bodyBase, { transform: 'translateY(7px) rotate(-4deg)' }, moving(`${droop} 260ms ease-out`)],
});

const pop = keyframes({ from: { transform: 'translateY(34px)' }, '70%': { transform: 'translateY(-5px)' } });
const signBase = style({});
export const sign = styleVariants({
  down: [signBase, { transform: 'translateY(34px)' }],
  up: [signBase, moving(`${pop} 260ms ${vars.motion.easeOut}`)],
});
export const stick = style({ stroke: vars.color.foreground, strokeWidth: 4 });
export const plate = style({ fill: vars.color.surface });
const signTextBase = style({ fontFamily: type.marker, textAnchor: 'middle', dominantBaseline: 'central' });
export const signText = styleVariants({ large: [signTextBase, { fontSize: '26px' }], small: [signTextBase, { fontSize: '17px', fill: vars.color.accent }] });
export const pen = style({ fill: 'none', stroke: vars.color.accent, strokeWidth: 5, strokeLinecap: 'round' });

export const face = style({ fill: set.desk });
export const hat = style({ fill: vars.color.accent });
export const hatBand = style({ fill: vars.color.surface });
export const white = style({ fill: vars.color.surface });
export const sweat = style({ fill: vars.color.surface });
export const line = style({ fill: 'none', stroke: vars.color.foreground, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' });

const blinking = keyframes({ '0%, 94%, 100%': { transform: 'none' }, '97%': { transform: 'scaleY(0.1)' } });
export const blink = style({
  transformBox: 'fill-box',
  transformOrigin: 'center',
  transition: `transform ${vars.motion.fast}`,
  '@media': { [MOTION]: { animation: `${blinking} 4200ms linear infinite` } },
});
const ponder = keyframes({ '0%, 40%': { transform: 'translateX(-9px)' }, '50%, 90%': { transform: 'translateX(5px)' }, '100%': { transform: 'translateX(-9px)' } });
export const pondering = style(moving(`${ponder} 2400ms ease-in-out infinite`));

const handBase = style({
  position: 'absolute',
  zIndex: 1,
  insetBlockStart: '-0.75rem',
  width: '2.75rem',
  height: '1.5rem',
  borderRadius: '0.75rem',
  // 指の境目
  background: `linear-gradient(90deg, transparent 31%, ${set.deskEdge} 31% 35%, transparent 35% 65%, ${set.deskEdge} 65% 69%, transparent 69%) 0 100% / 100% 65% no-repeat, ${set.desk}`,
});
export const hand = styleVariants({
  left: [handBase, { insetInlineStart: 'calc(50% - 9rem)' }],
  right: [handBase, { insetInlineEnd: 'calc(50% - 9rem)' }],
});
