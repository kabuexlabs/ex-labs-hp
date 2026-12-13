import { randomBytes, timingSafeEqual } from 'node:crypto';
import { sendMail, validEmail } from './mail';

// ---------------------------------------------------------------------------
// 未来 まちづくり 視察連盟のサイト（https://mirai-inspect.com）の設定とデータ層。
// 正本メモ：リポジトリ直下の docs/zengaku-lp.md。文言はユーザー提供の原稿（2026-11-27）と Drive 資料（2026-11-30）のまま。
//
// ・2026-11-30 に ex Labs のサイト（/preview/zengaku-h4tq8wnm/）から、この専用フォルダ（別の Vercel プロジェクト）へ独立させた。
// ・未確定の値（原稿の {{変数}}）は下の VARS に1か所で入れる。null の間は原稿の「仮の表示」を出す。
// ・応募は Upstash Redis（zg: プレフィックス）に保存。受付番号は INCR の連番、同じメールの2回目は EVAL で弾く。
// ---------------------------------------------------------------------------

export const SITE_URL = 'https://mirai-inspect.com';
export const BASE = ''; // ページはドメイン直下（/・/milano/・/representative/）。リンクは `${BASE}/milano/` の形のまま使える
// 団体名：「未来 まちづくり 視察連盟」。2026-12-08 に「全国学生 未来視察連盟」から変更し、2026-12-13 ユーザー指示で「街づくり」を「まちづくり」（ひらがな）に直した。漢字に戻さない
export const ORG = '未来 まちづくり 視察連盟';
export const EVENT = 'ミラノ建築短期留学ツアー';

// ---- 未確定の値（原稿 0.3）。値が入ったら null を文字列に置き換える ----
export const VARS = {
  // 2026-11-30 資料「文章訂正」で確定：日程 3/3〜3/10、訪問先と行程（milano/index.astro の SPOTS・DAYS）、費用の負担範囲
  TOUR_DATES: '2027年3月3日（水）〜3月10日（水）' as string | null,
  TOUR_PLACES: 'ドゥオーモ、サンシーロ、ボスコ・ヴェルティカーレなど、ミラノの建築とまちづくりの現場を訪ねます。訪問先と行程は、このページの「訪問先」「行程」をご覧ください。' as string | null,
  TOUR_COST: '航空券代と宿泊費は無料です。食費、海外保険代、お土産代、ご自宅から日本の空港までの交通費は、ご自身の負担です。' as string | null,
  // 2026-12-08 資料「修正箇所」：業種セミナーは 1/10 開催予定（回数は書かない）
  SEMINAR_DATES: '2027年1月10日（日）に開催予定です（会場は、応募された方にメールでお知らせします）' as string | null,
  DEADLINE_TIME: '23:59',
  SUPPORTERS: [] as string[], // 掲載の確認が取れた名前だけ。空の間はセクションごと出さない
  // 代表以外。本人の確認が取れたものだけ。2026-11-30 資料「出せる実績」の学生代表のメンバー＋2026-12-08 資料「学生団体メンバー写真」。
  // 読み：水島 杏＝ミズシマ モモ／福田 笑心＝にこ／飯泉 菜帆＝いいずみ なほ／松本 維心＝まつもと いしん／大井 悠生＝おおい ゆうせい
  // photo は public/assets/members/<名前>.webp（4:3。本人と大学の看板が入るように切り出した）。写真の無い人は頭文字の印。
  // ・水島さんと福田さんは2人で1枚の写真（ファイル名「水島杏、福田笑心」）なので、1枚のカードにまとめた。
  //   所属は、最初の資料で2人の名前のあとに1つだけ書かれていた「法政大学 人間環境学部 2年」を2人共通として扱った（要確認）。
  // ・池内さんは写真だけ届いた（所属の資料なし）。写真の看板から「桜美林大学」とだけ表示（学部・学年は要確認）。
  MEMBERS: [
    { role: '学生代表メンバー', name: '水島 杏・福田 笑心', aff: '法政大学 人間環境学部 2年', photo: 'mizushima-fukuda', alt: '法政大学の看板の前に立つ水島 杏さんと福田 笑心さん' },
    { role: '学生代表メンバー', name: '大場 麻貴', aff: '東京大学 理科一類 1年', photo: 'oba', alt: '東京大学教養学部の門の前に立つ大場 麻貴さん' },
    { role: '学生代表メンバー', name: '飯泉 菜帆', aff: '昭和女子大学 国際学部 3年', photo: 'iizumi', alt: '昭和女子大学の看板の前に立つ飯泉 菜帆さん' },
    { role: '学生代表メンバー', name: '松本 維心', aff: '早稲田大学 建築学科 修士1年', photo: 'matsumoto', alt: '早稲田大学西早稲田キャンパスの看板の前に立つ松本 維心さん' },
    { role: '学生代表メンバー', name: '大井 悠生', aff: '工学院大学 建築学部 建築デザイン学科 3年', photo: 'oi', alt: '工学院大学の入口の前に立つ大井 悠生さん' },
    { role: '学生代表メンバー', name: '池内 杏夏', aff: '桜美林大学', photo: 'ikeuchi', alt: '桜美林大学の看板の前に立つ池内 杏夏さん' },
    { role: '学生代表メンバー', name: '森合 浩太郎', aff: '東洋大学 総合情報学部 3年' },
  ] as { role: string; name: string; aff: string; photo?: string; alt?: string }[],
  CONTACT_EMAIL: 'mirai.inspec@gmail.com' as string | null, // 2026-11-30 ユーザー指定（「inspec」で t なし。指定のまま）
  SNS_INSTAGRAM: null as string | null,
  SNS_X: null as string | null,
  // イベント案内用の LINE アカウント（2026-11-30 資料「LINE情報」。QR は public/assets/zengaku/line-qr.png で、同じ宛先）
  LINE_URL: 'https://line.me/ti/p/8_VWjN-Tmb' as string | null,
  // ミラノツアーの応募フォーム（2026-11-30 資料「応募フォーム／回答者リンク」の Google フォーム）。
  // 同日、ユーザーが「ミラノ留学のフォームはこちら」と確認済み。
  // 値がある間、応募ボタンはこのフォームを別タブで開く（回答は運営のスプレッドシートに集まる）。
  // null に戻すと、サイト内のフォーム（受付番号・紹介コード・自動返信つき）に切り替わる。
  APPLY_FORM_URL: 'https://forms.gle/VTLChzEreZoWJgGP8' as string | null,
  CAMPUS_SEMINAR: null as string | null,
  OPERATOR: null as string | null, // 未使用（プライバシーポリシーのページは 2026-11-30 ユーザー指示で削除）
};

