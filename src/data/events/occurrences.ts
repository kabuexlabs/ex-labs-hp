// 公演回。開催の確認（eventCheckedAt）と空席の確認（seats.checkedAt）は別に持つ。
// 販売状態・空席は公式チケットページで確認できた時だけ入れる。未確認は 'unknown'。
// 同じ作品・会場・日付・開演時刻の回を2つ入れない（scripts/events-validate.mjs が検出する）。
import type { Occurrence } from './types';

const KAITOU_DATES = ['2026-09-06', '2026-09-13', '2026-09-26', '2026-09-27', '2026-10-03', '2026-10-04', '2026-10-11'];
const UWASA_DATES = ['2026-09-19', '2026-09-20', '2026-09-26', '2026-09-27', '2026-10-03', '2026-10-04'];

const SOLDOUT_AT = '2026-10-05T12:00:00+09:00';
// case2「言祝ぎの家」（公式ページの PERFORMANCES と同じ。変更時は両方を直す）。販売は各回の開演2時間前まで
const KOTOHOGI: [string, string[]][] = [
  ['2026-10-23', ['16:00', '18:00', '20:00']],
  ['2026-10-24', ['13:00', '15:00', '17:30', '19:30']],
  ['2026-10-25', ['13:00', '15:00', '17:30', '19:30']],
  ['2026-10-30', ['16:00', '18:00', '20:00']],
  ['2026-11-01', ['13:00', '15:00', '17:30', '19:30']],
  ['2026-11-03', ['13:00', '15:00', '17:30', '19:30']],
];
// 午前零時の幻想集（公式ページ /gensou/ と同じ）。各日17:00〜20:00に12分おきに開始する回を、日ごとに1件（17:00〜20:50）で登録する。
// 販売は各回の開始2時間前まで（最終回20:00 → 18:00締切）
const GENSOU_DATES = ['05', '06', '07', '08', '12', '13', '14', '15', '19', '20', '21', '22'].map((d) => `2026-11-${d}`);
const GENSOU_CHECKED = '2026-11-03T21:00:00+09:00'; // 2026-11-03 公式ページ /gensou/ と再照合
// 7枚目のコンポジション（公式ページの schedule と同じ。変更時は両方を直す）。販売は各回の開演1時間前まで
const SEVENTH_DATES = ['2026-11-21', '2026-11-22', '2026-11-23'];
const SEVENTH_TIMES: [string, string][] = [['12:00', '13:00'], ['12:45', '13:45'], ['13:30', '14:30'], ['14:15', '15:15'], ['15:00', '16:00'], ['15:45', '16:45'], ['16:30', '17:30']];
const SEVENTH_CHECKED = '2026-11-03T21:00:00+09:00'; // 2026-11-03 公式ページと再照合
const minus1h = (d: string, t: string) => new Date(Date.parse(`${d}T${t}:00+09:00`) - 3600000 + 9 * 3600000).toISOString().slice(0, 19) + '+09:00';
// 午前零時の幻想集 第二夜「水族館とさかさまの月」（公式ページ /sunshine/ の months・times と同じ。変更時は両方を直す）。
// 各日18:50〜20:00の10分おきに集合する回を、日ごとに1件（18:50〜21:10）で登録する。販売は各回の集合時刻の3時間前まで（最終回20:00 → 17:00締切）
const SUNSHINE_DATES = ['2027-02-14', '2027-02-21', '2027-02-23', '2027-03-04', '2027-03-11', '2027-03-12', '2027-03-16', '2027-03-17', '2027-03-18', '2027-03-19'];
const SUNSHINE_CHECKED = '2026-12-26T12:00:00+09:00';
const KOTOHOGI_CHECKED = '2026-10-07T10:00:00+09:00';
const minus2h = (d: string, t: string) => new Date(Date.parse(`${d}T${t}:00+09:00`) - 2 * 3600000 + 9 * 3600000).toISOString().slice(0, 19) + '+09:00';
const CHECKED = '2026-09-17T03:02:00+09:00'; // 自社公式ページの開催日一覧を再確認（escape.id の開演時刻・受付状況は未確認）

