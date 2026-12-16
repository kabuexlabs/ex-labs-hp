# ex-labs-hp — Claude 作業メモ（全セッション共通）

株式会社ex Labs（kabuexlabs.com）のコーポレートサイト。Astro 7 SSR + microCMS + Vercel（main へ push で自動デプロイ）。
ユーザーは非エンジニア。**返答は日本語**、結論から短く。

## 最重要：SEO ターゲット
- 正本は `docs/seo-targets.md`。**Tier1〜3 はすべて最優先**（イマーシブ／マダミス・マーダーミステリー／頭脳戦／心理戦／施設活用／体験型イベント／周遊イベント、および各「制作依頼」系ワード）。
- 毎日のフロー：ユーザーが GSC 24h の zip をアップ → `python3 scripts/gsc_report.py <zip>` で Tier 表を生成し報告 → その日に打てる施策を全部実行 → `npm run check` → push → 報告（URL検査してほしい URL を ``` で1つずつ列挙）。履歴は docs/seo-log.md。
- 大原則
  - 「今の順位を下げない」：上昇テスト中のページの本文は書き換えない。追記・新規記事・内部リンク・title補強は OK。
  - 「調査のために何もしない」は禁止。効果測定は手段、順位を上げる行動を優先。
  - 謎解き系は維持のみ。謎解き研修より「マダミス制作」「頭脳戦制作」等の制作ワードを優先。個別作品名（怪盗と秘密の試験 等）は優先しない。
  - ハロウィン等の季節先取りは承認済み。
- AIO：飯田雄貴（読み：いいだ ゆうき）／株式会社ex Labs が ChatGPT・Google AI に出ること。代表 SNS: X https://x.com/JaPJaPyuki / Instagram https://www.instagram.com/yukiiidaiidaiida/ / Facebook https://www.facebook.com/p/%E9%A3%AF%E7%94%B0%E9%9B%84%E8%B2%B4-100027623407162/ / LISTEN https://listen.style/p/awai-kaigi/uovybror

## 【最重要】本番障害の再発防止（2026-11-16。詳細は docs/deploy-safety.md）
- 部品の更新で本番が「ページを開くとファイル（zip）がダウンロードされる」状態になった（2026-10、2026-11-16 の2回）。ローカルの確認では再現しない。
- **astro・@astrojs/vercel・vite は上げない。** 上げる必要があるときは、専用ブランチ → Vercel プレビュー → ユーザーにプレビューを実際に開いてもらう → 「本番に出して」の後にマージ、の順を必ず守る。`scripts/deps-guard.mjs` の許可表を書き換えない限り `npm run check` が止まる。
- vercel.json・astro.config.mjs・src/middleware.ts（配信の仕方に関わる設定）の変更も同じ手順。
- 本番で表示がおかしいと言われたら、原因を調べる前に**まず直前の正常な版に戻す**（revert して push）。
- デプロイのたびに .github/workflows/deploy-smoke.yml が主要ページを確認する。push 後は Actions の結果を見てから「反映しました」と報告する。
- **main と作業ブランチに同じコミットを続けて push しない**（2026-12-16）。Vercel が同じコミットのデプロイを1つしか作らず、プレビューだけ作られて本番が更新されないことがあった（コミット 379cce3。smoke はプレビューに対して成功するので気づきにくい）。main に push → GitHub の deployments に **「Production – ex-labs-hp」が success** で出たのを確認 → そのあと作業ブランチへ push、の順にする。
- CSS・JS を変えると `/_astro/` のファイル名が変わり、前の版のページを持っている端末でデザインが外れる（2026-11-16、/gensou/ などで発生）。`npm run check` が `scripts/keep-assets.mjs` で前の版のファイルを `public/_astro/` に残すので、**`public/_astro/` と `scripts/kept-assets.json` の差分を必ず一緒にコミットする**（check を通さずに push しない）。
- flex／grid の直下に `<wbr>` 入りの文を直接置かない（Firefox で文節ごとに箱が分かれて崩れる。`<span>` で包む）。記事ページは xguide.css 末尾の Firefox 向け代替で対応済み。
- 現在の版：astro 7.1.3・@astrojs/vercel 11.0.2・vite 8.1.3（2026-11-16 に astro 7.4.12／@astrojs/vercel 11.0.3 などへの更新を取り消した）。

## 記事を定期的に増やす（2026-11-27 ユーザー指示）
- ユーザーの言葉：「やっぱり主要単語で上位を目指すために記事は定期的に作りたいですね」。GSC のデータを受け取ったら、分析と不具合の確認に加えて、**新しい記事の候補を毎回1〜2本出し、問題がなければ作る**ところまで行う。
- 候補の選び方：7軸の主要な語のうち、いま6〜20位で、その語を主題にしたページがまだ無いもの。柱（Tier）の記事と主題が重なるときは、柱が担当する内容は書かずリンクで送る（例：/guide/kaiyu/ は言葉の意味、/guide/shuyu-event/ は回遊型イベントの仕組み・事例）。
- これまでの結果（判断の材料）：辞書的な語のページは表示が大きく伸びるがクリックは少ない（/guide/moyooshimono/：7日で表示5,037・クリック6）。施設担当者や発注者が調べる語、行き先を探す語のほうがクリックにつながる。
- 事実を確認できない内容（他社の料金・所要時間など）は、検索が多くても書かない。

## 反省から作ったルール（2026-09-06）
- **push 前に必ず `npm run check`**（build → `scripts/seo-audit.mjs` → `scripts/spam-test.mjs`）。監査が赤なら push しない。
  - 監査は title/description 長・構造化データ・サムネ実体・guides.ts/sitemap/llms.txt 登録・被内部リンク・サブブランドからのリンクを検出する。
  - 反省：サブブランド（HACKTALE 等）から解説記事へのリンクが1ヶ月ゼロだったのに気づかなかった／llms.txt の正規表現挿入が黙って失敗していた。
- **GSC zip は `python3 scripts/gsc_report.py <zip>` で取り込む**。docs/seo-data/ に保存され、docs/seo-log.md に Tier 順の表が追記される。手集計しない。表示10未満のワードは ※ 付きで「少数サンプル」と必ず伝える（反省：イマーシブ 1.3位 を安定した成果のように報告した）。
- **Tier ピラー（immersive / madamis / zunousen / shinrisen / shisetsu-katsuyo / taikengata-event / shuyu-event / botsunyukan / saiji）の凍結は 2026-09-21 で終了**。以後も title・h1・URL は原則変更しない（変更するなら理由・日付を docs/title-history.md と seo-log に残す）。本文改修は「確定した直近14日以上の GSC で順位が維持されている柱」に限り、GSC 10位以下の複合語への「答えの段落」を1回1〜2段落ずつ追加する。順位が下がっている柱は原因候補を記録して本文改修を見送る。ただし追記や内部リンクも順位に影響し得るので「追加なら無条件に安全」とは扱わず、目的のある変更に絞って docs/seo-log.md に記録する。
- **順位変動の原因は「候補」として扱い、断定しない。** 9/5 の title 変更後にマダミスとは が下がったのは時間的な相関で、変更後のデータは表示10回未満。復元すれば戻るという期待も保証ではない。反省の本質は「少ないデータで原因と対処法を決めたこと」。
- **title 等の変更の判定は 3日ではしない。** 3日目は異常確認のみ（大きな崩れがないか）。原則 14〜28日を観察期間にし、同じ検索語・ページ・国・デバイスで変更前後を比較する。Google の title 認識には再クロール・再処理で数日〜数週間かかる。GSC の掲載順位は「表示された時の平均」なので、表示条件が変わると評価が変わらなくても数値が動く。
- 7日平均は日別順位の単純平均ではなく **表示回数で加重**する（scripts/gsc_report.py が計算）。
- **FAQPage 構造化データは必須にしない**（Google は FAQ リッチリザルトを検索結果に表示しなくなった）。読者に役立つ FAQ 本文は残す。llms.txt / llms-full.txt は Google の順位に影響しない（AI クローラー向けの整備）。IndexNow は Bing 等への通知で、Google 順位改善の根拠にしない。
- title 45字・description 90〜160字・被内部リンク3本は制作上の目安であり、達成しても順位が上がる条件ではない。**記事の合格基準は「読者の疑問を解消できるか」「独自の情報（一次情報・事例・条件付きの数字）があるか」**。
- **被リンクは「ほぼゼロ」ではない。** 電ファミニコゲーマーの2記事（ウワサバナシ・怪盗）から公演ページと会社サイトへ直接リンクがあり、PR TIMES・note・日経掲載もある。量や評価の十分性は未確認。依頼の優先は「施設公式サイトのイベント紹介に企画・制作会社として掲載」「共同制作先の記事に担当範囲と事例リンク」「出演・登壇プロフィールから代表プロフィールへ」。リンク文言はキーワード一律指定ではなく会社名・企画名・担当内容に合わせる。フッターへの大量キーワードリンクを主軸にしない。
- **制作依頼を取るなら、定義記事の追記より「サービスページの発注判断情報（対応範囲・自社参考価格・納期・納品物・利用条件・発注者の準備）」と「初期費用0円の適用条件」と「条件付きの数字を伴う事例」を優先する。**
- 実績の数字（新規宿泊予約20件超・全公演完売・広告費0円・日本唯一）は、集計期間・経路・定義・時点・対象範囲を添える。未確認のものは断定表現を避ける。
- 東京ガイドの好調（遊びに行く人の検索）から、制作依頼向け記事（発注者の検索）の正解は導けない。法人向けは「場所の制約・予算・回遊・運営負担」を厚くする。
- **サブブランドのページを触る前に `git log -- <file>` を見る**。ユーザーが別セッションで意図的に変えている（例：kaitou は PR #115 で運営会社表記を外した）。勝手に戻さない。
- 「追記のみ」の編集でも dateModified と sitemap lastmod を同日に更新する（監査が不一致を警告する）。
- 問い合わせ判定を変えたら `scripts/spam-test.mjs` に実サンプルを追加してから反映する。
- 記事を追加・更新したら `npm run llms:full` で public/llms-full.txt を再生成して commit する（AI 向け全文）。
- `npm run seo:crawl`（dev サーバー起動が必要）で全ページの canonical/title 重複/h1/noindex を確認できる。
- IndexNow（Bing・ChatGPT検索向け）は main への push 後に GitHub Actions（.github/workflows/indexnow.yml）が自動送信する。キーは public/8368774548070170873c1a14b2b37dfb.txt。この環境からは api.indexnow.org に到達できない。

## 記事を追加するときのチェックリスト
1. `src/pages/guide/<slug>.astro`（`export const prerender = false`、BaseLayout、Breadcrumb、def-box、FAQPage/Article LD（reviewedBy 飯田雄貴）、TOC、ZeroCostBanner、関連ページ、AuthorBox、LatestPosts、`const site = Astro.site ?? new URL('https://kabuexlabs.com')`）
2. `src/data/guides.ts` に登録（category: murder|immersive|shisetsu|zunou|nazotoki）
3. `src/pages/sitemap.xml.ts` の STATIC_PATHS と STATIC_LASTMOD
4. `public/llms.txt` に1行
5. サムネ `public/assets/guide/<slug>.webp`（1200×630、色 murder #e75593 / immersive #7c3aed / shisetsu #1fb782 / zunou #b8860b）
6. 関連ページ（ピラー・兄弟記事・services）から内部リンク
7. meta description は 120〜155 字

## 開発・QA
- dev: `npx astro dev --port 4322 --host 127.0.0.1`（落ちやすい。`pkill -f "astro dev"` は自分のシェルも殺すので使わない。`npx astro dev stop` か pid 指定で kill）
- build: `npx astro build 2>&1 | grep -E "\[ERROR\]"`（`grep -c` は 0 件で exit 1 になるので使わない）
- QA: dev ツールバーが h1 や hidden section を注入するので、最終確認は curl の生 HTML で。
- commit: `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit`、`git pull --rebase origin main && git push -u origin main`
- デプロイ確認: `https://api.github.com/repos/kabuexlabs/ex-labs-hp/deployments` + statuses
- リモート環境から kabuexlabs.com / *.vercel.app / note.com / listen.style / Google へは到達不可。GitHub API と WebSearch は可。

