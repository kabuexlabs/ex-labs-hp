// 部品の版の見張り。リポジトリ直下の scripts/deps-guard.mjs と同じ許可表（astro・@astrojs/vercel・vite）。
// 版を上げると Vercel の本番でだけページがダウンロード扱いになる障害が過去に2回起きたため、直下と同じ版に固定する。
import fs from 'node:fs';
const APPROVED = { astro: '7.1.3', '@astrojs/vercel': '11.0.2', vite: '8.1.3' };
const lock = JSON.parse(fs.readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8'));
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
let bad = 0;
for (const [name, ver] of Object.entries(APPROVED)) {
  const got = lock.packages?.[`node_modules/${name}`]?.version;
  if (got !== ver) { console.error(`✗ ${name}: package-lock は ${got ?? '（なし）'}、許可している版は ${ver}`); bad++; }
  const spec = pkg.dependencies?.[name];
  if (spec !== undefined && spec !== ver) { console.error(`✗ ${name}: package.json の指定が "${spec}"（"${ver}" に固定すること）`); bad++; }
}
if (bad) { console.error('部品の版が許可した版と違います。docs/deploy-safety.md の手順に従ってください。'); process.exit(1); }
console.log(`部品の版：許可した版のまま（${Object.entries(APPROVED).map(([n, v]) => `${n}@${v}`).join('、')}）`);
