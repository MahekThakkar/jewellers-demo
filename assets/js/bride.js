// Bridal story: the bride is adorned one piece at a time
(() => {
  const sec = document.querySelector('.bridal'); if (!sec) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // name, layer, close-up, position as fractions of the photo: left, top, width, height
  const P = [
    ['Maang tikka', 'assets/images/bride/tikka.webp', 'assets/images/bride/c-tikka.jpg', .5749, 0, .1029, .2256],
    ['Earrings', 'assets/images/bride/earrings.webp', 'assets/images/bride/c-earrings.jpg', .3255, .293, .3112, .3271],
    ['Necklace', 'assets/images/bride/necklace.webp', 'assets/images/bride/c-necklace.jpg', .2695, .5303, .3411, .4277],
    ['Ring', 'assets/images/bride/ring.webp', 'assets/images/bride/c-ring.jpg', .6615, .4648, .0697, .0947],
    ['Bangles', 'assets/images/bride/bangles.webp', 'assets/images/bride/c-bangles.jpg', .6758, .7578, .2083, .2422]
  ];
  // where each piece's close-up lands
  const spot = [[.63, .12], [.38, .43], [.44, .72], [.69, .51], [.77, .9]];
  const art = document.createElement('div'); art.className = 'bride';
  art.innerHTML = `<div class="shot"><img src="${'assets/images/bride/bare.jpg'}" alt="Bride in a red wedding outfit, before putting on her jewellery">` +
    P.map(p => `<img class="layer" src="${p[1]}" alt="" style="left:${p[3] * 100}%;top:${p[4] * 100}%;width:${p[5] * 100}%;height:${p[6] * 100}%">`).join('') +
    `<img class="final" src="${'assets/images/bride/full.jpg'}" alt="The same bride wearing her full jewellery set"></div><p class="say" aria-live="polite">Getting ready…</p><div class="tray"></div>`;
  sec.classList.add('has-bride'); sec.append(art);
  const shot = art.querySelector('.shot'), layers = shot.querySelectorAll('.layer'), say = art.querySelector('.say'), tray = art.querySelector('.tray');
  let timers = [];
  const wait = (fn, ms) => timers.push(setTimeout(fn, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; shot.querySelectorAll('.fly,.burst').forEach(e => e.remove()); shot.classList.remove('done'); };
  const wear = i => {
    layers[i].classList.add('on'); tray.children[i].classList.add('on');
    const b = document.createElement('i'); b.className = 'burst'; b.style.left = spot[i][0] * 100 + '%'; b.style.top = spot[i][1] * 100 + '%';
    shot.append(b); b.onanimationend = () => b.remove();
  };
  const finish = () => { shot.classList.add('done'); say.textContent = 'The complete bridal look'; };
  // the close-up appears, then flies to where it is worn
  const fly = i => {
    say.textContent = P[i][0];
    const f = document.createElement('img'); f.className = 'fly'; f.src = P[i][2]; f.alt = ''; shot.append(f);
    const at = { left: spot[i][0] * 100 + '%', top: spot[i][1] * 100 + '%' };
    f.animate([
      { left: '16%', top: '55%', scale: .3, opacity: 0 },
      { left: '16%', top: '55%', scale: 1, opacity: 1, offset: .25 },
      { left: '16%', top: '55%', scale: 1.05, opacity: 1, offset: .6 },
      { ...at, scale: .2, opacity: .2 }
    ], { duration: 1900, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { f.remove(); wear(i); };
  };
  const play = () => {
    stop(); layers.forEach(l => l.classList.remove('on')); [...tray.children].forEach(c => c.classList.remove('on'));
    say.textContent = 'Getting ready…';
    P.forEach((_, i) => wait(() => fly(i), 900 + i * 2500));
    wait(finish, 900 + P.length * 2500);
  };
  P.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<img src="${p[2]}" alt=""><span>${p[0]}</span>`;
    b.onclick = () => { stop(); layers.forEach((l, k) => l.classList.toggle('on', k < i)); [...tray.children].forEach((c, k) => c.classList.toggle('on', k < i)); calm ? (wear(i), say.textContent = p[0]) : fly(i); };
    tray.append(b);
  });
  const again = document.createElement('button'); again.type = 'button'; again.className = 'btn btn-gold'; again.textContent = 'Watch her get ready again'; again.onclick = play; art.append(again);
  if (calm) { layers.forEach((_, i) => wear(i)); finish(); again.remove(); return; }
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: .5 });
  io.observe(shot);
})();
