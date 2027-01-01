// Featured Pieces: lit display cases with turning 3D pieces
(() => {
  const light = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('lit')), { threshold: .15 });
  document.querySelectorAll('#products>*').forEach((col, i) => {
    const el = document.createElement('article'); el.className = 'case'; el.style.setProperty('--d', (i % 3) * .25 + 's');
    el.append(...col.childNodes); col.append(el); light.observe(el);
    el.querySelector('a').className = 'btn btn-gold';
  });
  if (!window.THREE) return;
  const T = THREE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let r; try { r = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
  r.setSize(520, 520); r.outputEncoding = T.sRGBEncoding;
  const env = document.createElement('canvas'); env.width = 512; env.height = 256;
  const x = env.getContext('2d'), grad = x.createLinearGradient(0, 0, 0, 256);
  [[0, '#fff8e6'], [.35, '#8d7a60'], [.55, '#1d1210'], [.8, '#b99560'], [1, '#2a1a14']].forEach(s => grad.addColorStop(...s));
  x.fillStyle = grad; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff'; [30, 175, 300, 440].forEach((p, i) => x.fillRect(p, 30, i % 2 ? 16 : 45, 160));
  const tex = new T.CanvasTexture(env); tex.mapping = T.EquirectangularReflectionMapping; tex.encoding = T.sRGBEncoding;
  const scene = new T.Scene(); scene.environment = new T.PMREMGenerator(r).fromEquirectangular(tex).texture;
  const cam = new T.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, 1.8, 8); cam.lookAt(0, 0, 0);

  const mat = (color, roughness = .18, extra) => new T.MeshStandardMaterial({ color, metalness: 1, roughness, side: T.DoubleSide, ...extra });
  const gold = mat(0xffcb66), silver = mat(0xf1f2f6), ruby = mat(0xd0103a, .05, { flatShading: true }), diamond = mat(0xd6efff, 0, { flatShading: true }), pearl = mat(0xfff4e6, .3);
  const put = (g, geo, m, px = 0, py = 0, pz = 0) => { const o = new T.Mesh(geo, m); o.position.set(px, py, pz); g.add(o); return o; };
  const ball = s => new T.SphereGeometry(s, 16, 16), gem = s => new T.OctahedronGeometry(s, 1);
  const hoop = (g, R, t, m, y, flat = true) => { const o = put(g, new T.TorusGeometry(R, t, 16, 90), m, 0, y); if (flat) o.rotation.x = Math.PI / 2; return o; };
  const lathe = (g, pts, m, py = 0) => put(g, new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 56), m, 0, py);
  const around = (n, R, fn) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; fn(Math.cos(a) * R, Math.sin(a) * R, i); } };
  const make = {
    'Temple Necklace': g => { for (let i = 0; i <= 26; i++) { const u = i / 13 - 1, k = 1 - u * u, px = u * 1.5, py = 1.4 - 2.3 * k; put(g, ball(.11), gold, px, py); if (i % 2 === 0 && k > .4) { put(g, new T.ConeGeometry(.14, .34, 16), gold, px, py - .27); put(g, ball(.06), ruby, px, py - .5); } } put(g, gem(.28), ruby, 0, -1.55); hoop(g, .34, .07, gold, -1.55, false).position.y = -1.55; },
    'Jhumka Earrings': g => [-.8, .8].forEach(s => { put(g, ball(.2), ruby, s, 1.1); put(g, ball(.09), gold, s, .75); lathe(g, [[0, .6], [.26, .52], [.44, .25], [.5, -.1], [.68, -.3]], gold).position.x = s; around(14, .66, (a, b) => put(g, ball(.08), pearl, s + a, -.45, b)); }),
    'Solitaire Ring': g => { hoop(g, 1.05, .12, gold, -.3, false); lathe(g, [[.12, 0], [.34, .28]], gold, .72); lathe(g, [[0, 0], [.55, .4], [.34, .62], [0, .64]], diamond, .86).geometry = new T.LatheGeometry([[0, 0], [.55, .4], [.34, .62], [0, .62]].map(p => new T.Vector2(...p)), 10); },
    'Bridal Choker': g => { [.35, -.2].forEach(y => hoop(g, 1.45, .07, gold, y)); around(28, 1.45, (a, b, i) => { put(g, gem(.17), i % 2 ? diamond : ruby, a, .08, b); put(g, ball(.08), pearl, a, -.45, b); }); },
    'Kada Bangles': g => { [-.55, .05, .65].forEach(y => { hoop(g, 1.3, .17, gold, y); around(24, 1.47, (a, b) => put(g, ball(.055), gold, a, y, b)); }); },
    'Silver Anklets': g => { hoop(g, 1.5, .06, silver, .15); hoop(g, 1.5, .03, silver, .32); around(40, 1.5, (a, b) => put(g, ball(.1), silver, a, -.05, b)); },
    'Silver water bottle': g => { lathe(g, [[0, -1.6], [.66, -1.6], [.72, -1.45], [.72, .55], [.3, 1.15], [.27, 1.35], [.33, 1.36], [.33, 1.7], [0, 1.74]], silver); [-1.2, .35].forEach(y => hoop(g, .73, .035, silver, y)); },
    'Silver tumbler': g => { lathe(g, [[0, -1.2], [.65, -1.2], [.7, -1.1], [.85, 1.15], [.92, 1.25]], silver); [-.75, .65].forEach(y => hoop(g, y < 0 ? .73 : .82, .03, silver, y)); },
    'Silver pooja bowl': g => { lathe(g, [[0, -.75], [.6, -.75], [.55, -.6], [1.1, -.35], [1.5, .25], [1.62, .55]], silver); hoop(g, 1.62, .06, silver, .55); }
  };

  const cards = [], grid = document.querySelector('#collectionGrid');
  const sets = {
    Gold: ['Kada Bangles', 'Temple Necklace'], Diamond: ['Solitaire Ring'], Bridal: ['Bridal Choker', 'Temple Necklace'],
    Silver: ['Silver water bottle', 'Silver tumbler', 'Silver pooja bowl', 'Silver Anklets'],
    Traditional: ['Jhumka Earrings', 'Temple Necklace'], Contemporary: ['Solitaire Ring', 'Kada Bangles']
  };
  const old = [...grid.children];
  grid.className = 'row g-4'; grid.innerHTML = '';
  old.forEach((tile, i) => {
    const title = tile.querySelector('h3').textContent, key = title.split(' ')[0], names = sets[key];
    if (!names) return;
    const col = document.createElement('div'); col.className = 'col-sm-6 col-lg-4';
    col.innerHTML = `<article class="case" style="--d:${(i % 3) * .25}s"><canvas width="520" height="520" role="img" aria-label="3D illustration of ${names[0]}"></canvas><p class="piece">${names[0]}</p><h3>${title}</h3></article>`;
    const el = col.firstChild; el.append(tile.querySelector('p'), tile.querySelector('a')); el.lastChild.className = 'btn btn-gold'; grid.append(col);
    const models = names.map(n => { const g = new T.Group(); make[n](g); return g; });
    const c = { el, names, models, at: 0, since: 0, model: models[0], g: el.querySelector('canvas').getContext('2d'), label: el.querySelector('.piece'), turn: i, fast: false, seen: false };
    el.onpointerenter = () => c.fast = true; el.onpointerleave = () => { c.fast = false; el.style.transform = ''; };
    el.onpointermove = e => { if (calm || e.pointerType !== 'mouse') return; const b = el.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height; el.style.transform = `perspective(900px) rotateX(${(.5 - py) * 10}deg) rotateY(${(px - .5) * 10}deg)`; el.style.setProperty('--x', px * 100 + '%'); };
    new IntersectionObserver(([e]) => { c.seen = e.isIntersecting; if (calm && c.seen) paint(c); }, { threshold: .15 }).observe(el);
    light.observe(el); cards.push(c);
  });
  function paint(c) {
    scene.add(c.model); c.model.rotation.set(.08, c.turn, 0); c.model.scale.setScalar(c.fast ? 1.12 : 1);
    r.render(scene, cam); c.g.clearRect(0, 0, 520, 520); c.g.drawImage(r.domElement, 0, 0); scene.remove(c.model);
  }
  const frame = t => { requestAnimationFrame(frame); cards.forEach(c => { if (!c.seen) return;
    if (c.models.length > 1 && t - c.since > 3500) { if (c.since) c.at = (c.at + 1) % c.models.length; c.since = t; c.model = c.models[c.at]; c.label.textContent = c.names[c.at]; c.g.canvas.setAttribute('aria-label', '3D illustration of ' + c.names[c.at]); c.g.canvas.animate([{ opacity: 0, scale: .6 }, { opacity: 1, scale: 1 }], 700); }
    c.turn += c.fast ? .03 : .008; paint(c); }); };
  if (!calm) requestAnimationFrame(frame);
})();
