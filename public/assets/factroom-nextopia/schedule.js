const performances = [
 {
  "date": "1/22",
  "day": "金",
  "slot": "18:00",
  "show": "平成ロスト",
  "d": "山本美佳",
  "s": "野田セリナ"
 },
 {
  "date": "1/23",
  "day": "土",
  "slot": "11:00",
  "show": "平成ロスト",
  "d": "藤井千咲子",
  "s": "谷澤翼"
 },
 {
  "date": "1/23",
  "day": "土",
  "slot": "16:00",
  "show": "平成ロスト",
  "d": "待機",
  "s": "野田セリナ"
 },
 {
  "date": "1/24",
  "day": "日",
  "slot": "11:00",
  "show": "平成ロスト",
  "d": "待機",
  "s": "吉野めぐみ"
 },
 {
  "date": "1/24",
  "day": "日",
  "slot": "16:00",
  "show": "平成ロスト",
  "d": "山本美佳",
  "s": "野田セリナ"
 },
 {
  "date": "1/27",
  "day": "水",
  "slot": "18:00",
  "show": "ネオ令和",
  "d": "谷怜由",
  "s": "五十嵐勇紀"
 },
 {
  "date": "1/28",
  "day": "木",
  "slot": "18:00",
  "show": "ネオ令和",
  "d": "田口新奈",
  "s": "大﨑萌々香"
 },
 {
  "date": "1/29",
  "day": "金",
  "slot": "18:00",
  "show": "ネオ令和",
  "d": "田口新奈",
  "s": "五十嵐勇紀"
 },
 {
  "date": "1/30",
  "day": "土",
  "slot": "11:00",
  "show": "ネオ令和",
  "d": "谷澤翼",
  "s": "藤井千咲子"
 },
 {
  "date": "1/30",
  "day": "土",
  "slot": "16:00",
  "show": "ネオ令和",
  "d": "田口新奈",
  "s": "待機"
 },
 {
  "date": "1/31",
  "day": "日",
  "slot": "11:00",
  "show": "平成ロスト",
  "d": "藤井千咲子",
  "s": "谷怜由"
 },
 {
  "date": "1/31",
  "day": "日",
  "slot": "16:00",
  "show": "ネオ令和",
  "d": "田口新奈",
  "s": "待機"
 },
 {
  "date": "2/3",
  "day": "水",
  "slot": "18:00",
  "show": "平成ロスト",
  "d": "山本美佳",
  "s": "吉野めぐみ"
 },
 {
  "date": "2/4",
  "day": "木",
  "slot": "18:00",
  "show": "ネオ令和",
  "d": "吉野めぐみ",
  "s": "大﨑萌々香"
 },
 {
  "date": "2/5",
  "day": "金",
  "slot": "18:00",
  "show": "平成ロスト",
  "d": "大﨑萌々香",
  "s": "谷怜由"
 },
 {
  "date": "2/6",
  "day": "土",
  "slot": "11:00",
  "show": "ネオ令和",
  "d": "谷澤翼",
  "s": "山本美佳"
 },
 {
  "date": "2/6",
  "day": "土",
  "slot": "16:00",
  "show": "平成ロスト",
  "d": "藤井千咲子",
  "s": "田口新奈"
 },
 {
  "date": "2/7",
  "day": "日",
  "slot": "11:00",
  "show": "平成ロスト",
  "d": "大﨑萌々香",
  "s": "谷澤翼"
 },
 {
  "date": "2/7",
  "day": "日",
  "slot": "16:00",
  "show": "ネオ令和",
  "d": "田口新奈",
  "s": "山本美佳"
 },
 {
  "date": "2/10",
  "day": "水",
  "slot": "18:00",
  "show": "平成ロスト",
  "d": "大﨑萌々香",
  "s": "吉野めぐみ"
 },
 {
  "date": "2/11",
  "day": "木祝",
  "slot": "11:00",
  "show": "ネオ令和",
  "d": "谷澤翼",
  "s": "待機"
 },
 {
  "date": "2/11",
  "day": "木祝",
  "slot": "16:00",
  "show": "平成ロスト",
  "d": "山本美佳",
  "s": "溝口雄大"
 },
 {
  "date": "2/12",
  "day": "金",
  "slot": "18:00",
  "show": "ネオ令和",
  "d": "吉野めぐみ",
  "s": "大﨑萌々香"
 },
 {
  "date": "2/13",
  "day": "土",
  "slot": "11:00",
  "show": "平成ロスト",
  "d": "待機",
  "s": "谷澤翼"
 },
 {
  "date": "2/13",
  "day": "土",
  "slot": "16:00",
  "show": "ネオ令和",
  "d": "溝口雄大",
  "s": "山本美佳"
 },
 {
  "date": "2/14",
  "day": "日",
  "slot": "11:00",
  "show": "ネオ令和",
  "d": "谷怜由",
  "s": "待機"
 },
 {
  "date": "2/14",
  "day": "日",
  "slot": "16:00",
  "show": "平成ロスト",
  "d": "山本美佳",
  "s": "溝口雄大"
 }
];
const startTimes = {'11:00':'11:00・12:25・13:50','16:00':'16:00・17:25・18:50・20:15','18:00':'18:00・19:25・20:50'};
const people = ['五十嵐勇紀','大﨑萌々香','待機','田口新奈','谷怜由','谷澤翼','野田セリナ','藤井千咲子','溝口雄大','山本美佳','吉野めぐみ'];
const person = document.querySelector('#person');
const dates = document.querySelector('#dates');
const choices = document.querySelectorAll('[data-choice]');
const periods = {'11:00':'土日祝昼','16:00':'土日祝夜','18:00':'平日夜'};

