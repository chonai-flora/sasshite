import { chromium } from '@playwright/test';
import { studio, type } from '../src/theme/sasshite';

const CROSS = ['M13 15c25 22 50 46 75 70', 'M86 12C62 37 37 63 12 89'];

const { background, foreground, surface, accent } = studio.color;
const modules = `${import.meta.dir}/../node_modules/`;
const fonts = { sans: '@fontsource-variable/noto-sans-jp/', marker: '@fontsource/yusei-magic/' } as const;
const css = (await Promise.all([[fonts.sans, 'wght.css'], [fonts.marker, '400.css']].map(async ([dir, file]) =>
  (await Bun.file(`${modules}${dir}${file}`).text()).replaceAll('url(./', `url(/${dir}`)))).join('');

const browser = await chromium.launch({ executablePath: process.env.SASSHITE_CHROMIUM_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
// 外部に出ないよう、フォントは手元のファイルから返す。
await page.route('http://og.local/**', async (route) => {
  const path = new URL(route.request().url()).pathname;
  if (path === '/') return route.fulfill({ contentType: 'text/html; charset=utf-8', body: html });
  return route.fulfill({ path: `${modules}${path.slice(1)}` });
});

const html = `<!doctype html><html lang="ja"><style>${css}
  body { margin: 0; height: 630px; box-sizing: border-box; padding: 0 72px; display: grid; grid-template-columns: 1fr 440px; gap: 56px;
    align-items: center; background: ${background}; color: ${foreground}; font-family: 'Noto Sans JP Variable'; }
  h1 { margin: 0 0 28px; font: 400 132px/1.1 ${type.marker}; font-feature-settings: 'palt'; white-space: nowrap; }
  p { margin: 0; font-size: 31px; line-height: 1.6; font-weight: 700; }
  .board { box-sizing: border-box; height: 330px; padding: 24px 28px; background: ${surface}; display: grid; grid-template-rows: auto 1fr; }
  .board p { font-size: 26px; }
  .answer { display: flex; align-items: center; justify-content: center; gap: 24px; font: 400 92px/1 ${type.marker}; }
  svg { width: 84px; height: 84px; overflow: visible; fill: none; stroke: ${accent}; stroke-width: 12; stroke-linecap: round; }
</style><div><h1>察して！</h1><p>お題もNGワードも使わずに説明して、<br>AIに当ててもらう。</p></div>
<div class="board"><p>AIの答え</p><div class="answer">トマト<svg viewBox="0 0 100 100">${CROSS.map((d) => `<path d="${d}"/>`).join('')}</svg></div></div></html>`;

await page.goto('http://og.local/');
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${import.meta.dir}/../public/og.png` });
await browser.close();
