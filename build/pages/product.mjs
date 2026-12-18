import { SITE, esc, money, icon, rel, productImg, cap } from '../util.mjs';
import { page, breadcrumbs } from '../layout.mjs';
import { trustList, rail, sizeChartModal, sizeConsultModal, sectionHead } from '../components.mjs';

const FOOTWEAR_W = new Set(['lofery', 'lofery/marsala', 'lofery/loretto', 'lofery/lora', 'lofery/lora-sabo', 'liuso', 'iva', 'cherevyky', 'choboty', 'kozaky', 'uhhi', 'kedy', 'tufli', 'bosonizhky', 'tapky']);

export function productPage(ctx, p) {
  const path = p.path;
  const R = rel(path, '/');
  const cat = ctx.catBySlug[p.cat];
  const parent = cat.parent ? ctx.catBySlug[cat.parent] : null;
  const g = cat.gender === 'w' ? { name: 'Жінкам', url: '/zhinochi/' } : { name: 'Чоловікам', url: '/choloviche/' };
  const crumbs = [g];
  if (parent) crumbs.push({ name: parent.name, url: `/${parent.slug}/` });
  crumbs.push({ name: cat.name, url: `/${cat.slug}/` }, { name: p.model, url: path });
  const bc = breadcrumbs(path, crumbs);
  const isClothes = cat.slug === 'odiah' || cat.parent === 'odiah';
  const hasChart = FOOTWEAR_W.has(cat.slug);
  const alt = (i) => `${p.model}${p.color ? ', колір ' + p.color : ''}${p.material ? ', ' + p.material : ''} — фото ${i + 1}`;

  const gallery = p.imgs.length
    ? p.imgs.map((m, i) => `<figure class="gallery__item"><button type="button" class="gallery__zoom" data-zoom="${i}" aria-label="Збільшити фото ${i + 1}">
        <img src="${productImg(R, p.id, i, 960)}" srcset="${productImg(R, p.id, i, 480)} 480w, ${productImg(R, p.id, i, 960)} 960w" sizes="(min-width: 1000px) 30vw, 100vw" width="${m.w}" height="${m.h}" alt="${esc(alt(i))}"${i === 0 ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}></button></figure>`).join('')
    : `<figure class="gallery__item gallery__item--ph">${icon('clover')}<figcaption>Фото цієї моделі надішле менеджер — напишіть нам у Telegram або Viber.</figcaption></figure>`;

  const sibs = [p, ...p.siblings.map((id) => ctx.byId[id])].filter(Boolean);
  const colors = sibs.length > 1 ? `<div class="opt">
    <p class="opt__label">Колір: <strong>${esc(cap(p.color || '—'))}</strong>${p.material ? ` · ${esc(p.material)}` : ''}</p>
    <div class="colors">${sibs.map((s) => `<a class="color${s.id === p.id ? ' is-on' : ''}" href="${rel(path, s.path)}" title="${esc(cap(s.color || ''))}${s.material ? ', ' + esc(s.material) : ''}"${s.id === p.id ? ' aria-current="true"' : ''}>${s.imgs.length ? `<img src="${productImg(R, s.id, 0, 480)}" alt="${esc(s.model)}, ${esc(s.color || '')}" width="72" height="96" loading="lazy">` : `<span style="--c:${s.colorHex || '#ccc'}"></span>`}</a>`).join('')}</div>
  </div>` : `<p class="opt__label">Колір: <strong>${esc(cap(p.color || 'уточнюйте в менеджера'))}</strong>${p.material ? ` · ${esc(p.material)}` : ''}</p>`;

  const base = p.variants[0]?.price ?? p.price;
  const lining = p.variants.length > 1
    ? `<fieldset class="opt"><legend class="opt__label">Підклад: <strong data-lining-label>${esc(p.variants[0].lining)}</strong></legend>
      <div class="chips-select">${p.variants.map((v, i) => `<label class="pill"><input type="radio" name="lining" value="${esc(v.lining)}" data-price="${v.price}"${i === 0 ? ' checked' : ''}><span>${esc(v.lining)}${v.price !== base ? ` <small>${v.price > base ? '+' : '−'}${money(Math.abs(v.price - base))}</small>` : ''}</span></label>`).join('')}</div></fieldset>`
    : p.variants.length === 1 ? `<p class="opt__label">Підклад: <strong>${esc(p.variants[0].lining)}</strong><input type="hidden" name="lining" value="${esc(p.variants[0].lining)}"></p>` : '';

  const sizes = p.sizes.length
    ? `<fieldset class="opt" data-size-group>
      <div class="opt__head"><legend class="opt__label">Розмір${p.sizes.length === 1 ? `: <strong>${esc(p.sizes[0])}</strong>` : ': <strong data-size-label>оберіть</strong>'}</legend>
      ${hasChart ? `<button type="button" class="link-btn" data-open="size-chart">${icon('ruler')} Таблиця розмірів</button>` : `<button type="button" class="link-btn" data-open="size-consult">${icon('ruler')} Допомога з розміром</button>`}</div>
      <div class="sizes">${p.sizes.map((s) => `<label class="size"><input type="radio" name="size" value="${esc(s)}"${p.sizes.length === 1 ? ' checked' : ''} required><span>${esc(s)}</span></label>`).join('')}</div>
      <p class="opt__err" data-size-err hidden>Оберіть розмір, щоб продовжити</p>
    </fieldset>`
    : `<p class="opt__label">Розмір: <strong>уточнюйте в менеджера</strong></p>`;

  const feats = p.features.length ? `<dl class="specs">${p.features.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}<div><dt>Артикул</dt><dd>${esc(p.sku)}</dd></div><div><dt>Виробництво</dt><dd>KOHANI, Харків, Україна</dd></div></dl>` : `<dl class="specs"><div><dt>Артикул</dt><dd>${esc(p.sku || '—')}</dd></div><div><dt>Виробництво</dt><dd>KOHANI, Харків, Україна</dd></div></dl>`;

  const sameCat = ctx.products.filter((x) => x.id !== p.id && !p.siblings.includes(x.id) && x.imgs.length && (x.cat === p.cat || (cat.parent && ctx.catBySlug[x.cat].parent === cat.parent)));
  const more = (sameCat.length >= 4 ? sameCat : sameCat.concat(ctx.products.filter((x) => x.gender === p.gender && x.id !== p.id && x.imgs.length && !sameCat.includes(x) && !p.siblings.includes(x.id)))).slice(0, 10);
  const sibList = p.siblings.map((id) => ctx.byId[id]).filter((x) => x && x.imgs.length);

  const data = { id: p.id, name: p.name, model: p.model, color: p.color, price: base, sku: p.sku, path: p.path, img: p.imgs.length ? `img/p/${p.id}-0-480.webp` : '', cat: cat.name };

  const body = `
<div class="container">${bc.html}</div>
<div class="container pdp" data-pdp>
  <div class="pdp__gallery">
    <div class="gallery" data-gallery>${gallery}</div>
    ${p.imgs.length > 1 ? `<p class="gallery__count" aria-hidden="true"><span data-gal-i>1</span> / ${p.imgs.length}</p>` : ''}
  </div>
  <div class="pdp__info">
    <form class="pdp__form" data-buy novalidate>
      <p class="eyebrow">${esc(cat.name)}${p.sku ? ` · Арт. ${esc(p.sku)}` : ''}</p>
      <h1 class="pdp__title">${esc(p.model)}<span>${esc([p.color, p.material].filter(Boolean).join(', '))}</span></h1>
      <div class="pdp__price-row">
        <p class="pdp__price">${p.oldPrice ? `<s>${money(p.oldPrice)}</s> ` : ''}<span data-price-out>${money(base)}</span></p>
        <p class="stock"><span class="stock__dot"></span>${esc(p.avail)}</p>
      </div>
      ${p.small ? `<p class="note">${icon('ruler')}<span><strong>Маломірна модель.</strong> Звіртеся з таблицею для маломірних моделей або запитайте менеджера.</span></p>` : ''}
      ${colors}
      ${lining}
      ${sizes}
      <div class="pdp__cta">
        <button class="btn btn--primary btn--lg pdp__add" type="submit" data-track="add_to_cart">${icon('bag')} Додати в кошик</button>
        <button class="btn btn--outline btn--lg pdp__wish" type="button" data-wish="${p.id}" aria-pressed="false" aria-label="Додати в бажання">${icon('heart')}</button>
      </div>
      <button class="btn btn--outline btn--block btn--lg" type="button" data-quick-buy>Купити в 1 клік</button>
      <p class="pdp__help">${icon('chat')} <span>Питання про посадку? <a href="${SITE.telegram}" target="_blank" rel="noopener" data-track="telegram">Telegram</a> · <a href="${SITE.viber}" data-track="viber">Viber</a> · <a href="tel:${SITE.phone}" data-track="phone">${SITE.phoneHuman}</a></span></p>
    </form>
    ${trustList()}
    <div class="acc">
      ${p.desc ? `<details class="acc__item" open><summary>Опис ${icon('plus')}</summary><div class="acc__body prose">${p.desc}</div></details>` : ''}
      <details class="acc__item"${p.desc ? '' : ' open'}><summary>Характеристики ${icon('plus')}</summary><div class="acc__body">${feats}</div></details>
      <details class="acc__item"><summary>Доставка та оплата ${icon('plus')}</summary><div class="acc__body prose">
        <p><strong>По Україні:</strong> Нова Пошта, відправка протягом 3 робочих днів, доставка 2–3 дні. Вартість — за тарифами перевізника. Безкоштовне зберігання у відділенні — 5 календарних днів.</p>
        <p><strong>За кордон:</strong> Нова Пошта, орієнтовно 5–7 днів, вартість — за тарифами перевізника.</p>
        <p><strong>Оплата:</strong> повна оплата на рахунок без комісії або накладений платіж (комісія Нової Пошти 20 грн + 2%). Міжнародні замовлення — 100% передоплата через Hutko або PayPal.</p>
        <p><a href="${R}oplata-i-dostavka/">Детальніше про доставку й оплату</a></p></div></details>
      <details class="acc__item"><summary>Обмін та повернення ${icon('plus')}</summary><div class="acc__body prose">
        <p>Обмін або повернення можливі протягом 14 календарних днів з дати отримання, якщо взуття не було у використанні та збережено товарний вигляд, ярлики й розрахунковий документ.</p>
        <p>Перед відправленням зв’яжіться з менеджером KOHANI для отримання реквізитів. <a href="${R}obmin-ta-povernennya/">Умови обміну та повернення</a></p></div></details>
    </div>
  </div>
</div>
<script type="application/json" id="pdp-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
${sibList.length ? `<section class="section section--tight"><div class="container">${sectionHead({ eyebrow: 'Ця модель', title: 'В інших кольорах і матеріалах' })}${rail(ctx, sibList, path, 'Інші кольори')}</div></section>` : ''}
${more.length ? `<section class="section section--tight"><div class="container">${sectionHead({ eyebrow: 'Схожі моделі', title: 'Вам також може сподобатися', link: rel(path, `/${cat.slug}/`), linkText: cat.name })}${rail(ctx, more, path, 'Схожі моделі')}</div></section>` : ''}
<div class="buybar" data-buybar hidden>
  <div class="buybar__info"><strong>${esc(p.model)}</strong><span data-price-out2>${money(base)}</span></div>
  <button class="btn btn--primary" type="button" data-buybar-go>Купити</button>
</div>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Фото товару" hidden>
  <button class="icon-btn lightbox__close" type="button" data-close aria-label="Закрити">${icon('close')}</button>
  <button class="icon-btn lightbox__prev" type="button" data-lb-prev aria-label="Попереднє фото">${icon('arrow-l')}</button>
  <img data-lb-img alt="">
  <button class="icon-btn lightbox__next" type="button" data-lb-next aria-label="Наступне фото">${icon('arrow')}</button>
</div>
${hasChart ? sizeChartModal(path) : ''}
${sizeConsultModal(path)}`;

  const prices = p.variants.length ? p.variants.map((v) => v.price) : [p.price];
  const offers = prices.length > 1 && Math.min(...prices) !== Math.max(...prices)
    ? { '@type': 'AggregateOffer', priceCurrency: 'UAH', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, availability: 'https://schema.org/InStock' }
    : { '@type': 'Offer', priceCurrency: 'UAH', price: base, availability: 'https://schema.org/InStock', url: SITE.url + p.path, itemCondition: 'https://schema.org/NewCondition' };
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.sku, brand: { '@type': 'Brand', name: 'KOHANI' }, category: cat.name, color: p.color || undefined, material: p.material || undefined,
    image: p.imgs.slice(0, 4).map((_, i) => `${SITE.url}/img/p/${p.id}-${i}-960.webp`), description: (p.desc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300) || p.name, offers };

  const fullName = p.qual ? `${p.name}, ${p.qual}` : p.name;
  const tTitle = `${fullName} — купити | KOHANI`;
  const tDesc = `${fullName} — ${money(base).replace(/\u202f|\u00a0/g, ' ')}. Власне виробництво KOHANI у Харкові. ${p.sizes.length ? 'Розміри ' + p.sizes[0] + '–' + p.sizes[p.sizes.length - 1] + '. ' : ''}Доставка Новою Поштою, обмін 14 днів.`;
  return page({ ...ctx, active: cat.gender }, { path, title: tTitle, description: tDesc, type: 'product', image: p.imgs.length ? `img/p/${p.id}-0-960.webp` : null, jsonld: [bc.ld, ld], bodyClass: 'is-pdp' }, body);
}