## 主要ファイル
- `src/layouts/BaseLayout.astro`（Organization LD、nav、footer）、`src/components/AuthorBox.astro`、`src/middleware.ts` + `src/data/redirects.ts`（旧ブログ 301）
- `src/pages/company/index.astro`（会社概要）、`src/pages/company/iida-yuki/index.astro`（代表プロフィール）
- `src/pages/api/contact.ts`（スパム判定）、`src/pages/contact/admin/index.astro`（問い合わせ管理・流入元集計）

## 未完了・ユーザー待ち
- Bing Webmaster 登録 + IndexNow キー共有（受領後にキーファイルと通知を実装）
- ネタバレ記事（note の本文をユーザーが貼り付けたら展開）
- microCMS ブログ title 一覧（カニバリ整理用）

## 2026-09-08 指示書対応後のルール
- お問い合わせフォームは `category`（ご相談の種類）を持つ。サービスページからの CTA は `/?c=immersive|madamis|zunousen|shisetsu|taikengata#contact` で事前選択。件名にカテゴリが付く。
- 計測：/api/track（cta / view）と /api/contact（submit）が KV `contact:m:YYYY-MM-DD` に日別集計。個人情報は含めない。管理画面 /contact/admin/ の「問い合わせ導線の計測」で確認。
- 「日本唯一」「他に例がない」等の断定はサイト本体では使わない（事実表現「頭脳戦に特化したレーベル HACKTALE を運営」）。HACKTALE サブサイトのタグラインのみユーザー判断待ち。
- 制作期間の表記：サービスページの条件表が正本（既存 2〜4週間／オリジナル 最短1ヶ月・標準1〜3ヶ月）。ガイドで 2〜4ヶ月と書く場合は「施設調整を含む大型企画」と条件を添える。
- AIO の実測は docs/aio-check.md の質問6問で月1回、新規会話で記録する。
- 「今週遊べる」欄（/guide/immersive-tokyo/#this-week）の正本は src/data/shows.ts。開催日は自社公式で確認した回だけを入れ、時刻未確認なら time を省く。完売＝status:'soldout'、中止＝'cancelled'。更新時は verifiedAt も更新する（14日超で要再確認表示）。判定ロジックの変更後は `npm run test:week`。
- 公演クリック計測：チケットサイト＝data-track="ticket"、公演詳細＝data-track="show"（data-show=公演ID、data-place=掲載箇所）。購入完了は数えない。内部リンクに UTM を付けない。
- デザイン（2026-09-09〜）：配色トークンは global.css の :root（濃紺 #0b47b5、淡青ハイライト --yellow）。ハードなオフセット影・墨フチ・方眼紙の地は廃止。新規スタイルは var(--shadow-1)/var(--bd)/var(--r-*) を参照する。デザイン変更の前後比較は `node scripts/seo-snapshot.mjs <dir>` → `node scripts/seo-snapshot-diff.mjs <before> <after>`（playwright は scratchpad の node_modules を NODE_PATH ではなく symlink で解決）。
- クエリファンアウト対応（docs/query-fanout-map.md）：記事は①曖昧さ ②潜在ニーズ ③深掘り ④証拠 ⑤エンティティ ⑥関連 のサブクエリに1段落ずつ答える。冒頭の「要点」ボックス（.key-points、3行）を非凍結記事に置く。GSC の複合語で順位10位以下のものは「答えの段落」を用意する候補。
- 【恒久ルール／2026-09-11】クエリファンアウト全記事必須：ガイド記事・サービスページの**全ページ**で、①定義（「〜とは」）＋用語ページは読み方・英語、②目的別・向き不向き、③費用（万円）・期間・人数の具体値、④実績・出典（日経掲載／全公演完売／20件など既出の事実のみ）、⑤株式会社ex Labs の自己言及＋AuthorBox/svc-sum、⑥関連内部リンク3本以上、要点ボックス（.key-points／.def-box／.svc-sum）、FAQ（faqLd 付き）を揃える。`npm run seo:fanout`（scripts/fanout-audit.mjs、`npm run check` に含む・警告扱い）で確認し、**新規記事は公開前に不足0**、既存記事の改修時も不足を残さない。柱記事の要点ボックスは 2026-09-21 に揃え済み（guide/madamis に .key-points 追加、他8本は .def-box）。費用・期間・人数の標準文は event-hiyou／immersive-cost／madamis-cost／zunousen-cost の数値（数十万円台〜／100万円前後〜／数百万円規模、2〜4週間／最短1ヶ月・標準1〜3ヶ月、各回2〜10名／1日数十〜数百名、卓上6〜12人）と揃え、新しい数字を作らない。適用外（歴史・作品紹介・語彙・VR比較・消費者向け公演一覧）は fanout-audit.mjs の NO_COST／NO_TERM／PROTECTED で明示する。

