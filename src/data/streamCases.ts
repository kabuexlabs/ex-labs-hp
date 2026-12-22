// 配信・動画で当社のコンテンツが活用された事例。会社の実績（トップ・/works/）と、東大マダミスの「活用実績」の欄が共通で使う。
// 配信の題名・配信者名・使われた作品名は、確認できたものだけ書く（空のままなら画面に出ない）。
// URL は共有用の追跡パラメータ（?si=…）を外したものを入れる。
export interface StreamCase {
  url: string;
  /** 配信の場所（例：YouTube） */
  platform: string;
  /** 配信者・チャンネル名 */
  channel?: string;
  /** 配信の題名 */
  videoTitle?: string;
  /** 使われた作品。slug は src/data/toudaimurderWorks.ts の作品。image は自社作品のキービジュアル（配信のサムネイルは先方の著作物なので、許可なく使わない） */
  work?: { title: string; slug?: string; image?: string };
}

export const streamCases: StreamCase[] = [
  // 2026-12-22 ユーザー提供（チャンネル名と題名は、共有された画面の表記のまま）
  {
    url: 'https://www.youtube.com/watch?v=tQnPsz86rbM',
    platform: 'YouTube',
    channel: 'すとぷりちゃんねる',
    videoTitle: '【緊急】国民的アイドルが行方不明になりました...',
    work: { title: 'あるマーダーミステリーについて', slug: 'arumadamisu', image: '/assets/toudaimurder/arumadamisu.webp' },
  },
];

const place = (c: StreamCase) => (c.channel ? `${c.platform}「${c.channel}」` : c.platform);
// 見出しは、ほかの実績と同じ「相手名」と「作品名」の形
export const streamCaseClient = (c: StreamCase) => c.channel ?? `${c.platform}の配信`;
export const streamCaseWork = (c: StreamCase) => c.work?.title ?? '東大マーダーミステリーサークルのコンテンツ';
export const streamCaseDesc = (c: StreamCase) =>
  `東大マーダーミステリーサークルの${c.work ? `マーダーミステリー『${c.work.title}』` : 'コンテンツ'}が、${place(c)}の配信${c.videoTitle ? `「${c.videoTitle}」` : ''}で活用されました。`;
