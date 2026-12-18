import { SITE, esc, money, icon, imgTag, rel, models, cap } from './util.mjs';

export function swatches(ctx, p, R, max = 4) {
  const sib = [p.id, ...p.siblings].map((id) => ctx.byId[id]).filter((x) => x && x.colorHex);
  if (sib.length < 2) return '';
  const shown = sib.slice(0, max);
  return `<span class="swatches" aria-label="${sib.length} кольори">${shown.map((s) => `<span class="sw${s.id === p.id ? ' is-on' : ''}" style="--c:${s.colorHex}" title="${esc(cap(s.color))}"></span>`).join('')}${sib.length > max ? `<span class="sw-more">+${sib.length - max}</span>` : ''}</span>`;
}

export function card(ctx, p, path, { lazy = true, rail = false } = {}) {
  const R = rel(path, '/');
  const url = rel(path, p.path);
  const cats = [p.cat, ctx.catBySlug[p.cat].parent].filter(Boolean).join(' ');
  const sale = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const alt = `${p.model}${p.color ? ', ' + p.color : ''} — фото`;
  const media = p.imgs.length
    ? imgTag(R, p, 0, { cls: 'card__img', lazy, alt }) + (p.imgs[1] ? imgTag(R, p, 1, { cls: 'card__img card__img--alt', lazy: true, alt: '' }) : '')
    : `<span class="card__ph">${icon('clover')}<span>Фото — на запит у менеджера</span></span>`;
  const sizes = p.sizes.length ? `<div class="card__quick" aria-label="Швидко додати в кошик"><span>Додати розмір</span><div>${p.sizes.map((s) => `<button type="button" data-quick-add="${p.id}" data-size="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>` : '';
  const meta = [p.color, p.material].filter(Boolean).join(' · ');
  return `<article class="card${rail ? ' card--rail' : ''}" data-id="${p.id}" data-price="${p.price}" data-rank="${p.rank}" data-g="${p.gender}" data-cats="${cats}" data-sizes="${esc(p.sizes.join('|'))}" data-color="${esc(p.colorFamily || '')}" data-mat="${esc(p.materialFamily || '')}" data-search="${esc((p.name + ' ' + ctx.catBySlug[p.cat].name + ' ' + p.sku).toLowerCase())}">
  <div class="card__media">
    <a href="${url}" tabindex="-1" aria-hidden="true">${media}</a>
    <div class="card__badges">${p.small ? '<span class="badge">Маломірна модель</span>' : ''}${sale ? `<span class="badge badge--sale">−${sale}%</span>` : ''}</div>
    <button class="card__wish" type="button" data-wish="${p.id}" aria-pressed="false" aria-label="Додати в бажання: ${esc(p.model)}">${icon('heart')}</button>
    ${sizes}
  </div>
  <div class="card__body">
    <h3 class="card__title"><a href="${url}">${esc(p.model)}</a></h3>
    <p class="card__meta">${esc(meta)}</p>
    <div class="card__row"><span class="price">${p.oldPrice ? `<s>${money(p.oldPrice)}</s> ` : ''}${money(p.price)}</span>${swatches(ctx, p, R)}</div>
  </div>
</article>`;
}

export function consultCard(path) {
  return `<aside class="grid-cta" aria-label="Допомога з розміром">
  ${icon('clover', 'grid-cta__mark')}
  <p class="eyebrow">Не впевнені з розміром?</p>
  <p class="grid-cta__t">Підкажемо розмір за довжиною вашої стопи</p>
  <button class="btn btn--primary" type="button" data-open="size-consult">Отримати консультацію</button>
  <a class="link" href="${rel(path, '/yak-pravylno-robyty-zamiry-stopy/')}">Як виміряти стопу ${icon('arrow')}</a>
</aside>`;
}

export function productGrid(ctx, list, path, { gender = true, cats = null, title = '' } = {}) {
  const cards = list.map((p, i) => card(ctx, p, path, { lazy: i > 3 })).join('\n');
  return `<div class="listing" data-listing>
  <div class="listing__bar">
    <button class="btn btn--outline btn--sm listing__filter-btn" type="button" data-open="filters">${icon('filter')} Фільтри <span class="fcount" data-fcount hidden></span></button>
    <p class="listing__count" aria-live="polite"><span data-count>${list.length}</span> <span data-count-word>${models(list.length).split(' ')[1]}</span></p>
    <label class="sort"><span class="sr">Сортування</span><select data-sort>
      <option value="popular">Спочатку популярні</option>
      <option value="price-asc">Ціна: від дешевших</option>
      <option value="price-desc">Ціна: від дорожчих</option>
    </select>${icon('chevron')}</label>
  </div>
  <div class="listing__active" data-active-filters hidden></div>
  <div class="listing__layout">
    <aside class="filters" id="filters" data-filters data-gender="${gender ? 1 : 0}" ${cats ? `data-catlist='${esc(JSON.stringify(cats))}'` : ''} aria-label="Фільтри">
      <div class="filters__head"><p class="h4">Фільтри</p><button class="icon-btn" type="button" data-close aria-label="Закрити фільтри">${icon('close')}</button></div>
      <div class="filters__body" data-filter-groups></div>
      <div class="filters__foot"><button class="btn btn--outline" type="button" data-reset>Скинути</button><button class="btn btn--primary" type="button" data-close>Показати <span data-count2>${list.length}</span></button></div>
    </aside>
    <div class="grid" data-grid>
${cards}
    </div>
  </div>
  <div class="empty" data-empty hidden>
    ${icon('clover', 'empty__mark')}
    <p class="h3">За цими фільтрами нічого не знайдено</p>
    <p class="muted">Спробуйте змінити розмір чи колір — або напишіть нам, і ми підкажемо схожу модель.</p>
    <button class="btn btn--outline" type="button" data-reset>Скинути фільтри</button>
  </div>
</div>`;
}

