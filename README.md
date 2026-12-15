# 察して！

お題とNGワードを使わずに説明して、AIに当ててもらう1日1題の言葉あそび。推理はさくらのAI Engine(`gpt-oss-120b`)が行い、NGワードの検査と正誤はゲームのルールが判定します。AIにはお題を渡しません。

- 企画: [docs/concept.md](docs/concept.md)
- 仕様: [docs/prd.md](docs/prd.md)
- 設計: [docs/implementation-design.md](docs/implementation-design.md)
- テスト観点: [docs/test-scenarios.md](docs/test-scenarios.md)

## 開発

```sh
bun install
bun run dev            # 画面だけ(APIは動かない)
bun run build && bun run dev:worker   # Worker込み。AI_MODE などは .dev.vars で上書きする
```

ローカルでAIなしに一巡するには、`.dev.vars`に`AI_MODE=fixture`と`AI_PUBLIC_LIMIT=100`を書きます。説明に「試験用」を含むと正解になります。

実モデルを使うには、`.dev.vars.example`を`.dev.vars`にコピーし、`SAKURA_AI_TOKEN`、`AI_MODE=sakura`、`AI_PUBLIC_LIMIT`を設定します。`.dev.vars`はコミットしません。

## 確認

```sh
bunx tsc --noEmit
bun run test           # ルール
bun run test:worker    # API
bun run test:e2e       # ブラウザ(390px相当)
bun run measure:ai     # 実モデルの計測。18リクエストを消費する
```

## 公開URLとOGP

公開URLを変えたら、`index.html`の`og:url`と`og:image`も直します。画像(`public/og.png`)は`bun run build:og`で作り直します。
