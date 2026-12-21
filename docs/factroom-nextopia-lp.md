# FACT ROOM「ネクストピアシール」公演サイト（/factroom-nextopia/）

- 2026-12-21 ユーザー指示「このサイトをそのままコピーして」「サイトURLは factroom-nextopia で」。
- 元サイト：https://factroom-nextopia-seal.pasohige613.chatgpt.site/ （ChatGPT で作られた静的サイト）。素材の元は Drive フォルダ 1QahZXFftUjpMKgZbxsDLmIyXX6sjlehC。
- 置き場所：HTML は `src/lp/factroom-nextopia/index.html`（`src/pages/factroom-nextopia/index.astro` が加工せずに返す）。CSS・JS・画像は `public/assets/factroom-nextopia/`。
- 検索に出す（noindex なし）。sitemap・llms.txt に登録。

## 元サイトとの違い（意図して変えたところだけ）
- ファイルの場所を絶対パス（/assets/factroom-nextopia/…）に変えた（URL の末尾の / の有無で画像が切れないように）。
- 元の配信元（Cloudflare）が差し込んでいたチェック用のスクリプトは外した（サイトの一部ではない）。
- 表示用の大きい画像（キービジュアル 6.5MB・キャスト一覧 7.1MB）は軽い webp を表示し、拡大のリンク先は元の jpg のまま。
- canonical・リンク共有用の題名と画像（OGP、`ogp.jpg`＝キービジュアルを 1200×630 の濃紺地に収めたもの）を追加。
- 2026-12-21 ユーザー指示で日付の欄を調整（style.css の末尾）：①文字間隔は文字も数字も 50（0.05em）②チケット発売は細い線の四角で囲う ③「公演期間」の見出し以外は中央ぞろえ、「2027.」・日付・曜日の箱の下端を数字の下のラインにそろえる。