// 原稿の「仮の表示」
export const SHOW = {
  TOUR_DATES: VARS.TOUR_DATES ?? '2027年3月（日程は決まり次第お知らせします）',
  TOUR_PLACES: VARS.TOUR_PLACES ?? 'ミラノ市内の建築・まちづくりの現場（詳細は決まり次第お知らせします）',
  TOUR_COST: VARS.TOUR_COST ?? '決まり次第、このページでお知らせします',
  // 2026-11-30：業種セミナーは1回の可能性もあるので、回数は書かない
  SEMINAR_DATES: VARS.SEMINAR_DATES ?? '2027年1月〜3月（日程と会場は、応募された方にメールでお知らせします）',
  CAMPUS_SEMINAR: VARS.CAMPUS_SEMINAR ?? '日程調整中',
};

// 応募締切（日本時間）。過ぎたら応募ボタン・フォームを自動で「受付終了」に切り替える
export const DEADLINE_ISO = `2027-01-15T${VARS.DEADLINE_TIME}:59+09:00`;
export function isClosed(now = new Date()): boolean {
  return now.getTime() > new Date(DEADLINE_ISO).getTime();
}
export const CLOSED_TEXT = 'ミラノ建築短期留学ツアーの応募受付は、2027年1月15日に終了しました。たくさんのご応募をありがとうございました。今後の企画は、このサイトとSNSでお知らせします。';

export const GRADES = ['学部1年', '学部2年', '学部3年', '学部4年', '学部5年以上', '修士1年', '修士2年', '博士課程', 'その他'];

