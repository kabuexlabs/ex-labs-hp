// ビルド前の下準備（2026-11-30。Vercel での初回ビルド失敗「Tsconfig not found astro/tsconfigs/base」への対処）。
// ビルドの部品（Vite／rolldown）は、このフォルダの tsconfig.json に加えて、親フォルダ（リポジトリ直下）の tsconfig.json も読む。
// 直下の tsconfig.json は「astro/tsconfigs/base」を参照しているが、Vercel のこのプロジェクトでは直下の node_modules を
// 入れないため見つからず、ビルドが止まる（手元では直下にも node_modules があるので起きない）。
// 直下の設定ファイルは ex Labs のサイト用なので書き換えず、直下の node_modules/astro が無いときだけ、
// このフォルダの node_modules/astro への案内（シンボリックリンク）を置いて解決する。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const repo = path.resolve(site, '..', '..');
const rootTsconfig = path.join(repo, 'tsconfig.json');
const target = path.join(site, 'node_modules', 'astro');
const link = path.join(repo, 'node_modules', 'astro');

if (fs.existsSync(rootTsconfig) && fs.existsSync(target) && !fs.existsSync(path.join(link, 'tsconfigs', 'base.json'))) {
  fs.mkdirSync(path.dirname(link), { recursive: true });
  try { fs.rmSync(link, { recursive: true, force: true }); } catch { /* 無ければ何もしない */ }
  fs.symlinkSync(target, link, 'dir');
  console.log('[prebuild] 直下の node_modules/astro が無いため、このフォルダの astro への案内を置きました');
} else {
  console.log('[prebuild] 下準備は不要でした');
}
