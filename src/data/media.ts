// メディア掲載実績の一覧。掲載順がそのまま表示順になり、先頭の1件が
// トップページ最上部の告知バーに出る「最優先の掲載」になる。
// ※現在は日本経済新聞を最優先として先頭に固定中。新しい掲載は
//   優先度に応じて位置を決めて追加する。
//
// date は「2026.07」のように年月まで（正確な掲載日が分かる場合は
// 「2026.07.22」のように日まで）を記載する。

export interface MediaItem {
  /** 媒体名（例：日本経済新聞） */
  outlet: string;
  /** 掲載時期（表示用） */
  date: string;
  /** 見出し（サイト内での表示タイトル） */
  title: string;
  /** 掲載内容の紹介文 */
  desc: string;
  /** 記事URL（有料会員限定記事などでもリンクは載せてよい） */
  url?: string;
  /** 掲載対象の公演・事例のキービジュアル（/media/ のカードに表示） */
  img?: string;
  /** img が横長の写真なら true（PC ではカード上部に帯で表示） */
  imgWide?: boolean;
  /** 掲載対象の公演・事例のサイト内ページ（/media/ のカードからの導線） */
  related?: { label: string; href: string }[];
}

export const mediaItems: MediaItem[] = [
  // 2026-10 掲載。見出しは日経の記事見出し。正確な掲載日は未確認のため年月まで（分かったら日まで直す）
  {
    outlet: '日本経済新聞',
    date: '2026.10',
    title: '「新興ex Labs、東京都立植物館でエンタメ体験 遊休時間を活用」として紹介されました',
    desc: '閉館後の夢の島熱帯植物館（東京都江東区）で行う物語体験「午前零時の幻想集 第一夜『草陰の夢』」（2026年11月5日〜22日）の取り組みが、日本経済新聞に掲載されました。施設の遊休時間を体験型エンターテインメントに活用する事例として紹介されています。',
    url: 'https://www.nikkei.com/article/DGXZQOUC266KX0W6A021C2000000/',
    img: '/assets/events/gensou-kv.webp',
    related: [{ label: '公演ページ', href: '/gensou/' }, { label: '公共施設の夜間活用（法人向け）', href: '/guide/bunkashisetsu-yakan-katsuyo/' }],
  },
  // 2026-11 掲載。見出し・引用はユーザー提供（記事本文より）。正確な掲載日は未確認のため年月まで
  {
    outlet: 'ORICON NEWS',
    date: '2026.11',
    title: '「東大マーダーミステリーサークル」が取り上げられました',
    desc: '日本テレビ『金曜ミステリークラブ!!!』を伝えるORICON NEWSの記事で、「新企画『二宮への刺客』では、東大マーダーミステリーサークルが名刑事・二宮に挑戦状をたたきつける。」と取り上げられました。',
    url: 'https://www.oricon.co.jp/news/2495487/full/',
    related: [{ label: '東大マーダーミステリーサークル', href: '/toudaimurder/' }],
  },
  {
    outlet: '日本経済新聞',
    date: '2026.07.31',
    title: '「渋谷サクラステージで周遊型ミステリ体験 新興ex Labs」として紹介されました',
    desc: '渋谷サクラステージ全体を周遊する都市伝説×イマーシブ×謎解きの体験型イベント「ウワサバナシ調査委員会」（東急不動産株式会社・404 Not Found・TSUTAYA協力）の取り組みが、日本経済新聞に掲載されました。',
    url: 'https://www.nikkei.com/article/DGXZQOUC222NG0S6A720C2000000/',
    img: '/assets/events/uwasabanashi-kv.webp',
    related: [{ label: '制作事例を読む', href: '/guide/case-uwasabanashi/' }, { label: '公演ページ', href: '/uwasabanashi/' }],
  },
  {
    outlet: '電ファミニコゲーマー',
    date: '2026.08.03',
    title: '「ウワサバナシ調査委員会」が紹介されました',
    desc: '渋谷サクラステージ全体を周遊する都市伝説×イマーシブ×謎解きの体験型イベント「ウワサバナシ調査委員会」が、ゲーム・エンタメメディアの電ファミニコゲーマーで紹介されました。',
    url: 'https://news.denfaminicogamer.jp/news/2608032x',
    img: '/assets/uwasabanashi/story-venue.webp',
    imgWide: true,
    related: [{ label: '公演ページ', href: '/uwasabanashi/' }],
  },
  {
    outlet: '電ファミニコゲーマー',
    date: '2026.08.07',
    title: '「怪盗と秘密の試験」が紹介されました',
    desc: '日本一になった実績のあるマジシャン様とコラボレーションしたマジック×イマーシブ公演「怪盗と秘密の試験」（東京・六本木の会員制バーで2026年9月より開催）が、「会員制バーで“怪盗候補”になれる体験型イベント」として紹介されました。',
    url: 'https://news.denfaminicogamer.jp/news/260807z',
    img: '/assets/events/kaitou-kv.webp',
    related: [{ label: '公演ページ', href: '/kaitou/' }],
  },
];

