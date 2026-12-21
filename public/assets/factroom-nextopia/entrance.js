(() => {
  const door = document.querySelector('.entrance');
  const key = 'nextopia-dual-entrance-seen';
  if (!door.showModal || location.hash) return;
  try { if (sessionStorage.getItem(key)) return; } catch {}

  const seals = [...door.querySelectorAll('.peel')];
  let leaving = false;

  // The crease sweeps across the square along x + y = c. Reflect the
  // detached portion about that line so its underside stays hinged to it.
  function draw(seal, value) {
    const c = 2 * (1 - value);
    const face = c >= 1 ? [[0,0],[1,0],[1,c-1],[c-1,1],[0,1]] : [[0,0],[c,0],[0,c]];
    const loose = c >= 1 ? [[1,c-1],[1,1],[c-1,1]] : [[c,0],[1,0],[1,1],[0,1],[0,c]];
    const polygon = points => 'polygon(' + points.map(([x,y]) => x+'% '+y+'%').join(',') + ')';
    seal.style.setProperty('--face', polygon(face.map(([x,y]) => [100*x,100*y])));
    seal.style.setProperty('--back', polygon(loose.map(([x,y]) => [50*(1+c-y),50*(1+c-x)])));
    seal.style.setProperty('--crease', (50+25*c)+'%');
  }
  const resting = .075;
  let timer;
  function enter(animate) {
    if (leaving) return;
    leaving = true;
    clearTimeout(timer);
    try { sessionStorage.setItem(key, '1'); } catch {}
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      door.close();
      return;
    }
    // 2026-12-21 ex Labs：押したら、ブラウン管のノイズが一瞬強く入ってからシールが剥がれる（house.css の .burst）。
    // 文字とシールがまだ出そろっていなければ、先に全部出す（.shown）。
    door.classList.add('shown', 'burst');
    setTimeout(peel, 460);
  }
  function peel() {
    door.classList.remove('burst');
    const began = performance.now();
    const duration = 780;
    const stagger = 140;
    function tick(now) {
      seals.forEach((seal, index) => {
        const t = Math.max(0, Math.min(1, (now - began - index * stagger) / duration));
        const eased = t * t * (3 - 2 * t);
        draw(seal, resting + (1 - resting) * eased);
        seal.style.opacity = Math.min(1, (1 - t) * 4);
      });
      if (now - began < duration + stagger) {
        requestAnimationFrame(tick);
      } else {
        door.classList.add('leaving');
        setTimeout(() => door.close(), 290);
      }
    }
    requestAnimationFrame(tick);
  }
  door.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      enter(true);
    }
  });
  door.addEventListener('click', () => enter(true));
  door.addEventListener('cancel', event => { event.preventDefault(); enter(false); });
  seals.forEach(seal => draw(seal, resting));
  door.showModal();
  // 文字とシールが順に出そろったら .shown（3.6秒後）、そのまま 0.7 秒おいて自動でシールを剥がす
  // （2026-12-21 ユーザー：出そろったあと動画が続くのかと待ってしまう → 剥がれるまで続ける）
  timer = setTimeout(() => {
    door.classList.add('shown');
    timer = setTimeout(() => enter(true), 700);
  }, 3600);
  // 右下の SKIP：すぐに本編へ
  const skip = door.querySelector('.entry-skip');
  if (skip) skip.addEventListener('click', event => { event.stopPropagation(); enter(false); });
})();