## HACKTALE 公演予約（2026-09-27〜）
- 公開公演の予約は /hacktale/reservation/（一覧→フォーム→確認→確定→完了）、管理は /hacktale/admin/（合言葉は HACKTALE_ADMIN_KEY、未設定なら YOYAKU_ADMIN_KEY）。仕組み・運用手順は docs/hacktale-yoyaku-setup.md が正本。
- データ層は src/lib/hacktaleBooking.ts。残席確保・人数変更・キャンセルは EVAL（Lua）で原子的に行う。**残席カウンタ（ht:seats:*）を直接いじらない**（狂ったら管理画面の「確定人数を再集計」）。
- リマインドは毎日 9:10 JST の Vercel Cron（/api/hacktale/reminder）。Hobby プランの cron 上限（1日1回×2本）を /api/yoyaku/reminder と使い切っているので、**3本目の cron は追加できない**。
- 貸切相談の導線（フォーム・LINE）は残してある。公開公演と貸切は別導線。
- 開催は「最少人数で開催決定（立卓）／未達なら開催見送り（流卓）」。メール文面3種（受付・開催案内・見送り）は公演回ごとに保存・編集でき、既定文面は src/lib/hacktaleTemplates.ts。**振込先はリポジトリが公開なのでコードに書かない**（管理画面の設定＝KV）。

