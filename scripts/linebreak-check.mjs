// スマホ表示の不自然な改行を全ページから探す（単語の途中・行頭の閉じ括弧・最後の1〜2文字だけの行）。
// iPhone の Safari に合わせ、未対応の word-break:auto-phrase を無効にして測る。
// 使い方：npm run build → node scripts/serve-build.mjs（別の端末）→ node scripts/linebreak-check.mjs [幅=390] [パスの正規表現]
// 「〜に／ついて」のように語の切れ目で折れているものも候補に出る。見出し・ボタン・カードから順に目で確かめる。
import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium } = await import('playwright').catch(() => createRequire('/opt/node-tools/')('playwright'));
const [w = '390', re] = process.argv.slice(2); const B = 'http://127.0.0.1:4400';
let urls = [...(await (await fetch(B + '/sitemap.xml')).text()).matchAll(/<loc>https:\/\/kabuexlabs\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/'); urls.push('/sunshine/'); urls = [...new Set(urls)];
if (re) urls = urls.filter((u) => new RegExp(re).test(u));
const b = await chromium.launch(); const out = {}; const q = [...urls];
const scan = () => {
  const seg = new Intl.Segmenter('ja', { granularity: 'word' }); const res = [];
  // auto-phrase を normal に
  const INL = /^(inline|inline-block|contents|ruby|inline-flex)/;
  for (const e of document.querySelectorAll('h1,h2,h3,h4,h5,p,li,dt,dd,th,td,a,button,summary,span,div,label,figcaption')) {
    if (e.closest('[aria-hidden="true"],script,style,noscript,svg')) continue;
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) { if (![...e.children].length || ![...e.children].every((c) => INL.test(getComputedStyle(c).display) || c.tagName === 'BR' || c.tagName === 'WBR')) continue; }
    if (INL.test(getComputedStyle(e).display)) { const p = e.parentElement; if (p && !/flex|grid/.test(getComputedStyle(p).display)) continue; }
    if ([...e.querySelectorAll('*')].some((c) => !INL.test(getComputedStyle(c).display) && !['BR', 'WBR', 'RT', 'RP'].includes(c.tagName) && c.textContent.trim())) continue;
    const cs = getComputedStyle(e); if (cs.writingMode !== 'horizontal-tb' || cs.visibility === 'hidden') continue;
    const chars = []; const tw = document.createTreeWalker(e, 4); let n;
    while ((n = tw.nextNode())) { const r = document.createRange(); let i = 0; for (const c of n.data) { if (!/[\s\u200b]/.test(c)) { r.setStart(n, i); r.setEnd(n, i + c.length); const q = r.getClientRects()[0]; if (q && q.width) chars.push([c, q.top + q.height / 2, q.left]); } i += c.length; } }
    if (chars.length < 4) continue;
    const lines = []; let cur = ''; let py = chars[0][1], px = -1; for (const [c, y, x] of chars) { if (x < px - 2 && Math.abs(y - py) > 6) { lines.push(cur); cur = ''; } cur += c; py = y; px = x; } lines.push(cur);
    if (lines.length < 2) continue;
    const full = lines.join(''); const flags = [];
    const bset = new Set([0]); for (const s of seg.segment(full)) bset.add(s.index + s.segment.length);
    let pos = 0; for (let i = 0; i < lines.length - 1; i++) { pos += lines[i].length; const a = full[pos - 1], z = full[pos];
      if (/[」』）、。！？ー・]/.test(z)) flags.push('行頭:' + z);
      else if (!bset.has(pos) || (/[ァ-ヶー]/.test(a) && /[ァ-ヶー]/.test(z)) || (/[0-9]/.test(a) && /[0-9年月日名円人分件]/.test(z)) || (/[A-Za-z]/.test(a) && /[a-z]/.test(z))) flags.push('語中:' + full.slice(Math.max(0, pos - 4), pos) + '|' + full.slice(pos, pos + 4)); }
    const last = lines.at(-1).replace(/[」』）、。！？!?→↗]/g, ''); if (last.length <= 2) flags.push('末尾:' + lines.at(-1));
    const head = /^H\d$/.test(e.tagName) || !!e.closest('h1,h2,h3,h4'); if (flags.length) res.push({ t: e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''), head, len: full.length, flags, lines });
  }
  return res;
};
await Promise.all(Array.from({ length: 8 }, async () => { const p = await b.newPage({ viewport: { width: +w, height: 850 } }); await p.route('**/*', async (r) => { const q = r.request(), u = q.url(); if (!/^http:\/\/127/.test(u) && !/fonts\.(googleapis|gstatic)/.test(u)) return r.abort(); if (['image','media'].includes(q.resourceType())) return r.fallback(); if (/^http:\/\/127/.test(u) && (q.resourceType() === 'document' || q.resourceType() === 'stylesheet')) { const x = await r.fetch(); return r.fulfill({ response: x, body: (await x.text()).replaceAll('auto-phrase', 'x-none') }); } return r.fallback(); }); let u;
  while ((u = q.shift())) { try { await p.goto(B + u, { waitUntil: 'load', timeout: 20000 }); await p.evaluate(() => document.fonts.ready); await p.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true))); out[u] = await p.evaluate(scan); } catch (e) { out[u] = [{ t: 'ERR', len: 0, flags: [String(e).slice(0, 80)], lines: [] }]; } } }));
await b.close(); 
const all = Object.entries(out).flatMap(([u, r]) => r.map((x) => ({ u, ...x })));
console.log('pages', urls.length, 'flagged', all.length, 'heads', all.filter((x) => x.head).length, 'short', all.filter((x) => !x.head && x.len < 45).length);
for (const x of all.filter((x) => x.head || x.len < 45).slice(0, 80)) console.log(x.u, x.t, x.lines.join('／'));
