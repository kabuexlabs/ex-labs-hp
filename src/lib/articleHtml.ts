// 解説記事・ブログ記事の HTML を配信直前に整える（src/middleware.ts から呼ぶ）。
//  1) 日本語の文節の切れ目に <wbr> を入れる（CSS の word-break:keep-all と組み合わせ、単語の途中で折り返さない）
//  2) 「①②…」で始まる項目だけの箇条書き（.bullets）に is-steps を付け、ステップ図として表示する
// script・style・title・textarea・pre・code の中身と、タグの属性には触れない。
import { wbrHtml } from './jpWbr';

export function enhanceArticleHtml(html: string): string {
  const bodyStart = html.indexOf('<body');
  if (bodyStart < 0) return html;
  const head = html.slice(0, bodyStart);
  let out = head + wbrHtml(html.slice(bodyStart));
  // ①〜⑳で始まる項目だけでできた .bullets をステップ図に
  out = out.replace(/<ul class="bullets([^"]*)"([^>]*)>([\s\S]*?)<\/ul>/g, (all, cls: string, attrs: string, inner: string) => {
    const items = inner.match(/<li\b[^>]*>([\s\S]*?)<\/li>/g) ?? [];
    if (items.length < 2) return all;
    const steps = items.every((li) => /^<li\b[^>]*>\s*(?:<strong[^>]*>\s*)?[①-⑳]/.test(li));
    return steps ? `<ul class="bullets${cls} is-steps"${attrs}>${inner}</ul>` : all;
  });
  return out;
}
