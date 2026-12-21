// 見出しの節（.ph）が少しだけ1行に入らないとき、その見出しの文字を小さくして1行に収める（2026-12-21）。
// うちのルール（docs/ie-tsuiteitte-lp.md 2026-11-08）と同じく、元の大きさの 86% 以上で入るときだけ縮める。
// それより大きくはみ出す節は文節（<wbr>）で折り返す。画面幅が変わったら測り直す。
(() => {
  const heads = [...document.querySelectorAll('main h2, footer h2')].filter(h => h.querySelector('.ph'));
  function fit() {
    for (const h of heads) {
      h.style.fontSize = '';
      const lh = parseFloat(getComputedStyle(h).fontSize);
      const cs = getComputedStyle(h);
      const avail = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let scale = 1;
      for (const ph of h.querySelectorAll('.ph')) {
        if (ph.getBoundingClientRect().height < lh * 1.9) continue; // 1行に入っている
        // 1行に並べたときの文字の幅（<wbr> は white-space:nowrap でも折れるので、文字だけの複製を見えない所に置いて測る）
        const probe = document.createElement('span');
        probe.textContent = ph.textContent;
        probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:0;top:0';
        ph.after(probe);
        const w = probe.getBoundingClientRect().width;
        probe.remove();
        scale = Math.min(scale, avail / w);
      }
      if (scale < 1 && scale >= .86) h.style.fontSize = Math.floor(lh * scale * 0.99 * 10) / 10 + 'px';
    }
  }
  let t;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fit, 120); });
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
})();

// キャスト一覧の名前を押すと、下のスケジュールがその人の出演回だけになる（元の schedule.js の動き）。
// 2026-12-21 ユーザー指示を受けて、絞り込んでいることが分かるようにした：
//  - スケジュールの上に「◯◯さんの出演回（N公演）」と「全員の日程に戻す」を出す
//  - キャスト一覧の押した名前と、表の中のその人の名前に色を付ける
(() => {
  const person = document.querySelector('#person');
  const dates = document.querySelector('#dates');
  if (!person || !dates) return;
  const bar = document.createElement('div');
  bar.className = 'cast-filter';
  bar.hidden = true;
  bar.innerHTML = '<p><b></b>さんの出演回<span></span></p><button type="button">全員の日程に戻す</button>';
  dates.before(bar);
  bar.querySelector('button').addEventListener('click', () => {
    person.value = '';
    person.dispatchEvent(new Event('change'));
  });
  function mark() {
    const name = person.value;
    const shown = dates.querySelectorAll('.casting').length;
    bar.hidden = !name;
    if (name) {
      bar.querySelector('b').textContent = name;
      bar.querySelector('span').textContent = shown ? `（${shown}公演）` : '';
    }
    for (const a of document.querySelectorAll('#people a')) {
      if (a.textContent === name) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
    for (const role of dates.querySelectorAll('.role')) {
      role.classList.toggle('is-picked', !!name && role.lastChild && role.lastChild.textContent.trim() === name);
    }
  }
  new MutationObserver(mark).observe(dates, { childList: true });
  person.addEventListener('change', mark);
  mark();
})();
