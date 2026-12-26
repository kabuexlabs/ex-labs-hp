// 物語診断（/sunshine/shindan/）の、リンクを貼ったときに出る画像（OGP、1200×630）を作る。
//   node --experimental-strip-types scripts/gen-shindan-ogp.mjs
// 出力：public/assets/gensou2/shindan/og.jpg（診断の入口）と og-<相手>-<関係>.jpg（結果ごとの6枚）。
// 相手・関係の呼び名は src/data/sunshine.ts から読むので、呼び名を変えたらこのスクリプトを実行し直す。
// 絵は自作の図形（グラデーション・月・クラゲ・泡）だけで、支給のキービジュアルや写真は使っていない。
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { SUNSHINE_PARTNERS, SUNSHINE_RELATIONS } from '../src/data/sunshine.ts';
import { SHINDAN_RESULTS, SHINDAN_STORIES, partnerLabel, relationLabel } from '../src/lib/sunshineShindan.ts';

const { chromium } = await import('playwright').catch(() => createRequire('/opt/node-tools/')('playwright'));
const OUT = path.resolve('public/assets/gensou2/shindan');
fs.mkdirSync(OUT, { recursive: true });
const N = SHINDAN_STORIES.length;

const bubbles = Array.from({ length: 26 }, (_, i) => {
  const h = (i * 7919 + 13) % 997;
  return `<i style="left:${(h * 37) % 100}%;top:${(h * 53) % 100}%;width:${6 + (h % 16)}px;height:${6 + (h % 16)}px;opacity:${0.25 + ((h % 7) / 14)}"></i>`;
}).join('');
const jelly = `<svg viewBox="0 0 200 340"><defs>
<radialGradient id="jg" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#dfe6ff" stop-opacity=".6"/><stop offset="1" stop-color="#b9c8ff" stop-opacity=".15"/></radialGradient>
<linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7f0ff" stop-opacity=".75"/><stop offset="1" stop-color="#7fb6ff" stop-opacity="0"/></linearGradient></defs>
<path d="M60 112 C48 160 76 196 58 246 C46 284 68 306 60 336" fill="none" stroke="url(#tg)" stroke-width="1.6"/>
<path d="M140 112 C152 158 126 200 144 248 C154 286 132 308 140 336" fill="none" stroke="url(#tg)" stroke-width="1.6"/>
<path d="M38 108 C30 150 50 180 40 220" fill="none" stroke="url(#tg)" stroke-width="1.2"/>
<path d="M162 108 C170 150 150 180 160 220" fill="none" stroke="url(#tg)" stroke-width="1.2"/>
<path d="M92 112 C82 170 116 214 96 300" fill="none" stroke="url(#ag)" stroke-width="9" stroke-linecap="round"/>
<path d="M110 112 C122 166 92 214 112 290" fill="none" stroke="url(#ag)" stroke-width="7" stroke-linecap="round"/>
<path d="M20 110 C20 36 180 36 180 110 C166 102 150 118 135 108 C120 118 110 104 100 112 C90 104 80 118 65 108 C50 118 35 102 20 110 Z" fill="url(#jg)" stroke="#fff" stroke-opacity=".8" stroke-width="1.2"/>
<path d="M44 92 C50 62 80 46 104 46" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="100" cy="88" rx="34" ry="14" fill="#fff" fill-opacity=".35"/></svg>`;
const moon = `<svg viewBox="0 0 200 150"><defs>
<radialGradient id="mg" cx="42%" cy="40%" r="62%"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#eaf2ff"/><stop offset="1" stop-color="#c9dcff"/></radialGradient>
<linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="mb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<mask id="mc"><rect width="200" height="150" fill="#000"/><circle cx="100" cy="46" r="30" fill="#fff"/><circle cx="113" cy="39" r="26" fill="#000"/></mask>
<mask id="mc2"><rect width="200" height="150" fill="#000"/><circle cx="100" cy="116" r="30" fill="#fff"/><circle cx="113" cy="123" r="26" fill="#000"/></mask></defs>
<circle cx="96" cy="48" r="30" fill="#bcd4ff" opacity=".55" filter="url(#mb)" mask="url(#mc)"/>
<rect width="200" height="150" fill="url(#mg)" mask="url(#mc)"/>
<path d="M22 81h156" stroke="#fff" stroke-opacity=".6" stroke-width="1"/>
<g opacity=".5"><rect y="82" width="200" height="68" fill="url(#mf)" mask="url(#mc2)"/></g>
<path d="M58 96h30M112 104h36M76 113h20M100 124h30" stroke="#fff" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/></svg>`;

const pills = (on) => {
  const row = (label, items) => `<div class="row"><span class="k">${label}</span><span class="v">${items.map((x) => `<i class="${!on ? '' : on.includes(x) ? 'on' : 'off'}">${x}</i>`).join('')}</span></div>`;
  return `<div class="pick">${row('相手', SUNSHINE_PARTNERS.map((p) => p.label))}<span class="x">×</span>${row('関係', SUNSHINE_RELATIONS.map((r) => r.label))}</div>`;
};

