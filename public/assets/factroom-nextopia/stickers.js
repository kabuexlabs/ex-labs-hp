// Use repeatable positions so the evidence wall is stable when a date or FAQ opens.
document.querySelectorAll('.sticker-field').forEach((field,index)=>{
  const count=Number(field.dataset.count);
  const wall=field.closest('footer');
  let seed=1009+index*127;
  function sample(){seed=(seed*48271)%2147483647;return seed/2147483647}
  const pieces=document.createDocumentFragment();
  for(let i=0;i<count;i++){
    const img=new Image();
    img.alt=''; img.loading='lazy'; img.decoding='async';
    img.src='/assets/factroom-nextopia/'+(sample()<.51?'heisei':'reiwa')+'.jpg';
    const x=wall ? ((i%12)+sample())*100/12 : ((i+sample())/count)*100;
    const y=wall ? (Math.floor(i/12)+sample())*100/7 : 32+sample()*45;
    if (wall) {
      const columns = Math.min(12, count - Math.floor(i / 12) * 12);
      img.style.setProperty('--mobile-x', (i % 12 + 0.5) * 100 / columns + '%');
    } else {
      // Keep a staggered subset of each layer on narrow screens.
      if (i % 2) img.className = 'wide-only';
      img.style.setProperty('--mobile-y', (i % 4 ? 62 : 36) + (y - 32) / 5 + '%');
    }
    img.style.setProperty('--x', x + '%');
    img.style.setProperty('--y', y + '%');
    img.style.setProperty('--size',(0.65+sample()*.67).toFixed(2));
    img.style.setProperty('--angle',Math.round(sample()*54-27)+'deg');
    pieces.append(img);
  }
  field.append(pieces);
});
