// 物語診断（/sunshine/shindan/）の物語・選択肢・採点。2026-12-26 ユーザー指示で作成（経緯は docs/gensou-minasoko-lp.md）。
// 「午前零時の幻想集 第二夜『水族館とさかさまの月』」のチケットは、相手（彼・彼女）×関係（初恋・家族・親友）の全6パターン。
// 7つの短い物語を読んで「あなたなら、どうする？」を選んでもらい、6つの中からおすすめの1つを出す。
//
// 決めごと
//  - 物語は診断のために書いた別のお話。公演の脚本の内容（登場人物・出来事・結末）は使わない。あらすじより先のことは書かない。
//    「幽霊」「事故」などの語も入れない（scripts/shindan-test.mjs が止める）。
//  - 関係（初恋・家族・親友）：2つの大切なものがぶつかる物語を3話（初恋と親友／家族と初恋／親友と家族。組み合わせは1回ずつ）。
//    選んだほうに1点。最後の第七話だけは3択で1.5点。点がいちばん高い関係をおすすめにする（同点は起きない）。
//  - 相手（彼・彼女）：二人のうち一人しか追いかけられない物語を3話。多く選んだほうをおすすめにする（3話なので同点は起きない）。
//    彼と彼女の様子は話ごとに入れ替えてある（第二話は彼が気持ちを見せ、第四話は彼女が見せる）。選択肢の並びも交互。
//    第六話は人柄を一言ずつ添えた（優しい彼・明るい彼女。2026-12-26 の指摘「男女であること以外の情報がなくて選びにくい」。はじめは同じ様子にしていた）。
//  - どの答え方も同じ数だけ6つの結果に分かれる（192通り÷6＝32通りずつ）。物語や点を変えたら npm run test:shindan で確かめる。
//  - 物語の1行は16字まで（幅320pxの画面で折り返さない長さ。テストが数える）。
//  - 2026-12-26 の読み合わせの指摘で直した所：第一話「親友と帰る」のあとの文（屋上で待つ人に断りを伝える）、
//    第三話「花火を見に行く」のあとの文（「言いたかった言葉は、」を先に）、第四話（彼を「まるで平気そうな顔で」とし、問いを「つい気になって声をかけてしまうのは？」に）、
//    第六話（「いつも優しい彼」「いつも明るい彼女」とし、選択肢と選んだあとの文も合わせた）。第二・七話は指摘なし。
import { SUNSHINE_PARTNERS, SUNSHINE_RELATIONS, type PartnerId, type RelationId } from '../data/sunshine.ts';

export type { PartnerId, RelationId };
export interface ShindanOption {
  label: string;
  /** 選択肢の下に小さく添える文（第七話だけ） */
  sub?: string;
  /** 選んだあとに出る1〜2文（どちらを選んでも、良し悪しは書かない） */
  after: string;
  rel?: RelationId;
  partner?: PartnerId;
}
export interface ShindanStory {
  no: string;
  title: string;
  lines: string[];
  /** 問いかけ。「\n」で2行に分けられる（長い問いは1行に入らない） */
  ask: string;
  /** 関係の点数（省くと1点） */
  weight?: number;
  options: ShindanOption[];
}

