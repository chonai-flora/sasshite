import { assignVars, globalStyle } from '@vanilla-extract/css';
import { vars } from '../shimana-ui/theme/contract.css';
import { studio } from './sasshite';

// 基盤のpalettes.tsは更新で上書きされるため、プロダクトテーマはここで契約に値を当てる。
globalStyle('[data-theme="sasshite"]', {
  vars: { ...assignVars(vars.color, studio.color), ...assignVars(vars.shadow, studio.shadow) },
  colorScheme: 'light',
});
