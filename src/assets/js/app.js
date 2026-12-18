/* KOHANI storefront — vanilla JS, no dependencies */
(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const ROOT = doc.dataset.root || './';
  const CFG = window.KOHANI_CONFIG || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const money = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0грн';
  const escH = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const icon = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c; };

  /* ---------- analytics ---------- */
  window.dataLayer = window.dataLayer || [];
  const track = (event, data = {}) => window.dataLayer.push({ event, ...data });
  if (CFG.gtmId) {
    const s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CFG.gtmId);
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    document.head.appendChild(s);
  }
  // keep first-touch UTM tags for leads
  (() => {
    const p = new URLSearchParams(location.search);
    const utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid'].forEach((k) => { if (p.get(k)) utm[k] = p.get(k); });
    if (Object.keys(utm).length) { try { sessionStorage.setItem('kohani_utm', JSON.stringify(utm)); } catch (e) { /* noop */ } }
  })();
  const getUtm = () => { try { return JSON.parse(sessionStorage.getItem('kohani_utm') || '{}'); } catch (e) { return {}; } };
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-track]'); if (a && !a.matches('form *[type=submit]')) track('contact_click', { channel: a.dataset.track }); });

  /* ---------- product index (lazy) ---------- */
  let indexP = null;
  const getIndex = () => indexP || (indexP = fetch(ROOT + 'assets/products.json').then((r) => r.json()).then((list) => { const m = new Map(list.map((p) => [p.id, p])); return { list, m }; }).catch(() => ({ list: [], m: new Map() })));
  const pImg = (p, size = 480) => (p && p.im ? `${ROOT}img/p/${p.id}-0-${size}.webp` : '');

  /* ---------- overlays ---------- */
  let openStack = [];
  const focusables = (el) => $$('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])', el).filter((x) => x.offsetParent !== null || x === document.activeElement);
  function openLayer(id, opener) {
    const el = document.getElementById(id);
    if (!el) return;
    if (id === 'filters' && matchMedia('(min-width: 1024px)').matches) return;
    if (openStack.includes(el)) return;
    el.hidden = false;
    el._opener = opener || document.activeElement;
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-open')));
    openStack.push(el);
    document.body.classList.add('is-locked');
    const f = (id === 'search' ? $('#search-q') : null) || focusables(el).find((x) => !x.matches('[data-close]')) || focusables(el)[0];
    setTimeout(() => f && f.focus({ preventScroll: true }), 60);
    if (id === 'cart') renderCart();
    el.dispatchEvent(new CustomEvent('layer:open'));
  }
  function closeLayer(el) {
    el = el || openStack[openStack.length - 1];
    if (!el) return;
    el.classList.remove('is-open');
    openStack = openStack.filter((x) => x !== el);
    const done = () => { if (!el.classList.contains('is-open') && el.id !== 'filters') el.hidden = true; };
    setTimeout(done, 380);
    if (!openStack.length) document.body.classList.remove('is-locked');
    if (el._opener && el._opener.focus) el._opener.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openLayer(o.dataset.open, o); return; }
    const c = e.target.closest('[data-close]');
    if (c) { const layer = c.closest('.drawer, .modal, .search, .lightbox, .filters'); if (layer) { e.preventDefault(); closeLayer(layer); } return; }
    // backdrop click
    const top = openStack[openStack.length - 1];
    if (top && e.target === top) closeLayer(top);
    if (top && top.id === 'filters' && !top.contains(e.target) && !e.target.closest('[data-open="filters"]')) closeLayer(top);
  });
  document.addEventListener('keydown', (e) => {
    const top = openStack[openStack.length - 1];
    if (e.key === 'Escape') { if (top) closeLayer(top); closeMega(); closeFab(); }
    if (e.key === 'Tab' && top) {
      const f = focusables(top); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- toast ---------- */
  let toastT;
  function toast(html) {
    const t = $('[data-toast]'); if (!t) return;
    t.innerHTML = html; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3800);
  }

  /* ---------- header ---------- */
  const header = $('#header');
  const heroEl = $('.hero');
  const fabEl = $('[data-fab]');
  const onScroll = () => {
    if (header) header.classList.toggle('is-scrolled', scrollY > 10);
    // on the home page the help button appears once the hero is passed
    if (fabEl && heroEl) fabEl.classList.toggle('is-away', scrollY < heroEl.offsetHeight * 0.6 && !fabEl.contains(document.activeElement));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (fabEl) fabEl.addEventListener('focusin', () => fabEl.classList.remove('is-away'));
  let megaT;
  function closeMega() { $$('.mega.is-open').forEach((m) => m.classList.remove('is-open')); $$('.nav__item[data-mega] > a').forEach((a) => a.setAttribute('aria-expanded', 'false')); $$('.nav__item--drop.is-open').forEach((d) => { d.classList.remove('is-open'); $('button', d).setAttribute('aria-expanded', 'false'); }); }
  $$('.nav__item[data-mega]').forEach((li) => {
    const mega = document.getElementById(li.dataset.mega);
    const show = () => { clearTimeout(megaT); megaT = setTimeout(() => { closeMega(); mega.classList.add('is-open'); li.firstElementChild.setAttribute('aria-expanded', 'true'); }, 120); };
    const hide = () => { clearTimeout(megaT); megaT = setTimeout(closeMega, 180); };
    li.addEventListener('mouseenter', show); li.addEventListener('mouseleave', hide);
    mega.addEventListener('mouseenter', () => clearTimeout(megaT)); mega.addEventListener('mouseleave', hide);
    li.firstElementChild.addEventListener('focus', show);
    mega.addEventListener('focusout', (e) => { if (!mega.contains(e.relatedTarget) && !li.contains(e.relatedTarget)) hide(); });
  });
  $$('.nav__item--drop').forEach((li) => {
    const b = $('button', li);
    b.addEventListener('click', () => { const open = !li.classList.contains('is-open'); closeMega(); li.classList.toggle('is-open', open); b.setAttribute('aria-expanded', String(open)); });
    li.addEventListener('mouseleave', () => { li.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) { li.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); } });
  });

  /* ---------- tabs / segments ---------- */
  $$('[data-tabs]').forEach((tb) => {
    const tabs = $$('[role=tab]', tb);
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); select(n); } });
    });
    function select(t) {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      const p = document.getElementById(t.getAttribute('aria-controls')); if (p) $$('[data-rail]', p).forEach(updateRail);
    }
    tabs.forEach((x) => { x.tabIndex = x.getAttribute('aria-selected') === 'true' ? 0 : -1; });
  });

  /* ---------- rails ---------- */
  function updateRail(r) {
    const t = $('.rail__track', r), p = $('[data-rail-prev]', r), n = $('[data-rail-next]', r);
    if (!t || !p) return;
    p.disabled = t.scrollLeft < 8; n.disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 8;
  }
  $$('[data-rail]').forEach((r) => {
    const t = $('.rail__track', r);
    const by = (d) => t.scrollBy({ left: d * t.clientWidth * 0.9, behavior: 'smooth' });
    $('[data-rail-prev]', r).addEventListener('click', () => by(-1));
    $('[data-rail-next]', r).addEventListener('click', () => by(1));
    t.addEventListener('scroll', () => updateRail(r), { passive: true });
    updateRail(r);
  });

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach((el, i) => { if (el.closest('.hero')) el.style.setProperty('--d', String(120 + i * 110)); io.observe(el); });
  } else $$('.reveal').forEach((el) => el.classList.add('is-in'));

  /* ---------- loafer lines preview ---------- */
  const lineImg = $('[data-line-target]');
  if (lineImg) {
    $$('[data-lines] a').forEach((a) => {
      const pre = new Image();
      const act = () => {
        $$('[data-lines] .lines__item').forEach((li) => li.classList.toggle('is-active', li.contains(a)));
        if (lineImg.getAttribute('src') === a.dataset.lineImg) return;
        lineImg.classList.add('is-swapping');
        if (!pre.src) pre.src = a.dataset.lineImg;
        setTimeout(() => { lineImg.src = a.dataset.lineImg; lineImg.onload = () => lineImg.classList.remove('is-swapping'); }, 150);
      };
      a.addEventListener('mouseenter', act); a.addEventListener('focus', act);
    });
  }

  /* ---------- FAB ---------- */
  const fab = $('[data-fab]');
  function closeFab() { if (!fab) return; $('#fab-menu').hidden = true; $('.fab__btn', fab).setAttribute('aria-expanded', 'false'); }
  if (fab) {
    const b = $('.fab__btn', fab), m = $('#fab-menu');
    b.addEventListener('click', () => { const open = m.hidden; m.hidden = !open; b.setAttribute('aria-expanded', String(open)); if (open) track('fab_open'); });
    document.addEventListener('click', (e) => { if (!fab.contains(e.target)) closeFab(); });
    m.addEventListener('click', (e) => { if (e.target.closest('a,button')) closeFab(); });
  }

  /* ---------- wishlist ---------- */
  let wish = store.get('kohani_wish', []);
  function syncWish() {
    $$('[data-wish]').forEach((b) => { const on = wish.includes(+b.dataset.wish); b.setAttribute('aria-pressed', String(on)); });
    $$('[data-wish-count]').forEach((c) => { c.textContent = wish.length; c.hidden = !wish.length; });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wish]'); if (!b) return;
    e.preventDefault();
    const id = +b.dataset.wish;
    const on = !wish.includes(id);
    wish = on ? [id, ...wish] : wish.filter((x) => x !== id);
    store.set('kohani_wish', wish); syncWish();
    if (on) { track('add_to_wishlist', { item_id: id }); toast(`${icon('heart')} Додано в бажання · <a href="${ROOT}profile/favorites/">Переглянути</a>`); $$('[data-wish-count]').forEach((c) => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }); }
    if (!on && $('[data-favorites]')) renderFavorites();
  });
  syncWish();

  /* ---------- cart ---------- */
  let cart = store.get('kohani_cart', []);
  const cartQty = () => cart.reduce((s, x) => s + x.qty, 0);
  const cartTotal = () => cart.reduce((s, x) => s + x.qty * x.price, 0);
  function saveCart() { store.set('kohani_cart', cart); syncCartCount(); }
  function syncCartCount() {
    const n = cartQty();
    $$('[data-cart-count]').forEach((c) => { c.textContent = n; c.hidden = !n; });
    $$('[data-cart-count-text]').forEach((c) => { c.textContent = n ? `· ${n}` : ''; });
  }
  function addToCart(item) {
    const ex = cart.find((x) => x.id === item.id && x.size === item.size && x.lining === item.lining);
    if (ex) ex.qty += 1; else cart.push({ ...item, qty: 1 });
    saveCart();
    track('add_to_cart', { ecommerce: { currency: 'UAH', value: item.price, items: [{ item_id: item.id, item_name: item.name, price: item.price, item_variant: [item.size, item.lining].filter(Boolean).join(' / '), quantity: 1 }] } });
    $$('[data-cart-count]').forEach((c) => { c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); });
    openLayer('cart');
  }
  const ciHtml = (x, p, editable) => {
    const url = p ? ROOT + p.u : '#';
    const img = pImg(p);
    const opts = [x.size && `Розмір ${escH(x.size)}`, x.lining && `Підклад: ${escH(x.lining)}`, x.color && escH(x.color)].filter(Boolean).join(' · ');
    return `<div class="ci">${img ? `<img src="${img}" alt="" width="76" height="100" loading="lazy">` : `<span class="ci__ph"></span>`}
      <div><div class="ci__top"><a class="ci__name" href="${url}">${escH(x.name)}</a>${editable ? `<button class="ci__rm" type="button" data-rm="${x.key}" aria-label="Видалити ${escH(x.name)}">${icon('close')}</button>` : ''}</div>
      <p class="ci__opts">${opts}</p>
      <div class="ci__bottom">${editable ? `<div class="qty"><button type="button" data-dec="${x.key}" aria-label="Зменшити кількість">${icon('minus')}</button><span aria-live="polite">${x.qty}</span><button type="button" data-inc="${x.key}" aria-label="Збільшити кількість">${icon('plus')}</button></div>` : `<span class="muted small">${x.qty} шт.</span>`}<strong>${money(x.price * x.qty)}</strong></div></div></div>`;
  };
  async function renderCart() {
    const box = $('[data-cart-items]'); if (!box) return;
    const foot = $('[data-cart-foot]');
    if (!cart.length) {
      box.innerHTML = `<div class="cart-empty">${icon('bag')}<p class="h3">Кошик порожній</p><p class="muted">Подивіться наші лофери, черевики та кеди власного виробництва.</p><div class="chips"><a class="chip" href="${ROOT}zhinochi/">Жінкам</a><a class="chip" href="${ROOT}choloviche/">Чоловікам</a><a class="chip" href="${ROOT}lofery/">Лофери</a></div></div>`;
      foot.hidden = true; return;
    }
    const { m } = await getIndex();
    cart.forEach((x, i) => { x.key = i; });
    box.innerHTML = cart.map((x) => ciHtml(x, m.get(x.id), true)).join('');
    $('[data-cart-total]').textContent = money(cartTotal());
    foot.hidden = false;
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-rm],[data-inc],[data-dec]'); if (!t) return;
    const k = +(t.dataset.rm ?? t.dataset.inc ?? t.dataset.dec);
    if (t.dataset.rm != null) cart.splice(k, 1);
    else if (t.dataset.inc != null) cart[k].qty += 1;
    else { cart[k].qty -= 1; if (cart[k].qty < 1) cart.splice(k, 1); }
    saveCart(); renderCart(); renderSummary();
  });
  // quick add from cards
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-quick-add]'); if (!b) return;
    const { m } = await getIndex();
    const p = m.get(+b.dataset.quickAdd); if (!p) return;
    addToCart({ id: p.id, name: p.n, color: p.c, size: b.dataset.size, lining: p.l || '', price: p.v ? p.v[0].price : p.pr });
  });
  syncCartCount();

  /* ---------- search ---------- */
  const sInput = $('#search-q');
  if (sInput) {
    const out = $('[data-search-results]');
    const initial = out.innerHTML;
    let st;
    sInput.addEventListener('input', () => {
      clearTimeout(st);
      st = setTimeout(async () => {
        const q = sInput.value.trim().toLowerCase();
        if (q.length < 2) { out.innerHTML = initial; return; }
        const { list } = await getIndex();
        const toks = q.split(/\s+/).map((t) => t.replace(/[«»"]/g, '')).filter(Boolean).map((t) => (t.length > 4 ? t.slice(0, -1) : t));
        const res = list.filter((p) => toks.every((t) => p.q.includes(t)));
        out.innerHTML = res.length
          ? `<p class="eyebrow">Знайдено: ${res.length}</p><div class="sr-list">${res.slice(0, 8).map((p) => `<a class="sr-item" href="${ROOT}${p.u}">${p.im ? `<img src="${pImg(p)}" alt="" width="56" height="72" loading="lazy">` : '<span class="sr-ph"></span>'}<span><strong>${escH(p.n)}</strong><small>${escH([p.c, p.m].filter(Boolean).join(' · '))}</small></span><span class="price">${money(p.v ? p.v[0].price : p.pr)}</span></a>`).join('')}</div>${res.length > 8 ? `<a class="link sr-all" href="${ROOT}katalog/?q=${encodeURIComponent(q)}">Усі результати (${res.length}) ${icon('arrow')}</a>` : ''}`
          : `<p class="h3">Нічого не знайдено</p><p class="muted">Спробуйте інше слово — або напишіть менеджеру, ми підкажемо.</p>`;
        track('search', { search_term: q });
      }, 160);
    });
  }

  /* ---------- listing filters ---------- */
  const listing = $('[data-listing]');
  if (listing) initListing(listing);
  function initListing(root) {
    const grid = $('[data-grid]', root);
    const cards = $$('.card', grid);
    const consult = $('.grid-cta', grid);
    const panel = $('[data-filters]', root);
    const groupsBox = $('[data-filter-groups]', root);
    const params = new URLSearchParams(location.search);
    const state = { g: params.get('g') || '', cat: (params.get('cat') || '').split(',').filter(Boolean), size: (params.get('size') || '').split(',').filter(Boolean), color: (params.get('color') || '').split(',').filter(Boolean), mat: (params.get('mat') || '').split(',').filter(Boolean), min: params.get('min') || '', max: params.get('max') || '', sort: params.get('sort') || 'popular', q: params.get('q') || '' };
    const data = cards.map((c) => ({ el: c, price: +c.dataset.price, rank: +c.dataset.rank, g: c.dataset.g, cats: c.dataset.cats.split(' '), sizes: c.dataset.sizes ? c.dataset.sizes.split('|') : [], color: c.dataset.color, mat: c.dataset.mat, s: c.dataset.search }));
    const uniq = (a) => [...new Set(a)];
    const sizeOrder = (a, b) => { const na = parseFloat(a), nb = parseFloat(b); if (!isNaN(na) && !isNaN(nb)) return na - nb; if (!isNaN(na)) return -1; if (!isNaN(nb)) return 1; return a.localeCompare(b); };
    const allSizes = uniq(data.flatMap((d) => d.sizes)).sort(sizeOrder);
    const COLORS = { 'Чорний': '#1c1819', 'Коричневий': '#5a3a2c', 'Бежевий': '#cdb99c', 'Касторо': '#87766a', 'Сірий': '#8f8f91', 'Молочний': '#efe8dc', 'Синій': '#2a3756', 'Хакі': '#6a6848' };
    const allColors = Object.keys(COLORS).filter((c) => data.some((d) => d.color === c));
    const allMats = ['Замша', 'Шкіра', 'Велюр', 'Інше'].filter((m) => data.some((d) => d.mat === m));
    const catList = panel.dataset.catlist ? JSON.parse(panel.dataset.catlist) : null;
    const showGender = panel.dataset.gender === '1';
    const minP = Math.min(...data.map((d) => d.price)), maxP = Math.max(...data.map((d) => d.price));
    const grp = (key, title, body, open = true) => `<details class="fgroup" ${open ? 'open' : ''} data-g="${key}"><summary>${title}${icon('chevron')}</summary><div class="fgroup__body">${body}</div></details>`;
    const check = (name, val, label, extra = '') => `<label class="fcheck"><input type="checkbox" name="${name}" value="${escH(val)}">${extra || '<span class="box"></span>'}<span>${escH(label)}</span><span class="n" data-n="${name}:${escH(val)}"></span></label>`;
    let html = '';
    if (showGender) html += grp('g', 'Для кого', `<label class="fcheck"><input type="radio" name="g" value=""><span class="box"></span><span>Усі</span></label><label class="fcheck"><input type="radio" name="g" value="w"><span class="box"></span><span>Жінкам</span><span class="n" data-n="g:w"></span></label><label class="fcheck"><input type="radio" name="g" value="m"><span class="box"></span><span>Чоловікам</span><span class="n" data-n="g:m"></span></label>`);
    if (catList) html += grp('cat', 'Категорія', catList.map((c) => check('cat', c.slug, c.name)).join(''), !showGender);
    if (allSizes.length > 1) html += grp('size', 'Розмір', `<div class="fsizes">${allSizes.map((s) => `<label class="fsize"><input type="checkbox" name="size" value="${escH(s)}"><span>${escH(s)}</span></label>`).join('')}</div>`);
    if (allColors.length > 1) html += grp('color', 'Колір', allColors.map((c) => check('color', c, c, `<span class="dot" style="--c:${COLORS[c]}"></span>`)).join(''));
    if (allMats.length > 1) html += grp('mat', 'Матеріал верху', allMats.map((m) => check('mat', m, m)).join(''));
    if (maxP > minP) html += grp('price', 'Ціна, грн', `<div class="fprice"><label class="sr" for="f-min">Від</label><input id="f-min" name="min" inputmode="numeric" placeholder="від ${minP}"><span>—</span><label class="sr" for="f-max">До</label><input id="f-max" name="max" inputmode="numeric" placeholder="до ${maxP}"></div>`, false);
    groupsBox.innerHTML = html;
    // restore state to inputs
    $$('input', groupsBox).forEach((i) => {
      if (i.type === 'radio') i.checked = (state[i.name] || '') === i.value;
      else if (i.type === 'checkbox') i.checked = (state[i.name] || []).includes(i.value);
      else i.value = state[i.name] || '';
    });
    $('[data-sort]', root).value = state.sort;
    if (state.q) { const n = $('[data-q-note]'); if (n) n.textContent = `Результати пошуку «${state.q}»`; if (sInput) sInput.value = state.q; }

    const matches = (d, skip) => {
      if (state.q && !state.q.toLowerCase().split(/\s+/).map((t) => (t.length > 4 ? t.slice(0, -1) : t)).every((t) => d.s.includes(t))) return false;
      if (skip !== 'g' && state.g && d.g !== state.g) return false;
      if (skip !== 'cat' && state.cat.length && !state.cat.some((c) => d.cats.includes(c))) return false;
      if (skip !== 'size' && state.size.length && !state.size.some((s) => d.sizes.includes(s))) return false;
      if (skip !== 'color' && state.color.length && !state.color.includes(d.color)) return false;
      if (skip !== 'mat' && state.mat.length && !state.mat.includes(d.mat)) return false;
      if (state.min && d.price < +state.min) return false;
      if (state.max && d.price > +state.max) return false;
      return true;
    };
    const PAGE = 24;
    let limit = PAGE;
    const more = document.createElement('div');
    more.className = 'more';
    grid.after(more);
    more.addEventListener('click', (e) => { if (!e.target.closest('[data-more]')) return; limit += PAGE; apply(false, true); const firstNew = paint(); if (firstNew) $('a', firstNew).focus({ preventScroll: true }); });
    let paint = () => null;
    function apply(push = true, keepLimit = false) {
      if (!keepLimit) limit = PAGE;
      let n = 0;
      data.forEach((d) => { const ok = matches(d); d.el.classList.toggle('is-hidden', !ok); if (ok) n++; });
      // facet counts
      $$('[data-n]', groupsBox).forEach((el) => {
        const [k, v] = el.dataset.n.split(':');
        const c = data.filter((d) => matches(d, k) && (k === 'g' ? d.g === v : k === 'cat' ? d.cats.includes(v) : k === 'color' ? d.color === v : d.mat === v)).length;
        el.textContent = c; el.closest('.fcheck').classList.toggle('is-disabled', !c);
      });
      // sort
      const sorted = data.slice().sort((a, b) => (state.sort === 'price-asc' ? a.price - b.price : state.sort === 'price-desc' ? b.price - a.price : a.rank - b.rank));
      // consult tile closes the 2nd row on desktop; full-width after 3 rows on phones
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 2;
      const at = cols >= 3 ? 2 * cols - 2 : 5;
      const vis = sorted.filter((d) => !d.el.classList.contains('is-hidden'));
      sorted.forEach((d) => grid.appendChild(d.el));
      if (consult && vis[at]) vis[at].el.after(consult);
      let shown = 0, firstNew = null;
      sorted.forEach((d) => { if (d.el.classList.contains('is-hidden')) { d.el.classList.remove('is-paged'); return; } shown++; const paged = shown > limit; if (!paged && d.el.classList.contains('is-paged') && !firstNew) firstNew = d.el; d.el.classList.toggle('is-paged', paged); });
      paint = () => firstNew;
      const shownN = Math.min(n, limit);
      more.innerHTML = n > limit ? `<p class="more__meta">Показано ${shownN} з ${n}</p><div class="more__bar" aria-hidden="true"><span style="width:${Math.round((shownN / n) * 100)}%"></span></div><button class="btn btn--outline" type="button" data-more>Показати ще ${Math.min(PAGE, n - limit)}</button>` : '';
      if (consult) consult.classList.toggle('is-hidden', n < 8);
      $$('[data-count], [data-count2]', root).forEach((c) => { c.textContent = n; });
      const cw = $('[data-count-word]', root); if (cw) cw.textContent = plural(n, 'модель', 'моделі', 'моделей');
      $('[data-empty]', root).hidden = n > 0;
      // active chips
      const act = [];
      if (state.g) act.push(['g', state.g, state.g === 'w' ? 'Жінкам' : 'Чоловікам']);
      state.cat.forEach((v) => act.push(['cat', v, (catList.find((c) => c.slug === v) || {}).name || v]));
      state.size.forEach((v) => act.push(['size', v, 'Розмір ' + v]));
      state.color.forEach((v) => act.push(['color', v, v]));
      state.mat.forEach((v) => act.push(['mat', v, v]));
      if (state.min || state.max) act.push(['price', '', `${state.min || minP}–${state.max || maxP} грн`]);
      if (state.q) act.push(['q', '', `«${state.q}»`]);
      const box = $('[data-active-filters]', root);
      box.hidden = !act.length;
      box.innerHTML = act.map(([k, v, l]) => `<button type="button" data-rmf="${k}" data-v="${escH(v)}">${escH(l)} ${icon('close')}</button>`).join('') + (act.length > 1 ? '<button type="button" class="clear" data-reset>Скинути все</button>' : '');
      const fc = $('[data-fcount]', root); const cnt = act.length; fc.textContent = cnt; fc.hidden = !cnt;
      if (push) {
        const p = new URLSearchParams();
        if (state.q) p.set('q', state.q);
        ['g', 'min', 'max'].forEach((k) => state[k] && p.set(k, state[k]));
        ['cat', 'size', 'color', 'mat'].forEach((k) => state[k].length && p.set(k, state[k].join(',')));
        if (state.sort !== 'popular') p.set('sort', state.sort);
        history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
      }
    }
    groupsBox.addEventListener('change', (e) => {
      const i = e.target; const k = i.name;
      if (i.type === 'radio') state[k] = i.value;
      else if (i.type === 'checkbox') state[k] = $$(`input[name="${k}"]:checked`, groupsBox).map((x) => x.value);
      else state[k] = i.value.replace(/\D/g, '');
      apply(); track('filter', { filter: k });
    });
    $$('input[name=min], input[name=max]', groupsBox).forEach((i) => i.addEventListener('input', () => { clearTimeout(i._t); i._t = setTimeout(() => { state[i.name] = i.value.replace(/\D/g, ''); apply(); }, 400); }));
    $('[data-sort]', root).addEventListener('change', (e) => { state.sort = e.target.value; apply(); });
    root.addEventListener('click', (e) => {
      const r = e.target.closest('[data-rmf]');
      if (r) {
        const k = r.dataset.rmf, v = r.dataset.v;
        if (k === 'price') { state.min = state.max = ''; } else if (k === 'g' || k === 'q') state[k] = '';
        else state[k] = state[k].filter((x) => x !== v);
        syncInputs(); apply(); return;
      }
      if (e.target.closest('[data-reset]')) { Object.assign(state, { g: '', cat: [], size: [], color: [], mat: [], min: '', max: '', q: '' }); syncInputs(); apply(); }
    });
    function syncInputs() {
      $$('input', groupsBox).forEach((i) => {
        if (i.type === 'radio') i.checked = (state[i.name] || '') === i.value;
        else if (i.type === 'checkbox') i.checked = state[i.name].includes(i.value);
        else i.value = state[i.name] || '';
      });
    }
    apply(false);
    let rw = innerWidth;
    addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 80) { rw = innerWidth; apply(false, true); } });
  }

  /* ---------- product page ---------- */
  const pdp = $('[data-pdp]');
  if (pdp) initPdp();
  function initPdp() {
    const data = JSON.parse($('#pdp-data').textContent);
    const form = $('[data-buy]');
    const outs = $$('[data-price-out], [data-price-out2]');
    const priceNow = () => { const r = $('input[name=lining]:checked', form) || $('input[name=lining]', form); return r && r.dataset.price ? +r.dataset.price : data.price; };
    track('view_item', { ecommerce: { currency: 'UAH', value: data.price, items: [{ item_id: data.id, item_name: data.name, price: data.price, item_category: data.cat }] } });
    form.addEventListener('change', (e) => {
      if (e.target.name === 'lining') { const l = $('[data-lining-label]'); if (l) l.textContent = e.target.value; outs.forEach((o) => { o.textContent = money(priceNow()); }); }
      if (e.target.name === 'size') { const l = $('[data-size-label]'); if (l) l.textContent = e.target.value; const g = $('[data-size-group]'); g.classList.remove('is-error'); $('[data-size-err]').hidden = true; }
    });
    const sel = () => {
      const s = $('input[name=size]:checked', form);
      const sizeNeeded = !!$('input[name=size]', form);
      if (sizeNeeded && !s) {
        const g = $('[data-size-group]'); g.classList.remove('is-error'); void g.offsetWidth; g.classList.add('is-error'); $('[data-size-err]').hidden = false;
        g.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return null;
      }
      const l = $('input[name=lining]:checked', form) || $('input[name=lining]', form);
      return { id: data.id, name: data.model, color: data.color, size: s ? s.value : '', lining: l ? l.value : '', price: priceNow() };
    };
    form.addEventListener('submit', (e) => { e.preventDefault(); const it = sel(); if (it) addToCart(it); });
    let quickItem = null;
    $('[data-quick-buy]').addEventListener('click', (e) => {
      const it = sel(); if (!it) return;
      quickItem = it;
      $('[data-qo-item]').innerHTML = `${data.img ? `<img src="${ROOT + data.img}" alt="" width="64" height="84">` : ''}<div><strong>${escH(data.model)}</strong><span>${escH([data.color, it.size && 'розмір ' + it.size, it.lining].filter(Boolean).join(' · '))}</span><br><span><b>${money(it.price)}</b></span></div>`;
      $('#quick').dataset.item = JSON.stringify({ ...it, sku: data.sku, url: location.href });
      openLayer('quick', e.currentTarget);
      track('quick_order_open', { item_id: data.id });
    });
    // sticky buy bar
    const bar = $('[data-buybar]');
    const cta = $('.pdp__cta');
    if (bar && 'IntersectionObserver' in window && matchMedia('(max-width: 999px)').matches) {
      new IntersectionObserver(([e]) => { const show = !e.isIntersecting && e.boundingClientRect.top < 0; bar.hidden = !show; document.body.classList.toggle('has-buybar', show); }).observe(cta);
      $('[data-buybar-go]').addEventListener('click', () => { const it = sel(); if (it) addToCart(it); });
    }
    // gallery
    const gal = $('[data-gallery]');
    const imgs = $$('.gallery__zoom img', gal);
    const ci = $('[data-gal-i]');
    if (ci) gal.addEventListener('scroll', () => { ci.textContent = Math.round(gal.scrollLeft / gal.clientWidth) + 1; }, { passive: true });
    const lb = $('#lightbox'), lbImg = $('[data-lb-img]');
    let cur = 0;
    const show = (i) => { cur = (i + imgs.length) % imgs.length; lbImg.src = imgs[cur].currentSrc.replace('-480.webp', '-960.webp'); lbImg.alt = imgs[cur].alt; };
    $$('[data-zoom]', gal).forEach((b) => b.addEventListener('click', () => { show(+b.dataset.zoom); openLayer('lightbox', b); }));
    if (lb) {
      $('[data-lb-prev]', lb).addEventListener('click', () => show(cur - 1));
      $('[data-lb-next]', lb).addEventListener('click', () => show(cur + 1));
      lb.addEventListener('click', (e) => { if (e.target === lb) closeLayer(lb); });
      document.addEventListener('keydown', (e) => { if (lb.hidden) return; if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
      let sx = 0; lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
      if (imgs.length < 2) { $('[data-lb-prev]', lb).hidden = true; $('[data-lb-next]', lb).hidden = true; }
    }
    // recently viewed
    const rv = store.get('kohani_viewed', []).filter((x) => x !== data.id); rv.unshift(data.id); store.set('kohani_viewed', rv.slice(0, 12));
  }

  /* ---------- favorites page ---------- */
  async function renderFavorites() {
    const box = $('[data-favorites]'); if (!box) return;
    const { m } = await getIndex();
    const items = wish.map((id) => m.get(id)).filter(Boolean);
    $('[data-fav-empty]').hidden = !!items.length;
    $('[data-fav-count]').textContent = items.length ? `${items.length} ${plural(items.length, 'модель', 'моделі', 'моделей')}` : '';
    box.innerHTML = items.map((p) => `<article class="card"><div class="card__media"><a href="${ROOT + p.u}">${p.im ? `<img class="card__img" src="${pImg(p)}" srcset="${pImg(p)} 480w, ${pImg(p, 960)} 960w" sizes="(min-width:1200px) 22vw, 45vw" alt="${escH(p.n)}" loading="lazy" width="480" height="640">` : `<span class="card__ph">${icon('clover')}</span>`}</a><button class="card__wish" type="button" data-wish="${p.id}" aria-pressed="true" aria-label="Прибрати з бажань">${icon('heart')}</button></div><div class="card__body"><h3 class="card__title"><a href="${ROOT + p.u}">${escH(p.n)}</a></h3><p class="card__meta">${escH([p.c, p.m].filter(Boolean).join(' · '))}</p><div class="card__row"><span class="price">${money(p.v ? p.v[0].price : p.pr)}</span></div></div></article>`).join('');
  }
  renderFavorites();

  /* ---------- checkout ---------- */
  const co = $('[data-checkout]');
  async function renderSummary() {
    if (!co) return;
    co.classList.toggle('is-empty', !cart.length);
    $('[data-checkout-empty]').hidden = !!cart.length;
    if (!cart.length) return;
    const { m } = await getIndex();
    cart.forEach((x, i) => { x.key = i; });
    $('[data-summary-items]').innerHTML = cart.map((x) => ciHtml(x, m.get(x.id), true)).join('');
    $('[data-summary-total]').textContent = money(cartTotal());
  }
  if (co) {
    renderSummary();
    if (cart.length) track('begin_checkout', { ecommerce: { currency: 'UAH', value: cartTotal() } });
    co.addEventListener('change', (e) => {
      if (e.target.name !== 'delivery') return;
      const intl = e.target.dataset.ship === 'intl';
      $('[data-ship-ua]').hidden = intl; $('[data-ship-intl]').hidden = !intl;
      $('[data-pay-ua]').hidden = intl; $('[data-pay-intl]').hidden = !intl;
      $$('[data-ship-ua] input').forEach((i) => { i.required = !intl; });
      $$('[data-ship-intl] input').forEach((i) => { i.required = intl; });
    });
  }

  /* ---------- lead forms ---------- */
  const phoneOk = (v) => v.replace(/\D/g, '').length >= 10;
  function setErr(field, msg) {
    field.classList.toggle('is-invalid', !!msg);
    let e = $('.field__err', field);
    if (msg) { if (!e) { e = document.createElement('p'); e.className = 'field__err'; field.appendChild(e); } e.textContent = msg; const inp = $('input,textarea,select', field); inp.setAttribute('aria-invalid', 'true'); if (!inp.getAttribute('aria-describedby')) { e.id = inp.id + '-err'; inp.setAttribute('aria-describedby', e.id); } }
    else if (e) { e.remove(); $('input,textarea,select', field)?.removeAttribute('aria-invalid'); }
  }
  function validate(form) {
    let first = null;
    $$('input,textarea,select', form).forEach((i) => {
      const f = i.closest('.field'); if (!f || i.closest('[hidden]')) return;
      let msg = '';
      const v = i.value.trim();
      if (i.required && !v) msg = 'Заповніть це поле';
      else if (i.type === 'tel' && v && !phoneOk(v)) msg = 'Вкажіть номер повністю, напр. 099 100 00 88';
      else if (i.type === 'email' && v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'Перевірте адресу е-пошти';
      setErr(f, msg); if (msg && !first) first = i;
    });
    const rating = $('.rating', form);
    if (rating && !$('input:checked', rating)) { if (!first) first = $('input', rating); rating.classList.add('is-invalid'); toast('Оцініть, будь ласка, магазин зірками'); }
    if (first) first.focus();
    return !first;
  }
  document.addEventListener('input', (e) => { const f = e.target.closest('.field.is-invalid'); if (f) setErr(f, ''); });
  document.addEventListener('blur', (e) => {
    const i = e.target; if (!i.matches || !i.matches('input[type=tel]')) return;
    const d = i.value.replace(/\D/g, '');
    if (d.length === 10 && d[0] === '0') i.value = `+38 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8)}`;
    else if (d.length === 12 && d.startsWith('380')) i.value = `+38 (${d.slice(2, 5)}) ${d.slice(5, 8)}-${d.slice(8, 10)}-${d.slice(10)}`;
  }, true);

  const LEAD_TITLES = { order: 'Замовлення', quick_order: 'Замовлення в 1 клік', callback: 'Зворотний дзвінок', size_consult: 'Консультація з розміру', review: 'Відгук' };
  const FIELD_LABELS = { name: 'Ім’я', phone: 'Телефон', email: 'Е-пошта', channel: 'Зв’язок', message: 'Повідомлення', foot_length_mm: 'Довжина стопи, мм', model: 'Модель', product: 'Товар', delivery: 'Доставка', city: 'Місто', np_branch: 'Відділення НП', country: 'Країна', address: 'Адреса', payment: 'Оплата', payment_intl: 'Оплата', comment: 'Коментар', rating: 'Оцінка' };
  function leadText(type, d) {
    const lines = [`KOHANI — ${LEAD_TITLES[type] || type}`];
    Object.entries(d.fields).forEach(([k, v]) => { if (v) lines.push(`${FIELD_LABELS[k] || k}: ${v}`); });
    if (d.items && d.items.length) {
      lines.push('', 'Товари:');
      d.items.forEach((x) => lines.push(`• ${x.name}${x.color ? ', ' + x.color : ''}${x.size ? ', розмір ' + x.size : ''}${x.lining ? ', підклад: ' + x.lining : ''} × ${x.qty || 1} — ${money(x.price * (x.qty || 1))}${x.sku ? ' (арт. ' + x.sku + ')' : ''}`));
      lines.push(`Разом: ${money(d.total)}`);
    }
    lines.push('', `Сторінка: ${d.page}`);
    return lines.join('\n');
  }
  async function sendLead(type, payload) {
    const all = store.get('kohani_leads', []); all.unshift({ type, ...payload }); store.set('kohani_leads', all.slice(0, 20));
    if (!CFG.formEndpoint) return false;
    try {
      const body = JSON.stringify({ type, title: LEAD_TITLES[type], text: leadText(type, payload), ...payload });
      if (CFG.formNoCors) { await fetch(CFG.formEndpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }); return true; }
      const r = await fetch(CFG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body });
      return r.ok;
    } catch (e) { return false; }
  }
  function successHtml(type, sent, text) {
    const head = type === 'order' || type === 'quick_order' ? 'Дякуємо за замовлення!' : type === 'review' ? 'Дякуємо за відгук!' : 'Дякуємо! Заявку прийнято';
    const sub = type === 'review' ? 'Ми опублікуємо його після перевірки.' : 'Менеджер KOHANI зв’яжеться з вами найближчим часом — щодня з 8:00 до 22:00.';
    if (sent) return `<div class="form-success" role="status"><span class="form-success__icon">${icon('check')}</span><p class="h3">${head}</p><p>${sub}</p></div>`;
    const mail = `mailto:${CFG.email}?subject=${encodeURIComponent('KOHANI: ' + (LEAD_TITLES[type] || 'заявка'))}&body=${encodeURIComponent(text)}`;
    return `<div class="form-success" role="status"><span class="form-success__icon">${icon('check')}</span><p class="h3">${head.replace('Дякуємо! ', '')}</p>
      <p>Залишився один крок — надішліть заявку менеджеру зручним способом. Текст уже скопійовано, просто вставте його в чат.</p>
      <div class="messengers messengers--labels"><a class="msg" href="${CFG.telegram}" target="_blank" rel="noopener">${icon('telegram')}<span>Telegram</span></a><a class="msg" href="${CFG.viber}">${icon('viber')}<span>Viber</span></a><a class="msg" href="${mail}">${icon('mail')}<span>E-mail</span></a></div>
      <p class="small muted">Або зателефонуйте: <a href="tel:${CFG.phone}">${CFG.phoneHuman}</a></p></div>`;
  }
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[data-lead]'); if (!form) return;
    e.preventDefault();
    if (!validate(form)) return;
    const type = form.dataset.lead;
    const fd = new FormData(form);
    const fields = {};
    fd.forEach((v, k) => { if (form.querySelector(`[name="${k}"]`)?.closest('[hidden]')) return; fields[k] = String(v).trim(); });
    let items = null, total = 0;
    if (type === 'order') {
      if (!cart.length) { toast('Кошик порожній'); return; }
      const { m } = await getIndex();
      items = cart.map((x) => ({ id: x.id, name: x.name, color: x.color, size: x.size, lining: x.lining, qty: x.qty, price: x.price, sku: (m.get(x.id) || {}).sku, url: m.get(x.id) ? new URL(ROOT + m.get(x.id).u, location.href).href : '' }));
      total = cartTotal();
    }
    if (type === 'quick_order') { const it = JSON.parse($('#quick').dataset.item || '{}'); items = [{ ...it, qty: 1 }]; total = it.price || 0; }
    if (type === 'size_consult' && $('#pdp-data')) { const d = JSON.parse($('#pdp-data').textContent); fields.product = fields.product || `${d.name} (арт. ${d.sku})`; }
    const payload = { fields, items, total, page: location.href, utm: getUtm(), ts: new Date().toISOString() };
    const btn = $('[type=submit]', form); btn.classList.add('is-loading'); const bt = btn.textContent; btn.textContent = 'Надсилаємо…';
    const sent = await sendLead(type, payload);
    const text = leadText(type, payload);
    if (!sent && navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    const ev = type === 'order' || type === 'quick_order' ? 'purchase' : 'generate_lead';
    track(ev, { lead_type: type, ecommerce: items ? { currency: 'UAH', value: total, transaction_id: 'K' + Date.now().toString(36), items: items.map((x) => ({ item_id: x.id, item_name: x.name, price: x.price, quantity: x.qty || 1 })) } : undefined });
    btn.classList.remove('is-loading'); btn.textContent = bt;
    const wrap = document.createElement('div'); wrap.innerHTML = successHtml(type, sent, text);
    form.replaceWith(wrap.firstElementChild);
    if (type === 'order') { cart = []; saveCart(); $$('.summary [data-rm], .summary .qty').forEach((x) => x.remove()); }
  });
})();