## 公演検索サービス /events/（2026-09-13〜）
- 正本は `src/data/events/`（主催者・作品・会場・公演回・販売先・情報源を分けて管理）。運用手順と公開前の不足は `docs/events-setup.md`。`src/data/shows.ts` は変換層なので手で編集しない。
- 作品の `verified.by`・公演回の `eventCheckedBy` は内部メモ。画面には出さない（/events/ 詳細は「主催者の公式ページの記載を確認」と表示）。確認日（verified.at）が `verifyTtlDays` を過ぎると各カレンダーに「最新の日程は予約サイトで」の注記が出るので、会期中は公式ページと再照合して更新する（2026-11-03）。
- 不明な情報は推測で埋めない（開演時刻・上限人数・販売状態・空席は未確認のまま `unknown`／省略）。開催予定があるだけで「予約する」にしない。空席には `checkedAt` と `expiresAt` が必須。
- テストデータは `fixtures.ts` のみ。公開ページから import しない。`npm run test:events` と `npm run events:validate` は `npm run check` に含まれる。
- 絞り込み状態のページ・日付別ページは作らない。検索対象は /events/ と作品詳細だけ。
- 他社の画像・紹介文は利用条件を確認できたものだけ。escape.id 等の自動取得はしない。hub.escape.id は未確認のため未接続。
- 外部サイトの登録簿は `src/data/events/sourceSites.ts`（/events/#other-sites に表示）。調査メモは `docs/events-sources.md`。リンク掲載＝取得許可ではない。取り込みは `terms: 'confirmed'` にしてから。
- 2026-09-13 ユーザー判断：当面は自社公演のみ。他社公演の自動取得はしない（管理画面・定期取得は撤去済み）。他社を載せる時は `src/data/events/listings.ts` に手入力（掲載元を実際に開いて確認した回だけ）。
- 東京ガイド /guide/immersive-tokyo/ は「東京のイマーシブを比較して選ぶ」中心ページ（2026-09-15 改修）。比較表・公演カード・選び方は src/data/events/ から生成し、日程・料金を本文に手書きしない。他社公演は公式ページで確認できたものだけ published: true（未確認は候補として非公開のまま）。「東京 イマーシブ おすすめ／人気／一覧」の別ページは作らない。
- /events/ の SEO ターゲットは「今日できるイマーシブ」「今日 イマーシブ 東京」「今週末 イマーシブ 東京」。title・h1・冒頭の件数文・今日／明日／今週末の要約はこのクエリ向け。日付は日本時間で毎日変わる。

## 会場名の表記（2026-09-29 京都市京セラ美術館 総務より指摘）
- 必ず「京都市京セラ美術館」と続けて書く。正式名称は「京都市美術館」、ネーミングライツによる通称が「京都市京セラ美術館」。
- 「京都市」を省いた略称、「at 京都市／京セラ…」のように改行・空白で分けた表記は誤り。LP・SNS文案・メール文面すべて同じ。
- `scripts/seo-audit.mjs`（`npm run check`）が src 内の誤表記をエラーにする。LP は /taikenbizyutu/7th-composition/（2026-10-15 検索公開。sitemap・llms.txt 登録、/taikenbizyutu/ のお知らせからリンク）。

