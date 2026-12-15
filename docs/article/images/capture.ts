import { chromium } from '@playwright/test';
import type { Page } from '@playwright/test';
import sharp from 'sharp';

// 記事の画像を作る。プレイ画面は、計測で実モデルが返した答えと応答時間(data/blind-2026-12-15.json)を再生して撮る。
// GAME_URL=http://127.0.0.1:4199 bun docs/article/images/capture.ts
const dir = import.meta.dir;
const outputDir = `${dir}/../../../images/sasshite`;
const { rows } = await Bun.file(`${dir}/../data/blind-2026-12-15.json`).json();
const second = rows.find((row: { group: string }) => row.group === 'second');
const first = rows.find((row: { group: string; known: boolean; puzzle: string; run: number }) =>
  row.group === 'feature' && !row.known && row.puzzle === second.puzzle && row.run === 1);
const url = process.env.GAME_URL ?? 'http://127.0.0.1:4173';

const setUp = async (page: Page, answers: readonly unknown[], day = '2026-12-14') => {
  const replies: any[] = [...answers];
  await page.clock.setFixedTime(new Date(`${day}T12:00:00+09:00`));
  await page.route('**/api/quota', (route) => route.fulfill({ json: { limit: 2900, remaining: 2899 } }));
  await page.route('**/api/guess', async (route) => {
    const { answer, alternatives, thought, correct, ms } = replies.shift();
    await new Promise((resolve) => setTimeout(resolve, ms));
    await route.fulfill({ json: { kind: 'guess', answer, alternatives, thought, correct } });
  });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
};

const { rows: tricks } = await Bun.file(`${dir}/../data/tricks-2026-12-16.json`).json();

const executablePath = process.env.SASSHITE_CHROMIUM_PATH;
const browser = await chromium.launch(executablePath === undefined ? {} : { executablePath });

const figure = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
await figure.goto(`file://${dir}/architecture.html`);
await figure.evaluate(() => document.fonts.ready);
// プレイで見つけた説明。実モデルの返答をゲーム画面で再生し、フリップの部分を並べる。
const trickDays = ['2026-12-14', '2026-12-15', '2026-12-16'];
const boards: { puzzle: string; image: string }[] = [];
for (const trick of tricks.filter((item: { run: number }) => item.run === 1)) {
  const still = await browser.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
  await setUp(still, [trick], trickDays[trick.number - 1]);
  await still.getByRole('textbox').fill(trick.hint);
  await still.getByRole('button', { name: 'AIに当ててもらう' }).click();
  const board = still.getByRole('region', { name: 'AIの答え' });
  await board.getByText(trick.answer, { exact: true }).first().waitFor();
  await still.waitForTimeout(800);
  const shot = await board.screenshot();
  boards.push({ puzzle: trick.puzzle, image: `data:image/png;base64,${shot.toString('base64')}` });
  await still.close();
}
await figure.evaluate((items) => {
  const figureOf = (id: string, plays: typeof items) => {
    const section = document.createElement('section');
    section.className = 'figure';
    section.id = id;
    section.innerHTML = plays.map(({ puzzle, image }) =>
      `<div class="play"><p class="play-topic"><small>お題</small>${puzzle}</p><img src="${image}"></div>`).join('');
    document.body.append(section);
  };
  figureOf('tricks', items.filter(({ puzzle }) => puzzle !== '傘'));
  figureOf('umbrella', items.filter(({ puzzle }) => puzzle === '傘'));
}, boards);
const articleFigures = [
  ['architecture', 'architecture.png'],
  ['blind-comparison', 'blind-comparison.png'],
  ['results', 'results.png'],
  ['tricks', 'tricks.png'],
  ['umbrella', 'umbrella.png'],
] as const;
for (const [id, file] of articleFigures) {
  await figure.locator(`#${id}`).screenshot({ path: `${outputDir}/${file}` });
}

if (process.argv.includes('--figures-only')) {
  await browser.close();
  process.exit(0);
}

const page = await browser.newPage({ viewport: { width: 390, height: 790 } });
await setUp(page, [first, second]);
const frames: { data: Buffer; at: number }[] = [];
let recording = true;
const record = (async () => {
  while (recording) {
    const at = performance.now();
    frames.push({ data: await page.screenshot(), at });
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, 110 - (performance.now() - at))));
  }
})();
for (const row of [first, second]) {
  await page.waitForTimeout(900);
  await page.getByRole('textbox').pressSequentially(row.hints.at(-1), { delay: 110 });
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: 'AIに当ててもらう' }).click();
  await page.getByText(row.answer, { exact: true }).first().waitFor();
  await page.waitForTimeout(3600);
}
recording = false;
await record;
const end = performance.now();

const kept = frames.filter(({ data }, index) => index === 0 || !data.equals(frames[index - 1]!.data));
const delay = kept.map(({ at }, index) => Math.round(((kept[index + 1]?.at ?? end + 1200) - at) / 10) * 10);
await sharp(kept.map(({ data }) => data), { join: { animated: true } })
  .gif({ delay, loop: 0, colours: 64, dither: 0, interFrameMaxError: 6 })
  .toFile(`${outputDir}/play.gif`);
console.log(`${kept.length}コマ、${Math.round(delay.reduce((sum, ms) => sum + ms, 0) / 1000)}秒`);

// 実際の誤答。#2以降は、その日付で開いて撮る。
const misses = ['花火', 'こたつ', '電子レンジ'].map((puzzle) =>
  rows.find((row: { group: string; puzzle: string; run: number }) => row.group === 'scene' && row.puzzle === puzzle && row.run === 1));
const days: Record<string, string> = { こたつ: '2026-12-15', 花火: '2026-12-21', 電子レンジ: '2026-12-27' };
const shots: Buffer[] = [];
for (const row of misses) {
  const still = await browser.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await setUp(still, [row], days[row.puzzle]);
  await still.getByRole('textbox').fill(row.hints[0]);
  await still.getByRole('button', { name: 'AIに当ててもらう' }).click();
  await still.getByText(row.answer, { exact: true }).first().waitFor();
  await still.waitForTimeout(800);
  await still.evaluate(() => window.scrollTo(0, 0));
  shots.push(await still.screenshot({ clip: { x: 0, y: 70, width: 390, height: 530 } }));
  await still.close();
}
const row = await sharp({ create: { width: 2420, height: 1060, channels: 3, background: '#ffffff' } })
  .composite(shots.map((input, index) => ({ input, left: index * 820, top: 0 }))).png().toBuffer();
await sharp(row).resize(1640).png().toFile(`${outputDir}/misses.png`);
await browser.close();
