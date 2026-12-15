---
name: shimana-design-review
description: shimana-uiのデザインシステムで実装したUIを、実際に表示して評価・修正する時に使う。
---

# shimana-design-review

資料の場所は`shimana-design` Skillと同じ。以下の`資料/`は導入先なら`docs/shimana-ui/`、デザインシステム本体ならリポジトリ直下に読み替える。

1. `資料/docs/principles/design-principles.md`を読む。
2. プロジェクトの検証(ビルド、Lint、E2E)を先に通す。自動検査の通過は品質の証明ではない。
3. デスクトップとモバイル(320px幅を含む)、ライトとダークで実画面を開く。
4. 目的、情報階層、操作、文言、AI slop、テーマ整合を確認する。`資料/docs/anti-patterns/ai-slop.md`の「実例から学んだこと」を特に確認する。
5. 自動で直せる問題は直し、ブランド判断は比較案として残す。
6. 結果を記録する。本体では`docs/reviews/design-review.md`、導入先では`docs/design-review.md`へ書く。
7. 基盤側で直すべき問題(部品の不具合、資料の不足、複数プロダクトで繰り返す逸脱)は、`design-system-setup` Skillの「還元」で正本へ報告する。
