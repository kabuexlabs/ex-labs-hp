# 全国学生 未来視察連盟 LP（仮・限定公開）

- URL（限定公開）：https://kabuexlabs.com/preview/zengaku-h4tq8wnm/ （2026-11-27 仮実装。ブランチ claude/zengaku-lp-implementation-u4q0bv）
- 原稿：ユーザー提供「全国学生 未来視察連盟 LP 原稿（実装用・確定版）」2026-11-27。文言は原稿のまま。
- デザイン：ユーザー提供の参考スクリーンショット（トビタテ!留学JAPAN／日米学生会議）の雰囲気のみ。白×淡い水色、赤と青のアクセント、明朝の見出し＋筆記体の英字小見出し、赤い丸ボタン、画面下の追従ボタン（黄色の札）。**参考サイトのロゴ・画像・文言は使っていない**（赤と青の2点を点線で結ぶ「視察ルート」の印、ミラノのアーチの線画は自作 SVG）。

## ページ（原稿のパス → 実際のパス）
| 原稿 | 実際 | ファイル |
|---|---|---|
| `/` | `/preview/zengaku-h4tq8wnm/` | `src/pages/preview/zengaku-h4tq8wnm/index.astro` |
| `/milano` | `…/milano/` | `milano/index.astro` |
| `/milano/thanks` | `…/milano/thanks/?t=受付トークン` | `milano/thanks/index.astro` |
| `/representative` | `…/representative/` | `representative/index.astro` |
| `/representative/thanks` | `…/representative/thanks/` | `representative/thanks/index.astro` |
| `/privacy` | （なし） | 2026-11-30 ユーザー指示で削除 |
| （運営用） | `…/admin/` | `admin/index.astro`：応募一覧・知った経路（大学／学生団体／施策）・紹介コード別人数・CSV |

共通部品：`src/components/zengaku/`（ZLayout＝head・ヘッダー・フッター・共通CSS、Head＝見出し、Field／FormKit＝フォーム）。改行は `src/components/gensou/J.astro`（BudouX）。

## 未確定の値（原稿 0.3 の `{{ }}`）
`src/lib/zengaku.ts` の `VARS` 1か所で入れる。null の間は原稿の「仮の表示」を出す。
- `CONTACT_EMAIL`・`OPERATOR`：**公開前に必須**。未設定の間は画面に「準備中／事業者名・所在地」＋赤い「未定」の印。自動返信メールの「■ お問い合わせ」と※の行は出さない。
- `SUPPORTERS`：空の間はトップの「ご協力いただいている皆さま」とミラノの「協力」行を出さない。掲載の確認が取れた名前だけ入れる。
- `MEMBERS`：代表以外。本人の確認が取れたものだけ。
- `SNS_INSTAGRAM`／`SNS_X`：無いものはアイコンごと出さない。
- `DEADLINE_TIME`（既定 23:59）：締切 2027-01-15 のこの時刻（日本時間）を過ぎると、応募ボタンすべてが「応募受付は終了しました」（非活性）、フォームの場所に終了の文、API も受け付けない。

## 応募の保存（Upstash Redis、`zg:` プレフィックス）
- ミラノ：`zg:milano:seq`（受付番号の連番）、`zg:milano:apps`（番号→応募 JSON）、`zg:milano:emails`（メール→番号。**同じメールの2回目は EVAL で弾く**）、`zg:milano:tokens`（完了ページ用トークン→番号）、`zg:milano:refs`（本人の紹介コード→番号）。
- 学内代表：`zg:rep:seq`／`zg:rep:apps`／`zg:rep:tokens`。
- 応募日時はサーバー側の時刻（秒まで）。項目9（知った経路）はキー（campus_friend 等）で保存。
- 紹介：`?ref=コード` で来た人の応募に `ref` を保存（sessionStorage でページ移動しても保持）。完了ページとメールに本人の紹介リンク `…/milano/?ref=本人のコード`。
- API：`src/pages/api/zengaku/milano.ts`、`representative.ts`（JSON。エラー文言は原稿 2.7 のまま）。
- 自動返信：`lib/yoyaku.ts` の `sendMail`（差出人の表示名を「全国学生 未来視察連盟」にする `fromName` を追加）。**送信アドレスは自社 SMTP（info@kabuexlabs.com）のまま**、返信先は CONTACT_EMAIL（未設定なら ex Labs の管理者アドレス）。運営への通知も notifyEmail に送る。

