# 記事の根拠と検証の記録

記事の本文は[sasshite.md](sasshite.md)。調査と計測は2026-12-15に行い、プレイで見つけた攻略法の再計測だけ2026-12-16に行った。

## 計測

AI Engineへは合計80リクエストを送った。

| 対象 | 回数 | 記録 | 再実行 |
|---|---|---|---|
| お題を教える/教えない、説明の種類、指示の混入、2回目の推理 | 29 | [blind](data/blind-2026-12-15.json) | `bun --env-file=.dev.vars run vitest run tests/live/blind` |
| お題の言い換え、独り言の乗っ取り、遊び方の例、llm-jpとの比較 | 24 | [extra](data/extra-2026-12-15.json) | `bun --env-file=.dev.vars tests/live/extra.measure.ts` |
| llm-jpの指示をuserへ移した場合と入力トークン数 | 10 | [llmjp](data/llmjp-2026-12-15.json) | `bun --env-file=.dev.vars tests/live/llmjp.measure.ts` |
| llm-jpのsystemの切り分け | 3 | [llmjp-system](data/llmjp-system-2026-12-15.json) | `bun --env-file=.dev.vars tests/live/llmjp-system.measure.ts` |
| 短い指示での遊び方の例(記事では使っていない。本番の指示で測り直した) | 5 | [eraser](data/eraser-2026-12-15.txt) | なし |
| 記事に載せたguess.tsの実行 | 1 | [guess](data/guess-2026-12-15.txt) | `bun --env-file=.dev.vars docs/article/guess.ts 説明` |
| プレイで見つけた攻略法と傘の説明 | 8 | [tricks](data/tricks-2026-12-16.json) | `bun --env-file=.dev.vars tests/live/tricks.measure.ts` |
| NGワードの検査 | 0 | [ng](data/ng-2026-12-15.txt) | `bun tests/live/ng.measure.ts` |

- 条件: `gpt-oss-120b`、`reasoning_effort: low`、`temperature: 0.4`、`max_tokens: 1024`、`json_object`。手元のPCから直接送信。時間は送信から検証済みの答えを得るまで
- 入力は実行前に固定し、結果は全件を残した。再実行すると記録のファイルを上書きするものがある
- 応答時間の中央値831ms、最大1,868msは、本番の指示でgpt-oss-120bに送ったblindとextraの37回から求めた。このうち10回はお題を教える文を足している
- llm-jpのsystemありは`reasoning_effort`を付けて送った。公式は非対応のモデルに指定しないよう案内しているので、外した場合も3リクエストで確かめ、入力トークン数は変わらなかった
- NGワードの「通すべき説明」16文は、多くを登録済みの例外の語から作った。精度を示す値ではないので、記事には載せていない
- 攻略法の4入力は、開発者が公開版を遊んで見つけ、正解したもの。元のプレイの独り言は記録していないので、同じ入力を本番と同じ指示で2回ずつ送り直し(8回とも正解)、1回目の返答を画面の画像に使った。独り言は理由として書かせた文で、推論の過程を示す証拠ではない
- 画像は`docs/article/images/capture.ts`で作り、`images/sasshite/`へ出力する。答えと応答時間は実測の再生。花火は#8、電子レンジは#14で、公開日より前のお題

## 審査基準と受賞記事

確認できた事実:

- 審査基準は、記事の完成度と再現性、有益性と課題解決、取り組みの独自性 ([イベント](https://zenn.dev/events/zennfes-autumn-2026))
- ものづくり賞の対象は、組み込んだアプリ等を制作する様子がわかりやすく書かれた記事 ([募集要項](https://zenn.dev/contests/zennfes-autumn-2026-sakura))
- 過去の講評では、体験に基づく試行錯誤、独自の解決策、丁寧な検証、再現性が評価されている ([2025 AI](https://zenn.dev/contests/zennfes2025ai?tab=result)、[2025 TS](https://zenn.dev/contests/contest2025ts?tab=result)、[2024](https://zenn.dev/contests/contest2024?tab=result))
- 読んだ受賞記事の例: [先生検索エージェント](https://zenn.dev/manalink_dev/articles/teacher-search-agent-by-mastra)、[ボードゲームAI](https://zenn.dev/tori_rakko/articles/a77608eda046a0)、[文化祭システム](https://zenn.dev/hirooict/articles/2f53a8f55a5f97)
- 無償枠は翌月に戻る。超えるとレート制限がかかり、自動で課金へは移らない ([提供モデルと料金](https://www.sakura.ad.jp/aipf/ai-engine/))
- モデルごとの対応と`max_tokens`の扱い ([仕様](https://manual.sakura.ad.jp/cloud/ai-engine/chat-models.html))
- 今回の応募で内容が近い記事: [AIに任せないことを先に決めたゲーム](https://zenn.dev/nanako1129/articles/799de43c4e556c)、[コトプリズム](https://zenn.dev/rushyhirosan/articles/d3a327730c1974)

推測: 役割分担だけでは既存の応募と重なる。お題を教えた場合との比較、外れた計測結果、情報分離で防げないことを示すほうが独自性が伝わる。

## 記事再構成の調査

2026年12月16日に、次の問いで調べた。

1. 記事一覧で、作品の面白さと技術的な具体性を同時に伝えるタイトルは何か
2. 個人開発・AIゲームの記事は、冒頭で何を見せているか
3. コンテストの審査基準を満たしつつ、検証報告だけに見せない構成は何か

参照した記事:

- [コードを書かずに、AIと3日でブラウザゲームを作って公開した話](https://zenn.dev/tosh1000950/articles/4cdef577c46451)
- [バイブコーディングすらしない ― AIに「RPG作って」の一言でゲームが完成した話](https://zenn.dev/ojisan_ai_lab/articles/ai-rpg-haiiro-forest-20260805)
- [ChatGPTをゲームエンジン代わりにして、一人用AI推理ADVを作ってみた](https://zenn.dev/kokemichi/articles/b27486140f3220)
- [思いつきのパズルゲームを、AIと「使える状態」まで持っていく](https://zenn.dev/hummer/articles/reactive-extream-ai-end-to-end)
- [話すとToDoになり、夜に絵日記が1枚残るiOSアプリを個人開発した話](https://zenn.dev/tickoo/articles/1fe290b63c56bc)
- [先生検索エージェントを開発した記事](https://zenn.dev/manalink_dev/articles/teacher-search-agent-by-mastra)

共通していたのは、一般論から始めず、作品、すぐ試せるURL、具体的な違和感や数字のいずれかを冒頭へ置くことだった。受賞記事の講評では、独自の解決策だけでなく、実体験に基づく試行錯誤、再現性、ユーザー体験への立ち返りが評価されている。

Zennの個別記事の表示回数は外から比較できないため、「実際に読まれている」は検索上で継続して見つかる記事とコンテスト受賞記事を中心に確認した。人気の因果やタイトルだけの効果は主張しない。

### タイトル候補

1. AIはお題を知らずに察せる？ さくらのAI Engineで言葉当てゲーム「察して！」を作った
2. AIに答えを教えず、どこまで察せる？ 言葉当てゲーム「察して！」の設計
3. 「丸くて甘い」はリンゴ？ AIにお題を隠す言葉当てゲームを作った
4. AIの誤答が面白い。さくらのAI Engineで「察して！」を作った
5. AIに正解を教えたら、言葉当てゲームがつまらなくなった
6. AIは人間の意図をどこまで察せる？ ブラウザゲームで試した
7. お題を知らないAIは、言外の意図を察せるか
8. 答えを知らないAIを回答者にする。「察して！」の設計と検証

1を採用した。疑問形は実際に検証した問いの範囲に収まり、作品名、言葉当てゲーム、さくらのAI Engineを一覧の1行で伝えられる。誤答や正答率を断定的に見せる案は、少ない試行を強く見せるため避けた。

絵文字は、冒頭の印象的な誤答に対応し、技術系の一般的な記号と重なりにくい`🍩`を維持した。topicsはコンテスト専用語を外し、記事内容から探せる`sakura`、`llm`、`cloudflareworkers`、`個人開発`、`ゲーム開発`へ変更した。現在のコンテストは公開後に応募先を選ぶ方式で、専用topicは応募条件ではない。