// 項目9「このツアーをどこで知りましたか」。保存はキー。route は集計用（大学／学生団体／施策）
export const SOURCES = [
  { key: 'campus_friend', label: '大学の友人・先輩・学内代表から聞いた', route: '大学' },
  { key: 'campus_official', label: '大学の先生・授業・掲示・学内のお知らせで知った', route: '大学' },
  { key: 'student_group', label: '所属している学生団体・サークルで知った', route: '学生団体' },
  { key: 'sns', label: 'Instagram・X・TikTokなどのSNSで見た', route: '施策' },
  { key: 'news', label: 'ニュース・記事で見た', route: '施策' },
  { key: 'event', label: 'セミナーやイベントで知った', route: '施策' },
  { key: 'other', label: 'その他', route: '施策' },
] as const;

// 大学名の入力候補（入力は自由。候補にない大学もそのまま受け付ける）
export const UNIVERSITIES = [
  '東京大学', '京都大学', '大阪大学', '東北大学', '名古屋大学', '九州大学', '北海道大学', '東京科学大学', '一橋大学', '筑波大学',
  '千葉大学', '横浜国立大学', '神戸大学', '広島大学', '岡山大学', '金沢大学', '新潟大学', '信州大学', '熊本大学', '東京都立大学',
  '大阪公立大学', '横浜市立大学', '名古屋工業大学', '京都工芸繊維大学', '東京藝術大学', '早稲田大学', '慶應義塾大学', '上智大学', '東京理科大学', '明治大学',
  '青山学院大学', '立教大学', '中央大学', '法政大学', '日本大学', '東洋大学', '駒澤大学', '専修大学', '芝浦工業大学', '工学院大学',
  '東京電機大学', '東京都市大学', '武蔵野大学', '日本女子大学', '昭和女子大学', '国士舘大学', '神奈川大学', '関東学院大学', '千葉工業大学', '多摩美術大学',
  '武蔵野美術大学', '同志社大学', '立命館大学', '関西大学', '関西学院大学', '近畿大学', '京都橘大学', '京都精華大学', '大阪工業大学', '摂南大学',
  '名城大学', '愛知工業大学', '中部大学', '椙山女学園大学', '福岡大学', '九州産業大学', '北海学園大学', '東北工業大学', '国際基督教大学', '津田塾大学',
];

