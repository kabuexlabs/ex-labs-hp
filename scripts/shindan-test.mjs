// 物語診断（/sunshine/shindan/）の採点と物語データの回帰テスト。
//   node --experimental-strip-types scripts/shindan-test.mjs
// すべての答え方（192通り）を試し、6つの結果に同じ数ずつ分かれること、同点が起きないこと、
// 物語の1行が長すぎないこと、公演の中身に触れる語が入っていないことを確かめる。
import { SHINDAN_STORIES, SHINDAN_RESULTS, SHINDAN_RELATION_TEXT, diagnose, allAnswerPaths, shindanTable, isResultKey } from '../src/lib/sunshineShindan.ts';
import { SUNSHINE_PARTNERS, SUNSHINE_RELATIONS, SUNSHINE_DATES, sunshineEnded } from '../src/data/sunshine.ts';

let fail = 0;
const ok = (name, cond, note = '') => {
  console.log(`${cond ? 'OK ' : 'NG '} ${name}${cond ? '' : `  ${note}`}`);
  if (!cond) fail++;
};

// --- 物語の形 ---
ok('物語は7話', SHINDAN_STORIES.length === 7, `got=${SHINDAN_STORIES.length}`);
const relStories = SHINDAN_STORIES.filter((s) => s.options.every((o) => o.rel && !o.partner));
const parStories = SHINDAN_STORIES.filter((s) => s.options.every((o) => o.partner && !o.rel));
ok('どの話も「関係」か「相手」のどちらか一方だけを採点する', relStories.length + parStories.length === SHINDAN_STORIES.length);
ok('相手（彼・彼女）を選ぶ話は奇数（同点にならない）', parStories.length % 2 === 1, `got=${parStories.length}`);
ok('相手を選ぶ話は、彼と彼女の2択', parStories.every((s) => s.options.length === 2 && new Set(s.options.map((o) => o.partner)).size === 2));
const firstPartner = parStories.map((s) => s.options[0].partner);
ok('相手の選択肢の並びは片方に寄っていない（先頭が彼の話と彼女の話がある）', new Set(firstPartner).size === 2, firstPartner.join(','));
const pairs = relStories.filter((s) => s.options.length === 2).map((s) => s.options.map((o) => o.rel).sort().join('+'));
const wantPairs = ['hatsukoi+kazoku', 'hatsukoi+shinyu', 'kazoku+shinyu'];
ok('関係の2択は、3つの組み合わせが1回ずつ', JSON.stringify([...pairs].sort()) === JSON.stringify(wantPairs), pairs.join(' / '));
const three = relStories.filter((s) => s.options.length === 3);
ok('3択は最後の1話だけで、3つの関係がそろっている', three.length === 1 && three[0] === SHINDAN_STORIES.at(-1) && new Set(three[0].options.map((o) => o.rel)).size === 3);
ok('3択の点は 1.5（2択の1点と同点にならない値）', three[0]?.weight === 1.5);

// --- 文字数：物語の1行は16字まで（幅320pxで折り返さない） ---
for (const s of SHINDAN_STORIES) {
  const long = s.lines.filter((l) => [...l].length > 16);
  ok(`${s.no} 1行16字以内`, long.length === 0, long.map((l) => `${[...l].length}字「${l}」`).join(' '));
  ok(`${s.no} 題・問い・選択肢・選んだあとの文がある`, !!s.title && !!s.ask && s.options.every((o) => o.label && o.after));
}

// --- 公演の中身に触れる語を入れない（診断の物語は別のお話） ---
const NG = ['幽霊', '死ん', '死ぬ', '亡くな', '事故', 'ネタバレ'];
const allText = SHINDAN_STORIES.flatMap((s) => [s.title, ...s.lines, s.ask, ...s.options.flatMap((o) => [o.label, o.sub ?? '', o.after])]).join('\n')
  + Object.values(SHINDAN_RELATION_TEXT).map((t) => t.type + t.toward + t.body).join('\n');
