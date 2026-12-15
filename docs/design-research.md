# デザイン調査

調査日: 2026-12-15。「画面」は390px幅で実際に開いて確認したもの、「記事」は紹介記事や検索結果で確認したもの。

## 事例

| 事例 | 確認 | 取り入れる | 取り入れない |
|---|---|---|---|
| [Wordle](https://www.nytimes.com/games/wordle/index.html) | 画面 | 空のますで残り回数を見せる。1日1題、答えを伏せた結果の共有 | 開始画面、案内のモーダル、広告を経てから遊ぶ流れ。緑と黄のます |
| [NYT Connections](https://www.nytimes.com/games/connections) | 画面 | 指示は盤面の上に1文だけ。残りの失敗数を盤面の近くに置く | 開始画面、角丸タイルの格子 |
| [NYT Strands](https://www.nytimes.com/games/strands) | 画面 | 作品ごとに地の色を1色決める | 長い案内文 |
| [ことのはたんご](https://plum-chloride.jp/kotonoha-tango/index.html) | 画面 | 例を使ったルール説明、回の番号 | 遊ぶ前に長いルールを読ませる構成、操作部品の多さ |
| [Contexto](https://contexto.me/en/) | 画面 | 入力欄を上に、遊び方をその下に常設 | 生成りの背景、角丸の箱 |
| [Semantris](https://research.google.com/semantris/) | 画面 | 「AIが分かってくれるか見てみよう」という間を置いてから結果を出す | 暗い背景と発光 |
| [Quick, Draw!](https://quickdraw.withgoogle.com/?locale=ja) | 画面(開始まで)、[記事](https://time.com/4572598/google-ai-game-drawing) | AIの見当違いな答えをそのまま見せて楽しませる。手描きの線 | データ収集の説明を入口に置くこと |
| [Akinator](https://m-s-y.com/app/review/akinator/) | 記事(サイトは自動アクセスを拒否) | 1つの答えを大きく出す。当たるかどうかの緊張感 | キャラクター。同じ相づちの繰り返しは[不満として挙がっている](https://medium.com/voice-games/review-akinator-567a83b54903) |
| [ボブジテン](https://jellyjellycafe.com/games/bobjiten) | 画面(紹介ページの写真) | 太い文字のお題だけで成り立つカード | 黄色と黒の配色、人物の総柄 |
| [カタカナーシ](https://getnavi.jp/variety/439061/) | 記事 | 禁止を、うっかり破る面白さとして扱う | なし |
| [Taboo](https://en.wikipedia.org/wiki/Taboo_(game)) | 記事 | 当てる語のすぐ下に禁止語を並べる配置 | カード型の枠 |

Wardle氏は、1日1題にしたのは物足りなさを残すためだと語り、絵文字の共有は遊ぶ人が手で打っていたものを機能にした([Game Developer](https://www.gamedeveloper.com/marketing/josh-wardle-reflects-on-the-the-unconventional-road-to-wordle-s-success)ほか)。

生成AIらしさを避けるため、[OpenAI](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4)、[Claude](https://claude.com/resources/articles/improving-frontend-design-through-skills)、[frontend-designスキル](https://github.com/anthropics/skills/tree/main/skills/frontend-design)の資料も読んだ。スキルの資料は、生成りの背景とテラコッタ色の組み合わせを典型例に挙げている。刷新前の配色がこれに当たる。

## 刷新前の課題

- 390px幅で、遊び方と例が入力欄より上にあり、送信ボタンが画面の下に追い出される
- お題、NGワード、遊び方、例が1枚のカードに同じ強さで並び、主役がない
- AIの答えが履歴の1行として増えていくだけで、待つ時間にも答えが出る瞬間にも変化がない
- 回を重ねると入力欄が下へ動き、AIの答えと離れる
- 残り回数が0でも、送るまで理由が分からない(仕様と不一致)

## 方向性の比較

| 案 | 内容 | 判断 |
|---|---|---|
| A. 出題カード | Tabooのように、お題と禁止語を1枚の札に収める | 分かりやすいが、AIの答えが脇役になる。よくあるカードUIに近い |
| **B. 回答フリップ** | クイズ番組のように、AIが白い板に答えを書き、○×が付く | **採用**。答えが主役になり、誤答が大喜利の回答のように読める。書く、見せる、採点する流れが待ち時間の演出になる |
| C. 黒塗り文書 | NGワードを黒塗りで表し、文字組みだけで見せる | 制約は際立つが、読めない黒塗りは制約の提示と矛盾する。答えが出る瞬間も作りにくい |

## 初版の見直し

Bの初版は、空色の地に白いフリップを置くだけにとどめた。情報は整理できたが単調で、ゲームに見えなかった。番組の要素をフリップしか使っていなかったため、次のものを足した。

- 出題モニター、スタジオ、解答席という場面の切り替え
- 状態に反応する回答者。Akinatorのキャラクターは見送ったが、不満の原因は同じ相づちを文字で繰り返すことだったので、話させずに表情だけを変える
- 早押しボタン、得点板、正解時の紙吹雪
