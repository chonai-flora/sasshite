import { chromium } from '@playwright/test';
import { set, studio, type } from '../src/theme/sasshite';

const { foreground, surface, accent } = studio.color;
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
  * { box-sizing: border-box; }
  body { margin: 0; height: 630px; display: grid; grid-template-columns: 590px 1fr; color: ${foreground}; font-family: 'Noto Sans JP Variable'; }
  .monitor { padding: 0 0 0 64px; display: grid; align-content: center; background: ${set.monitor}; color: ${set.monitorText}; }
  h1 { margin: 0 0 36px; font: 400 126px/1.1 ${type.marker}; font-feature-settings: 'palt'; white-space: nowrap; color: ${set.desk}; transform: rotate(-3deg); transform-origin: 0 100%; }
  p { margin: 0; font-size: 29px; line-height: 1.7; font-weight: 700; }
  .studio { position: relative; padding: 250px 56px 0; background: repeating-conic-gradient(from -4.5deg at 50% 230px, ${set.studioRay} 0 9deg, ${set.studio} 9deg 18deg); border-bottom: 64px solid ${set.desk}; }
  .board { position: relative; height: 250px; padding: 20px 26px; border-radius: 10px; background: ${surface}; box-shadow: 0 10px 0 ${set.boardEdge}; display: grid; grid-template-rows: auto 1fr; }
  .board p { font-size: 24px; }
  .answer { display: flex; align-items: center; justify-content: center; gap: 24px; font: 400 92px/1 ${type.marker}; }
  .cross { width: 84px; height: 84px; overflow: visible; fill: none; stroke: ${accent}; stroke-width: 12; stroke-linecap: round; }
  .figure { position: absolute; left: 50%; top: 62px; width: 310px; margin-left: -155px; }
  .hand { position: absolute; top: -20px; width: 78px; height: 42px; border-radius: 21px; background: ${set.desk}; }
</style><div class="monitor"><h1>察して！</h1><p>お題もNGワードも使わずに説明して、<br>AIに当ててもらう。</p></div>
<div class="studio">
  <svg class="figure" viewBox="0 0 200 124" fill="${foreground}">
    <path d="M100 46V22" stroke="${foreground}" stroke-width="4"/><circle cx="100" cy="17" r="17" fill="${surface}"/>
    <path d="M93 10l14 14M107 10L93 24" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    <path d="M46 124V92c0-32 22-52 54-52s54 20 54 52v32z" fill="${set.desk}"/>
    <path d="M74 34h52l4 20H70z" fill="${accent}"/><path d="M71.4 47h57.200l1.400 7H70z" fill="${surface}"/><path d="M58 53h84v7H58z" fill="${accent}"/>
    <path d="M71 74l15 8-15 8M129 74l-15 8 15 8" fill="none" stroke="${foreground}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
  <div class="board"><span class="hand" style="left:24px"></span><span class="hand" style="right:24px"></span><p>AIの答え</p>
  <div class="answer">トマト<svg class="cross" viewBox="0 0 100 100"><path d="M13 15c25 22 50 46 75 70"/><path d="M86 12C62 37 37 63 12 89"/></svg></div></div>
</div></html>`;

await page.goto('http://og.local/');
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${import.meta.dir}/../public/og.png` });
await browser.close();