// ---- 限定公開（Basic 認証）。環境変数 ZENGAKU_PREVIEW_PASSWORD があるときだけ ----
const readEnv = (name: string) => ((import.meta.env as Record<string, string | undefined>)[name] ?? process.env[name])?.trim() || undefined;
const safeEqual = (a: string, b: string) => { const x = Buffer.from(a); const y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
/** 管理画面（/admin/）の合言葉。環境変数 ADMIN_KEY（無ければ ZENGAKU_ADMIN_KEY、YOYAKU_ADMIN_KEY）。未設定なら誰も入れない */
export function checkAdminKey(key: string): boolean {
  const expected = readEnv('ADMIN_KEY') ?? readEnv('ZENGAKU_ADMIN_KEY') ?? readEnv('YOYAKU_ADMIN_KEY');
  return !!expected && !!key && safeEqual(key, expected);
}
export const adminKeyConfigured = () => !!(readEnv('ADMIN_KEY') ?? readEnv('ZENGAKU_ADMIN_KEY') ?? readEnv('YOYAKU_ADMIN_KEY'));
// 公開ページ：CDN に5分だけ置く（締切の切り替えは最長5分遅れる）。完了ページ・管理画面・API は置かない
export const PUBLIC_HEADERS = { 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600' };
export const PRIVATE_HEADERS = { 'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Cache-Control': 'private, no-store' };
export const NOINDEX_HEADERS = PRIVATE_HEADERS;
// 運営への通知の宛先。環境変数 NOTIFY_EMAIL が無ければ問い合わせ先のアドレス
const notifyEmail = () => readEnv('NOTIFY_EMAIL') ?? VARS.CONTACT_EMAIL ?? '';

// ---- 入力チェック（原稿 2.7 のエラーメッセージ。画面側の JS も同じ文言） ----
export const MSG = {
  tooMany: '短い時間に続けて送信されました。10分ほど待ってから、もう一度お試しください。',
  required: 'この項目は入力が必要です。',
  choose: '1つ選んでください。',
  kana: '全角カタカナで入力してください。',
  email: 'メールアドレスの形式を確認してください。',
  emailMatch: 'メールアドレスが一致していません。',
  tel: '数字のみで入力してください。',
  over200: '200字以内で入力してください。',
  over300: '300字以内で入力してください。',
  agree: '応募には、プライバシーポリシーへの同意が必要です。',
  dup: 'このメールアドレスは、すでに応募を受け付けています。',
  fail: '送信できませんでした。時間をおいて、もう一度お試しください。',
};
export const KANA_RE = /^[ァ-ヶー　 ]+$/;
const s = (v: unknown, max = 200) => (typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '');
const len = (t: string) => [...t].length;

export interface MilanoInput {
  name: string; kana: string; univ: string; faculty: string; grade: string; email: string; tel: string;
  source: string; referrer: string; reason: string; agree: boolean; optin: boolean; ref: string;
}
export interface MilanoRecord extends Omit<MilanoInput, 'agree'> {
  no: number; createdAt: string; token: string; myRef: string;
}
export interface RepInput { name: string; kana: string; univ: string; faculty: string; grade: string; email: string; group: string; wish: string; agree: boolean }
export interface RepRecord extends Omit<RepInput, 'agree'> { no: number; createdAt: string; token: string }

type Errors = Record<string, string>;

function common(body: Record<string, unknown>, e: Errors) {
  const name = s(body.name, 60); if (!name) e.name = MSG.required;
  const kana = s(body.kana, 60); if (!kana) e.kana = MSG.required; else if (!KANA_RE.test(kana)) e.kana = MSG.kana;
  const univ = s(body.univ, 80); if (!univ) e.univ = MSG.required;
  const faculty = s(body.faculty, 80); if (!faculty) e.faculty = MSG.required;
  const grade = s(body.grade, 20); if (!grade || !GRADES.includes(grade)) e.grade = MSG.choose;
  const email = s(body.email, 254).toLowerCase(); if (!email) e.email = MSG.required; else if (!validEmail(email)) e.email = MSG.email;
  // 2026-11-30 ユーザー指示でプライバシーポリシーのページをなくしたため、同意のチェックは求めない（フォームには利用目的の1行だけ出す）
  const agree = true;
  return { name, kana, univ, faculty, grade, email, agree };
}

export function validateMilano(body: Record<string, unknown>): { data: MilanoInput; errors: Errors } {
  const e: Errors = {};
  const c = common(body, e);
  const email2 = s(body.email2, 254).toLowerCase();
  if (!email2) e.email2 = MSG.required; else if (!e.email && email2 !== c.email) e.email2 = MSG.emailMatch;
  const tel = s(body.tel, 20); if (tel && !/^[0-9]{10,11}$/.test(tel)) e.tel = MSG.tel;
  const source = s(body.source, 30); if (!SOURCES.some((x) => x.key === source)) e.source = MSG.choose;
  const referrer = s(body.referrer, 100);
  const reasonRaw = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (len(reasonRaw) > 200) e.reason = MSG.over200;
  const reason = s(reasonRaw, 400);
  const optin = body.optin === true || body.optin === 'on' || body.optin === '1';
  const refRaw = s(body.ref, 20).toLowerCase();
  const ref = /^[a-z0-9]{4,12}$/.test(refRaw) ? refRaw : '';
  return { data: { ...c, tel, source, referrer, reason, optin, ref }, errors: e };
}

export function validateRep(body: Record<string, unknown>): { data: RepInput; errors: Errors } {
  const e: Errors = {};
  const c = common(body, e);
  const group = s(body.group, 100);
  const wishRaw = typeof body.wish === 'string' ? body.wish.trim() : '';
  if (len(wishRaw) > 300) e.wish = MSG.over300;
  return { data: { ...c, group, wish: s(wishRaw, 600) }, errors: e };
}

// ---- Redis（Upstash REST）。書き込みの失敗は例外にする（受け付けたように見えて保存されていない事故を防ぐ） ----
function kvConfig(): { url: string; token: string } | null {
  const url = readEnv('KV_REST_API_URL') ?? readEnv('UPSTASH_REDIS_REST_URL');
  const token = readEnv('KV_REST_API_TOKEN') ?? readEnv('UPSTASH_REDIS_REST_TOKEN');
  return url && token ? { url: url.replace(/\/+$/, ''), token } : null;
}
export const isKvConfigured = () => kvConfig() !== null;
async function redis(...command: (string | number)[]): Promise<unknown> {
  const cfg = kvConfig();
  if (!cfg) throw new Error('KV is not configured');
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command.map(String)),
  });
  if (!res.ok) throw new Error(`[zengaku] KV request failed: ${res.status}`);
  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(`[zengaku] KV command failed: ${data.error}`);
  return data.result;
}
// 応募 API の連続送信を抑える（直下の旧ページに 2026-12-01 に入った対策と同じ）。同じ IP からは10分で5件まで、
// 管理画面の合言葉の入力は10分で30回まで。送ると入力されたアドレスへ自動返信メールが出るため、制限が無いと
// 第三者あての迷惑メールの踏み台になる。KV に届かないときは制限しない（その場合は保存も失敗する）。
export async function tooManyRequests(request: Request, kind: 'milano' | 'rep' | 'admin', max = 5): Promise<boolean> {
  const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim().slice(0, 64) || 'unknown';
  try {
    const key = `zg:rl:${kind}:${ip}`;
    const n = Number(await redis('INCR', key));
    if (n === 1) await redis('EXPIRE', key, 600);
    return n > max;
  } catch {
    return false;
  }
}
const K = {
  mSeq: 'zg:milano:seq', mApps: 'zg:milano:apps', mEmails: 'zg:milano:emails', mTokens: 'zg:milano:tokens', mRefs: 'zg:milano:refs',
  rSeq: 'zg:rep:seq', rApps: 'zg:rep:apps', rTokens: 'zg:rep:tokens',
};

