// HTML の本文に、日本語の改行位置を入れる（ネクストピアシール LP 用。2026-12-21）。
// うちのルール（docs/jintori-lp.md・docs/hacktale-award-lp.md・src/components/gensou/J.astro と同じ考え方）：
//  - 「、。？！」の直後で区切った節を <span class="ph">（inline-block）で包み、節の途中では折り返さない。
//  - 節が1行に入らないときだけ、節の中を文節（BudouX）の <wbr> で折り返す（CSS は word-break:keep-all）。
//  - 数字・英字の途中、閉じ括弧・句読点・「・」の直前、「〜」の前後では切らない。
//  - 「2-15-11」のような英数字と記号のまとまりは <span class="nw">（折り返さない）。
//  - flex／grid の直下に <wbr> 入りの文を直接置かない（Firefox で文節ごとに箱が分かれる）→ 文全体を <span class="jt"> で包む。
//  - 文言は変えない（タグを除いた文字列は元と同じ）。
// 対象は本文の要素（p・h2・h3・dt・dd・summary）の中だけ。元の CSS が span を飾りに使っている欄（SKIP）は触らない。
import { loadDefaultJapaneseParser } from 'budoux';

const parser = loadDefaultJapaneseParser();
const TARGET = new Set(['p', 'h2', 'h3', 'dt', 'dd', 'summary']);
const SKIP_CLASS = /\b(question|date-panel|strip|brand|wall-tag|price|entrance|era-question|pair)\b/;
const SKIP_TAG = new Set(['script', 'style', 'head', 'header', 'dialog', 'nav', 'button', 'select', 'time']);
const VOID = new Set(['img', 'br', 'meta', 'link', 'input', 'wbr', 'source', 'hr']);
const JA = /[\u3040-\u30ff\u3400-\u9fff]/;

// 節に分ける：「、。？！」の直後（「」『』（）の中は除く）
function clauses(s: string): string[] {
  const out: string[] = [];
  let cur = '';
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    cur += ch;
    if ('「『（(【'.includes(ch)) depth++;
    else if ('」』）)】'.includes(ch)) depth = Math.max(0, depth - 1);
    // 句読点が続くとき（？」 など）は最後の記号の後で切る
    if (depth === 0 && '、。？！'.includes(ch) && !'、。？！」』）'.includes(s[i + 1] ?? '')) { out.push(cur); cur = ''; }
  }
  if (cur) out.push(cur);
  return out;
}

// 節の中に文節の <wbr> を入れる
function phrases(s: string): string[] {
  const out: string[] = [];
  for (const c of parser.parse(s)) {
    const prev = out[out.length - 1];
    if (prev && ((/[0-9A-Za-z.,:/\-]$/.test(prev) && /^[0-9A-Za-z]/.test(c)) || /^[）」』、。・〜？！]/.test(c) || /〜$/.test(prev) || /^\s/.test(c))) out[out.length - 1] = prev + c;
    else out.push(c);
  }
  return out;
}

// テキストはすでに HTML としてエスケープ済み（&amp; など）。実体参照を壊さないよう、& から ; までは1文字として扱う。
const unit = /&[#\w]+;|[\s\S]/g;
function nowrapAlnum(html: string): string {
  // 記号（- / :）を挟む英数字のまとまり（住所の番地 2-15-11 など）は折り返さない
  return html.replace(/[0-9A-Za-z]+(?:[-:/][0-9A-Za-z]+)+/g, (m) => (m.includes('-') ? `<span class="nw">${m}</span>` : m));
}

// 途中で切りたくない語（固有名詞・ハッシュタグ・「A / B」の組）。入る幅なら1行に、入らなければ節の外で折れる。
const KEEP = ['株式会社 exLabs', 'ESPACT / exLabs', '平成ロスト / ネオ令和', '#取調シール', 'ESCAPE.ID', 'はずだった', '揺るがす'];
// ↑ 後ろ2つは BudouX の区切りが不自然な語（「のは｜ずだった」「揺るが｜す」）
const esc = (c: string) => c.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const KEEP_RE = KEEP.map((w) => new RegExp([...w].map(esc).join('\u0000?'), 'g'));
function keepTogether(s: string): string {
  for (const re of KEEP_RE) s = s.replace(re, (m) => `\u0001${m.replace(/\u0000/g, '')}\u0002`);
  // 「 / 」の前の空白で折り返さない（行頭に / が来ないように）
  return s.split(/(\u0001[^\u0002]*\u0002)/).map((part, i) => (i % 2 ? part : part.replace(/([^\s\u0000\u0001\u0002]) \u0000?([\/／])/g, '\u0001$1 $2\u0002'))).join('');
}

function processText(text: string): string {
  if (!JA.test(text) || !text.trim()) return text;
  const lead = text.match(/^\s*/)![0];
  const trail = text.match(/\s*$/)![0];
  const body = text.slice(lead.length, text.length - trail.length);
  // 実体参照を一時的に1文字の私用領域文字に置き換えてから処理する
  const ents: string[] = [];
  const plain = (body.match(unit) ?? []).map((u) => (u.length > 1 ? (ents.push(u), String.fromCharCode(0xe000 + ents.length - 1)) : u)).join('');
  const restore = (s: string) => s.replace(/[\ue000-\uf8ff]/g, (c) => ents[c.charCodeAt(0) - 0xe000]);
  const inner = clauses(plain)
    .map((cl) => {
      const joined = keepTogether(phrases(cl).join('\u0000'));
      const html = nowrapAlnum(restore(joined)).replace(/\u0000/g, '<wbr>').replace(/\u0001/g, '<span class="nw">').replace(/\u0002/g, '</span>');
      return `<span class="ph">${html}</span>`;
    })
    .join('');
  return `${lead}<span class="jt">${inner}</span>${trail}`;
}

export function addJapaneseBreaks(html: string): string {
  const stack: { tag: string; skip: boolean }[] = [];
  return html.replace(/(<!--[\s\S]*?-->|<[^>]+>)|([^<]+)/g, (all, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      const m = tag.match(/^<(\/?)([a-zA-Z][\w-]*)/);
      if (!m) return all;
      const name = m[2].toLowerCase();
      if (m[1]) {
        const i = stack.map((e) => e.tag).lastIndexOf(name);
        if (i >= 0) stack.length = i;
      } else if (!VOID.has(name) && !tag.endsWith('/>')) {
        const cls = (tag.match(/\bclass="([^"]*)"/) ?? [])[1] ?? '';
        const parentSkip = stack.length ? stack[stack.length - 1].skip : false;
        stack.push({ tag: name, skip: parentSkip || SKIP_TAG.has(name) || SKIP_CLASS.test(cls) });
      }
      return all;
    }
    const top = stack[stack.length - 1];
    if (!top || top.skip || !TARGET.has(top.tag)) return all;
    return processText(text!);
  });
}

// 照合用：タグを除いた文字列
export const textOnly = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '');