for (const w of NG) ok(`「${w}」が入っていない`, !allText.includes(w));

// --- 採点：すべての答え方 ---
const paths = allAnswerPaths();
ok('答え方は192通り', paths.length === 192, `got=${paths.length}`);
const count = {};
let ties = 0, bad = 0, weak = 0;
for (const p of paths) {
  const r = diagnose(p);
  if (!r || !isResultKey(r.key)) { bad++; continue; }
  count[r.key] = (count[r.key] ?? 0) + 1;
  const scores = Object.values(r.relScores).sort((a, b) => b - a);
  if (scores[0] === scores[1]) ties++;
  if (r.partnerCount < 2 || r.partnerCount > r.partnerTotal || r.partnerTotal !== 3) weak++;
}
ok('どの答え方でも結果が出る', bad === 0, `bad=${bad}`);
ok('関係の点が同点になる答え方はない', ties === 0, `ties=${ties}`);
ok('おすすめの相手は、3話のうち2回以上選んだほう', weak === 0, `weak=${weak}`);
ok('結果は6つ', SHINDAN_RESULTS.length === 6 && SUNSHINE_PARTNERS.length * SUNSHINE_RELATIONS.length === 6);
for (const r of SHINDAN_RESULTS) ok(`${r.name}：192通りのうち32通り`, count[r.key] === 32, `got=${count[r.key]}`);

// --- 具体例 ---
const eq = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `got=${JSON.stringify(got)} want=${JSON.stringify(want)}`);
// 第一話 屋上へ(初恋)／第二話 彼／第三話 花火(初恋)／第四話 彼女に(彼女)／第五話 親友のところへ(親友)／第六話 彼／第七話「好きでした」(初恋)
eq('初恋に3回・彼に2回 → 彼 × 初恋', diagnose([0, 0, 0, 0, 0, 0, 0])?.key, 'he-hatsukoi');
// 2択で初恋2点・親友1点、最後に「ありがとう」(家族 1.5点) → 初恋 2 が最高
eq('最後の3択だけでは、2択で2回選んだ関係を超えない', diagnose([0, 0, 0, 0, 0, 0, 1])?.key, 'he-hatsukoi');
// 2択で初恋2点・親友1点、最後に「また明日」(親友 +1.5 → 2.5) → 親友
eq('2択で1回＋最後の3択で選んだ関係は、2択で2回の関係を超える', diagnose([0, 0, 0, 0, 0, 0, 2])?.key, 'he-shinyu');
// 2択が1点ずつ（第一話 親友／第三話 初恋／第五話 家族）のときは、最後の3択で決まる
eq('2択が1点ずつなら最後の3択で決まる（家族）', diagnose([1, 1, 0, 0, 1, 1, 1])?.key, 'she-kazoku');
eq('彼女を2回選べば彼女', diagnose([1, 1, 1, 0, 1, 0, 2])?.relScores && diagnose([1, 1, 1, 0, 1, 0, 2])?.partner, 'she');
eq('答えの数が足りないと null', diagnose([0, 0, 0]), null);
eq('範囲外の番号は null', diagnose([0, 0, 0, 0, 0, 0, 3]), null);
eq('早見表は192件', Object.keys(shindanTable()).length, 192);
eq('早見表の値はキーと回数', shindanTable()['0000000'], ['he-hatsukoi', 2]);

// --- 終了の判定（日本時間） ---
eq('最終日は 2027-03-19', SUNSHINE_DATES.at(-1), '2027-03-19');
eq('最終日の 23:59（日本時間）はまだ終了していない', sunshineEnded(Date.parse('2027-03-19T23:59:00+09:00')), false);
eq('翌日 0:00（日本時間）から終了', sunshineEnded(Date.parse('2027-03-20T00:00:00+09:00')), true);

console.log(fail ? `\n${fail} 件 失敗` : '\nすべて成功');
process.exit(fail ? 1 : 0);
