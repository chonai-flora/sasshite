import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const miss = { kind: 'guess', answer: 'トマト', alternatives: ['さくらんぼ'], thought: '赤い野菜かな', correct: false };
const hit = { kind: 'guess', answer: 'りんご', alternatives: [], thought: '白雪姫ならあれでしょ', correct: true };

const setUp = async (page: Page, replies: readonly unknown[], day = '2026-12-14', remaining = 2998) => {
  await page.clock.setFixedTime(new Date(`${day}T12:00:00+09:00`));
  await page.route('**/api/quota', (route) => route.fulfill({ json: { limit: 3000, remaining } }));
  const bodies: unknown[] = [];
  const queue = [...replies];
  await page.route('**/api/guess', async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ json: queue.shift() });
  });
  await page.goto('/');
  return bodies;
};

test('外れてから当たり、共有テキストを作る', async ({ page }) => {
  const bodies = await setUp(page, [miss, hit]);
  await expect(page.getByRole('heading', { name: '察して！' })).toBeVisible();
  await expect(page.getByText('りんご', { exact: true })).toBeVisible();
  await expect(page.getByText('残り2,998回')).toBeVisible();

  const field = page.getByLabel('説明(1/3回目)');
  await expect(page.getByText('15文字以下の説明で1回目に当たると「以心伝心」')).toBeVisible();
  await field.fill('あ'.repeat(31));
  await expect(page.getByText('30文字以内にしてください。')).toBeVisible();
  await expect(page.getByRole('button', { name: 'AIに当ててもらう' })).toBeDisabled();
  await field.fill('赤くて丸い');
  await expect(page.getByText('NGワードの「赤」が含まれています。')).toBeVisible();
  await expect(page.getByRole('button', { name: 'AIに当ててもらう' })).toBeDisabled();

  await field.fill('毎日ひとつ食べると医者いらず');
  await field.press('Enter');
  const board = page.getByRole('region', { name: 'AIの答え' });
  await expect(board.getByText('トマト')).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'AIの答えは「トマト」。はずれ。' })).toBeAttached();

  await page.getByLabel('説明(2/3回目)').fill('白雪姫');
  await page.getByRole('button', { name: 'AIに当ててもらう' }).click();
  await expect(page.getByRole('heading', { name: '察しがいい' })).toBeVisible();
  await expect(page.locator('pre')).toHaveText(/察して！ #1 ❌⭕ 察しがいい\n2回・合計17文字/);
  const share = page.getByRole('link', { name: '結果をXで共有する' });
  const post = new URL(await share.getAttribute('href') ?? '');
  expect(post.origin + post.pathname).toBe('https://x.com/intent/post');
  expect(post.searchParams.get('text')).toBe(await page.locator('pre').textContent());

  expect(bodies[1]).toMatchObject({ puzzle: 1, hints: ['毎日ひとつ食べると医者いらず', '白雪姫'], wrongAnswers: ['トマト'] });
  const width = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(width).toBeLessThanOrEqual(0);

  await page.reload();
  await expect(page.getByRole('heading', { name: '察しがいい' })).toBeVisible();
});

test('AIが使えないときは理由を示し、説明を残す', async ({ page }) => {
  await setUp(page, [{ kind: 'unavailable', code: 'limit' }]);
  const field = page.getByLabel('説明(1/3回目)');
  await field.fill('白雪姫');
  await page.getByRole('button', { name: 'AIに当ててもらう' }).click();
  await expect(page.getByText('今月のAIの推理回数を使い切りました。')).toBeVisible();
  await expect(field).toHaveValue('白雪姫');
  await expect(page.getByLabel('説明(1/3回目)')).toBeVisible();
});

test('残り回数が0なら、送る前に理由を示す', async ({ page }) => {
  await setUp(page, [], '2026-12-14', 0);
  await page.getByLabel('説明(1/3回目)').fill('白雪姫');
  await expect(page.getByText('今月のAIの推理回数を使い切りました。')).toBeVisible();
  await expect(page.getByRole('button', { name: 'AIに当ててもらう' })).toBeDisabled();
});

test('変換を確定するEnterでは送らない', async ({ page }) => {
  const bodies = await setUp(page, [miss]);
  const field = page.getByLabel('説明(1/3回目)');
  await field.fill('白雪姫');
  await field.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
  await field.dispatchEvent('keydown', { key: 'Enter', keyCode: 229, bubbles: true, cancelable: true });
  await expect(page.getByRole('button', { name: 'AIに当ててもらう' })).toBeEnabled();
  expect(bodies).toHaveLength(0);
});

test('採点が終わるまで結果を出さない', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await setUp(page, [hit]);
  await page.getByLabel('説明(1/3回目)').fill('白雪姫');
  await page.getByRole('button', { name: 'AIに当ててもらう' }).click();
  await expect(page.getByRole('button', { name: 'AIが答えています' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '以心伝心' })).toBeHidden();
  await expect(page.getByRole('heading', { name: '以心伝心' })).toBeFocused();
});

test('終わったら、ほかの日のお題で遊べる', async ({ page }) => {
  const kotatsu = { ...hit, answer: 'こたつ', thought: '足を入れるあれ' };
  const bodies = await setUp(page, [kotatsu, hit], '2026-12-15');
  await expect(page.getByRole('heading', { name: '今日のお題' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'ほかの日のお題で遊ぶ' })).toBeHidden();

  const send = page.getByRole('button', { name: 'AIに当ててもらう' });
  await page.getByLabel('説明(1/3回目)').fill('入ると出られない机');
  await send.click();
  await page.getByRole('button', { name: '#1 りんご 12月14日・未挑戦' }).click();

  await expect(page.getByRole('heading', { name: '12月14日のお題' })).toBeFocused();
  await page.getByRole('button', { name: '今日のお題に戻る' }).click();
  await expect(page.getByRole('heading', { name: '以心伝心' })).toBeVisible();

  await page.getByRole('button', { name: '#1 りんご' }).click();
  await page.getByLabel('説明(1/3回目)').fill('白雪姫');
  await send.click();
  await expect(page.locator('pre')).toHaveText(/察して！ #1 ⭕/);
  await expect(page.getByRole('button', { name: '#2 こたつ 今日・以心伝心' })).toBeVisible();
  expect(bodies[1]).toMatchObject({ puzzle: 1, hints: ['白雪姫'], wrongAnswers: [] });

  await page.reload();
  await expect(page.getByRole('heading', { name: '今日のお題' })).toBeVisible();
  await expect(page.getByRole('button', { name: '#1 りんご 12月14日・以心伝心' })).toBeVisible();
});
