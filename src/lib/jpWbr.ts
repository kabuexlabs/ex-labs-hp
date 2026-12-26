// 文章の文節の切れ目に <wbr> を入れる（BudouX）。CSS の word-break:keep-all と組み合わせ、単語の途中で折り返さない（iPhone の Safari でも有効）。
// 文言は変えない（入れるのは <wbr> と、「ex Labs」の間の改行しない空白だけ）。
// 使う場所：src/lib/articleHtml.ts（解説記事・ブログ）、src/components/JpBreak.astro（そのほかのページ）
import { loadDefaultJapaneseParser } from 'budoux';

const parser = loadDefaultJapaneseParser();
const SKIP = new Set(['script', 'style', 'title', 'textarea', 'pre', 'code', 'svg', 'noscript', 'select']);
const JA = /[぀-ヿ㐀-鿿々〆ー]/;
// 途中で切らない語（美術館の依頼がある「京都市京セラ美術館」、公演名など、検索でも1つの語として読ませたいもの）
// 長い作品名は、決めた位置（｜）でだけ折る
const TITLES = ['闘牌伝説アカギ ｜〜闇に舞い降りた天才〜', 'かぐや様は告らせたい ｜〜天才たちの恋愛頭脳戦〜', 'あるマーダー｜ミステリーについて'];
const KEEP = ['原価分', '手数料', '山口ミコト', 'レベニューシェア', '真空管', '京都市京セラ美術館', '夢の島熱帯植物館', '午前零時の幻想集', 'サンシャイン水族館', '問い合わせ', '待ち合わせ', '組み合わせ', '切り抜き', '取り決め', '持ち物', '数ヶ月', 'お手洗い', '言い換え', 'もよおしもの', '人見知り', '手がかり', '落とし込', '盛り上が', '盛り上げ', '事例', 'ヶ月', 'か月', 'カ月'];
// 長いカタカナ語・カタカナ＋漢字の複合語は、この語の前や、カタカナと漢字の境目でも折れるようにする（1行に入らず途中で切れるのを防ぐ）
const KATA_SPLIT = /(?<=[ァ-ヶー]{3})(?=マダミス|マーダーミステリー|イベント|コンテンツ|スタジオ)/;
const MIXED_SPLIT = /(?<=[ァ-ヶー]{3})(?=[一-鿿]{2})|(?<=[一-鿿]{2})(?=[ァ-ヶ][ァ-ヶー]{2})/;
const CLOSE = /^[、。，．）」』】！？!?ー・／→〜%％]/;

function breakPlain(s: string): string[] {
  const out: string[] = [];
  const chunks = parser.parse(s).flatMap((c) => (c.length > 8 ? c.split(KATA_SPLIT).flatMap((x) => (x.length > 8 ? x.split(MIXED_SPLIT) : [x])) : [c]));
  for (const chunk of chunks) {
    // 句読点・中黒・スラッシュ・閉じ括弧の後ろ、開き括弧の前も折り返し候補にする
    for (const c of chunk.split(/(?<=[、。，！？・／）」』】｜：])(?![、。，．）」』】！？!?・／→])|(?<=[^（「『【\s])(?=[（「『【])/)) {
      const prev = out[out.length - 1];
      if (prev && (CLOSE.test(c) || /[（「『【〜]$/.test(prev) || (/[0-9A-Za-z.,:\-−/]$/.test(prev) && /^[0-9A-Za-z\-−年月日時分秒名人円件回本点歳階つ個位作選種段倍]/.test(c)) || /^\s/.test(c))) out[out.length - 1] = prev + c;
      else if (c) out.push(c);
    }
  }
  return out;
}

/** zw：ゼロ幅空白（手組みの改行位置）を残すか。残さないときは <wbr> に置き換える */
export function wbrText(text: string, zw = false): string {
  if (!JA.test(text)) return text;
  // 実体参照（&amp; など）は1文字に置き換えてから分け、最後に戻す
  const ents: string[] = [];
  const zwAt: number[] = [];
  let plain = text.replace(/&[#a-zA-Z0-9]+;/g, (m) => (ents.push(m), String.fromCharCode(0xe000 + ents.length - 1)));
  if (ents.length > 6000) return text;
  if (plain.includes('\u200b')) { let p = ''; for (const c of plain) { if (c === '\u200b') zwAt.push(p.length); else p += c; } plain = p; }
  const cut = new Set<number>(); let n = 0;
  for (const c of breakPlain(plain)) { n += c.length; cut.add(n); }
  cut.delete(plain.length);
  for (const w of KEEP) for (let i = plain.indexOf(w); i >= 0; i = plain.indexOf(w, i + 1)) for (let k = i + 1; k < i + w.length; k++) cut.delete(k);
  // 「ご依頼」「ご相談」のように、ご＋漢字の間では折らない（2026-12-26）
  for (const k of [...cut]) if (plain[k - 1] === 'ご' && /[一-鿿]/.test(plain[k] ?? '')) cut.delete(k);
  const zs = new Set(zwAt);
  for (const t of TITLES) { const w = t.replace('｜', ''), at = t.indexOf('｜'); for (let i = plain.indexOf(w); i >= 0; i = plain.indexOf(w, i + 1)) { for (let k = i + 1; k < i + w.length; k++) cut.delete(k); cut.add(i + at); } }
  let out = '';
  for (let i = 0; i < plain.length; i++) { if (zs.has(i)) out += zw ? '\u200b' : '<wbr>'; else if (i && cut.has(i)) out += '<wbr>'; out += plain[i]; }
  if (zs.has(plain.length) && zw) out += '\u200b';
  return out.replace(/[\ue000-\uf8ff]/g, (c) => ents[c.charCodeAt(0) - 0xe000]).replace(/\bex Labs\b/g, 'ex&nbsp;Labs').replace(/(\S) (?=[→↗↑↓])/g, '$1&nbsp;');
}

/** HTML の文字の部分だけに wbrText をかける。script・style などの中身とタグの属性には触れない */
export function wbrHtml(html: string, zw = false): string {
  // script・style は中身ごと1つのかたまりとして読み飛ばす（中の「a<b」をタグの始まりと読み違え、以降を処理しなくなるのを防ぐ。2026-12-26）
  const tokens = html.split(/(<!--[\s\S]*?-->|<script\b[\s\S]*?<\/script\s*>|<style\b[\s\S]*?<\/style\s*>|<(?:"[^"]*"|'[^']*'|[^'">])*>)/);
  const stack: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!t) continue;
    if (i % 2) {
      if (/^<(script|style)\b[\s\S]*<\/\1\s*>$/i.test(t)) continue;
      const m = /^<\/?([a-zA-Z0-9-]+)/.exec(t);
      if (!m) continue;
      const name = m[1].toLowerCase();
      if (!SKIP.has(name)) continue;
      if (t[1] === '/') { if (stack[stack.length - 1] === name) stack.pop(); } else if (!t.endsWith('/>')) stack.push(name);
      continue;
    }
    if (stack.length === 0) tokens[i] = wbrText(t, zw);
  }
  return tokens.join('');
}