export function catTile(ctx, slug, path, { big = false, label } = {}) {
  const c = ctx.catBySlug[slug];
  const R = rel(path, '/');
  const n = ctx.countCat(slug);
  return `<a class="tile${big ? ' tile--big' : ''}" href="${R}${slug}/">
  <img src="${R}img/c/${c.img}-480.webp" srcset="${R}img/c/${c.img}-480.webp 480w, ${R}img/c/${c.img}-800.webp 800w" sizes="${big ? '(min-width: 900px) 40vw, 90vw' : '(min-width: 900px) 20vw, 45vw'}" alt="" loading="lazy" decoding="async" width="480" height="640">
  <span class="tile__label"><span class="tile__name">${esc(label || c.short)}</span><span class="tile__count">${models(n)}</span></span>
  <span class="tile__arrow">${icon('arrow')}</span>
</a>`;
}

export function trustList() {
  return `<ul class="trust">
  <li>${icon('clover')}<span><strong>Власне виробництво</strong>Харків, Україна — від колодки до готової пари</span></li>
  <li>${icon('truck')}<span><strong>Відправка протягом 3 робочих днів</strong>Нова Пошта, доставка 2–3 дні</span></li>
  <li>${icon('card')}<span><strong>Оплата при отриманні</strong>або на рахунок без комісії</span></li>
  <li>${icon('return')}<span><strong>Обмін і повернення — 14 днів</strong>якщо пару не носили</span></li>
</ul>`;
}

export const FAQ = [
  ['Скільки триває доставка?', 'Відправляємо замовлення Новою Поштою протягом 3 робочих днів. Доставка по Україні триває орієнтовно 2–3 дні, міжнародна — орієнтовно до 7 днів.'],
  ['Скільки коштує доставка?', 'Доставку по Україні покупець оплачує безпосередньо перевізнику за чинними тарифами Нової Пошти. Вартість міжнародної доставки розраховується індивідуально та додається до суми замовлення.'],
  ['Які є способи оплати?', 'По Україні — повна оплата на рахунок (без додаткової комісії при отриманні) або накладений платіж. За накладений платіж Нова Пошта стягує комісію 20 грн + 2% від суми. Для міжнародних замовлень — 100% передоплата через Hutko або PayPal.'],
  ['Чи можна обміняти або повернути взуття?', 'Так, протягом 14 календарних днів з дати отримання, якщо взуття не було у використанні та збережено товарний вигляд, ярлики й розрахунковий документ. Перед відправленням зв’яжіться з менеджером, щоб отримати актуальні реквізити.'],
  ['Коли повертаються кошти?', 'Протягом 5 робочих днів після того, як KOHANI отримав заповнену заяву на повернення коштів і повернений товар надійшов на склад.'],
  ['Як обрати правильний розмір?', 'Виміряйте обидві стопи ввечері, стоячи, і повідомте фактичну довжину в міліметрах — без запасу. Менеджер порадить розмір з урахуванням колодки конкретної моделі. Окремі моделі маломірні — це вказано в картці товару.'],
  ['Скільки зберігається посилка у відділенні?', 'Безкоштовне зберігання у відділенні Нової Пошти — 5 календарних днів, включно з днем прибуття. Після цього посилка автоматично повертається відправнику.'],
  ['Чи є у вас шоурум?', 'KOHANI працює як інтернет-магазин, фізичного шоуруму наразі немає. Ми на зв’язку щодня з 8:00 до 22:00 за телефоном, у Telegram та Viber.'],
];

export function faq(items = FAQ, id = 'faq') {
  return `<div class="faq" id="${id}">${items
    .map(([q, a], i) => `<details class="faq__item"${i === 0 ? ' open' : ''}><summary><span>${esc(q)}</span>${icon('plus')}</summary><div class="faq__a"><p>${esc(a)}</p></div></details>`)
    .join('')}</div>`;
}
export const faqLd = (items = FAQ) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