function renderCast() {
  const show = document.querySelector('[data-choice][aria-pressed="true"]').dataset.choice;
  dates.replaceChildren();
  for (const month of [1, 2]) {
    const rows = performances.filter(row =>
      row.date.startsWith(month + '/') &&
      (show === 'すべて' || row.show === show) &&
      (!person.value || row.d === person.value || row.s === person.value)
    );
    if (!rows.length) continue;
    const group = document.createElement('section');
    group.className = 'month';
    group.dataset.month = month;
    group.innerHTML = `<h3>${month}月</h3><div class="columns" aria-hidden="true"><span>公演日</span><span>時間帯・開演時刻</span><span>演目</span><span>刑事役</span><span>容疑者役</span></div>`;
    for (const row of rows) {
      const item = document.createElement('div');
      item.className = 'casting';
      const weekday = row.day === '土' ? 'sat' : row.day.includes('日') || row.day.includes('祝') ? 'sun' : '';
      item.innerHTML = `
        <strong>${row.date} <span class="${weekday}">${row.day}</span></strong>
        <div class="hours">${periods[row.slot]}<span>${startTimes[row.slot]}</span></div>
        <b class="${row.show === '平成ロスト' ? 'pink' : 'lime'}">${row.show}</b>
        <div class="role"><small>刑事役</small>${row.d}</div>
        <div class="role"><small>容疑者役</small>${row.s}</div>`;
      group.append(item);
    }
    dates.append(group);
  }
  if (!dates.children.length) dates.textContent = '選択した演目に、このキャストの出演予定はありません。';
}
function selectShow(show) {
  for (const button of choices) button.setAttribute('aria-pressed', String(button.dataset.choice === show));
  renderCast();
}
for (const name of people) {
  person.add(new Option(name, name));
  const link = document.createElement('a');
  link.href = '#cast';
  link.textContent = name;
  link.addEventListener('click', () => {
    person.value = name;
    selectShow('すべて');
  });
  document.querySelector('#people').append(link);
}
person.addEventListener('change', renderCast);
for (const button of choices) button.addEventListener('click', () => selectShow(button.dataset.choice));
renderCast();