export const occurrences: Occurrence[] = [
  ...KAITOU_DATES.map<Occurrence>((date) => ({
    id: `kaitou-${date}`,
    workId: 'kaitou',
    venueId: 'bar-neon-roppongi',
    date,
    // 開演時刻は公式チケットページ（escape.id）にのみ掲載されており未確認
    eventStatus: 'scheduled',
    eventCheckedAt: CHECKED,
    eventCheckedBy: 'Claude（自社公式ページの開催日一覧を確認）',
    sales: { status: 'unknown', channels: [{ channelId: 'escape-id', url: 'https://escape.id/ImmersiveIllusion-org/e-kaitou/' }] },
    // 2026-10-05 主催（株式会社ex Labs）からの連絡で全回完売
    seats: { status: 'soldout', checkedAt: SOLDOUT_AT, expiresAt: '2026-10-12T00:00:00+09:00' },
    sourceIds: ['kaitou-official', 'escape-id-kaitou'],
    published: true,
  })),
  ...UWASA_DATES.map<Occurrence>((date) => ({
    id: `uwasabanashi-${date}`,
    workId: 'uwasabanashi',
    venueId: 'shibuya-sakura-stage',
    date,
    eventStatus: 'scheduled',
    eventCheckedAt: CHECKED,
    eventCheckedBy: 'Claude（自社公式ページの開催日一覧を確認）',
    sales: { status: 'unknown', channels: [{ channelId: 'escape-id', url: 'https://escape.id/uwasabanashi-org/e-case1/' }] },
    // 2026-10-05 主催（株式会社ex Labs）からの連絡で完売
    seats: { status: 'soldout', checkedAt: SOLDOUT_AT, expiresAt: '2026-10-12T00:00:00+09:00' },
    sourceIds: ['uwasabanashi-official', 'escape-id-uwasabanashi'],
    published: true,
  })),
  ...KOTOHOGI.flatMap(([date, times]) => times.map<Occurrence>((startTime) => ({
    id: `kotohogi-${date}-${startTime.replace(':', '')}`,
    workId: 'kotohogi',
    venueId: 'kotohogi-house',
    date,
    startTime,
    eventStatus: 'scheduled',
    eventCheckedAt: KOTOHOGI_CHECKED,
    eventCheckedBy: 'Claude（自社公式ページの開催日・開演時刻を確認）',
    sales: { status: 'unknown', closesAt: minus2h(date, startTime), channels: [{ channelId: 'escape-id', url: 'https://escape.id/uwasabanashi-org/e-hanayome/' }] },
    // 2026-10-15 主催（株式会社ex Labs）からの連絡で全公演完売
    seats: { status: 'soldout', checkedAt: '2026-10-15T12:00:00+09:00', expiresAt: '2026-11-04T00:00:00+09:00' },
    sourceIds: ['kotohogi-official', 'escape-id-kotohogi'],
    published: true,
  }))),
  ...GENSOU_DATES.map<Occurrence>((date) => ({
    id: `gensou-${date}`,
    workId: 'gensou',
    venueId: 'yumenoshima-tropical',
    date,
    startTime: '17:00',
    endTime: '20:50',
    eventStatus: 'scheduled',
    eventCheckedAt: GENSOU_CHECKED,
    eventCheckedBy: 'Claude（自社公式ページの開催日・開始時刻を確認）',
    sales: { status: 'unknown', closesAt: `${date}T18:00:00+09:00`, channels: [{ channelId: 'escape-id', url: 'https://escape.id/gensou-org/e-ichi/' }] },
    seats: { status: 'unknown' },
    sourceIds: ['gensou-official', 'escape-id-gensou'],
    published: true,
  })),
  ...SEVENTH_DATES.flatMap((date) => SEVENTH_TIMES.map<Occurrence>(([startTime, endTime]) => ({
    id: `7th-composition-${date}-${startTime.replace(':', '')}`,
    workId: '7th-composition',
    venueId: 'kyoto-kyocera-museum',
    date,
    startTime,
    endTime,
    eventStatus: 'scheduled',
    eventCheckedAt: SEVENTH_CHECKED,
    eventCheckedBy: 'Claude（自社公式ページの開催日・開演時刻を確認）',
    sales: { status: 'unknown', closesAt: minus1h(date, startTime), channels: [{ channelId: 'escape-id', url: 'https://escape.id/kyoukaiart-org/e-7th/' }] },
    seats: { status: 'unknown' },
    sourceIds: ['7th-official', 'escape-id-7th'],
    published: true,
  }))),
  ...SUNSHINE_DATES.map<Occurrence>((date) => ({
    id: `sunshine-${date}`,
    workId: 'sunshine',
    venueId: 'sunshine-aquarium',
    date,
    startTime: '18:50',
    endTime: '21:10',
    eventStatus: 'scheduled',
    eventCheckedAt: SUNSHINE_CHECKED,
    eventCheckedBy: 'Claude（自社公式ページの開催日・集合時刻を確認）',
    // 販売開始は 2026-12-25 19:00（主催＝代表がチケットサイトの設定を確認。トップの saleFrom と同じ）。空席は確認していないので unknown のまま
    sales: { status: 'open', checkedAt: '2026-12-25T19:00:00+09:00', closesAt: `${date}T17:00:00+09:00`, channels: [{ channelId: 'escape-id', url: 'https://escape.id/gensou-org/e-sunshine/' }] },
    seats: { status: 'unknown' },
    sourceIds: ['sunshine-official', 'escape-id-sunshine'],
    published: true,
  })),
];
