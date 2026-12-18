import { SITE, esc, icon, rel, models } from '../util.mjs';
import { page, breadcrumbs } from '../layout.mjs';
import { productGrid, catTile, sizeConsultModal, consultCard } from '../components.mjs';

function itemListLd(ctx, list) {
  return { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.slice(0, 30).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE.url + p.path, name: p.name })) };
}

function injectConsult(html, path) {
  // place a consultation tile after the 7th card for long listings
  let n = 0;
  return html.replace(/<\/article>/g, (m) => (++n === 7 ? m + '\n' + consultCard(path) : m));
}

function chips(path, items, current) {
  return `<nav class="subnav" aria-label="Підкатегорії"><ul>${items
    .map((it) => `<li><a class="chip${it.slug === current ? ' is-on' : ''}" href="${rel(path, '/' + it.slug + '/')}"${it.slug === current ? ' aria-current="page"' : ''}>${esc(it.label)}${it.n != null ? ` <span>${it.n}</span>` : ''}</a></li>`)
    .join('')}</ul></nav>`;
}

function seoBlock(html) {
  if (!html) return '';
  return `<section class="seo-text container">
  <details class="seo-text__d"><summary>Детальніше про категорію ${icon('chevron')}</summary><div class="prose">${html}</div></details>
</section>`;
}

export function categoryPage(ctx, cat) {
  const path = `/${cat.slug}/`;
  const kids = ctx.categories.filter((c) => c.parent === cat.slug);
  const list = ctx.products.filter((p) => p.cat === cat.slug || ctx.catBySlug[p.cat].parent === cat.slug);
  const genderLabel = cat.gender === 'w' ? 'Жінкам' : 'Чоловікам';
  const crumbItems = [{ name: genderLabel, url: cat.gender === 'w' ? '/zhinochi/' : '/choloviche/' }];
  if (cat.parent) crumbItems.push({ name: ctx.catBySlug[cat.parent].name, url: `/${cat.parent}/` });
  crumbItems.push({ name: cat.name, url: path });
  const bc = breadcrumbs(path, crumbItems);

  let sub = '';
  if (kids.length) sub = chips(path, [{ slug: cat.slug, label: 'Усі', n: list.length }, ...kids.map((k) => ({ slug: k.slug, label: k.short, n: ctx.countCat(k.slug) }))], cat.slug);
  else if (cat.parent) {
    const sibs = ctx.categories.filter((c) => c.parent === cat.parent);
    sub = chips(path, [{ slug: cat.parent, label: 'Усі', n: ctx.countCat(cat.parent) }, ...sibs.map((k) => ({ slug: k.slug, label: k.short, n: ctx.countCat(k.slug) }))], cat.slug);
  }
  const firstP = (cat.seo.match(/<p>(.*?)<\/p>/s) || [])[1];
  const intro = firstP && firstP.replace(/<[^>]+>/g, '').length > 60 ? firstP.replace(/<[^>]+>/g, '') : '';
  const title = cat.parent && ctx.catBySlug[cat.parent].slug === 'lofery' ? `Лофери «${cat.name}»` : cat.name;
  const minPrice = Math.min(...list.map((p) => p.price));

  const body = `
<div class="page-head container">
  ${bc.html}
  <div class="page-head__row">
    <div>
      <h1 class="h1">${esc(title)}</h1>
      <p class="page-head__sub">${models(list.length)} · від ${minPrice.toLocaleString('uk-UA').replace(/\s/g, '\u202f')}&nbsp;грн${cat.gender ? ` · ${genderLabel.toLowerCase()}` : ''}</p>
    </div>
    ${intro ? `<p class="page-head__intro">${esc(intro.length > 260 ? intro.slice(0, 260).replace(/\s\S*$/, '') + '…' : intro)}</p>` : ''}
  </div>
  ${sub}
</div>
<div class="container">${injectConsult(productGrid(ctx, list, path, { gender: false }), path)}</div>
${seoBlock(cat.seo)}
${sizeConsultModal(path)}`;
  return page(ctx, {
    path, title: `${title} — купити в інтернет-магазині KOHANI | власне виробництво`,
    description: `${title} KOHANI: ${models(list.length)} від ${minPrice} грн. Натуральні матеріали, власне виробництво у Харкові. Доставка Новою Поштою, оплата при отриманні, обмін 14 днів.`,
    jsonld: [bc.ld, itemListLd(ctx, list)],
  }, body).replace('<html lang="uk"', `<html lang="uk" data-section="${cat.gender}"`).replace('class="nav__link" href', 'class="nav__link" href');
}