export const SHINDAN_STORIES: ShindanStory[] = [
  {
    no: '第一話',
    title: '卒業式の前の日',
    lines: ['卒業式の前の日。', '初めて好きになった人は、', '親友がずっと', '想いを寄せてきた人だった。', 'その人に「放課後、屋上に', '来てほしい」と言われる。', '教室では親友が、', '一緒に帰ろうと待っている。'],
    ask: 'あなたなら、どうする？',
    options: [
      { label: '屋上へ行く', rel: 'hatsukoi', after: '階段をのぼる足がふるえた。それでも引き返さなかった。' },
      { label: '親友と帰る', rel: 'shinyu', after: '「ごめん、屋上には行けない」と伝えて、教室へ戻った。「遅いよ」と親友が笑った。' },
    ],
  },
  {
    no: '第二話',
    title: '終電のホーム',
    lines: ['終電まぎわの駅。', 'あなたの大切な二人が、', 'けんかをしたまま', '反対のホームへ別れていく。', '彼は怒った顔のまま、', '何度もこちらを振り返る。', '彼女は一度も振り返らず、', '階段を下りていく。', '追いかけられるのは一人だけ。'],
    ask: 'あなたなら、どうする？',
    options: [
      { label: '彼を追いかける', partner: 'he', after: '振り返るたびに目が合った。待っている背中を放っておけなかった。' },
      { label: '彼女を追いかける', partner: 'she', after: '振り返らない背中のほうが、ほんとうは呼び止めてほしいのだと思った。' },
    ],
  },
  {
    no: '第三話',
    title: '花火の約束',
    lines: ['夏の終わり。', '好きな人が、遠い町へ', '引っ越すことになった。', '「最後に花火を見に行こう」', 'その日は、離れて暮らす', '祖母の誕生日でもあった。', '家族そろって祝えるのは、', '今年が最後かもしれない。'],
    ask: 'あなたなら、どうする？',
    options: [
      { label: '花火を見に行く', rel: 'hatsukoi', after: '言いたかった言葉は、花火の音で半分も届かなかった。それでも、となりにいた。' },
      { label: '祖母の誕生日を祝う', rel: 'kazoku', after: 'ろうそくを吹き消して、祖母が笑った。遠くで花火の音がした。' },
    ],
  },
  {
    no: '第四話',
    title: '見送りのあと',
    lines: ['大切な人を乗せた車が、', '角を曲がって見えなくなった。', '見送りに来た二人は、', 'まだその場に立っている。', '彼女は泣きながら、', '笑って手を振りつづけている。', '彼は少し離れたところで、', 'まるで平気そうな顔で', '空を見ている。', '声をかけられるのは一人だけ。'],
    ask: 'あなたが、つい気になって\n声をかけてしまうのは？',
    options: [
      { label: '彼女に声をかける', partner: 'she', after: '「泣いてないよ」と言いながら、彼女はもっと泣いた。' },
      { label: '彼に声をかける', partner: 'he', after: '「べつに」と答えた彼の声は、少しだけかすれていた。' },
    ],
  },
  {
    no: '第五話',
    title: '合格発表の日',
    lines: ['合格発表の日。', 'あなたの番号は、あった。', '同じ学校を目指してきた', '親友の番号は、なかった。', '家では家族が、ごちそうを', '用意して待っている。', '親友からメッセージが届く。', '「今日だけ、一緒にいて」'],
    ask: 'あなたなら、どうする？',
    options: [
      { label: '親友のところへ行く', rel: 'shinyu', after: '何も言えなくて、ただ川沿いを並んで歩いた。家の明かりは、いつもより遅くまでついていた。' },
      { label: '家に帰る', rel: 'kazoku', after: '「おめでとう」の声が重なった。親友には、明日いちばんに会いに行くと決めた。' },
    ],
  },
  {
    no: '第六話',
    title: '夕暮れの分かれ道',
    lines: ['文化祭の帰り道。', 'はぐれた二人を探していると、', '右の道の先に', 'いつも優しい彼の背中が、', '左の道の先に', 'いつも明るい彼女の背中が見えた。', 'どちらも一人で歩いている。', 'もうすぐ日が暮れる。', '並んで帰れるのは一人だけ。'],
    ask: 'あなたなら、どうする？',
    options: [
      { label: '優しい彼と並んで帰る', partner: 'he', after: '追いつくと、彼は少しだけ歩幅をゆるめた。' },
      { label: '明るい彼女と並んで帰る', partner: 'she', after: '声をかけると、彼女は振り返って大きく手を振った。' },
    ],
  },
  {
    no: '第七話',
    title: '最後の明かり',
    lines: ['夜の水族館。', '閉館のアナウンスが流れて、', '水槽の明かりが', 'ひとつずつ消えていく。', '最後の明かりが消える前に、', '言いそびれた言葉を', 'ひとつだけ届けられるとしたら。'],
    ask: 'あなたなら、誰に届ける？',
    weight: 1.5,
    options: [
      { label: '「好きでした」', sub: '言えないまま離れた、あの人へ', rel: 'hatsukoi', after: '水面がゆれて、あの横顔が浮かんだ気がした。' },
      { label: '「ありがとう」', sub: '当たり前のようにそばにいた、家族へ', rel: 'kazoku', after: '水面がゆれて、台所の明かりを思い出した。' },
      { label: '「また明日」', sub: '毎日となりでふざけ合った、あいつへ', rel: 'shinyu', after: '水面がゆれて、ばかみたいな笑い声が聞こえた気がした。' },
    ],
  },
];

