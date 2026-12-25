// Search ko green menu se hata kar header me rakhta hai
(() => {
  const label = document.querySelector('header nav input[type=search]')?.closest('label');
  const actions = document.querySelector('header a[href^="tel:"]')?.parentElement;
  if (!label || !actions) return;
  label.className = 'tj-search relative flex items-center';
  actions.classList.add('tj-actions');
  actions.prepend(label);
  label.closest('header').classList.add('tj-has-search');
  actions.querySelectorAll(':scope > a').forEach(a => a.setAttribute('aria-label', a.textContent.includes('Visit') ? 'Visit our shop' : 'Call us'));
})();

// Upar ka menu dheere slide hota hai (touch / hover par rukta hai)
(() => {
  const ul = document.querySelector('nav ul');
  if (!ul || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const items = [...ul.children], gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
  const width = items.reduce((w, li) => w + li.offsetWidth + gap, 0);
  for (let n = Math.ceil(Math.max(screen.width, innerWidth) / width); n > 0; n--) items.forEach(li => {
    const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('a').tabIndex = -1; ul.append(c);
  });
  let pos = 0, last = 0, hold = 0, over = false;
  const wait = () => { hold = performance.now() + 2500; };
  ['touchstart', 'touchmove', 'touchend', 'wheel', 'pointerdown'].forEach(e => ul.addEventListener(e, wait, { passive: true }));
  ul.addEventListener('pointerenter', e => { over = e.pointerType === 'mouse'; });
  ul.addEventListener('pointerleave', () => { over = false; });
  const step = t => {
    const dt = Math.min(t - last, 50); last = t;
    if (over || t < hold || ul.contains(document.activeElement)) pos = ul.scrollLeft;
    else { pos = (pos + dt * 0.025) % width; ul.scrollLeft = pos; } // 25px per second
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
})();

// Admin ka data website par dikhata hai
(async () => {
  const WA = '919172338790';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const get = async u => { const r = await fetch(u); if (!r.ok) throw Error(); return r.json(); };
  let db;
  try { db = await get('/api/catalog'); if (db.empty) throw Error(); }
  catch { try { db = await get('data/catalog.json'); } catch { return; } } // local file: purana page hi rahega

  const style = document.createElement('style');
  style.textContent = `.tj-wrap{display:flex;overflow-x:auto;width:100%;scrollbar-width:none;cursor:grab;overscroll-behavior-x:contain}
  .tj-wrap::-webkit-scrollbar{display:none}.tj-wrap>div{display:flex;flex:none}.tj-wrap img{-webkit-user-drag:none;user-select:none}
  .tj-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))!important;gap:16px}
  .tj-card{display:flex;flex-direction:column;width:260px;margin-right:16px;background:#fff;border:1px solid #ccc8bd;border-radius:10px;overflow:hidden;color:#1b1b1b}
  .tj-grid .tj-card{width:auto;margin:0}.tj-card img{width:100%;aspect-ratio:4/3;object-fit:cover}.tj-card div{padding:12px}.tj-card b{display:block}
  .tj-card small{color:#666}.tj-price{color:#6b1020;font-weight:700;margin-top:6px}
  @media(max-width:767px){.tj-card{width:170px;margin-right:10px}.tj-grid{grid-template-columns:repeat(2,1fr)!important;gap:10px}}
  @media(prefers-reduced-motion:reduce){.tj-copy{display:none!important}}
  #hero-img{transition:opacity .5s}`;
  document.head.append(style);

  const money = n => '₹' + Number(n).toLocaleString('en-IN');
  const product = p => `<a class="tj-card" href="product.html?id=${encodeURIComponent(p.id)}"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
    <div><b>${esc(p.name)}</b><small>${esc(p.desc)}</small>
    <div class="tj-price" style="padding:0">${p.price ? money(p.price) : 'Call for price'} ${Number(p.mrp) > Number(p.price) && p.price ? `<small><s>${money(p.mrp)}</s> ${Math.round((1 - p.price / p.mrp) * 100)}% OFF</small>` : ''}</div></div></a>`;
  const category = c => `<a class="tj-card" href="category.html?c=${encodeURIComponent(c.id)}"><img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy"><div><b>${esc(c.name)}</b></div></a>`;

  function fill(el, cards, slide) {
    if (!cards.length) { el.innerHTML = '<p>Coming soon.</p>'; return; }
    if (!slide) { el.className = 'tj-grid'; el.innerHTML = cards.join(''); return; }
    const set = Array(Math.ceil(10 / cards.length)).fill(cards.join('')).join('');
    el.className = 'tj-wrap';
    el.innerHTML = `<div>${set}</div><div class="tj-copy" aria-hidden="true">${set}</div>`;
    el.querySelectorAll('.tj-copy a').forEach(link => { link.tabIndex = -1; });
    autoScroll(el);
  }

  // Row apne aap chalti hai; touch swipe aur mouse drag bhi kaam karta hai
  function autoScroll(el) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let pos = 0, last = 0, hold = 0, over = false, touching = false, drag = null, moved = false;
    const wait = () => { hold = performance.now() + 2000; };
    el.addEventListener('touchstart', () => { touching = true; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(e => el.addEventListener(e, () => { touching = false; wait(); }, { passive: true }));
    el.addEventListener('wheel', wait, { passive: true });
    el.addEventListener('pointerenter', e => { over = e.pointerType === 'mouse'; });
    el.addEventListener('pointerleave', () => { over = false; });
    el.addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, left: el.scrollLeft }; });
    addEventListener('pointermove', e => {
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x) > 5) moved = true;
      el.scrollLeft = drag.left - (e.clientX - drag.x);
    });
    addEventListener('pointerup', () => { if (drag) wait(); drag = null; });
    el.addEventListener('click', e => { if (moved) e.preventDefault(); moved = false; }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
    const step = t => {
      const dt = Math.min(t - last, 50); last = t;
      const width = el.lastElementChild.offsetLeft - el.firstElementChild.offsetLeft;
      const busy = touching || drag || over || t < hold || el.contains(document.activeElement);
      if (busy) pos = el.scrollLeft; else pos += dt * 0.04; // 40px per second
      // dono taraf endless scroll
      const shift = width <= 0 ? 0 : pos >= width ? -width : pos < 1 && !el.contains(document.activeElement) ? width : 0;
      pos += shift;
      if (shift && drag) drag.left += shift;
      if (!busy || (shift && !touching)) el.scrollLeft = pos;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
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
    if (!p) { box.innerHTML = '<p>This item is no longer available. <a href="index.html">Go to home</a></p>'; }
    else {
      const imgs = p.images?.length ? p.images : [p.image], many = imgs.length > 1;
      const off = p.price && Number(p.mrp) > Number(p.price) ? Math.round((1 - p.price / p.mrp) * 100) : 0;
      box.innerHTML = `<div class="pd"><div><div class="pd-main"><img id="pd-img" src="${esc(imgs[0])}" alt="${esc(p.name)}">
        ${many ? '<button class="pd-nav l" data-step="-1" aria-label="Previous photo">‹</button><button class="pd-nav r" data-step="1" aria-label="Next photo">›</button><span id="pd-n"></span>' : ''}</div>
        <div class="pd-thumbs">${many ? imgs.map((u, i) => `<button data-go="${i}" aria-label="Photo ${i + 1}"><img src="${esc(u)}" alt=""></button>`).join('') : ''}</div></div>
        <div class="pd-info"><a href="category.html?c=${encodeURIComponent(p.cat)}">${esc(db.categories.find(x => x.id === p.cat)?.name)}</a><h1>${esc(p.name)}</h1>
        <div class="pd-price">${p.price ? money(p.price) : 'Call for price'}${off ? ` <s>${money(p.mrp)}</s> <em>${off}% OFF</em>` : ''}</div><p>${esc(p.desc)}</p>
        <a class="pd-btn" href="https://wa.me/${WA}?text=${encodeURIComponent('I would like to know more about ' + p.name + ': ' + location.href)}">Ask on WhatsApp</a>
        <a class="pd-btn alt" href="tel:+919172338790">Call now</a></div></div>`;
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
      if (more.length) box.insertAdjacentHTML('beforeend', `<h2>You may also like</h2><div class="tj-grid">${more.map(product).join('')}</div>`);
      document.title = p.name + ' — TAJ FURN FURNITURE';
    }
  }

  const rv = document.getElementById('reviews');
  if (rv) {
    const list = db.reviews || [{id:'r1',name:'Rohit Sharma',place:'Sample review',rating:'5',text:'Excellent quality L-shape sofa and very comfortable cushioning. On-time delivery in Nagpur.'},
{id:'r2',name:'Priya Deshmukh',place:'Sample review',rating:'5',text:'Ordered a custom 3+2 sofa set directly from their workshop. The finish and fabric quality are impressive.'},
{id:'r3',name:'Amit Wankhede',place:'Sample review',rating:'5',text:'Reasonable direct-from-manufacturer pricing and custom size options for our dining room.'}];
    rv.hidden = !list.length;
    rv.style.display = list.length ? '' : 'none';
    rv.innerHTML = `<style>.rv-h{text-align:center;font-size:30px;margin:0 0 20px}.rv{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 32px)/3);gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:12px}
      .rv figure{margin:0;background:#fff;border:1px solid #e4e2dc;border-top:3px solid #b08d57;border-radius:6px;padding:24px;display:flex;flex-direction:column;gap:14px;scroll-snap-align:start}
      .rv blockquote{margin:0;flex:1;line-height:1.65}.rv .st{color:#b08d57;letter-spacing:3px;font-size:18px}.rv figcaption{display:flex;gap:12px;align-items:center}
      .rv figcaption img{width:56px;height:56px;flex:none;border-radius:50%;object-fit:cover;border:2px solid #b08d57}
      .rv i{font-style:normal;width:56px;height:56px;flex:none;border-radius:50%;background:#12291f;color:#fff;display:grid;place-items:center;font-weight:700}.rv small{display:block;color:#6c716e}
      @media(max-width:1023px){.rv{grid-auto-columns:calc(50% - 8px)}}@media(max-width:600px){.rv{grid-auto-columns:86%}.rv-h{font-size:24px}}</style>
      <h2 class="rv-h font-headline">What our customers say</h2><div class="rv" tabindex="0">` + list.map(r => {
      const stars = Math.min(5, Math.max(1, Number(r.rating) || 5));
      return `<figure><div class="st" role="img" aria-label="${stars} out of 5 stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div><blockquote>${esc(r.text)}</blockquote>
        <figcaption>${r.image ? `<img src="${esc(r.image)}" alt="${esc(r.name)}" loading="lazy">` : `<i>${esc(String(r.name).split(/\s+/).map(w => w[0]).slice(0, 2).join(''))}</i>`}<span><b>${esc(r.name)}</b><small>${esc(r.place)}</small></span></figcaption></figure>`;
    }).join('') + '</div>';
  }

  const banners = db.banners.map(b => b.image).filter(Boolean), hero = document.getElementById('hero-img');
  if (window.heroSlides && hero && banners.length) {
    window.heroSlides.splice(0, window.heroSlides.length, ...banners);
    hero.src = banners[0];
  }
})();
