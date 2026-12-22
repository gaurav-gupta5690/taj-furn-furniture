// Admin ka data website par dikhata hai
(async () => {
  const WA = '919172338790';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const get = async u => { const r = await fetch(u); if (!r.ok) throw Error(); return r.json(); };
  let db;
  try { db = await get('/api/catalog'); if (db.empty) throw Error(); }
  catch { try { db = await get('data/catalog.json'); } catch { return; } } // local file: purana page hi rahega

  const style = document.createElement('style');
  style.textContent = `.tj-wrap{overflow:hidden;width:100%}.tj-track{display:flex;width:max-content;animation:tj linear infinite}
  .tj-wrap:hover .tj-track,.tj-wrap:active .tj-track,.tj-wrap:focus-within .tj-track{animation-play-state:paused}@keyframes tj{to{transform:translateX(-50%)}}
  .tj-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))!important;gap:16px}
  .tj-card{display:flex;flex-direction:column;width:260px;margin-right:16px;background:#fff;border:1px solid #ccc8bd;border-radius:10px;overflow:hidden;color:#1b1b1b}
  .tj-grid .tj-card{width:auto;margin:0}.tj-card img{width:100%;aspect-ratio:4/3;object-fit:cover}.tj-card div{padding:12px}.tj-card b{display:block}
  .tj-card small{color:#666}.tj-price{color:#6b1020;font-weight:700;margin-top:6px}
  @media(max-width:767px){.tj-card{width:170px;margin-right:10px}.tj-grid{grid-template-columns:repeat(2,1fr)!important;gap:10px}}
  @media(prefers-reduced-motion:reduce){.tj-wrap{overflow-x:auto}.tj-track{animation:none}.tj-copy{display:none}}
  #hero-img{transition:opacity .5s}`;
  document.head.append(style);

  const money = n => '₹' + Number(n).toLocaleString('en-IN');
  const product = p => `<a class="tj-card" href="product.html?id=${encodeURIComponent(p.id)}"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
    <div><b>${esc(p.name)}</b><small>${esc(p.desc)}</small>
    <div class="tj-price" style="padding:0">${p.price ? money(p.price) : 'Price ke liye call karein'} ${Number(p.mrp) > Number(p.price) && p.price ? `<small><s>${money(p.mrp)}</s> ${Math.round((1 - p.price / p.mrp) * 100)}% OFF</small>` : ''}</div></div></a>`;
  const category = c => `<a class="tj-card" href="category.html?c=${encodeURIComponent(c.id)}"><img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy"><div><b>${esc(c.name)}</b></div></a>`;

  function fill(el, cards, slide) {
    if (!cards.length) { el.innerHTML = '<p>Jald aa raha hai.</p>'; return; }
    if (!slide) { el.className = 'tj-grid'; el.innerHTML = cards.join(''); return; }
    const set = Array(Math.ceil(8 / cards.length)).fill(cards.join('')).join('');
    const count = cards.length * Math.ceil(8 / cards.length);
    el.className = 'tj-wrap';
    el.innerHTML = `<div class="tj-track" style="animation-duration:${count * 5}s"><div style="display:flex">${set}</div><div class="tj-copy" style="display:flex" inert aria-hidden="true">${set}</div></div>`;
  }

  const query = new URLSearchParams(location.search);
  document.querySelectorAll('[data-products]').forEach(el => {
    const id = el.dataset.products || query.get('c');
    fill(el, db.products.filter(p => p.cat === id).map(product), 'slide' in el.dataset);
  });
  document.querySelectorAll('[data-categories]').forEach(el => fill(el, db.categories.map(category), true));

  const title = document.querySelector('[data-cat-title]');
  if (title) title.textContent = db.categories.find(c => c.id === query.get('c'))?.name || 'Products';

  const box = document.querySelector('[data-product]');
  if (box) {
    const p = db.products.find(x => x.id === query.get('id'));
    if (!p) { box.innerHTML = '<p>Ye item ab available nahi hai. <a href="index.html">Home par jayein</a></p>'; }
    else {
      const imgs = p.images?.length ? p.images : [p.image], many = imgs.length > 1;
      const off = p.price && Number(p.mrp) > Number(p.price) ? Math.round((1 - p.price / p.mrp) * 100) : 0;
      box.innerHTML = `<div class="pd"><div><div class="pd-main"><img id="pd-img" src="${esc(imgs[0])}" alt="${esc(p.name)}">
        ${many ? '<button class="pd-nav l" data-step="-1" aria-label="Pichhli photo">‹</button><button class="pd-nav r" data-step="1" aria-label="Agli photo">›</button><span id="pd-n"></span>' : ''}</div>
        <div class="pd-thumbs">${many ? imgs.map((u, i) => `<button data-go="${i}" aria-label="Photo ${i + 1}"><img src="${esc(u)}" alt=""></button>`).join('') : ''}</div></div>
        <div class="pd-info"><a href="category.html?c=${encodeURIComponent(p.cat)}">${esc(db.categories.find(x => x.id === p.cat)?.name)}</a><h1>${esc(p.name)}</h1>
        <div class="pd-price">${p.price ? money(p.price) : 'Price ke liye call karein'}${off ? ` <s>${money(p.mrp)}</s> <em>${off}% OFF</em>` : ''}</div><p>${esc(p.desc)}</p>
        <a class="pd-btn" href="https://wa.me/${WA}?text=${encodeURIComponent('Mujhe ' + p.name + ' ke baare me jaankari chahiye: ' + location.href)}">WhatsApp par puchein</a>
        <a class="pd-btn alt" href="tel:+919172338790">Call karein</a></div></div>`;
      let now = 0;
      const show = i => {
        now = (i + imgs.length) % imgs.length;
        box.querySelector('#pd-img').src = imgs[now];
        box.querySelectorAll('[data-go]').forEach((t, k) => t.setAttribute('aria-current', k === now));
        const n = box.querySelector('#pd-n'); if (n) n.textContent = `${now + 1} / ${imgs.length}`;
      };
      show(0);
      box.onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.go ? Number(b.dataset.go) : now + Number(b.dataset.step)); };
      addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(now + 1); if (e.key === 'ArrowLeft') show(now - 1); });
      let x = 0; const main = box.querySelector('.pd-main');
      main.ontouchstart = e => { x = e.touches[0].clientX; };
      main.ontouchend = e => { const d = e.changedTouches[0].clientX - x; if (many && Math.abs(d) > 40) show(now + (d < 0 ? 1 : -1)); };
      const more = db.products.filter(q => q.cat === p.cat && q.id !== p.id).slice(0, 4);
      if (more.length) box.insertAdjacentHTML('beforeend', `<h2>Aur dekhein</h2><div class="tj-grid">${more.map(product).join('')}</div>`);
      document.title = p.name + ' — TAJ FURN FURNITURE';
    }
  }

  const banners = db.banners.map(b => b.image).filter(Boolean), hero = document.getElementById('hero-img');
  if (window.heroSlides && hero && banners.length) {
    window.heroSlides.splice(0, window.heroSlides.length, ...banners);
    hero.src = banners[0];
  }
})();
