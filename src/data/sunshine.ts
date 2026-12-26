// 「午前零時の幻想集 第二夜『水族館とさかさまの月』× サンシャイン水族館」の、LP（/sunshine/）と診断ページ（/sunshine/shindan/）で共通の値。
// 2026-12-26：診断ページを足したときに、LP の冒頭の定数から移した（題名・販売ページ・開催日・券種の呼び名を2か所に書かないため）。
// 値を変えるときはここだけ直す。経緯は docs/gensou-minasoko-lp.md。

// 題名は「水族館とさかさまの月」（2026-12-19 ユーザー指示。それまでの仮題「水底の夢」は使わない。キービジュアルの題字・告知・プレスリリースと同じ）
export const SUNSHINE_TITLE = '午前零時の幻想集 第二夜「水族館とさかさまの月」';

// チケット販売ページの URL（2026-12-17 ユーザーが確定：ESCAPE.ID）。null にすると、予約ボタンはページ内のチケット欄（#ticket）へ移動するだけになる
export const SUNSHINE_RESERVE_URL: string | null = 'https://escape.id/gensou-org/e-sunshine/';

// 開催日（原稿「開催概要・日程」）。2026-11-19 ユーザーより本確定の連絡（2月：14・21・23日／3月：4・11・12・16・17・18・19日の全10日間。曜日は暦で照合済み）
export const SUNSHINE_MONTHS = [
  { m: '02', label: 'FEB', days: [{ d: 14, w: '日' }, { d: 21, w: '日' }, { d: 23, w: '火・祝' }] },
  { m: '03', label: 'MAR', days: [{ d: 4, w: '木' }, { d: 11, w: '木' }, { d: 12, w: '金' }, { d: 16, w: '火' }, { d: 17, w: '水' }, { d: 18, w: '木' }, { d: 19, w: '金' }] },
];
export const SUNSHINE_DATES = SUNSHINE_MONTHS.flatMap((mo) => mo.days.map((d) => `2027-${mo.m}-${String(d.d).padStart(2, '0')}`));

// 最終開催日を過ぎたか（日本時間の日付で判定。予約ボタンを「本公演は終了しました」に替えるのに使う。手で書き換えない）
export const sunshineEnded = (now: number = Date.now()): boolean =>
  new Date(now + 9 * 3600000).toISOString().slice(0, 10) > SUNSHINE_DATES[SUNSHINE_DATES.length - 1];

// チケットで選ぶもの：相手（彼・彼女）×関係（初恋・家族・親友）＝全6パターン。
// 呼び名は LP の本文・チケットサイトの券種と同じにする（2026-12-19 ユーザー支給の文、2026-12-25 チケットサイトの設定で確認）。
// 変えるときは、LP の本文（YOU の「（初恋・家族・親友）」と図の読み上げ文）も一緒に直す
export type PartnerId = 'he' | 'she';
export type RelationId = 'hatsukoi' | 'kazoku' | 'shinyu';
export const SUNSHINE_PARTNERS: { id: PartnerId; label: string }[] = [
  { id: 'he', label: '彼' },
  { id: 'she', label: '彼女' },
];
export const SUNSHINE_RELATIONS: { id: RelationId; label: string }[] = [
  { id: 'hatsukoi', label: '初恋' },
  { id: 'kazoku', label: '家族' },
  { id: 'shinyu', label: '親友' },
];
// LP の「どんな体験？」の図（相手 × 関係）
export const SUNSHINE_PICK = [
  { k: '相手', v: SUNSHINE_PARTNERS.map((p) => p.label) },
  { k: '関係', v: SUNSHINE_RELATIONS.map((r) => r.label) },
];

// 物語診断（/sunshine/shindan/）を一般に公開しているか（2026-12-26 ユーザー指示「Googleに公開しない形で」→ false）。
//  false の間：診断ページは検索に出さない（noindex）、LP に入口を出さない、sitemap に載せない。URL を知っている人だけが開ける。
//  true にすると：noindex が外れて canonical が付き、LP に入口が2か所出て、sitemap に載る。public/llms.txt の1行だけは手で足す（docs/gensou-minasoko-lp.md）。
export const SUNSHINE_SHINDAN_PUBLIC: boolean = false;