export function sizeConsultForm(path, { id = 'sc', compact = false, product = '' } = {}) {
  const R = rel(path, '/');
  return `<form class="form form--consult" data-lead="size_consult" novalidate>
  ${product ? `<input type="hidden" name="product" value="${esc(product)}">` : ''}
  <div class="form__row">
    <div class="field"><label for="${id}-name">Ім’я</label><input id="${id}-name" name="name" autocomplete="given-name" required></div>
    <div class="field"><label for="${id}-phone">Телефон</label><input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required></div>
  </div>
  <div class="form__row">
    <div class="field"><label for="${id}-len">Довжина стопи, мм <span class="opt">(якщо знаєте)</span></label><input id="${id}-len" name="foot_length_mm" inputmode="numeric" placeholder="Напр., 243"></div>
    <div class="field"><label for="${id}-ch">Як зручніше зв’язатися</label>
      <div class="select"><select id="${id}-ch" name="channel"><option>Дзвінок</option><option>Telegram</option><option>Viber</option></select>${icon('chevron')}</div></div>
  </div>
  ${compact ? '' : `<div class="field"><label for="${id}-model">Модель, що сподобалась <span class="opt">(необов’язково)</span></label><input id="${id}-model" name="model" placeholder="Напр., лофери «Марсала»"></div>`}
  <button class="btn btn--primary btn--block" type="submit">Підібрати розмір</button>
  <p class="form__note">Відповідаємо ${SITE.hours.toLowerCase()}. Натискаючи кнопку, ви погоджуєтеся з <a href="${R}privacypolicy/">угодою користувача</a>.</p>
</form>`;
}

export function sizeConsultModal(path) {
  return `<div class="modal" id="size-consult" role="dialog" aria-modal="true" aria-labelledby="scm-t" hidden>
  <div class="modal__panel">
    <button class="icon-btn modal__close" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <p class="eyebrow">Консультація з розміру</p>
    <h2 class="h3" id="scm-t">Підберемо розмір під вашу стопу</h2>
    <p class="muted">Менеджер урахує колодку та посадку конкретної моделі.</p>
    ${sizeConsultForm(path, { id: 'scm' })}
  </div>
</div>`;
}

export function sizeChartModal(path) {
  const R = rel(path, '/');
  const row = (a) => a.map((x) => `<td>${x}</td>`).join('');
  return `<div class="modal modal--wide" id="size-chart" role="dialog" aria-modal="true" aria-labelledby="sch-t" hidden>
  <div class="modal__panel">
    <button class="icon-btn modal__close" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <p class="eyebrow">Розмірна сітка</p>
    <h2 class="h3" id="sch-t">Довжина стопи та розмір</h2>
    <div class="table-wrap"><table class="size-table"><caption>Стандартна розмірна сітка</caption>
      <thead><tr><th scope="row">Розмір</th>${row(['36', '37', '38', '39', '40'])}</tr></thead>
      <tbody><tr><th scope="row">Стопа</th>${row(['23,5 см', '24 см', '24,5–25 см', '25,5 см', '26 см'])}</tr></tbody></table></div>
    <div class="table-wrap"><table class="size-table"><caption>Маломірні моделі</caption>
      <thead><tr><th scope="row">Розмір</th>${row(['36', '37', '38', '39', '40'])}</tr></thead>
      <tbody><tr><th scope="row">Стопа</th>${row(['23 см', '23,5 см', '24 см', '25 см', '25,5 см'])}</tr></tbody></table></div>
    <ol class="steps-mini">
      <li>Вимірюйте ввечері, стоячи, обидві стопи.</li>
      <li>П’ята до стіни, позначте найдовший палець, виміряйте в міліметрах.</li>
      <li>Беріть більше значення й не додавайте запас самостійно.</li>
    </ol>
    <div class="modal__actions">
      <button class="btn btn--primary" type="button" data-open="size-consult">Підібрати розмір з менеджером</button>
      <a class="btn btn--text" href="${R}yak-pravylno-robyty-zamiry-stopy/">Детальна інструкція ${icon('arrow')}</a>
    </div>
  </div>
</div>`;
}

export function sectionHead({ eyebrow, title, text = '', link = '', linkText = '', id = '' }) {
  return `<div class="section-head">
  <div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h2 class="h2"${id ? ` id="${id}"` : ''}>${title}</h2>${text ? `<p class="section-head__text">${text}</p>` : ''}</div>
  ${link ? `<a class="link" href="${link}">${linkText} ${icon('arrow')}</a>` : ''}
</div>`;
}

export function rail(ctx, list, path, label) {
  return `<div class="rail" data-rail>
  <div class="rail__track" tabindex="0" aria-label="${esc(label)}">${list.map((p) => card(ctx, p, path, { rail: true })).join('')}</div>
  <div class="rail__nav"><button class="icon-btn rail__btn" type="button" data-rail-prev aria-label="Попередні">${icon('arrow-l')}</button><button class="icon-btn rail__btn" type="button" data-rail-next aria-label="Наступні">${icon('arrow')}</button></div>
</div>`;
}