## 限定公開
- noindex（meta＋`X-Robots-Tag`）、`Cache-Control: private, no-store`、sitemap・llms.txt・ナビ非掲載。
- 環境変数 `ZENGAKU_PREVIEW_PASSWORD` で Basic 認証（未設定なら URL を知っていれば見られる）。
- 管理画面の合言葉は `ZENGAKU_ADMIN_KEY`（未設定なら `YOYAKU_ADMIN_KEY`）。

## 本公開の前に（原稿 7 のチェックリスト）
- 独自ドメインで出すか、このサイトの下で出すかを決める（決まったら移設し、旧 URL は 301）。
- `CONTACT_EMAIL`・`OPERATOR` を入れ、プライバシーポリシーを責任者が確認（特に「4. 第三者への提供」）。
- 自動返信の差出人アドレスを団体のものにするか（今は ex Labs の SMTP）。
- 活動報告の写真（1件1枚、`reports` の `photo`）は写っている人の許可を取ってから。11/21 味の素スタジアムの本文が実際と合っているか。
- 2026-12-01 の受付開始前でもフォームは送信できる（原稿に受付開始前の扱いの指定がないため）。

## 変更履歴
- 2026-11-27 初版（原稿＋参考スクリーンショットから仮実装）。
- 2026-11-27 本番（main）に反映。ユーザー指示でトップのファーストビュー右上のルート図（国会・最高裁判所・スタジアム・MILANO）を削除し、キャッチを大きく。
- 2026-11-30 Drive フォルダ「学生団体＿かるらさん」の資料で大幅更新（資料は文書4つ＋写真3枚）。
  - **文章訂正**：募集対象を「建築業界」→「まちづくり」（FV の注記・「こんな人に来てほしい」・FAQ・概要文・シェア文）。「街づくり」の表記も「まちづくり」に統一。業種セミナーは見出しを「まちづくりに関わる仕事を知る、業種セミナー」にし、**回数は書かない**（「全2回」「回数」の行・「ミラノ出発前の会でも行います」を削除。1回の可能性があるため）。日程は **2027年3月3日（水）〜3月10日（水）**。費用は **航空券代と宿泊費は無料、食費・海外保険代・お土産代・自宅〜日本の空港の交通費は自己負担**。FAQ に「海外保険などは必要ですか？」を追加。
  - **訪問先8か所・8日間の行程**（文書に貼られた画像から。milano/index.astro の `SPOTS`・`DAYS`）。訪問先の説明は文体だけ「です・ます」にそろえた。表記ゆれは「サンシーロ」「サンタ・マリア・デッレ・グラツィエ教会」「ボスコ・ヴェルティカーレ」に統一。行程の下に「※行程は、現地の事情などで変わる場合があります。」を追加（資料にはない注記）。資料の訪問先の写真は、画面の切り抜きで権利が確認できないため使っていない。
  - **応募フォーム**：資料の Google フォーム（`VARS.APPLY_FORM_URL`）を開く形に変更。サイト内フォーム（受付番号・紹介コード・自動返信）は残してあり、`APPLY_FORM_URL` を null にすると戻る。この環境から forms.gle は開けないが、ユーザーが「ミラノ留学のフォーム」と確認済み（2026-11-30）。Google フォームの間は「約3分」「紹介リンク」の文を出さない。
  - **LINE**：イベント案内用アカウント（`VARS.LINE_URL`、QR は public/assets/zengaku/line-qr.png。QR とリンクは同じ宛先と確認済み）。トップとミラノに案内欄（`LineBox.astro`）、フッターにアイコン。案内欄の見出しと説明文は資料にない新規の文。
  - **運営メンバー**：資料「出せる実績」の学生代表のメンバー7名を `VARS.MEMBERS` に追加（肩書きは「学生代表メンバー」）。水島 杏さんの所属は資料から読み取れず空欄（確認待ち）。
  - **写真**（public/assets/zengaku/。位置情報などの付帯データは落として変換）：stadium-view.webp＝11/21 スタジアム見学②（トップのファーストビュー）、report-1121.webp＝同①（活動報告 11/21）、report-1109.webp＝11/9 表敬訪問（活動報告 11/9。国会議員の方が写っている）。
  - ミラノの FV とトップの企画カードに「航空券代・宿泊費は無料」の札を追加。スマホの追従ボタンは少しスクロールしてから出す。
