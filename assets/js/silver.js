// Film overlay, product categories and the 3D silver showroom
(() => {
  const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.insertAdjacentHTML('beforeend', '<div class="film" aria-hidden="true"><i></i><i></i></div>');

  // 3D models (computer-drawn, no photos needed)
  const models = {};
  let renderer, scene, camera;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    const T = THREE, env = document.createElement('canvas'); env.width = 512; env.height = 256;
    const x = env.getContext('2d'), grad = x.createLinearGradient(0, 0, 0, 256);
    [[0, '#fff'], [.35, '#777b88'], [.55, '#14151b'], [.8, '#8a7a66'], [1, '#222']].forEach(s => grad.addColorStop(...s));
    x.fillStyle = grad; x.fillRect(0, 0, 512, 256); x.fillStyle = '#fff';
    [40, 170, 330, 430].forEach((p, i) => x.fillRect(p, 40, i % 2 ? 14 : 40, 150));
    const tex = new T.CanvasTexture(env); tex.mapping = T.EquirectangularReflectionMapping; tex.encoding = T.sRGBEncoding;
    scene = new T.Scene(); scene.environment = new T.PMREMGenerator(renderer).fromEquirectangular(tex).texture;
    renderer.outputEncoding = T.sRGBEncoding;
    camera = new T.PerspectiveCamera(32, 1, .1, 50); camera.position.set(0, 1.2, 7.5); camera.lookAt(0, 0, 0);
    const silver = new T.MeshStandardMaterial({ color: 0xf1f2f6, metalness: 1, roughness: .16, side: T.DoubleSide });
    const mesh = geo => new T.Mesh(geo, silver);
    const lathe = pts => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 64));
    const torus = (r, t, y) => { const m = mesh(new T.TorusGeometry(r, t, 20, 100)); m.rotation.x = Math.PI / 2; m.position.y = y; return m; };
    const group = (...c) => { const g = new T.Group(); g.add(...c); return g; };
    models['Water bottle'] = group(lathe([[0, -1.6], [.66, -1.6], [.72, -1.45], [.72, .55], [.66, .8], [.3, 1.15], [.27, 1.35], [0, 1.35]]), lathe([[0, 1.35], [.33, 1.35], [.33, 1.68], [.27, 1.75], [0, 1.75]]), torus(.73, .035, -1.2), torus(.73, .035, .35));
    models['Tumbler'] = group(lathe([[0, -1.2], [.65, -1.2], [.7, -1.1], [.85, 1.15], [.92, 1.25]]), torus(.73, .03, -.75), torus(.82, .03, .65));
    models['Pooja bowl'] = group(lathe([[0, -.75], [.6, -.75], [.55, -.6], [1.1, -.35], [1.5, .25], [1.62, .55]]), torus(1.62, .06, .55));
    const anklet = group(torus(1.5, .06, 0), torus(1.5, .03, .14));
    for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2, b = mesh(new T.SphereGeometry(.09, 16, 16)); b.position.set(Math.cos(a) * 1.5, -.17, Math.sin(a) * 1.5); anklet.add(b); }
    models['Anklet'] = anklet;
    models['Bangles'] = group(torus(1.3, .11, -.4), torus(1.3, .07, -.1), torus(1.3, .11, .2), torus(1.3, .07, .5));
    const band = mesh(new T.TorusGeometry(1, .13, 24, 100)), stone = new T.Mesh(new T.OctahedronGeometry(.34), new T.MeshStandardMaterial({ color: 0xbfe4ff, metalness: .9, roughness: 0, flatShading: true }));
    stone.position.y = 1.32; models['Ring'] = group(band, stone);
  } catch (e) { renderer = null; $('#silver').hidden = true; }

  // Showroom: one piece at a time, slow camera push, drag to turn
  if (renderer) {
    const stage = $('#silverStage'), bar = $('#silverTabs'), names = Object.keys(models);
    let at = 0, born = 0, turn = 0, from = null, seen = false, touched = false;
    stage.append(renderer.domElement);
    const size = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.position.z = w < h ? 10 : 7.5; camera.updateProjectionMatrix(); };
    const show = i => { scene.remove(models[names[at]]); at = i; born = performance.now(); scene.add(models[names[at]]); [...bar.children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); };
    names.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line m-1'; b.textContent = n; b.onclick = () => { touched = true; show(i); }; bar.append(b); });
    stage.onpointerdown = e => { from = e.clientX; touched = true; stage.setPointerCapture(e.pointerId); };
    stage.onpointermove = e => { if (from !== null) { turn += (e.clientX - from) * .012; from = e.clientX; } };
    stage.onpointerup = stage.onpointercancel = () => from = null;
    size(); addEventListener('resize', size); show(0);
    new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(stage);
    const frame = t => {
      requestAnimationFrame(frame);
      if (!seen) return;
      if (!calm && !touched && t - born > 5000) show((at + 1) % names.length);
      if (!calm && from === null) turn += .006;
      const m = models[names[at]], p = calm ? 1 : Math.min(1, Math.max(0, (t - born) / 1400));
      m.rotation.set(at > 2 ? .35 : .05, turn, 0); m.scale.setScalar(.7 + .3 * (1 - (1 - p) ** 3));
      renderer.render(scene, camera);
    };
    requestAnimationFrame(frame);
  }

  // Product categories, with silver utensils added
  const box = $('#products'), cats = ['gold', 'gold', 'bridal', 'bridal', 'gold', 'silver'];
  [...box.children].forEach((c, i) => c.dataset.cat = cats[i]);
  [['Water bottle', 'assets/images/product-7.jpg'], ['Tumbler', 'assets/images/product-8.jpg'], ['Pooja bowl', 'assets/images/product-9.jpg']].forEach(([name, src]) => {
    const n = 'Silver ' + name.toLowerCase(), col = document.createElement('div'); col.className = 'col-sm-6 col-lg-4'; col.dataset.cat = 'utensil';
    const photo = `<div class="photo square"><img src="${src}" alt="${n}"><i class="frame" aria-hidden="true"></i></div><h3 class="mt-3">${n}</h3>`;
    const info = `<p>Silver utensils<br>Ask us about weight and price.</p><a class="btn btn-gold" target="_blank" rel="noopener" href="${wa(`Hello, please tell me about your ${n.toLowerCase()}.`)}">Enquire on WhatsApp</a>`;
    col.innerHTML = box.querySelector('.flip') ? `<div class="flip" tabindex="0"><div class="inner"><div class="face front">${photo}</div><div class="face back">${info}</div></div></div>` : photo + info;
    const f = col.querySelector('.flip'); if (f) f.onclick = e => e.target.closest('a') || f.classList.toggle('on');
    box.append(col);
  });
  const tabs = document.createElement('div'); tabs.className = 'text-center mb-4'; box.before(tabs);
  [['all', 'All'], ['gold', 'Gold'], ['bridal', 'Diamond & Bridal'], ['silver', 'Silver ornaments'], ['utensil', 'Silver utensils']].forEach(([k, label], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line' + (i ? '' : ' on'); b.textContent = label;
      b.onclick = () => {
        [...tabs.children].forEach(t => t.classList.toggle('on', t === b));
        [...box.children].forEach(c => { c.hidden = k !== 'all' && c.dataset.cat !== k; if (!c.hidden && !calm) c.animate([{ opacity: 0, transform: 'translateY(40px) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'ease-out' }); });
      };
      tabs.append(b);
    });
  $('#form select').add(new Option('Silver utensils'));
})();
