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
  /** 使われた作品。slug は src/data/toudaimurderWorks.ts の作品 */
  work?: { title: string; slug?: string };
}

export const streamCases: StreamCase[] = [
  // 2026-12-22 ユーザー提供。題名・配信者名・作品名はこの環境から動画を開けず確認できていないため、まだ入れていない
  { url: 'https://www.youtube.com/watch?v=tQnPsz86rbM', platform: 'YouTube' },
];

export const streamCaseTitle = (c: StreamCase) => `${c.channel ? `${c.channel}様の` : ''}${c.platform}の配信でコンテンツが活用されました`;
export const streamCaseDesc = (c: StreamCase) =>
  `東大マーダーミステリーサークルの${c.work ? `マーダーミステリー『${c.work.title}』` : 'コンテンツ'}が、${c.platform}の配信${c.videoTitle ? `「${c.videoTitle}」` : ''}で活用されました。`;
