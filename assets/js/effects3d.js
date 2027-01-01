// 3D effects. Skipped for visitors who prefer reduced motion.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Tilt with glare and image depth
  const tilt = (el, area, deg) => {
    area.onpointermove = e => {
      if (e.pointerType !== 'mouse') return;
      const r = area.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateX(${-y * deg}deg) rotateY(${x * deg}deg)`;
      el.style.setProperty('--mx', x); el.style.setProperty('--my', y);
      el.style.setProperty('--px', (x + .5) * 100 + '%'); el.style.setProperty('--py', (y + .5) * 100 + '%');
    };
    area.onpointerleave = () => { el.style.transform = ''; el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); };
  };
  document.querySelectorAll('#collectionGrid .tile, #products .square').forEach(c => tilt(c, c, 14));

  // Hero: tilting arch and a spinning brilliant-cut diamond
  const hero = document.querySelector('.hero'), arch = hero.querySelector('.arch');
  const stage = document.createElement('div'); stage.className = 'stage';
  arch.before(stage); stage.append(arch);
  tilt(arch, hero, 16);

  const c = document.createElement('canvas'); c.className = 'gem3d'; c.width = c.height = 360;
  c.setAttribute('aria-hidden', 'true'); stage.append(c);
  const g = c.getContext('2d'), TAU = Math.PI * 2;
  const ring = (n, r, y) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * TAU) * r, y, Math.sin(i / n * TAU) * r]);
  const top = ring(8, .55, -.5), mid = ring(16, 1, -.15), tip = [0, .9, 0], faces = [top];
  for (let i = 0; i < 8; i++) {
    const a = top[i], b = top[(i + 1) % 8], m = k => mid[(2 * i + k) % 16];
    faces.push([a, m(0), m(1)], [a, m(1), b], [b, m(1), m(2)]);
  }
  for (let i = 0; i < 16; i++) faces.push([mid[i], mid[(i + 1) % 16], tip]);

  let angle = 0, speed = .012, lastX = null, seen = true;
  c.onpointerdown = e => { lastX = e.clientX; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (lastX === null) return; speed = (e.clientX - lastX) * .01; angle += speed; lastX = e.clientX; };
  c.onpointerup = c.onpointercancel = () => lastX = null;
  const turn = ([x, y, z]) => {
    const X = x * Math.cos(angle) - z * Math.sin(angle), Z = x * Math.sin(angle) + z * Math.cos(angle);
    return [X, y * .92 - Z * .39, y * .39 + Z * .92];
  };
  const draw = () => {
    requestAnimationFrame(draw);
    if (!seen) return;
    if (lastX === null) { speed += (.012 - speed) * .03; angle += speed; }
    g.clearRect(0, 0, 360, 360);
    faces.map(f => f.map(turn)).map(p => ({ p, z: p.reduce((s, v) => s + v[2], 0) / p.length }))
      .sort((a, b) => b.z - a.z).forEach(({ p }, i) => {
        const [a, b, d] = p, u = b.map((v, k) => v - a[k]), v = d.map((w, k) => w - a[k]);
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const light = Math.abs(n[0] * -.5 + n[1] * -.6 + n[2] * -.62) / (Math.hypot(...n) || 1);
        g.beginPath();
        p.forEach(([x, y, z]) => { const s = 150 * 4 / (4 + z); g.lineTo(180 + x * s, 165 + y * s); });
        g.closePath();
        g.fillStyle = `hsla(43, ${85 - light * 40}%, ${35 + light ** 2 * 62}%, .82)`; g.fill();
        g.strokeStyle = '#fff8e0aa'; g.lineWidth = 1; g.stroke();
      });
  };
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(c);
  draw();

  // Gallery: rotating 3D ring (drag to spin)
  const grid = document.querySelector('#galleryGrid'), items = [...grid.children];
  const wheel = document.createElement('div'); wheel.className = 'ring';
  [...items, ...items.map(el => { const k = el.cloneNode(true); k.setAttribute('aria-hidden', 'true'); return k; })].forEach((el, i) => {
    el.className = ''; el.style.transitionDelay = '';
    el.style.transform = `rotateY(${i * 45}deg) translateZ(calc(var(--w) * 1.3))`;
    el.querySelectorAll('img').forEach(m => m.loading = 'eager');
    el.querySelectorAll('.square').forEach(s => s.onpointermove = s.onpointerleave = null);
    wheel.append(el);
  });
  grid.className = 'ring-wrap'; grid.append(wheel);
  let spin = 0, from = null;
  grid.onpointerdown = e => { from = e.clientX; grid.setPointerCapture(e.pointerId); };
  grid.onpointermove = e => { if (from !== null) { spin += (e.clientX - from) * .3; from = e.clientX; } };
  grid.onpointerup = grid.onpointercancel = () => from = null;
  const rotate = () => {
    if (from === null) spin += .15;
    wheel.style.transform = `translateZ(calc(var(--w) * -1.3)) rotateY(${spin}deg)`;
    requestAnimationFrame(rotate);
  };
  rotate();
})();

// Frames on every photo; sparkles unless the visitor prefers reduced motion
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.tile, .square, .tall, .arch').forEach(p => {
    p.insertAdjacentHTML('beforeend', '<i class="frame" aria-hidden="true"></i>');
    if (!calm) for (let i = 0; i < 5; i++)
      p.insertAdjacentHTML('beforeend', `<i class="glint" aria-hidden="true" style="left:${10 + Math.random() * 75}%;top:${8 + Math.random() * 60}%;animation-delay:${Math.random() * 2.8}s"></i>`);
  });
  if (calm) return;
  let last = 0;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || e.timeStamp - last < 60) return;
    last = e.timeStamp;
    const s = document.createElement('i'); s.className = 'trail';
    s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
    s.onanimationend = () => s.remove(); document.body.append(s);
  }, { passive: true });
})();

// Buttons: click ripple and a gentle pull towards the cursor
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'ripple'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
    s.onanimationend = () => s.remove(); b.append(s);
  });
  document.querySelectorAll('.btn').forEach(b => {
    b.onpointermove = e => { if (e.pointerType !== 'mouse') return; const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .12}px ${(e.clientY - r.top - r.height / 2) * .25}px`; };
    b.onpointerleave = () => b.style.translate = '';
  });
})();


// A different movement for each section
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const all = s => [...document.querySelectorAll(s)];
  const plain = el => { el.classList.remove('reveal', 'col-sm-6', 'col-lg-4', 'col-md-4'); el.style.transitionDelay = el.style.transform = ''; el.onpointermove = el.onpointerleave = null; };
  document.documentElement.classList.add('fx');

  // Why us: stacking cards, earlier ones shrink as the next arrives
  const stack = document.querySelector('#why .row'); stack.className = 'stack';
  const cards = [...stack.children];
  cards.forEach((c, i) => { plain(c); c.style.top = 100 + i * 22 + 'px'; });

  // Bridal: photo zooms as you scroll
  const bridal = document.querySelector('.bridal'), photo = bridal.querySelector('img');
  const onScroll = () => {
    cards.forEach((c, i) => { const next = cards[i + 1]; if (!next) return; const near = 1 - Math.min(1, Math.max(0, (next.getBoundingClientRect().top - c.getBoundingClientRect().top - 22) / 260)); c.style.scale = 1 - near * .07; });
    const r = bridal.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
    photo.style.scale = 1 + p * .3; photo.style.translate = `0 ${(p - .5) * 40}px`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Play each section's entrance once
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('play'), io.unobserve(e.target))), { threshold: .2 });
  all('#story, .bridal, #visit, #appointment').forEach(s => io.observe(s));
})();
