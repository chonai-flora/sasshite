import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { checkContrast } from "./contrast.ts";

// 使い方: bun check-contrast.mjs [テーマのモジュール] [書き出し名...]
// 引数がなければ同じフォルダのpalettes.tsを検査する。書き出し名を省くと、colorを持つ書き出しをすべて検査する。
const [modulePath, ...names] = process.argv.slice(2);
const url = modulePath ? pathToFileURL(resolve(modulePath)).href : new URL("./palettes.ts", import.meta.url).href;
const module = await import(url);

const isTheme = (value) => typeof value === "object" && value !== null && typeof value.color === "object";
const selected = names.length > 0 ? names : Object.keys(module).filter((name) => isTheme(module[name]));
const themes = selected.map((name) => {
  if (!isTheme(module[name])) throw new Error(`${name}はcolorを持つテーマとして書き出されていません`);
  return [name, module[name].color];
});
if (themes.length === 0) throw new Error(`${url}にテーマの書き出しがありません`);

let failed = false;

for (const [name, colors] of themes) {
  const { outOfGamut, results, pass } = checkContrast(colors);
  failed ||= !pass;

  console.log(`\n${name}`);
  for (const key of outOfGamut) console.log(`  FAIL ${key}: sRGBの範囲外です`);
  for (const { label, ratio, minimum, pass } of results) {
    console.log(`  ${pass ? "PASS" : "FAIL"} ${label}: ${ratio.toFixed(2)}:1 (基準 ${minimum}:1)`);
  }
}

if (failed) process.exitCode = 1;
