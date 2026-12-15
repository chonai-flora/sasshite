---
name: shimana-design
description: shimana-uiのデザインシステムでUIを設計・実装する時に使う。画面、フォーム、コンポーネントの追加や変更、スタイルの記述を含む。
---

# shimana-design

## 資料の場所

- 導入先のプロダクト: 基盤の資料は`docs/shimana-ui/`、テーマと部品は`src/shimana-ui/`、プロダクト固有の判断はルートの`DESIGN.md`
- デザインシステム本体: 資料はリポジトリ直下、テーマと部品は`src/theme/`と`src/ui/`

以下の`資料/`は上のどちらかに読み替える。

## 手順

1. `資料/DESIGN.md`を読む。導入先ではルートの`DESIGN.md`も読み、プロダクト固有の判断を優先する。
2. 目的、必要な情報、主要操作、状態(空、読み込み中、エラー)を整理する。
3. 既存の部品とネイティブHTMLで構成する。部品の仕様は`資料/docs/components/`。
4. 色、文字、余白、角丸、影、動きはテーマ契約(`contract.css.ts`の`vars`)を参照し、値を直接書かない。React以外ではCSS変数`--shimana-*`を使う。
5. 文言は`資料/docs/writing/guidelines.md`、避ける表現は`資料/docs/anti-patterns/ai-slop.md`で確認する。
6. ビルド、キーボード操作、320px幅を含むモバイル表示を確認する。

基盤の部品やトークンを変えたくなったら、先に`shimana-ui.lock.json`の`localChanges`へ理由を記録する。詳細な値や規則はこのSkillへ複製しない。