- ドメイン：ユーザー希望は「mirai」「inspect」を入れた独自ドメイン（例 mirai-inspect.com／.jp）。「.inspect」という末尾は存在しない。取得と Vercel への追加が済んだら、vercel.json でそのドメインの「/」をこの LP に向ける（配信設定の変更なので、プレビューで確認してから本番に出す手順）。
- 2026-11-30 問い合わせ先メールを mirai.inspec@gmail.com に設定（ユーザー指定。「inspec」で t なし）。トップ・ミラノ・プライバシーポリシー・自動返信メールに反映。残る「未定」は事業者名・所在地（OPERATOR）だけ。
- 2026-11-30 ユーザー指示「プライバシーポリシーはなしでいい」：/privacy/ のページ、フッターとミラノのページのリンク、フォームの「プライバシーポリシーに同意する」のチェックを削除。フォームには代わりに利用目的の1行（「入力いただいた内容は、〜の選考とご連絡のために使います。」）を置いた。事業者名・所在地（OPERATOR）は不要になった。
- 2026-11-30 **独立したサイトに分離**（ユーザー指示：kabuexlabs.com とは完全に分けて、GitHub は1つで運営）。取得したドメインは **mirai-inspect.com**、検索に出す。
  - 専用フォルダ `sites/mirai-inspect/`（独立した Astro プロジェクト。手順は同フォルダの README.md）。Vercel に新しいプロジェクト（Root Directory = `sites/mirai-inspect`、名前に「mirai」を含める）を作って公開する。
  - URL は `/`・`/milano/`・`/representative/`。canonical・OGP 画像（ogp.png／ogp-milano.png）・sitemap.xml・robots.txt・団体の構造化データを追加。Basic 認証（ZENGAKU_PREVIEW_PASSWORD）は無し。
  - 学内代表フォームは、保存先（KV）の設定が無い間はメールでの応募案内に切り替わる。メール送信は `src/lib/mail.ts`（差出人は新プロジェクトの SMTP_USER）。
  - ex Labs 側の自動チェック（deploy-smoke／site-check）は、環境名・URL に「mirai」を含むデプロイを除外し、環境名が「Production – プロジェクト名」になっても本番として扱うようにした。`scripts/deps-guard.mjs` は両方のフォルダの版を見る。
  - **内容を直すときは `sites/mirai-inspect/` 側を直す。** kabuexlabs.com の `/preview/zengaku-h4tq8wnm/` は、新ドメインの動作を確認したあとに新ドメインへの転送に切り替える（それまでは古い内容のまま残る）。
- 2026-11-30 新プロジェクト（mirai-inspect）の初回ビルドが「Tsconfig not found astro/tsconfigs/base」で失敗。原因：ビルドの部品が親フォルダ（直下）の tsconfig.json も読み、Vercel では直下の node_modules が無いため参照先が見つからない（手元では直下にも node_modules があり再現しない。直下の node_modules を入れない複製で再現・確認）。対処：`sites/mirai-inspect/scripts/prebuild.mjs` を build の前に実行（直下の設定は変えない）。
