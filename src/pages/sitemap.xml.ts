export const prerender = false;

import type { APIRoute } from 'astro';
import { getPostList, isMicrocmsConfigured } from '../lib/microcms';
import { tmWorks } from '../data/toudaimurderWorks';
import { tmNews } from '../data/toudaimurderNews';
import { htPaths } from '../data/hacktale';
import { BLOG_REDIRECTS } from '../data/redirects';
import { EXPERIENCE_DATE_PUBLISHED } from '../data/experienceDate';
import { NIGHT_PUBLISHED, XMAS_PUBLISHED } from '../data/seasonalDate';
import { eventsData } from '../data/events/index';
import { SUNSHINE_SHINDAN_PUBLIC } from '../data/sunshine';

// NOTE: keep every URL here in its canonical trailing-slash form, and
// never list pages that carry noindex (unlisted LPs, private tools) —
// a sitemap entry that resolves to a noindex page shows up in Search
// Console as "excluded / not indexed" noise.
const STATIC_PATHS = [
  '/',
  '/guide/tokyo-friends-activities/',
  '/guide/shibuya-rainy-date/',
  '/guide/tokyo-date-under-5000/',
  '/guide/tokyo-nazo-date/',
  '/guide/immersive-tokyo-solo/',
  '/guide/immersive-tokyo-date/',
  '/guide/saiji-kikaku/',
  '/guide/shanai-quiz/',
  '/guide/taiken-marketing/',
  '/guide/madamis-tenpo/',
  '/guide/zunousen-douga/',
  '/guide/shotengai-event/',
  '/guide/event-kikakusho/',
  '/guide/event-kpi/',
  '/guide/immersive-preparation/',
  '/guide/magic-show-immersive-chigai/',
  '/guide/zunousen-cost/',
  '/guide/zunousen-tournament/',
  '/guide/shuyu-event-seisaku/',
  '/guide/madamis-haishin/',
  '/guide/ip-event/',
  '/guide/event-original-or-existing/',
  '/guide/event-revenue-share/',
  '/events/',
  '/events/about/',
  '/blog/',
  '/press/',
  '/media/',
  '/guide/',
  '/guide/madamis/',
  '/guide/madamis-cost/',
  '/guide/madamis-making/',
  '/guide/madamis-company/',
  '/guide/madamis-business/',
  '/guide/immersive-cost/',
  '/guide/immersive-company/',
  '/guide/immersive-tokyo/',
  '/guide/shisetsu-katsuyo/',
  '/guide/shogyoshisetsu-event/',
  '/guide/yukyu-kukaku/',
  '/guide/eigyo-jikangai/',
  '/guide/museum-event/',
  '/guide/hotel-event/',
  '/guide/taikengata-event/',
  '/guide/taikengata-idea/',
  '/guide/event-hiyou/',
  '/guide/madamis-rekishi/',
  '/guide/madamis-tokyo/',
  '/guide/immersive-taiken/',
  '/guide/zunousen-sakuhin/',
  '/guide/zunousen-anime/',
  '/guide/shinrisen-eiga/',
  '/guide/shinrisen-game/',
  '/guide/madamis-nazotoki-chigai/',
  '/guide/yougo/',
  '/works/',
  '/guide/sankagata-event/',
  '/guide/taikengata-company/',
  '/guide/zunousen/',
  '/guide/zunousen-game/',
  '/guide/shinrisen/',
  '/guide/saiji/',
  '/guide/madamis-seisaku/',
  '/guide/zunousen-seisaku/',
  '/guide/halloween-event/',
  '/guide/madamis-shoshinsha/',
  '/guide/botsunyukan/',
  '/guide/popup-event/',
  '/guide/moyooshimono/',
  '/guide/kaiyu/',
  '/guide/nazotoki-seisaku/',
  '/guide/madamis-ninzu/',
  '/guide/madamis-shurui/',
  '/guide/madamis-online/',
  '/guide/event/',
  '/guide/nazotoki-event/',
  '/guide/nazotoki-company/',
  '/guide/nazotoki-idea/',
  '/guide/madamis-asobikata/',
  '/guide/nazotoki-kenshu/',
  '/guide/shanai-event/',
  '/guide/immersive-seisaku/',
  '/guide/kisetsu-event/',
  '/guide/shuyu-event/',
  '/guide/madamis-kenshu/',
  '/guide/immersive-making/',
  '/guide/immersive-vr/',
  '/guide/case-uwasabanashi/',
  '/guide/case-lostframe/',
  '/guide/bonenkai-nazotoki/',
  '/guide/yumenoshima-night/',
  '/guide/kyoto-kyocera-museum-7th/',
  '/guide/kyoto-okazaki-november/',
  '/guide/kyoto-november-experience/',
  '/guide/tokyo-night-botanical-garden/',
  '/guide/kyoto-art-experience-november/',
  '/guide/tokyo-night-immersive/',
  '/guide/bunkashisetsu-yakan-katsuyo/',
  '/guide/shuyu-event-uketsuke/',
  '/guide/immersive/',
  '/guide/immersive-event/',
  '/guide/immersive-theater/',
  '/company/',
  '/company/iida-yuki/',
  '/services/',
  '/services/nazotoki-kenshu/',
  '/services/murder-mystery/',
  '/services/shisetsu-event/',
  '/services/immersive/',
  '/services/zunousen/',
  '/toudaimurder/',
  '/toudaimurder/works/',
  ...tmWorks.map((w) => `/toudaimurder/works/${w.slug}/`),
  '/toudaimurder/news/',
  ...tmNews.map((n) => `/toudaimurder/news/${n.slug}/`),
  '/toudaimurder/about/',
  '/toudaimurder/contact/',
  '/taikenbizyutu/',
  '/taikenbizyutu/lostframe/',
  '/taikenbizyutu/7th-composition/',
  '/taikenbizyutu/news/lostframe-soldout/',
  '/game/',
  '/game/null-arden/',
  '/game/auction/',
  '/game/lost-frame/',
  '/uwasabanashi/',
  '/uwasabanashi/kotohogi/',
  '/uwasabanashi/iinkai/',
  '/anator/',
  '/karma/',
  '/kaitou/',
  '/gensou/',
  '/sunshine/',
  ...(SUNSHINE_SHINDAN_PUBLIC ? ['/sunshine/shindan/'] : []), // 物語診断：公開してから載せる
  ...htPaths,
  '/hacktale-award/',
  '/factroom-nextopia/',
];

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://kabuexlabs.com');

  const urls: { loc: string; lastmod?: string }[] = STATIC_PATHS.map((p) => ({
    loc: new URL(p, base).toString(),
  }));
  // 体験デート記事は他社項目が公式確認できて公開扱いになった時だけ載せる（下書きは noindex）
  if (EXPERIENCE_DATE_PUBLISHED) urls.push({ loc: new URL('/guide/tokyo-experience-date/', base).toString(), lastmod: '2026-12-26' });
  // 2026-10-03 追加：IPイベント企画・制作の相談ページ、今週末に遊べる体験
  urls.push({ loc: new URL('/services/ip-event/', base).toString(), lastmod: '2026-12-26' }, { loc: new URL('/outing/', base).toString(), lastmod: '2026-10-03' });
  urls.push({ loc: new URL('/guide/ip-multi-site/', base).toString(), lastmod: '2026-12-26' });
  // 2026-10-29 追加：体験型イベントの企画・制作（ジャンル横断）、公共施設・文化施設の体験型イベント
  urls.push({ loc: new URL('/services/experience-event-production/', base).toString(), lastmod: '2026-12-26' }, { loc: new URL('/services/cultural-facility-event/', base).toString(), lastmod: '2026-12-26' });
  urls.push({ loc: new URL('/guide/shopping-mall-couple-event/', base).toString(), lastmod: '2026-12-26' });
  for (const [p, ok] of [['/guide/tokyo-holiday/', true], ['/guide/tokyo-before-dating/', true], ['/guide/tokyo-night-date/', NIGHT_PUBLISHED], ['/guide/tokyo-christmas-date/', XMAS_PUBLISHED]] as const) {
    if (ok) urls.push({ loc: new URL(p, base).toString(), lastmod: p === '/guide/tokyo-night-date/' ? '2026-12-26' : '2026-10-01' });
  }

  // 新設・更新したページに lastmod を付けて再クロールを促す。
  const STATIC_LASTMOD: Record<string, string> = {
    '/guide/tokyo-friends-activities/': '2026-10-16',
    '/guide/shibuya-rainy-date/': '2026-10-01',
    '/guide/tokyo-date-under-5000/': '2026-10-16',
    '/guide/tokyo-nazo-date/': '2026-10-01',
    '/guide/immersive-tokyo-solo/': '2026-12-26',
    '/guide/immersive-tokyo-date/': '2026-12-26',
    '/guide/saiji-kikaku/': '2026-12-26',
    '/guide/shanai-quiz/': '2026-09-14',
    '/events/': '2026-12-26',
    '/guide/immersive-taiken/': '2026-12-26',
    '/guide/immersive-theater/': '2026-12-26',
    '/guide/immersive-preparation/': '2026-09-13',
    '/guide/madamis-shoshinsha/': '2026-12-16',
    '/events/about/': '2026-09-13',
    '/guide/taiken-marketing/': '2026-12-26',
    '/guide/madamis-tenpo/': '2026-10-29',
    '/guide/zunousen-douga/': '2026-09-12',
    '/guide/shotengai-event/': '2026-12-26',
    '/guide/event-kikakusho/': '2026-12-26',
    '/guide/event-kpi/': '2026-12-26',
    '/guide/magic-show-immersive-chigai/': '2026-09-09',
    '/guide/zunousen-cost/': '2026-09-12',
    '/guide/zunousen-tournament/': '2026-09-14',
    '/guide/shuyu-event-seisaku/': '2026-12-26',
    '/guide/madamis-haishin/': '2026-10-29',
    '/guide/ip-event/': '2026-12-26',
    '/guide/event-original-or-existing/': '2026-10-29',
    '/guide/event-revenue-share/': '2026-12-26',
    '/guide/': '2026-10-01',
    '/guide/madamis/': '2026-12-26',
    '/guide/madamis-cost/': '2026-12-26',
    '/guide/madamis-making/': '2026-10-29',
    '/guide/madamis-company/': '2026-09-15',
    '/guide/madamis-business/': '2026-12-26',
    '/guide/immersive-cost/': '2026-12-26',
    '/guide/immersive-company/': '2026-12-26',
    '/guide/immersive-tokyo/': '2026-12-26',
    '/guide/shisetsu-katsuyo/': '2026-12-26',
    '/guide/shogyoshisetsu-event/': '2026-12-26',
    '/guide/yukyu-kukaku/': '2026-12-26',
    '/guide/eigyo-jikangai/': '2026-12-26',
    '/guide/museum-event/': '2026-12-26',
    '/guide/hotel-event/': '2026-10-09',
    '/guide/taikengata-event/': '2026-12-26',
    '/guide/taikengata-idea/': '2026-12-26',
    '/guide/event-hiyou/': '2026-12-26',
    '/guide/madamis-rekishi/': '2026-09-06',
    '/guide/madamis-tokyo/': '2026-12-26',
    '/guide/zunousen-anime/': '2026-12-26',
    '/guide/shinrisen-eiga/': '2026-12-26',
    '/guide/zunousen-sakuhin/': '2026-09-08',
    '/guide/shinrisen-game/': '2026-09-08',
    '/guide/madamis-nazotoki-chigai/': '2026-09-15',
    '/guide/yougo/': '2026-12-26',
    '/works/': '2026-12-26',
    '/guide/shuyu-event/': '2026-12-26',
    '/guide/shinrisen/': '2026-11-03',
    '/guide/sankagata-event/': '2026-12-26',
    '/guide/taikengata-company/': '2026-12-26',
    '/guide/zunousen/': '2026-10-09',
    '/guide/zunousen-game/': '2026-09-15',
    '/guide/saiji/': '2026-12-26',
    '/guide/madamis-seisaku/': '2026-12-26',
    '/guide/zunousen-seisaku/': '2026-12-26',
    '/guide/halloween-event/': '2026-12-26',
    '/guide/botsunyukan/': '2026-12-26',
    '/guide/popup-event/': '2026-12-26',
    '/guide/moyooshimono/': '2026-12-26',
    '/guide/kaiyu/': '2026-12-26',
    '/guide/nazotoki-seisaku/': '2026-12-26',
    '/guide/madamis-ninzu/': '2026-12-01',
    '/guide/madamis-shurui/': '2026-12-16',
    '/guide/madamis-online/': '2026-12-16',
    '/guide/event/': '2026-12-26',
    '/guide/nazotoki-event/': '2026-12-26',
    '/guide/nazotoki-company/': '2026-12-26',
    '/guide/nazotoki-idea/': '2026-11-19',
    '/guide/madamis-asobikata/': '2026-12-01',
    '/guide/nazotoki-kenshu/': '2026-11-19',
    '/guide/shanai-event/': '2026-10-14',
    '/guide/immersive-seisaku/': '2026-12-26',
    '/guide/kisetsu-event/': '2026-12-26',
    '/guide/madamis-kenshu/': '2026-11-19',
    '/guide/immersive-making/': '2026-12-26',
    '/guide/immersive-vr/': '2026-08-10',
    '/guide/case-uwasabanashi/': '2026-12-26',
    '/guide/case-lostframe/': '2026-10-09',
    '/guide/bonenkai-nazotoki/': '2026-10-14',
    '/guide/yumenoshima-night/': '2026-11-03',
    '/guide/kyoto-kyocera-museum-7th/': '2026-11-21',
    '/guide/kyoto-okazaki-november/': '2026-11-20',
    '/guide/kyoto-november-experience/': '2026-11-20',
    '/guide/tokyo-night-botanical-garden/': '2026-10-27',
    '/guide/kyoto-art-experience-november/': '2026-11-20',
    '/guide/tokyo-night-immersive/': '2026-10-27',
    '/guide/bunkashisetsu-yakan-katsuyo/': '2026-12-26',
    '/guide/shuyu-event-uketsuke/': '2026-10-14',
    '/services/immersive/': '2026-12-26',
    '/guide/immersive-event/': '2026-12-26',
    '/guide/immersive/': '2026-12-26',
    '/media/': '2026-12-26',
    '/company/': '2026-12-26',
    '/company/iida-yuki/': '2026-12-24',
    '/taikenbizyutu/': '2026-12-26',
    '/taikenbizyutu/7th-composition/': '2026-10-15',
    '/taikenbizyutu/lostframe/': '2026-09-03',
    '/game/lost-frame/': '2026-09-03',
    '/taikenbizyutu/news/lostframe-soldout/': '2026-09-03',
    '/services/': '2026-12-26',
    '/': '2026-12-26',
    '/services/nazotoki-kenshu/': '2026-10-29',
    '/press/': '2026-11-10',
    '/blog/': '2026-09-28',
    '/game/': '2026-09-28',
    '/services/murder-mystery/': '2026-12-26',
    '/services/zunousen/': '2026-12-26',
    '/services/shisetsu-event/': '2026-12-26',
    '/karma/': '2026-09-18',
    '/uwasabanashi/kotohogi/': '2026-10-06',
    '/gensou/': '2026-12-26',
    '/sunshine/': '2026-12-26',
    '/sunshine/shindan/': '2026-12-26',
    '/uwasabanashi/iinkai/': '2026-10-06',
    '/factroom-nextopia/': '2026-12-21',
    '/hacktale-award/': '2026-12-22',
  };
  // 公演検索サービスの作品詳細（公開作品のみ。テストデータ・非公開は src/data/events/index が除外済み）。
  // 日付別・条件別のページは作らない（一覧 /events/ と作品詳細だけを検索対象にする）。
  for (const w of eventsData.works) {
    if (w.published && !w.guideOnly) urls.push({ loc: new URL(`/events/${w.slug}/`, base).toString(), lastmod: w.updatedAt });
  }
  for (const [p, d] of Object.entries(STATIC_LASTMOD)) {
    const u = urls.find((x) => x.loc.endsWith(p));
    if (u) u.lastmod = d;
  }

  // 日付を持つニュース記事は lastmod を付与（Google が再クロール判断に使う）。
  for (const n of tmNews) {
    const u = urls.find((x) => x.loc.endsWith(`/toudaimurder/news/${n.slug}/`));
    if (u && n.date) u.lastmod = n.date.replace(/\./g, '-');
  }

  if (isMicrocmsConfigured()) {
    // microCMS caps limit at 100 per request; page through everything.
    let offset = 0;
    let total = Infinity;
    while (offset < total) {
      const { contents, totalCount } = await getPostList(offset, 100);
      if (contents.length === 0) break;
      total = totalCount;
      offset += contents.length;
      for (const post of contents) {
        if (BLOG_REDIRECTS[post.id]) continue; // 統合済み記事は載せない
        urls.push({
          // canonical はスラッシュ付きに正規化しているので sitemap も揃える
          // （不一致だと Search Console で両方の URL が計上されてしまう）
          loc: new URL(`/blog/${post.id}/`, base).toString(),
          lastmod: post.revisedAt ?? post.publishedAt,
        });
      }
    }
  }

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .map(
        (u) =>
          `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`,
      )
      .join('\n') +
    '\n</urlset>\n';

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
