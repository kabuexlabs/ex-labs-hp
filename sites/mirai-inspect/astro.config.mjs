import { defineConfig, passthroughImageService } from 'astro/config';
import vercel from '@astrojs/vercel';

// 未来 まちづくり 視察連盟のサイト（https://mirai-inspect.com）。
// ex Labs のサイト（リポジトリ直下）とは別の Vercel プロジェクトで公開する（Root Directory = sites/mirai-inspect）。
// astro・@astrojs/vercel・vite の版はリポジトリ直下と同じに固定（scripts/deps-guard.mjs。理由は docs/deploy-safety.md）。
export default defineConfig({
  site: 'https://mirai-inspect.com',
  output: 'static',
  adapter: vercel(),
  image: { service: passthroughImageService() },
});
