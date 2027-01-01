// Hero: a 3D gold necklace and jhumkas in drifting gold dust
(() => {
  if (!window.THREE) return;
  const T = THREE, hero = document.querySelector('.hero'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer; try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
  renderer.outputEncoding = T.sRGBEncoding; renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return new T.CanvasTexture(c); };
  const env = paint(512, 256, x => {
    const g = x.createLinearGradient(0, 0, 0, 256);
    [[0, '#fff6dc'], [.35, '#9a7440'], [.55, '#26100c'], [.8, '#c79a55'], [1, '#2a120c']].forEach(s => g.addColorStop(...s));
    x.fillStyle = g; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff'; [30, 180, 300, 440].forEach((p, i) => x.fillRect(p, 30, i % 2 ? 16 : 45, 160));
  });
  env.mapping = T.EquirectangularReflectionMapping; env.encoding = T.sRGBEncoding;
  const scene = new T.Scene(); scene.environment = new T.PMREMGenerator(renderer).fromEquirectangular(env).texture;
  const camera = new T.PerspectiveCamera(32, 1, .1, 50); camera.position.z = 8.4;
  const mat = (color, roughness, extra) => new T.MeshStandardMaterial({ color, metalness: 1, roughness, side: T.DoubleSide, ...extra });
  const gold = mat(0xffcf6b, .18), ruby = mat(0xd0103a, .05, { flatShading: true }), pearl = mat(0xfff4e6, .3);
  const set = new T.Group(); scene.add(set);
  const add = (geo, m, x, y, z, to = set) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); to.add(o); return o; };
  const ball = r => new T.SphereGeometry(r, 20, 20), gem = r => new T.OctahedronGeometry(r, 1);
  // two strands of beads, with ruby and pearl drops
  const glintAt = [];
  for (const [w, top, depth, n] of [[1.45, 1.7, 2.1, 38], [1.75, 1.85, 2.9, 48]]) for (let i = 0; i <= n; i++) {
    const u = i / n * 2 - 1, k = 1 - u * u, x = u * w, y = top - depth * k, z = k * .5;
    add(ball(n > 40 ? .085 : .065), gold, x, y, z);
    if (n > 40 && i % 4 === 0 && k > .5) { add(gem(.11), ruby, x, y - .2, z).scale.y = 1.4; add(ball(.065), pearl, x, y - .42, z); glintAt.push([x, y, z + .2]); }
  }
  add(new T.TorusGeometry(.36, .09, 20, 60), gold, 0, -1.4, .55); add(gem(.28), ruby, 0, -1.4, .6);
  for (let i = 0; i < 12; i++) add(ball(.06), pearl, Math.cos(i / 12 * 6.283) * .5, -1.4 + Math.sin(i / 12 * 6.283) * .5, .55);
  glintAt.push([0, -1.3, 1]);
  const jhumkas = [-1, 1].map(side => {
    const j = new T.Group(); j.position.set(side * 1.85, .1, .4); set.add(j);
    add(ball(.14), ruby, 0, 0, 0, j); add(new T.TorusGeometry(.17, .045, 12, 40), gold, 0, 0, 0, j); add(ball(.07), gold, 0, -.28, 0, j);
    add(new T.LatheGeometry([[0, 0], [.18, -.05], [.3, -.22], [.36, -.42], [.46, -.52]].map(p => new T.Vector2(...p)), 40), gold, 0, -.35, 0, j);
    for (let i = 0; i < 12; i++) add(ball(.055), pearl, Math.cos(i / 12 * 6.283) * .44, -.95, Math.sin(i / 12 * 6.283) * .44, j);
    glintAt.push([side * 1.85, -.3, 1]); return j;
  });
  // star glints and gold dust
  const star = paint(64, 64, x => { x.translate(32, 32); const g = x.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(-30, -2, 60, 4); x.fillRect(-2, -30, 4, 60); x.beginPath(); x.arc(0, 0, 7, 0, 7); x.fill(); });
  const glints = glintAt.map(p => { const s = new T.Sprite(new T.SpriteMaterial({ map: star, blending: T.AdditiveBlending, depthTest: false })); s.position.set(...p); set.add(s); return s; });
  const pos = new Float32Array(900).map(() => (Math.random() - .5) * 8), dustGeo = new T.BufferGeometry();
  dustGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
  scene.add(new T.Points(dustGeo, new T.PointsMaterial({ map: star, color: 0xffd98a, size: .11, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));

  const box = document.createElement('div'); box.id = 'hero3d'; box.setAttribute('role', 'img'); box.setAttribute('aria-label', '3D illustration of a gold necklace and jhumkas');
  box.append(renderer.domElement); hero.append(box); hero.classList.add('has3d');
  hero.querySelector('.bgv')?.pause();
  const size = () => { const s = box.clientWidth; renderer.setSize(s, s); };
  let mx = 0, my = 0, seen = true, start = null;
  hero.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(hero);
  const draw = t => {
    if (!calm) requestAnimationFrame(draw);
    if (!seen) return;
    start ??= t;
    const s = calm ? 0 : (t - start) / 1000, p = calm ? 1 : Math.min(1, Math.max(0, (s - 1.8) / 2)), ease = 1 - (1 - p) ** 3;
    set.scale.setScalar(.4 + .6 * ease); set.position.y = Math.sin(s) * .08;
    set.rotation.y += (Math.sin(s * .5) * .35 + mx * .9 - (1 - ease) * 3 - set.rotation.y) * (calm ? 0 : .08);
    set.rotation.x = my * .3;
    jhumkas.forEach((j, i) => j.rotation.z = Math.sin(s * 2 + i * 2) * .1);
    glints.forEach((g, i) => g.scale.setScalar(Math.max(0, Math.sin(s * 2.2 + i * 1.7)) ** 6 * .9));
    for (let i = 1; i < 900; i += 3) pos[i] = pos[i] > 4 ? -4 : pos[i] + .006;
    dustGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  };
  size(); addEventListener('resize', () => { size(); if (calm) draw(0); });

  // headline rises word by word
  const h1 = hero.querySelector('h1'), words = h1.textContent.split(' ');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = words.map((w, i) => `<span aria-hidden="true" style="animation-delay:${2 + i * .18}s,0s">${w}</span>`).join(' ');
  requestAnimationFrame(draw);
})();