// 同じメールが登録済みなら -1。なければ連番を振って保存し、その番号を返す（1コマンドで原子的に）
const APPLY_LUA = `
if redis.call('HEXISTS', KEYS[1], ARGV[1]) == 1 then return -1 end
local n = redis.call('INCR', KEYS[2])
redis.call('HSET', KEYS[1], ARGV[1], n)
redis.call('HSET', KEYS[3], n, ARGV[2])
redis.call('HSET', KEYS[4], ARGV[3], n)
redis.call('HSET', KEYS[5], ARGV[4], n)
return n`;
const REP_LUA = `
local n = redis.call('INCR', KEYS[1])
redis.call('HSET', KEYS[2], n, ARGV[1])
redis.call('HSET', KEYS[3], ARGV[2], n)
return n`;

const token = () => randomBytes(12).toString('base64url');
// 紹介コード：読み違えやすい文字（0 o 1 l i）を除いた6文字
const REF_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789';
const newRef = () => Array.from(randomBytes(6), (b) => REF_CHARS[b % REF_CHARS.length]).join('');

export async function saveMilano(d: MilanoInput): Promise<{ dup: true } | { dup: false; rec: MilanoRecord }> {
  const { agree: _a, ...rest } = d;
  const createdAt = new Date().toISOString(); // 応募順の選考に使うのでサーバー側の時刻
  const t = token();
  const myRef = newRef();
  const body = { ...rest, createdAt, token: t, myRef };
  const n = Number(await redis('EVAL', APPLY_LUA, 5, K.mEmails, K.mSeq, K.mApps, K.mTokens, K.mRefs, d.email, JSON.stringify(body), t, myRef));
  if (n < 0) return { dup: true };
  return { dup: false, rec: { ...body, no: n } };
}

export async function saveRep(d: RepInput): Promise<RepRecord> {
  const { agree: _a, ...rest } = d;
  const createdAt = new Date().toISOString();
  const t = token();
  const body = { ...rest, createdAt, token: t };
  const n = Number(await redis('EVAL', REP_LUA, 3, K.rSeq, K.rApps, K.rTokens, JSON.stringify(body), t));
  return { ...body, no: n };
}

export async function findMilanoByToken(t: string): Promise<MilanoRecord | null> {
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(t)) return null;
  const n = await redis('HGET', K.mTokens, t);
  if (!n) return null;
  const raw = await redis('HGET', K.mApps, String(n));
  return raw ? { ...(JSON.parse(String(raw)) as MilanoRecord), no: Number(n) } : null;
}

function parseHash<T>(raw: unknown): T[] {
  const arr = Array.isArray(raw) ? (raw as string[]) : [];
  const out: T[] = [];
  for (let i = 0; i < arr.length; i += 2) {
    try { out.push({ ...(JSON.parse(arr[i + 1]) as T), no: Number(arr[i]) }); } catch { /* 壊れた行は飛ばす */ }
  }
  return out.sort((a, b) => (a as { no: number }).no - (b as { no: number }).no);
}
export async function listMilano(): Promise<MilanoRecord[]> { return parseHash<MilanoRecord>(await redis('HGETALL', K.mApps)); }
export async function listRep(): Promise<RepRecord[]> { return parseHash<RepRecord>(await redis('HGETALL', K.rApps)); }