// 出演（音声配信・番組など）。/media/ の掲載一覧の下に、リンクだけを小さく並べる（新しいものを上に追加）。
// 番組名・回の題名・配信日は、確認できたものだけ書く（分からないものは書かない）。
// URL は共有用の追跡パラメータ（?si=…）を外したものを入れる。
export interface AppearanceItem {
  /** 何に出たか（表示する見出し） */
  title: string;
  /** 配信ページの URL */
  url: string;
  /** リンクの文言（例：配信ページ（Spotify）） */
  linkLabel: string;
}

export const appearanceItems: AppearanceItem[] = [
  // 2026-12-02 ユーザー提供の配信ページ。番組名・回の題名はこの環境から確認できなかったため、まだ書いていない
  { title: '音声配信に出演しました', url: 'https://open.spotify.com/episode/5HYfw9rqqyJQ0nFXVJ9Dg5', linkLabel: '配信ページ（Spotify）' },
];

// 「これらにも掲載されました」の欄（/media/ の下と、代表プロフィールの経歴で使う）。[媒体名, 記事のURL]
// 2026-12-17 ユーザー提供（2026年12月の掲載）。記事の題名はこの環境から開けず確認できていないため書いていない
export const alsoFeatured: [string, string][] = [
  ['共同通信社 47NEWS', 'https://www.47news.jp/15386476.html'],
  ['共同通信サイト', 'https://www.kyodo.co.jp/news/2026-12-16_4056834/'],
  ['OVO', 'https://ovo.kyodo.co.jp/news/biz/a-2098825'],
  ['b.dot', 'https://b.kyodo.co.jp/business/2026-12-16_8450722/'],
  ['Yahoo!ニュース', 'https://news.yahoo.co.jp/articles/555631278770fe35f65d89ae287a431096a35ca4'],
  ['ドコモ dメニューニュース', 'https://topics.smt.docomo.ne.jp/article/ovo/life/ovo-O2098825'],
  ['楽天インフォシークニュース', 'https://news.infoseek.co.jp/article/ovo_O2098825/'],
  ['mixiニュース', 'https://news.mixi.jp/view_news.pl?id=9070128&media_id=201'],
  ['GIGAパーク', 'https://www.giga.co.jp/jsp/artist/news_gp.jsp?index=ovo_news&key=O2098825&aid='],
  ['エキサイトニュース', 'https://www.excite.co.jp/news/article/Ovo_2098825/'],
  ['千葉テレビプラス（web）', 'https://www.chiba-tv.com/plus/detail/2026122326211'],
  ['ニコニコニュース', 'https://news.nicovideo.jp/watch/nw20133351'],
];

/** 雑誌（Webの記事がないもの）。/media/ の下部に小さく1行で出す。表紙・誌面の画像は載せない */
export const magazineItems: { title: string; note: string; href: string; linkLabel: string }[] = [
  { title: 'Forbes JAPAN 2027年2月号', note: '代表の飯田雄貴が『2027年注目の人』に選ばれました', href: '/company/iida-yuki/', linkLabel: '代表プロフィール' },
];
