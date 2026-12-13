# 未来 まちづくり 視察連盟のサイト（https://mirai-inspect.com）

団体名は「未来 まちづくり 視察連盟」（`src/lib/site.ts` の `ORG`）。2026-12-08 に「全国学生 未来視察連盟」から変更、2026-12-13 に「街づくり」を「まちづくり」（ひらがな）に直した。

ex Labs のサイト（リポジトリ直下）とは**別の Vercel プロジェクト**で公開する、独立したサイト。GitHub は同じ `ex-labs-hp`。
2026-11-30 に `/preview/zengaku-h4tq8wnm/`（ex Labs のサイト内の限定公開ページ）から、このフォルダへ独立させた。
内容・経緯のメモはリポジトリ直下の `docs/zengaku-lp.md`。

## ページ
| URL | ファイル |
|---|---|
| `/` | `src/pages/index.astro`（トップ） |
| `/milano/` | `src/pages/milano/index.astro`（ミラノ建築短期留学ツアー。応募は Google フォーム） |
| `/representative/`・`/representative/thanks/` | 学内代表の応募フォームと完了ページ |
| `/milano/thanks/` | サイト内フォームを使うときの完了ページ（今は Google フォームなので使っていない） |
| `/admin/` | 応募の一覧・集計・CSV（合言葉 `ADMIN_KEY`） |

- 未確定の値・連絡先・応募フォームの URL・メンバーは `src/lib/site.ts` の `VARS`。
- メンバー写真は `public/assets/members/`（4:3。本人と大学の看板が入るように切り出し）。`VARS.MEMBERS` の `photo` で指定、無い人は頭文字の印。
- 訪問先のビジュアルは自作のイラスト（`src/components/SpotArt.astro`）。利用してよい写真が届いたら差し替える。
- 検索に出す設定（canonical・OGP・`public/sitemap.xml`・`public/robots.txt`）。完了ページと管理画面は noindex。
- ページを足したら `public/sitemap.xml` にも足す。

## Vercel の設定（新しいプロジェクト）
- プロジェクト名：`mirai-inspect`（**名前に「mirai」を含めること**。ex Labs 側の自動チェック `.github/workflows/deploy-smoke.yml`・`site-check.yml` が、この名前でこちらのデプロイを見分けて除外する）
- Root Directory：`sites/mirai-inspect`
- Framework Preset：Astro（ビルドコマンドなどは既定のまま）
- ドメイン：`mirai-inspect.com`（と `www.mirai-inspect.com`）

## 環境変数（学内代表フォームを動かすのに必要）
| 名前 | 用途 |
|---|---|
| `KV_REST_API_URL`・`KV_REST_API_TOKEN` | 応募の保存先（Upstash Redis）。**未設定の間、学内代表のページはフォームの代わりにメールでの応募案内を出す** |
| `ADMIN_KEY` | `/admin/` の合言葉。未設定なら誰も入れない |
| `SMTP_USER`・`SMTP_PASS` | 自動返信と運営への通知を送るメールアカウント（Gmail なら「アプリパスワード」）。未設定ならメールは送らない（応募の保存はされる） |
| `NOTIFY_EMAIL` | 運営への通知の宛先。未設定なら問い合わせ先（`VARS.CONTACT_EMAIL`） |

## 作業のしかた
- 部品（astro・@astrojs/vercel・vite）の版は、リポジトリ直下と同じに固定（`scripts/deps-guard.mjs`。上げない。理由は直下の `docs/deploy-safety.md`）。
- ビルドは `npm run build`（`scripts/prebuild.mjs` → `astro build`）。prebuild は、Vercel で直下の tsconfig.json が「astro/tsconfigs/base」を見つけられずに止まるのを防ぐ下準備（直下の node_modules/astro が無いときだけ案内を置く）。**Vercel の Build Command を `astro build` に直接変えない**。
- 確認：このフォルダで `npm ci` → `npm run check`（版の確認＋ビルド）。画面は `npx astro dev --port 4323 --host 127.0.0.1`。
- main に push すると、ex Labs のサイトとこのサイトの両方が Vercel で作り直される（互いの表示には影響しない）。