export function hubPage(ctx, g) {
  const path = g === 'w' ? '/zhinochi/' : '/choloviche/';
  const title = g === 'w' ? 'Жінкам' : 'Чоловікам';
  const list = ctx.products.filter((p) => p.gender === g);
  const top = ctx.categories.filter((c) => c.gender === g && !c.parent);
  const bc = breadcrumbs(path, [{ name: title, url: path }]);
  const catsForFilter = top.map((c) => ({ slug: c.slug, name: c.short }));
  const body = `
<div class="page-head container">
  ${bc.html}
  <div class="page-head__row">
    <div><h1 class="h1">${g === 'w' ? 'Жіноче взуття та одяг' : 'Чоловіче взуття'}</h1>
    <p class="page-head__sub">${models(list.length)} власного виробництва</p></div>
  </div>
  <div class="tiles tiles--row">${top.map((c) => catTile(ctx, c.slug, path)).join('')}</div>
</div>
<div class="container">${injectConsult(productGrid(ctx, list, path, { gender: false, cats: catsForFilter }), path)}</div>
${sizeConsultModal(path)}`;
  return page({ ...ctx, active: g }, {
    path, title: `${g === 'w' ? 'Жіноче взуття' : 'Чоловіче взуття'} KOHANI — купити в інтернет-магазині | власне виробництво`,
    description: `${g === 'w' ? 'Жіночі лофери, черевики, чоботи, козаки, уггі, кеди, туфлі та одяг' : 'Чоловічі лофери, кеди, кросівки, сабо та капці'} KOHANI з натуральних матеріалів. Власне виробництво у Харкові, доставка по Україні, обмін 14 днів.`,
    jsonld: [bc.ld, itemListLd(ctx, list)],
  }, body);
}

export function catalogPage(ctx) {
  const path = '/katalog/';
  const bc = breadcrumbs(path, [{ name: 'Каталог', url: path }]);
  const cats = ctx.categories.filter((c) => !c.parent).map((c) => ({ slug: c.slug, name: (c.gender === 'm' ? 'Чол. ' : '') + c.short.toLowerCase(), g: c.gender }));
  const body = `
<div class="page-head container">
  ${bc.html}
  <div class="page-head__row">
    <div><h1 class="h1">Каталог</h1><p class="page-head__sub" data-q-note>${models(ctx.products.length)} · жіноче й чоловіче взуття та одяг</p></div>
  </div>
  ${chips(path, [{ slug: 'zhinochi', label: 'Жінкам' }, { slug: 'choloviche', label: 'Чоловікам' }, { slug: 'lofery', label: 'Жіночі лофери' }, { slug: 'lora-vysoka', label: 'Чоловічі лофери' }, { slug: 'cherevyky', label: 'Черевики' }, { slug: 'choboty', label: 'Чоботи' }, { slug: 'odiah', label: 'Одяг' }], '')}
</div>
<div class="container">${injectConsult(productGrid(ctx, ctx.products, path, { gender: true, cats }), path)}</div>
${sizeConsultModal(path)}`;
  return page(ctx, {
    path, title: 'Каталог взуття KOHANI — купити в інтернет-магазині',
    description: `Каталог KOHANI: ${ctx.products.length} моделей жіночого та чоловічого взуття й одягу власного виробництва. Фільтри за розміром, кольором і матеріалом.`,
    jsonld: [bc.ld],
  }, body);
}
