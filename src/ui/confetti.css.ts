import { keyframes, style } from '@vanilla-extract/css';
import { vars } from '../shimana-ui/theme/contract.css';
import { set } from '../theme/sasshite';

export const field = style({
  position: 'absolute',
  inset: 0,
  overflow: 'hidden',
  pointerEvents: 'none',
  zIndex: 2,
  '@media': { '(prefers-reduced-motion: reduce)': { display: 'none' } },
});

const fall = keyframes({
  from: { transform: 'translateY(0) rotate(0deg)' },
  to: { transform: 'translateY(36rem) rotate(680deg)' },
});

const COLORS = [set.desk, vars.color.surface, vars.color.accent];

export const pieces = Array.from({ length: 24 }, (_, index) => style({
  position: 'absolute',
  insetBlockStart: '-1rem',
  // 乱数だとビルドごとにCSSが変わるため、割り切れない刻みで散らす。
  insetInlineStart: `${(index * 61.8) % 100}%`,
  width: index % 3 === 0 ? '0.5rem' : '0.75rem',
  height: index % 2 === 0 ? '0.5rem' : '1rem',
  background: COLORS[index % COLORS.length],
  animation: `${fall} ${1300 + (index * 170) % 900}ms ease-in ${(index * 130) % 600}ms both`,
}));
