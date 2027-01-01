// EDIT THIS with your real business details
const BIZ = {
  name: 'Dilip Jewellers', phone: '+919579099980', whatsapp: '919579099980',
  address: 'Dilip Jewellers, Old Bhandara Road, Hansapuri, Nagpur, Maharashtra 440018', hours: 'Open daily, 11:00 AM to 8:30 PM',
  google: 'https://www.google.com/maps/search/?api=1&query=Dilip+Jewellers+Nagpur&query_place_id=ChIJ____r8_A1DsRkiuLbgl4IYU', instagram: 'https://www.instagram.com/dilipjewellersnagpur/', facebook: '',
  ratesUrl: 'api/rates.php'
};
// Add only real reviews: {name:'', stars:5, text:''}
const REVIEWS = [];

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const wa = m => `https://wa.me/${BIZ.whatsapp}?text=${encodeURIComponent(m)}`;
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const img = (f, alt) => `<img loading="lazy" src="assets/images/${f}.jpg" alt="${alt}">`;

$('#collectionGrid').innerHTML = [
  ['Gold', 'Everyday shine and festive statements.'], ['Diamond', 'Light, set with restraint.'],
  ['Bridal', 'Complete looks for wedding rituals.'], ['Silver', 'Graceful pieces for daily wear and gifting.'],
  ['Traditional', 'Forms rooted in Indian heritage.'], ['Contemporary', 'Clean lines for modern dressing.']
].map(([n, d]) => `<article class="tile photo">${img(n.toLowerCase(), n + ' jewellery')}<div><h3>${n} Jewellery</h3><p>${d}</p><a href="${wa(`Hello, I am interested in your ${n} jewellery.`)}" target="_blank" rel="noopener">Enquire about ${n.toLowerCase()}</a></div></article>`).join('');

$('#products').innerHTML = [
  ['Temple Necklace', 'Traditional', 'Motifs inspired by temple art.'], ['Jhumka Earrings', 'Gold', 'A classic bell silhouette.'],
  ['Solitaire Ring', 'Diamond', 'A single stone, centre stage.'], ['Bridal Choker', 'Bridal', 'A close-fitting statement.'],
  ['Kada Bangles', 'Gold', 'Bold, rounded presence.'], ['Silver Anklets', 'Silver', 'Delicate movement with each step.']
].map(([n, c, d], i) => `<div class="col-sm-6 col-lg-4"><div class="photo square">${img('product-' + (i + 1), n)}</div><h3 class="mt-3">${n}</h3><p><small>${c}</small><br>${d}</p><a class="btn" href="${wa('Hello, please tell me about the ' + n + '.')}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Enquire on WhatsApp</a></div>`).join('');

$('#galleryGrid').innerHTML = ['Jewellery close-up', 'Bridal jewellery', 'Latest design', 'Our showroom']
  .map((a, i) => `<div class="col-6 col-md-3"><div class="photo square">${img('gallery-' + (i + 1), a)}</div></div>`).join('');

document.addEventListener('error', e => e.target.tagName === 'IMG' && e.target.remove(), true);
$$('img').forEach(i => i.complete && !i.naturalWidth && i.loading !== 'lazy' && i.remove());

$('#reviewBox').innerHTML = REVIEWS.length ? `<div id="slider" class="carousel slide"><div class="carousel-inner">${REVIEWS.map((r, i) => `<div class="carousel-item ${i ? '' : 'active'} px-5"><p aria-label="${+r.stars} out of 5 stars">${'★'.repeat(r.stars)}</p><p class="fs-4">${esc(r.text)}</p><p>${esc(r.name)}</p></div>`).join('')}</div>${['prev', 'next'].map(d => `<button class="carousel-control-${d}" data-bs-target="#slider" data-bs-slide="${d}" aria-label="${d} review"><span class="carousel-control-${d}-icon bg-dark"></span></button>`).join('')}</div>` : '<p>Read what our customers say on Google.</p>';
if (REVIEWS.length) new bootstrap.Carousel('#slider', { interval: 6000, ride: 'carousel', touch: true });

$$('[data-biz]').forEach(el => el.textContent = BIZ[el.dataset.biz]);
$$('[data-link]').forEach(el => BIZ[el.dataset.link] ? el.href = BIZ[el.dataset.link] : el.hidden = true);
$$('.wa').forEach(a => Object.assign(a, { href: wa(a.dataset.msg), target: '_blank', rel: 'noopener' }));
const q = encodeURIComponent(BIZ.address);
$('#map').src = `https://maps.google.com/maps?q=${q}&output=embed`;
$('#directions').href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
$('#call').href = `tel:${BIZ.phone}`;
$('#year').textContent = new Date().getFullYear();

