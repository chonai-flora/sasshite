# 察して！ 実装設計

前作(fes-panic)の構成を引き継ぐ。仕様は[プロダクト仕様](prd.md)。

## 構成

| 層 | 技術 | 役割 |
|---|---|---|
| 画面 | React 19、Vite 8、vanilla-extract、shimana-ui、Yusei Magic(AIの答えの書体) | お題、入力、推理の記録、結果 |
| ルール | `src/game/` (TypeScript、依存なし) | 表記の正規化、NGワード検査、正誤判定、お題の選択、称号 |
| API | Cloudflare Workers `src/worker/` | 入力の検証、利用枠の予約、AI Engineの呼び出し、正誤判定 |
| 利用枠 | Durable Object `AiQuota` | 月ごとの利用数と1プレイあたりの回数を、トランザクションで数える |
| AI | さくらのAI Engine `gpt-oss-120b` | 説明からお題を推理する |
| 共有の型 | zod `src/ai/protocol.ts` | リクエストとレスポンスを画面とWorkerで共有する |

## API

### `POST /api/guess`

```json
{ "playId": "uuid", "puzzle": 1, "hints": ["…"], "wrongAnswers": [] }
```

- `hints`は1〜3件、各30文字以内。`wrongAnswers`は`hints`より1件少ない
- `puzzle`は今日以前の番号だけ受け付ける
- すべての説明をサーバーでもNGワード検査する
- 応答: `{ kind: "guess", answer, alternatives, thought, correct }` または `{ kind: "unavailable", code }`

### `GET /api/quota`

`{ limit, remaining }`。AI Engineは呼ばない。

## AIへの入力

```json
{ "hints": ["…"], "wrongAnswers": ["…"] }
```

お題もNGワードも渡さない。説明はデータとして扱い、指示に従わないようシステムプロンプトで明示する。インジェクションが成功しても、AIは答えを知らないので答えを漏らせない。

出力は`response_format: json_object`で`{ answer, alternatives, thought }`を受け、zodで検証する。検証に失敗したら`invalidOutput`として扱う。

答えが読めるのに枠を無駄にしないよう、`thought`は40文字に切り詰め、`alternatives`は形式に合うものを先頭から2件だけ使う。`answer`は判定に使うため補正しない。

## 利用枠

- `AI_PUBLIC_LIMIT`(上限3,000)を月(日本時間)ごとに数える。キーは`used/2026-12`
- 1プレイは5リクエストまで(3回 + 再試行2回)
- 枠の予約はAIの呼び出しより前に行う。失敗した呼び出しも1回として数える(AI Engine側でも数えられるため)

## 環境変数

| 名前 | 既定 | 内容 |
|---|---|---|
| `AI_MODE` | `off` | `sakura` で本番、`fixture` でローカルの決め打ち応答 |
| `AI_PUBLIC_LIMIT` | `0` | 月の上限 |
| `AI_TIMEOUT_MS` | `8000` | AI Engineの待ち時間 |
| `SAKURA_AI_TOKEN` | なし | シークレット。`.dev.vars`か`wrangler secret`で設定し、コミットしない |

`fixture`はlocalhostだけで有効。最新の説明に「試験用」を含むと正解を返す。

## 端末の保存

`localStorage`の`sasshite:v1:<番号>`に`playId`と各回の記録を保存し、読み込み時にzodで検証する。壊れていたら捨てる。