const page = (body) => `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;color:#fff;font:400 26px/1.6 "Shippori Mincho",serif;letter-spacing:.12em;-webkit-text-stroke:.3px currentColor;
  background:linear-gradient(45deg,#03004c 0%,#042a7c 46%,#0057a0 100%)}
.glow{text-shadow:0 0 6px rgba(255,255,255,.9),0 0 18px rgba(255,255,255,.65),0 0 40px rgba(170,205,255,.55)}
.bub i{position:absolute;border-radius:50%;border:1px solid rgba(255,255,255,.5);background:radial-gradient(circle at 30% 30%,rgba(255,255,255,.6),rgba(255,255,255,.06) 45%,transparent 70%)}
.jelly{position:absolute;opacity:.34}.jelly svg{display:block;width:100%;height:auto;overflow:visible}
.j1{right:34px;top:36px;width:210px;transform:rotate(-10deg)}
.j2{left:26px;bottom:-96px;width:170px;transform:rotate(12deg);opacity:.24}
.j3{right:250px;bottom:-150px;width:130px;transform:rotate(-4deg);opacity:.18}
.vig{position:absolute;inset:0;background:radial-gradient(70% 60% at 50% 46%,rgba(3,0,76,0),rgba(3,0,76,.5))}
.in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 60px}
.ser{position:absolute;left:0;right:0;top:34px;text-align:center;font-size:22px;letter-spacing:.22em}
.ser b{font-weight:500;margin-left:.6em}
.foot{position:absolute;left:0;right:0;bottom:34px;text-align:center;font-size:23px;letter-spacing:.2em}
.foot i{font-style:normal;display:inline-block;margin:0 .5em;padding:2px 22px 4px;border:1px solid rgba(255,255,255,.85);border-radius:999px;background:rgba(255,255,255,.1)}
.moon{width:150px;margin-bottom:2px}.moon svg{display:block;width:100%;height:auto;overflow:visible}
.h{font:500 100px/1.25 "Shippori Mincho",serif;letter-spacing:.22em;padding-left:.22em}
.c{margin-top:12px;font:600 34px/1.7 "Shippori Mincho",serif;letter-spacing:.16em}
.lab{font-size:24px;letter-spacing:.4em;padding-left:.4em}
.lab::after{content:"";display:block;width:60px;height:1px;margin:12px auto 0;background:linear-gradient(90deg,transparent,#fff,transparent)}
.pick{display:flex;align-items:center;justify-content:center;gap:26px;margin-top:26px}
.row{display:flex;align-items:center;gap:16px}
.k{font-size:20px;letter-spacing:.3em;opacity:.9}
.v{display:flex;gap:12px}
.v i{font-style:normal;padding:8px 28px 10px 30px;border:1.5px solid rgba(255,255,255,.85);border-radius:999px;font:500 40px/1.3 "Shippori Mincho",serif;letter-spacing:.1em;white-space:nowrap;box-shadow:0 0 14px rgba(255,255,255,.3),inset 0 0 10px rgba(255,255,255,.16)}
.v i.on{background:#fff;color:#03004c;-webkit-text-stroke:.3px #03004c;box-shadow:0 0 22px rgba(255,255,255,.85),0 0 60px rgba(170,205,255,.7)}
.v i.off{opacity:.3;box-shadow:none}
.x{font-size:34px;opacity:.85}
.small .v i{font-size:28px;padding:5px 20px 7px 22px}
.small .k{font-size:17px}.small .x{font-size:26px}.small{gap:20px;margin-top:22px}
.rh{margin-top:26px;font:600 50px/1.5 "Shippori Mincho",serif;letter-spacing:.14em;white-space:nowrap}
</style></head><body>
<div class="bub">${bubbles}</div>
<span class="jelly j1">${jelly}</span><span class="jelly j2">${jelly}</span><span class="jelly j3">${jelly}</span>
<div class="vig"></div>
<p class="ser">午前零時の幻想集 第二夜<b>「水族館とさかさまの月」</b></p>
<div class="in">${body}</div>
</body></html>`;

const top = page(`
  <div class="moon">${moon}</div>
  <h1 class="h glow">物語診断</h1>
  <p class="c glow">あなたが今夜、記憶を分かち合うのは誰ですか。</p>
  ${pills(null).replace('class="pick"', 'class="pick small"')}
  <p class="foot"><i>${N}つの物語で選ぶ</i><i>約3分</i></p>`);

const result = (r) => page(`
  <p class="lab">物語診断の結果</p>
  ${pills([partnerLabel(r.partner), relationLabel(r.relation)])}
  <p class="rh glow">「${partnerLabel(r.partner)}」と分かち合う、「${relationLabel(r.relation)}」の記憶。</p>
  <p class="foot">あなたの結果は？<i>${N}つの物語で診断</i><i>約3分</i></p>`);

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const shoot = async (html, file) => {
  await p.setContent(html, { waitUntil: 'load' });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.fonts.ready);
  // 書体が読めないと別の書体で描かれてしまうので、読み込めた字形があるかを確かめる
  const loaded = await p.evaluate(() => [...document.fonts].filter((f) => f.family.includes('Shippori') && f.status === 'loaded').length);
  if (!loaded) throw new Error('書体（Shippori Mincho）を読み込めませんでした');
  await p.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 88 });
  console.log(file, Math.round(fs.statSync(path.join(OUT, file)).size / 1024) + 'KB');
};
await shoot(top, 'og.jpg');
for (const r of SHINDAN_RESULTS) await shoot(result(r), `og-${r.key}.jpg`);
await b.close();
