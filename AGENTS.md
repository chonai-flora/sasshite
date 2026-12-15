# AGENTS.md

## 開発

- パッケージ管理と実行はbunだけを使う(npm、npx、nodeは使わない)。
- 仕様は`docs/prd.md`、技術は`docs/implementation-design.md`、テスト観点は`docs/test-scenarios.md`。仕様を変えたら先に文書を直す。
- AIは解釈だけを行い、NGワードの検査と正誤はルール(`src/game/`)が判定する。お題とNGワードをAIへ送らない。
- 確認: `bunx tsc --noEmit`、`bun run test`、`bun run test:worker`、`bun run test:e2e`、`bun run build`。
- 実測(`bun run measure:ai`)はAI Engineの無料枠を消費する。実行前に回数を確かめる。

## デザインシステム

- UIはshimana-uiを基盤にする。導入元と版は`shimana-ui.lock.json`。
- 判断の優先順: ルートの`DESIGN.md`(このプロダクト固有) > `docs/shimana-ui/DESIGN.md`(基盤)。
- UIの設計と実装は`shimana-design`、表示確認とレビューは`shimana-design-review` Skillを使う。
- `docs/shimana-ui/`は編集しない。`src/shimana-ui/`を変更する時は、`shimana-ui.lock.json`の`localChanges`へ理由を記録する。
- スタイルの値は直接書かず、テーマ契約(`src/shimana-ui/theme/contract.css.ts`の`vars`、またはCSS変数`--shimana-*`)を参照する。