// ---- 表示用 ----
export function jstStamp(iso: string): string {
  const d = new Date(new Date(iso).getTime() + 9 * 3600e3);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日 ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}
export const refLink = (origin: string, code: string) => `${origin}${BASE}/milano/?ref=${code}`;

// ---- 自動返信メール（原稿 4・5）。問い合わせ先が未定の間は「■ お問い合わせ」と※の行を出さない ----
const contactBlock = () => (VARS.CONTACT_EMAIL ? `\n■ お問い合わせ\n${VARS.CONTACT_EMAIL}\n` : '');
export async function mailMilano(rec: MilanoRecord, origin: string): Promise<boolean> {
  const link = refLink(origin, rec.myRef);
  const text = `${rec.name} 様

未来 まちづくり 視察連盟です。
ミラノ建築短期留学ツアーにご応募いただき、ありがとうございます。
下記の内容で受け付けました。

────────────────
受付番号：${rec.no}
応募日時：${jstStamp(rec.createdAt)}
お名前　：${rec.name}
大学　　：${rec.univ} ${rec.faculty} ${rec.grade}
────────────────

■ 今後の流れ
・応募締切：2027年1月15日（金）
・選考は、応募いただいた順に行います。
・結果は、応募締切のあとにこのメールアドレスへお知らせします。
・業種セミナーの日程と会場も、メールでご案内します。

■ 友達に紹介する
下のリンクから、友達にもこのツアーを紹介できます。
${link}
${contactBlock()}${VARS.CONTACT_EMAIL ? '\n※このメールに心当たりがない場合は、お手数ですが上記までご連絡ください。\n' : ''}
未来 まちづくり 視察連盟
${origin}${BASE}/
`;
  const ok = await sendMail(rec.email, '【未来 まちづくり 視察連盟】ミラノ建築短期留学ツアーの応募を受け付けました', text, { fromName: ORG, replyTo: VARS.CONTACT_EMAIL ?? undefined });
  // 運営への通知（個人情報はメール本文のみ。件名には出さない）
  await sendMail(notifyEmail(), `【未来 まちづくり 視察連盟】ミラノ応募 受付番号${rec.no}`, `受付番号：${rec.no}\n応募日時：${jstStamp(rec.createdAt)}\nお名前：${rec.name}（${rec.kana}）\n大学：${rec.univ} ${rec.faculty} ${rec.grade}\nメール：${rec.email}\n電話：${rec.tel || '—'}\n知った経路：${SOURCES.find((x) => x.key === rec.source)?.label ?? rec.source}\n紹介者：${rec.referrer || '—'}\n紹介コード：${rec.ref || '—'}\n賛同企業の案内：${rec.optin ? '受け取る' : '受け取らない'}\n応募の理由：\n${rec.reason || '—'}\n\n一覧：${origin}${BASE}/admin/`, { fromName: ORG }).catch(() => false);
  return ok;
}
export async function mailRep(rec: RepRecord, origin: string): Promise<boolean> {
  const text = `${rec.name} 様

未来 まちづくり 視察連盟です。
学内代表にご応募いただき、ありがとうございます。

内容を確認のうえ、運営メンバーからあらためてご連絡します。
少しお時間をいただく場合があります。
${contactBlock()}
未来 まちづくり 視察連盟
${origin}${BASE}/
`;
  const ok = await sendMail(rec.email, '【未来 まちづくり 視察連盟】学内代表への応募を受け付けました', text, { fromName: ORG, replyTo: VARS.CONTACT_EMAIL ?? undefined });
  await sendMail(notifyEmail(), `【未来 まちづくり 視察連盟】学内代表 応募 ${rec.no}`, `番号：${rec.no}\n応募日時：${jstStamp(rec.createdAt)}\nお名前：${rec.name}（${rec.kana}）\n大学：${rec.univ} ${rec.faculty} ${rec.grade}\nメール：${rec.email}\n所属団体：${rec.group || '—'}\nやってみたいこと：\n${rec.wish || '—'}\n\n一覧：${origin}${BASE}/admin/`, { fromName: ORG }).catch(() => false);
  return ok;
}
