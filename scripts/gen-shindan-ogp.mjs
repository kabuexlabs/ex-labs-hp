// 物語診断（/sunshine/shindan/）の、リンクを貼ったときに出る画像（OGP、1200×630）を作る。
//   node --experimental-strip-types scripts/gen-shindan-ogp.mjs
// 出力：public/assets/gensou2/shindan/og.jpg（診断の入口）と og-<相手>-<関係>.jpg（結果ごとの6枚）。
// 相手・関係の呼び名は src/data/sunshine.ts から読むので、呼び名を変えたらこのスクリプトを実行し直す。
// 背景は支給の Xヘッダー（クラゲの写真と題字）。scripts/gen-shindan-assets.py が scripts/shindan-src/og-bg.jpg に切り出したものを読む。
// 2026-12-26 ユーザー指示で、自作の図形（月・クラゲ・泡）は使わない形に作り直した。
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { SUNSHINE_PARTNERS, SUNSHINE_RELATIONS } from '../src/data/sunshine.ts';
import { SHINDAN_RESULTS, SHINDAN_STORIES, partnerLabel, relationLabel } from '../src/lib/sunshineShindan.ts';

const { chromium } = await import('playwright').catch(() => createRequire('/opt/node-tools/')('playwright'));
const OUT = path.resolve('public/assets/gensou2/shindan');
fs.mkdirSync(OUT, { recursive: true });
const N = SHINDAN_STORIES.length;

const BG = 'data:image/jpeg;base64,' + fs.readFileSync(path.resolve('scripts/shindan-src/og-bg.jpg')).toString('base64');

// 右側に置く札（相手・関係を2段に）
const pills = (on) => {
  const row = (label, items) => `<div class="row"><span class="k">${label}</span><span class="v">${items.map((x) => `<i class="${!on ? '' : on.includes(x) ? 'on' : 'off'}">${x}</i>`).join('')}</span></div>`;
  return `<div class="pick">${row('相手', SUNSHINE_PARTNERS.map((p) => p.label))}${row('関係', SUNSHINE_RELATIONS.map((r) => r.label))}</div>`;
};

// 左に題字（写真の中）、右に診断の文字。右は読みやすいように紺を重ねる
const page = (body) => `<!doctype html><html lang="ja"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;color:#fff;font:400 24px/1.6 "Shippori Mincho",serif;letter-spacing:.12em;-webkit-text-stroke:.3px currentColor;background:#03004c url(${BG}) 0 0/1200px 630px no-repeat}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,0,60,0) 44%,rgba(3,0,60,.74) 58%,rgba(2,0,46,.9) 100%),linear-gradient(180deg,rgba(3,0,60,.35),rgba(3,0,60,0) 22%,rgba(3,0,60,0) 80%,rgba(3,0,60,.4))}
.glow{text-shadow:0 0 6px rgba(255,255,255,.9),0 0 18px rgba(255,255,255,.65),0 0 40px rgba(170,205,255,.55)}
.in{position:absolute;left:640px;right:0;top:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 30px 6px}
.lab{font-size:21px;letter-spacing:.4em;padding-left:.4em}
.lab::after{content:"";display:block;width:56px;height:1px;margin:10px auto 0;background:linear-gradient(90deg,transparent,#fff,transparent)}
.h{margin-top:6px;font:500 92px/1.3 "Shippori Mincho",serif;letter-spacing:.16em;padding-left:.16em;white-space:nowrap}
.c{margin-top:10px;font:600 29px/1.75 "Shippori Mincho",serif;letter-spacing:.14em;white-space:nowrap}
.pick{display:flex;flex-direction:column;align-items:center;gap:13px;margin-top:22px}
.row{display:flex;align-items:center;gap:16px}
.k{font-size:18px;letter-spacing:.3em;opacity:.9;white-space:nowrap}
.v{display:flex;gap:11px}
.v i{font-style:normal;padding:5px 24px 7px 26px;border:1.5px solid rgba(255,255,255,.85);border-radius:999px;font:500 31px/1.3 "Shippori Mincho",serif;letter-spacing:.1em;white-space:nowrap;background:rgba(3,0,60,.35);box-shadow:0 0 14px rgba(255,255,255,.3),inset 0 0 10px rgba(255,255,255,.16)}
.v i.on{background:#fff;color:#03004c;-webkit-text-stroke:.3px #03004c;box-shadow:0 0 22px rgba(255,255,255,.85),0 0 60px rgba(170,205,255,.7)}
.v i.off{opacity:.32;box-shadow:none}
.big .v i{font-size:35px;padding:6px 22px 9px 24px}
.rh{margin-top:24px;font:600 37px/1.6 "Shippori Mincho",serif;letter-spacing:.12em;white-space:nowrap}
.ft{margin-top:22px;font-size:20px;letter-spacing:.16em;white-space:nowrap}
.ft i{font-style:normal;display:inline-block;margin:0 .3em;padding:1px 18px 3px;border:1px solid rgba(255,255,255,.85);border-radius:999px;background:rgba(255,255,255,.1)}
</style></head><body>
<div class="shade"></div>
<div class="in">${body}</div>
</body></html>`;

const top = page(`
  <p class="lab">${N}つの物語で選ぶ</p>
  <h1 class="h glow">物語診断</h1>
  <p class="c glow">あなたが今夜、<br>記憶を分かち合うのは誰ですか。</p>
  ${pills(null)}
  <p class="ft"><i>全6パターン</i><i>約3分</i></p>`);

const result = (r) => page(`
  <p class="lab">物語診断の結果</p>
  ${pills([partnerLabel(r.partner), relationLabel(r.relation)]).replace('class="pick"', 'class="pick big"')}
  <p class="rh glow">「${partnerLabel(r.partner)}」と分かち合う、<br>「${relationLabel(r.relation)}」の記憶。</p>
  <p class="ft">あなたの結果は？<i>${N}つの物語で診断</i></p>`);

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