const inr = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
let busy = false;
async function loadRates() {
  if (busy) return;
  busy = true; $('#refresh').disabled = true; $('#rateStatus').textContent = 'Loading rates…';
  try {
    const res = await fetch(BIZ.ratesUrl, { signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(res.status);
    const data = await res.json();
    if (data.rates?.length !== 4 || !data.rates.every(r => r.price > 0)) throw new Error('bad data');
    $('#rateCards').innerHTML = data.rates.map(r => `<div class="col-sm-6 col-lg-3"><div class="rate"><h3>${esc(r.label)}</h3><b>${inr(r.price)}</b><small>${esc(r.unit)}</small><div class="${r.change < 0 ? 'down' : 'up'}">${r.change < 0 ? '▼' : '▲'} ${inr(Math.abs(r.change))} (${Number(r.percent).toFixed(2)}%)</div></div></div>`).join('');
    $('#rateStatus').textContent = 'Last updated ' + new Date(data.updated * 1000).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';
  } catch {
    $('#rateCards').innerHTML = '';
    $('#rateStatus').textContent = 'Rates are unavailable right now. Try refreshing, or contact us for today’s rate.';
  }
  busy = false; $('#refresh').disabled = false;
}
$('#refresh').onclick = loadRates; loadRates(); setInterval(loadRates, 15 * 60000);

const form = $('#form');
form.date.min = new Date().toLocaleDateString('en-CA');
form.onsubmit = e => {
  e.preventDefault();
  form.classList.add('was-validated');
  if (!form.checkValidity()) { $('#done').textContent = 'Please correct the highlighted fields.'; return form.querySelector(':invalid').focus(); }
  const text = 'Appointment enquiry\n' + [...new FormData(form)].map(([k, v]) => `${k}: ${v}`).join('\n');
  window.open(wa(text), '_blank', 'noopener');
  $('#done').innerHTML = `Your message is ready. Press send in WhatsApp to complete it. <a class="link-light" href="${wa(text)}" target="_blank" rel="noopener">Open WhatsApp</a>`;
};

$$('#menu a').forEach(a => a.addEventListener('click', () => bootstrap.Collapse.getInstance($('#menu'))?.hide()));
const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && $$('.nav-link').forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id))), { rootMargin: '-40% 0px -55%' });
$$('header[id],section[id]').forEach(s => spy.observe(s));
const rev = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), rev.unobserve(e.target))));
$$('main h2').forEach(el => { if (!el.closest('.hero')) { el.classList.add('reveal'); rev.observe(el); } });
addEventListener('scroll', () => $('.top').classList.toggle('show', scrollY > 700), { passive: true });

// effects (skipped for people who prefer reduced motion)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  $$('.hero,.bridal').forEach(box => { for (let i = 0; i < 18; i++) box.insertAdjacentHTML('beforeend', `<span class="spark" aria-hidden="true" style="left:${Math.random() * 96}%;top:${Math.random() * 92}%;animation-delay:${Math.random() * 3}s">✦</span>`); });
  $$('.tile,.square').forEach(card => {
    card.onpointermove = e => { if (e.pointerType !== 'mouse') return; const r = card.getBoundingClientRect(); card.style.transform = `perspective(800px) rotateX(${((e.clientY - r.top) / r.height - .5) * -7}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 7}deg)`; };
    card.onpointerleave = () => card.style.transform = '';
  });
  $$('#collectionGrid>*,#products>*,#galleryGrid>*,.why').forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 120 + 'ms'; rev.observe(el); });
}
addEventListener('scroll', () => $('#progress').style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`, { passive: true });
// floating gold gems on dark sections, matching the hero video
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (still) $('.bgv').pause();
else $$('section.dark,footer.dark').forEach(box => {
  box.style.position = 'relative';
  const c = document.createElement('canvas'); c.className = 'gems'; c.setAttribute('aria-hidden', 'true'); box.prepend(c);
  const x = c.getContext('2d'), R = Math.random;
  const gems = Array.from({ length: 34 }, (_, i) => ({ x: R(), y: R(), r: i < 8 ? 18 + R() * 30 : 3 + R() * 11, s: .0004 + R() * .0009, a: R() * 6, glow: i < 8 }));
  let on = false;
  const draw = () => {
    if (!on) return;
    const w = c.width = c.clientWidth, h = c.height = c.clientHeight;
    for (const g of gems) {
      g.y = g.y > 1.1 ? -.1 : g.y + g.s; g.a += g.s * 12;
      x.save(); x.translate(g.x * w, g.y * h);
      if (g.glow) { // soft bokeh
        const b = x.createRadialGradient(0, 0, 0, 0, 0, g.r * 2); b.addColorStop(0, '#ffb3204d'); b.addColorStop(1, '#ffb32000');
        x.fillStyle = b; x.fillRect(-g.r * 2, -g.r * 2, g.r * 4, g.r * 4);
      } else { // faceted gem
        x.rotate(g.a); x.scale(1, .55 + .45 * Math.abs(Math.cos(g.a * 2)));
        for (let k = 0; k < 6; k++) {
          x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(k * 1.047) * g.r, Math.sin(k * 1.047) * g.r); x.lineTo(Math.cos((k + 1) * 1.047) * g.r, Math.sin((k + 1) * 1.047) * g.r);
          x.fillStyle = ['#fff1a8', '#ffc62e', '#d98e04', '#a86400', '#f0a80c', '#ffdd66'][k]; x.fill();
        }
      }
      x.restore();
    }
    requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) draw(); }).observe(box);
});