// 結果の文（関係ごと）。言い切れるのは「選択がどちらに傾いたか」まで。公演の中身（どんな話か）は書かない
export const SHINDAN_RELATION_TEXT: Record<RelationId, { type: string; toward: string; body: string }> = {
  hatsukoi: {
    type: '言いそびれた一言を、\nまだ持っている人',
    toward: '好きな人のとなり',
    body: 'うまく言えなかった気持ちほど、長く覚えているのではないでしょうか。',
  },
  kazoku: {
    type: '帰る場所を、\n後回しにできない人',
    toward: '家族のいる場所',
    body: 'いつでも会えると思っていた人との時間を、だれよりも大事にしたいのではないでしょうか。',
  },
  shinyu: {
    type: 'となりを歩く人を、\nひとりにしない人',
    toward: '友だちのとなり',
    body: 'うれしい日よりも、相手がつらい日に一緒にいたい人なのではないでしょうか。',
  },
};

export const partnerLabel = (id: PartnerId) => SUNSHINE_PARTNERS.find((p) => p.id === id)!.label;
export const relationLabel = (id: RelationId) => SUNSHINE_RELATIONS.find((r) => r.id === id)!.label;
export const resultKey = (partner: PartnerId, relation: RelationId) => `${partner}-${relation}`;
/** 6つの結果（相手×関係）。並びは LP の図と同じ（彼→彼女、初恋→家族→親友） */
export const SHINDAN_RESULTS = SUNSHINE_PARTNERS.flatMap((p) =>
  SUNSHINE_RELATIONS.map((r) => ({ key: resultKey(p.id, r.id), partner: p.id, relation: r.id, name: `${p.label} × ${r.label}` })),
);
export const isResultKey = (v: unknown): v is string => typeof v === 'string' && SHINDAN_RESULTS.some((r) => r.key === v);

export interface ShindanResult {
  key: string;
  partner: PartnerId;
  relation: RelationId;
  /** 相手を選ぶ3話のうち、おすすめの相手を選んだ回数（2か3） */
  partnerCount: number;
  partnerTotal: number;
  relScores: Record<RelationId, number>;
}

/** answers＝各話で選んだ選択肢の番号（0始まり）。話の数と合わない・範囲外なら null */
export function diagnose(answers: number[]): ShindanResult | null {
  if (!Array.isArray(answers) || answers.length !== SHINDAN_STORIES.length) return null;
  const rel: Record<RelationId, number> = { hatsukoi: 0, kazoku: 0, shinyu: 0 };
  const par: Record<PartnerId, number> = { he: 0, she: 0 };
  let partnerTotal = 0;
  for (let i = 0; i < SHINDAN_STORIES.length; i++) {
    const story = SHINDAN_STORIES[i];
    const o = story.options[answers[i]];
    if (!o) return null;
    if (o.rel) rel[o.rel] += story.weight ?? 1;
    if (o.partner) par[o.partner] += 1;
    if (story.options.some((x) => x.partner)) partnerTotal += 1;
  }
  const relation = SUNSHINE_RELATIONS.map((r) => r.id).reduce((a, b) => (rel[b] > rel[a] ? b : a));
  const partner: PartnerId = par.she > par.he ? 'she' : 'he';
  return { key: resultKey(partner, relation), partner, relation, partnerCount: par[partner], partnerTotal, relScores: rel };
}

/** すべての答え方（2×2×2×2×2×2×3＝192通り） */
export function allAnswerPaths(): number[][] {
  let paths: number[][] = [[]];
  for (const s of SHINDAN_STORIES) paths = paths.flatMap((p) => s.options.map((_, i) => [...p, i]));
  return paths;
}

/** 画面に渡す早見表：答えの並び（例 "0110102"）→ 結果のキーと、おすすめの相手を選んだ回数 */
export function shindanTable(): Record<string, [string, number]> {
  const t: Record<string, [string, number]> = {};
  for (const p of allAnswerPaths()) {
    const r = diagnose(p)!;
    t[p.join('')] = [r.key, r.partnerCount];
  }
  return t;
}