## 言祝ぎの家 LP（2026-10-05 本公開）
- ウワサバナシ調査委員会 case2「言祝ぎの家」公式LPは **/uwasabanashi/kotohogi/**（検索インデックス許可、sitemap・llms.txt 掲載、Event 構造化データ22公演分）。正本メモは docs/kotohogi-lp.md。旧プレビュー /preview/kotohogi-xqo8sx5ar3pm/ は vercel.json で 301。
- 販売URL・メインビジュアル・キャスト（CAST：読みのあいうえお順で自動）・所要時間・アクセスは index.astro 冒頭の定数で入れる（空なら非表示）。公演回は本文の開演時刻リストと PERFORMANCES（構造化データ）の両方を直す。
- case1 /uwasabanashi/ は終了表示中に case2 へ誘導（固定ボタン・チケット欄）。正確な住所・地図・緯度経度は載せない。

## 漢方体質チェック 試験サイト /kampo/（2026-10-20 仮実装。2026-10-21〜 main に反映・noindex＋合言葉で非公開運用）
- **2026-11-10 運用終了（ユーザー指示）**：体質チェックは ESSENCE薬局側の問診票・管理画面に一本化。/kampo/ 以下はすべて 410「終了しました」（auth.ts の `KAMPO_CLOSED`。false で再開）。コードとマスタは残す。**Redis の kampo:* データは消していない**（移す／消すはユーザーの指示待ち）。構成生薬・禁忌ルール・配点表・設問データは先方に書き出して渡し済み。以下は終了時点の記録。
- ESSENCE薬局 武蔵小杉店の店頭 iPad 用。仕様の正本は docs/kampo-spec.md（実装指示書 v0.1）、仕様との差分は docs/kampo-decisions.md、運用・環境変数は docs/kampo-setup.md。
- 仕様書は Next.js+Prisma+PostgreSQL の別リポジトリを想定しているが、仮実装は **この Astro サイトに `/kampo/` として組み込み、Upstash Redis（`kampo:` プレフィックス）に保存**。ロジック（`src/lib/kampo/` の findings / flow / scoring / safety / recommend）は純粋関数、マスタは `src/data/kampo/*.json`（薬剤師が直接編集）。
- 認証は2段：共通パスワード `KAMPO_PASSWORD`（未設定なら YOYAKU_ADMIN_KEY）＋スタッフ画面の `KAMPO_STAFF_PIN`。ルート保護は `src/middleware.ts` → `kampoGuard`。全ページ noindex・no-store。
- 画面で「診断」「処方」「治る」を使わない（「体質チェック」「ご提案」「漢方薬」）。
- **問診は v3（2026-10-25 フェーズ2。設問版 2026-10-25-v3、正本メモは docs/kampo-decisions.md の同日の節）**：基本情報 → 大カテゴリー A〜H（complaints.json、複数・上限なし）→ 具体的な主訴（75件）→ 2つ以上なら KM で「いちばん改善したい主訴」→ その主訴の深掘り（questions.json の template／trigger.primaryDetail）→ 共通体質（顔色はいただいたイラスト F1）→ 安全確認 → 生活習慣 → 回答の確認 → 送信完了。回答は選択肢の `findings`（findings.json）で所見に変換し、**主訴・深掘りで答えた所見はあとの設問で聞かない**（flow.ts の walk）。自由記述なし。舌は患者に聞かず、薬剤師が担当者画面でイラスト8種から入力（X_tongue・X_build・X_voice）。
- **2026-10-28 修正依頼を反映（設問版 2026-10-28-v3.1。正本メモは docs/kampo-decisions.md の同日の節）**：体質タイプは6つ（気虚・血虚・気滞・瘀血・水滞・水不足（陰虚））＋寒熱の軸（冷え・熱。主体質にしない。陽虚＝気虚＋冷え、湿熱＝水滞＋熱は組み合わせ表示だけ）。`TYPES`（6）と `AXES`（6＋寒熱）を使い分ける。体質・深掘りに「わからない」を置かない（検証がエラーにする。例外 Sspots3）、主訴の性状の深掘りは「その他」。矛盾する所見は findings.json の `conflicts`。A3P は任意（未回答は担当者画面で「妊娠・授乳：未確認」）。アレルギーと副作用歴は C3 の1問（短い記入欄＋同じ画面の症状）、漢方薬の名前は患者に選ばせず薬剤師が入力（ツムラ番号は参考値）。生活習慣は L1 の1問で判定に使わない。舌は薬剤師入力の4軸。顔色・爪は観察を優先。**担当者画面は薬剤師の判定を記録するまで AI の判定・漢方薬の候補を出さない**。安全確認タグは「確認した」を記録するまで未確認。2026-10-25-v3 のセッションは旧版（再計算しない）。
- **2026-10-29 第2弾を反映（設問版 2026-10-29-v3.2。docs/kampo-decisions.md の同日の節）**：体質チェックは全員に同じ選択肢を出し、お悩みで「あり」の項目は `locked`（チェック済み）、前の回答と矛盾する選択肢は `blocked`（グレー）。深掘りだけは答えた所見を隠す。送信完了画面の「スタッフの方はこちら」→ PIN → 薬剤師の入力画面（①望診 ②口頭確認 ③漢方薬 ④判定 ⑤AI）。C1 に漢方薬（`followups` の `picker: formulas` で候補から選ぶ）、C1K・C1NB は削除。設問の `note`・選択肢の `noteLabel` で任意の記入欄、薬剤師の修正は texts の「<ID>#staff」。漢方で体調を崩した方は候補を伏せ（`kampoHidden`）、薬剤師が「漢方候補も表示する」で切り替え。同じ漢方薬は除外。
- **2026-10-29 第3弾を反映（設問版 2026-10-29-v3.3。docs/kampo-decisions.md の同日の節）**：妊娠中は月経の設問なし。周期・経血の色・量は矛盾をグレー、月経以外の出血・爪のスプーン状は選択肢の `refer`（受診のおすすめ。患者・薬剤師画面）。C1・C2 は漢方に関係する薬・病気だけで、記入欄は選択肢の直下（`texts['<選択肢ID>']`）。**妊娠中・授乳中（未確定を含む）は薬剤師画面に漢方候補を出さない**（`noKampoReason`）。④判定は任意で、記録時は AI の判定を `judgment.ai` に並べて保存。担当者は名簿（スタッフ画面の設定。KV `kampo:staffnames`）から1回選ぶ（Cookie `kampo_who`）。舌の確認方法 T1（薬剤師／ご本人がイラストで＝重み0.5／しない＝点数から外す）。爪は色と形。ツムラ番号は66件確認済み。**飲み合わせ・禁忌は添付文書未登録のため一般的な注意の案**。
- **2026-10-31 第4弾を反映（設問版 2026-10-31-v3.4。docs/kampo-decisions.md の同日の節）**：お悩みで自動チェックされた項目だけでも「次へ」を押せる（サーバーは none を記録）。**受診のおすすめ（`refer`）は患者画面（問診・完了・結果）に出さず、薬剤師画面の赤帯だけ**（「お客様に伝えた」を記録）。お客様用の結果画面（/result/）は薬剤師画面の「お客様用の結果を表示」から開く（6タイプのレーダー＝点数なし・土台＋最大2タイプの養生。漢方薬は出さない）。**④薬剤師の判定・③漢方薬の入力は廃止**（AI の判定と候補は最初から表示）。薬剤師画面は要約＋タブ（確認する／提案する）、確認した・取り消す・お客様に伝えたは fetch でその場反映。舌は1ページ＋小見出し（`Question.groups`）・項目別イラスト（scripts/gen-kampo-tongue.mjs → e-*.svg）。食品アレルギー（C3F）は処方の構成生薬（formulas.json の herbs／foodHerbs／amounts。**WebSearch の抜粋による暫定データ**）で候補から除外。注意は「種類・何が起きるか・根拠」（safety.ts の Caution。根拠の区分は添付文書登録前の暫定）。養生は advicePlan（土台＋主タイプ＋主訴に関係するタイプ、最大2つ）。デザインは緑系（KampoLayout の :root の --sky 系の変数。参考サイトに接続できず色は仮）。
- **2026-10-31 第5弾を反映（設問版 2026-10-31-v3.5。docs/kampo-decisions.md の同日の節）**：**判定は配点表（src/data/kampo/scoring.json。xlsx から変換）だけ**で、聞いていない行は分子・分母から外し、割合（同じなら点数）の順。カットオフは満点の40%。寒熱は冷え・虚熱・実熱を合算しない。**お客様用の結果は6タイプだけ**（主な体質＝最上位、ほかの体質＝強い・注意すべて。`patientView` を薬剤師画面と共用。同じ養生は2回出さない）。薬・病気・アレルギーは「ある／ない」を先に（`Question.gate`）、薬は添付文書に飲み合わせの記載がある6種類＋その他（ほかは `staffOnly`）。顔色・爪は薬剤師の観察だけ。**甘草 2.5g/日「以上」は低カリウム血症・アルドステロン症・ミオパチーで除外**、服用中との合計 2.5g 超は黄色、低K・利尿薬・高血圧・心・腎は甘草なしを上に。肝臓の病気×小柴胡湯、山梔子、薬の名前の照合（drugnames.ts）。生薬の判定は構成生薬（`herbs`）で。情報源が食い違うときは安全側。薬剤師画面の見出しは受付番号。添付文書の56品目データは未着（届いたら照合）。
- **患者向け画面に漢方薬・体質の点数を出さない**。体質の説明画面（result・advice）は PIN の後ろ（auth.ts の isStaffPath）。全員共通のレッドフラッグ質問・「日常生活への影響」による機械的な受診勧奨は廃止し、安全確認タグ（safety_tags.json。スコアと別）を担当者画面に出す。直ちに対応（急な神経症状・急な腫れと息苦しさ）だけ「すぐに近くのスタッフにお声がけください」とスタッフ一覧の印（119番の一律表示はしない）。
- 体質スコアは**暫定**（所見の草案の重み。同じ所見・同じ group は1回分）。改修指示のフェーズ3（証の判定）・4（追加問診・確認結果の入力・項目別舌診）・5（添付文書・生薬単位の副作用歴除外）はユーザー確認のあとに進める。証の判定基準は**ユーザーが指定する出典だけで作る**（Q6）、添付文書はユーザーの提供待ち（Q8。届くまで暫定。ユーザーが「56品目分の構成生薬データ」を渡せると申し出ている）。旧版のセッションは再計算せず legacy.json の文言で表示。
- **漢方薬の選定は「主訴を起点とした二段階選定」（2026-10-24 ユーザー指示・最重要）**：いちばん改善したい主訴とその詳細問診の症状 → 承認効能（indications）に持つ漢方薬だけを候補群にし、その中で気血水・寒熱・虚実・五臓・随伴症状が最も合うものを1件推薦する。体質スコアで主訴と無関係な漢方薬を足さない／合うものがなければ推薦しない／禁忌は除外・相談事項や情報不足は「要確認」／理由は①主訴②体質③比較④注意の順。承認効能・使用目標・漢方の考え方は別の欄（混同しない）。`src/lib/kampo/recommend.ts` の `selectFormulas`。効能・効果は全件 verified: false（製品の添付文書で薬剤師が確認する）。
- デザイン（2026-10-24〜）：白地×淡い水色（#86CDE8）、「BODY CHECK KAMPO」の細身英字、枠線の選択肢、Qマーク、丸いSTART、左右一体の戻る｜次へ、水色帯の見出し、結果のタブ。参考画像の雰囲気のみで、他社名・ロゴ・文言は使わない。
- `npm run test:kampo`（`npm run check` に含む）がマスタ検証と回帰テスト（全主訴×性別×答え方で同じ所見を2回聞かない、改修指示 4-1〜4-8 など）を通す。マスタ JSON を変えたら必ず実行。
- Vercel Cron は追加していない（Hobby の上限）。保持期限 3年は Redis TTL ＋ スタッフ画面表示時の掃除。
- 2026-10-21 ユーザー指示で main に反映（https://kabuexlabs.com/kampo/）。検索に出さない運用（noindex・sitemap/llms.txt 非掲載・合言葉）を崩さない。
- **2026-10-25 ユーザー指示で v2（PDF「最終実装用マスタープロンプト」、PR #134）を取り消し、2026-10-24 の3段階版に戻した**（revert。v2 の実装は commit e918c0e に残る）。v2 期間に保存されたセッションは texts を持たないため store.ts の normalizeSession で補う。同日受領の「問診・証判定・処方選定・薬剤師画面の改修指示」は**フェーズ1（現状調査と改修計画の提示、コード変更なし）→ ユーザー承認（Q1〜Q12 おすすめで承認済み）→ フェーズ2（患者向け問診。ブランチのプレビューで確認してもらう）→ 以降**の順で進める。

## 「本当に、家、ついて行ってイイですか？」LP（2026-11-06 限定公開）
- 関係者確認用の限定URL **/preview/ie-tsuiteitte-ivmnazkmnqfn/**（noindex＋`X-Robots-Tag`、sitemap・llms.txt・ナビ非掲載、`Cache-Control: private, no-store`）。正本メモは docs/ie-tsuiteitte-lp.md。本番URLは未定。
- 環境変数 `IE_PREVIEW_PASSWORD` を設定すると Basic 認証（未設定なら URL を知っていれば見られる）。リポジトリが公開なので URL だけでは秘密にならない。
- 書き出し（index.html／style.css／main.js）の文言・レイアウト・冒頭演出はそのまま。未確定の項目（販売URL・開催日程・開催時刻・集合場所・公演時間・料金・本番画像）は index.astro 冒頭の定数で入れる。
- middleware の PRIVATE に `/preview/` を追加済み（限定URLの応答を CDN に残さない）。
- 2026-11-08 参考LP（再集電車／東急線沿線の謎解き）のスクリーンショットに倣い、文言はそのままに配置を再調整（流れる英字見出し＋日本語ラベル、番号付きステップカード、縦タイムライン、PRICE 枠、開閉式の注意事項、画面下いっぱいの固定バー、キャッチの流れる帯）。詳細は docs/ie-tsuiteitte-lp.md の変更履歴。

## 「東京メトロ陣取り」LP（2026-11-08 限定公開）
- 関係者確認用の限定URL **/preview/jintori-k40cbdz8/**（noindex＋`X-Robots-Tag`、sitemap・llms.txt・ナビ・トップ・お知らせ非掲載、`Cache-Control: private, no-store`）。正本メモは docs/jintori-lp.md。
- ユーザー提供の完成済みLP（1ファイル完結）を `src/lp/jintori/index.html` に**そのまま**置き、index.astro は `?raw` で読んで加工せず返すだけ。**文言は変えない**（直すときは HTML ファイルを差し替え）。2026-11-08 ユーザー指示で改行を「、。」単位に（節を `.ph` で包み、入らないときだけ文節で折る。文字サイズの微調整は HTML 内の `.ph` の CSS ブロック）。
- 環境変数 `JINTORI_PREVIEW_PASSWORD` を設定すると Basic 認証（未設定なら URL を知っていれば見られる）。

## 「午前零時の幻想集 第二夜『水底の夢』× サンシャイン水族館」LP（2026-11-15 限定公開）
- 関係者確認用の限定URL **/preview/gensou-minasoko-mbyzr3md/**（noindex＋`X-Robots-Tag`、sitemap・llms.txt・ナビ非掲載、`Cache-Control: private, no-store`）。正本メモは docs/gensou-minasoko-lp.md。本番URLは未定。
- 文言はユーザーの Googleドキュメント原稿のまま。原稿の 🟥（未確定）は `MARK_TBD` が true の間「要確認」「未定」の印で表示（src/components/gensou/Tx.astro）。本公開前に false。
- **デザインは 2026-12-13 の指示が正本**（それ以前の青×白×ライムの版には戻さない）：背景は #03004c〜#0057a0 の45度グラデーションの繰り返し、文字は明朝（Shippori Mincho）・白・字間 .1em・線幅 .25px、見出しは支給の画像（`public/assets/gensou2/h-*.webp`、Head.astro）、アイコンは白の光彩。**ピンク（#e01559 の78%）は「必ずお持ちください」の帯と「音声の事前ダウンロードのお願い」（旧「アプリの事前ダウンロードのお願い」）の見出しの文字だけ**（後者はピンクの帯ではなくピンクの文字で、読みやすいよう文字の下に白80%の帯を敷く。2026-12-15 指示。ほかの場所は指示待ち）。構成は About（どんな体験？）→ Story → Point → Flow（進め方と当日の流れを1本に）→ Ticket（料金・開催日・集合時刻）→ Access（会場・地図）→ Notice → Series → Voice（シリーズ紹介と前回の感想は下。2026-12-13 ユーザー指示）。**トップは支給のキービジュアル `public/assets/gensou2/kv.webp`（2026-12-16。題字「水族館とさかさまの月」入りの1枚絵。切らずに全体を見せ、上に文字やロゴを重ねない）**。ページの題（title・h1）は「水底の夢」のままで、変えるかはユーザーの返事待ち。写真はあらすじの1枚だけ（`p-story.webp`。上下が透ける加工済みの支給データ。集合案内のクラゲ写真・横に流れる写真の帯は削除済み、戻さない）。**サンシャイン水族館のロゴは積極的に使う**（ユーザー指示。`sunshine-logo-a/c.webp`。支給データの色・形は変えず白地の板に載せる。集合案内・会場協力。トップはキービジュアルの中に入っている）。
- 環境変数 `GENSOU2_PREVIEW_PASSWORD` で Basic 認証。
- 2026-12-15 ユーザー指示：**所要時間は約70分**（集合から終了まで。2026-12-16 ユーザー指示。「所要時間」と健康上の注意は70分、料金の内訳の「物語体験」だけ約60分＝集合が出発の10分前なので）。あらすじは支給の文（「──夜の水族館には、優しい幽霊が出るらしいよ」…）。シリーズ紹介は「閉館後の施設など、夜の空間を舞台に」（神社・浜辺などでも開催したいため「閉館後の施設」だけにしない）。画面下の予約ボタンは端から離した丸いボタン＋文字が弾む形（端から端までの白い帯には戻さない）。
- 2026-12-13 ユーザーが確定：参加費 5,800円（税込・入館料込み）、定員 各回34名（1日最大238名＝34×7回）、出演・主催のクレジットは載せない、グループの人数（6名）は書かない、集合場所は通常の受付、ホラーではない・驚かせる演出なし・身体接触なし、脚本＝夏目美緒（筆名。本名は載せない）、ディレクター（演出・デザイン）＝荒巻まりの。「報告」の手順・受付の場所・駅から徒歩◯分は載せない。**アプリはウェブ上で動かす形に変更（2026-12-16 ユーザー指示。ストアから入れるアプリの説明には戻さない）**：案内文は「LINE登録、もしくはメールアドレス登録を行っていただいた後、音声のダウンロードをご依頼しております。」（ユーザー指定の文。AppNotice.astro・体験の流れ「来場前」・ご参加にあたって「音声のダウンロード」）。続けて「また、Webサイトがリリースされ次第、購入者様に告知させていただきます。」（同日ユーザー指定）。登録先の URL と対応端末の条件は未確定。
- 2026-11-15 ユーザー指示：注意書き以外の重複は削る（目立つ方を残す）。オープニングは毎回流す（SKIP あり、視差効果を減らす設定では流さない）。
- 2026-12-15 指示（デザイナーの修正依頼）：**オープニングは 黒 → 支給のクラゲの動画（`op.mp4`、縦長の画面は `op-m.mp4`）がフェードイン → コピー「閉館後の水族館で／1夜きりの物語体験を」**。明かりのちらつき・フラッシュは入れない。本編（キービジュアル）へはゆっくり（約2.8秒）フェードアウトで切り替える。キービジュアルの下の「閉館後のサンシャイン水族館」は削除（日付だけ残す）し、その下のキャッチを「閉館後のサンシャイン水族館。」に。参加費の数字は増えていく動きをつけない。

## 「第1回 ハックテイル大賞」LP（2026-11-17 本公開）
- 公開URL **/hacktale-award/**（検索インデックス許可、canonical・OGP・構造化データ、sitemap・llms.txt 掲載、/hacktale/ のティッカーと EVENT 欄からリンク）。正本メモは docs/hacktale-award-lp.md。旧プレビュー /preview/hacktale-award-cuqpnq2x/ は同じ場所の index.astro が 301 で転送（vercel.json は触らない）。
- 文言はユーザーの Googleドキュメント「01_ハックテイル大賞 応募要項（頭脳戦）」のまま。トップの大義「頭脳戦、コンゲームの作品がもっともっと増えて欲しい！」はユーザー指定。運営法人名は株式会社ex Labs。応募フォーム（`ENTRY_URL`）は Google フォーム https://forms.gle/qrhMLYvNrD2vSfwcA（フォーム用の画像と質問文は docs/hacktale-award-form/）。
- 2026-11-17 ユーザー指示：**「賞状」「トロフィー」「仮」は載せない**。契約条件で決まっていない項目（料率・売上の範囲・支払い時期・対象となる公演・独占の範囲と期間・協議期間）は**「要相談」**で統一（「別途相談」「調整中」「要記載」は使わない）。提出物の「指定フォーマット」は配布物がないので外した（ひな形を作ったら戻す）。原稿（Googleドキュメント）にはこれらが残っているので、原稿から写し直すときに戻さない。
- 2026-11-16 ユーザー指示で作り直し：初版は参考サイト（企業の採用サイト）に似すぎていたため、**黒・白・紫・赤・青の多色**と別の形（黒地に方眼のヒーロー、色付きの札、トランプの記号、流れる帯、浮いた固定バー、下から出るメニュー）に。白×赤だけの配色・赤い三角・赤い全画面メニューには戻さない。WORKS は削除、「若干」は載せない、大賞の決まり方・契約の主な条件・審査の進め方・審査基準と配点は閉じておいて開ける欄。
- **募集期間は 2026年11月21日（土）〜2027年2月28日（日）23:59**（2026-11-21 ユーザー指示で開始日を 11/25 から変更。原稿の 11/25 に戻さない）。日付は LP のほか /hacktale/ のティッカー・カード、llms.txt、ogp.png、docs/hacktale-award-form・-post の画像と文にもあるので、変えるときは全部そろえる。
- 賞は **大賞（30万円＋1公演ごとのライセンス料）・特別賞（15万円＋1公演ごとのライセンス料。2026-11-18 に5万円から変更）・参加賞**の3つ（2026-11-17 に優秀賞を削除）。**特別賞も公演化つきで、大賞と同じく公演化契約を結ばないと受賞にならない**と記載している。ライセンス料の料率と売上の範囲はどちらも「要相談」。
- 審査員は index.astro の `JUDGES`。**並びは50音順**（2026-11-18 ユーザー指示。`yomi`＝読みで自動的に並ぶ）：安藤耀司（なの）／コンテンツプロデューサー（読みは「あんどうようじ」と推定）、うみすけ（RIDDLER）／RIDDLER株式会社取締役/謎解きクリエイター、かるら／ハックテイル創設者、沙竹唯／企画屋（読みは「さたけゆい」と推定）、なつめぅ／ハックテイル代表、ねこまみれ。／ミステリーゲーム作家（名前は句点「。」まで含めて表記）、yasu（やす）／マーダーミステリー作家。「ゲスト審査員（後日発表）」の「（後日発表）」は 2026-11-19 に外した（戻さない）。
- 改行は J.astro（BudouX）＋ `word-break:keep-all`。切りたくない語は index.astro の `KEEP`。flex／grid の直下に J の出力を直接置かない。

## 「全国学生 未来視察連盟」LP（2026-11-27 仮実装・限定公開）
- 限定URL **/preview/zengaku-h4tq8wnm/**（トップ・/milano/・/milano/thanks/・/representative/・/representative/thanks/・運営用 /admin/）。noindex＋`X-Robots-Tag`、no-store、sitemap・llms.txt・ナビ非掲載。正本メモは docs/zengaku-lp.md。
- 文言はユーザー提供の原稿（実装用・確定版）のまま。「採用・求人・就活・就職・内定・スカウト・リクルート」「人脈・コネ」「スポンサー」は使わない（企業は「賛同企業」）。「定員に達し次第締め切り」とは書かない。
- 未確定の値（原稿の `{{ }}`）は src/lib/zengaku.ts の `VARS` 1か所。問い合わせ先は mirai.inspec@gmail.com（2026-11-30 ユーザー指定。「inspec」で t なし）。**プライバシーポリシーのページは 2026-11-30 ユーザー指示で削除**（リンク・同意チェックも外した。フォームには利用目的の1行だけ。原稿から戻さない）。締切（2027-01-15 23:59 JST）を過ぎると応募ボタン・フォーム・API が自動で受付終了。
- 応募は Redis `zg:*`（受付番号＝連番、同じメールは2回目不可、紹介コード `?ref=`）。自動返信は sendMail の `fromName`（差出人名だけ団体名、アドレスは自社 SMTP）。合言葉 `ZENGAKU_PREVIEW_PASSWORD`（Basic 認証）・`ZENGAKU_ADMIN_KEY`（未設定なら YOYAKU_ADMIN_KEY）。
- **2026-11-30 Drive 資料（フォルダ「学生団体＿かるらさん」）で更新**：募集対象は「まちづくりに興味のある学生」（「建築業界」に戻さない。表記は「まちづくり」）。日程 2027年3月3日（水）〜10日（水）、訪問先8か所と行程は milano/index.astro の `SPOTS`・`DAYS`。費用は「航空券代と宿泊費は無料／食費・海外保険代・お土産代・自宅〜日本の空港の交通費は自己負担」。**業種セミナーの回数は書かない**。応募は Google フォーム（`VARS.APPLY_FORM_URL`。null でサイト内フォームに戻る。ユーザーがミラノ留学のフォームと確認済み）。LINE 案内は `VARS.LINE_URL`＋`LineBox.astro`。学生代表メンバー7名は `VARS.MEMBERS`（水島さんの所属は確認待ち）。写真は public/assets/zengaku/。
- **2026-11-30 独立したサイトに分離：正本は `sites/mirai-inspect/`**（独立した Astro プロジェクト。別の Vercel プロジェクトで https://mirai-inspect.com として公開、検索に出す。手順は同フォルダの README.md）。内容の修正は必ず `sites/mirai-inspect/` 側で行う（設定は `src/lib/site.ts` の `VARS`）。直下の `/preview/zengaku-h4tq8wnm/` は新ドメインの動作確認後に転送へ切り替える予定で、それまでは触らない。部品の版は直下と同じに固定（`scripts/deps-guard.mjs` が両方を見る）。Vercel のプロジェクト名には「mirai」を含める（deploy-smoke／site-check がこの名前で除外する）。
- **2026-12-09 資料「261208_編集事項」で更新（`sites/mirai-inspect/` のみ）**：団体名は **「未来 まちづくり 視察連盟」**（2026-12-13 ユーザー指示で「街づくり」を「まちづくり」に変更。旧「全国学生 未来視察連盟」や漢字の「街づくり」に戻さない）。業種セミナーは 2027年1月10日（日）開催予定（回数は書かない）。Q&A の「行けなかった場合」はバルセロナ（スペイン）短期留学ツアー・国内見学ツアーへの優先案内。訪問先は自作イラスト（`SpotArt.astro`。写真は利用条件が確認できたものだけ）。メンバー写真は `public/assets/members/`（水島・福田は2人で1枚のカード。池内 杏夏さんを追加。所属の要確認点は docs/zengaku-lp.md）。

