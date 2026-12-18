import { SITE, esc, rel, icon, SPRITE, models } from './util.mjs';

export const VERSION = Date.now().toString(36);

export function head({ path, title, description, image, type = 'website', jsonld = [], noindex = false, preload = '' }) {
  const R = rel(path, '/');
  const canonical = SITE.url + path;
  const ogImg = image ? (image.startsWith('http') ? image : SITE.url + '/' + image.replace(/^(\.\.\/)+|^\.\//, '')) : SITE.url + '/img/ui/hero-1440.webp';
  const ld = jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!doctype html>
<html lang="uk" data-root="${R}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">
${noindex ? '<meta name="robots" content="noindex,follow">' : ''}
<meta name="theme-color" content="#2f152e">
<meta property="og:site_name" content="KOHANI">
<meta property="og:locale" content="uk_UA">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImg)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${R}favicon.svg" type="image/svg+xml">
<link rel="icon" href="${R}favicon.png" type="image/png" sizes="256x256">
<link rel="apple-touch-icon" href="${R}favicon.png">
<link rel="preload" href="${R}fonts/RobotoSlab-normal-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${R}fonts/CormorantGaramond-normal-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
${preload}
<link rel="stylesheet" href="${R}assets/css/main.css?v=${VERSION}">
<script src="${R}assets/js/config.js?v=${VERSION}"></script>
<script defer src="${R}assets/js/app.js?v=${VERSION}"></script>
${ld}
</head>`;
}

function megaWomen(ctx, path) {
  const R = rel(path, '/');
  const c = (s) => ctx.catBySlug[s];
  const shoes = ['lofery', 'cherevyky', 'choboty', 'kozaky', 'uhhi', 'kedy', 'tufli', 'bosonizhky', 'tapky'];
  const lines = ['lofery/marsala', 'lofery/loretto', 'lofery/lora', 'lofery/lora-sabo', 'liuso', 'iva'];
  const clothes = ['zhylety', 'kurtky', 'briuky', 'palto'];
  const li = (s) => `<li><a href="${R}${s}/">${esc(c(s).short)}<span>${ctx.countCat(s)}</span></a></li>`;
  return `<div class="mega" id="mega-w" role="region" aria-label="Жіноче взуття та одяг">
  <div class="mega__inner container">
    <div class="mega__col"><p class="eyebrow">Взуття</p><ul>${shoes.map(li).join('')}</ul></div>
    <div class="mega__col"><p class="eyebrow">Лінійки лоферів</p><ul>${lines.map(li).join('')}</ul></div>
    <div class="mega__col"><p class="eyebrow">Одяг</p><ul>${clothes.map(li).join('')}</ul>
      <a class="mega__all" href="${R}zhinochi/">Усе для жінок ${icon('arrow')}</a></div>
    <a class="mega__feature" href="${R}lofery/">
      <img src="${R}img/c/lofery-480.webp" alt="" loading="lazy" width="480" height="587">
      <span><span class="eyebrow">Фірмова категорія</span><strong>Жіночі лофери</strong><em>6 лінійок · від замші до велюру</em></span>
    </a>
  </div></div>`;
}

function megaMen(ctx, path) {
  const R = rel(path, '/');
  const list = ['lora-vysoka', 'kedy/1140', 'krosivky', 'kaptsi', 'kaptsi/1145'];
  return `<div class="mega" id="mega-m" role="region" aria-label="Чоловіче взуття">
  <div class="mega__inner container">
    <div class="mega__col"><p class="eyebrow">Взуття</p><ul>${list.map((s) => `<li><a href="${R}${s}/">${esc(ctx.catBySlug[s].short)}<span>${ctx.countCat(s)}</span></a></li>`).join('')}</ul>
      <a class="mega__all" href="${R}choloviche/">Усе для чоловіків ${icon('arrow')}</a></div>
    <a class="mega__feature" href="${R}lora-vysoka/"><img src="${R}img/c/lora-vysoka-480.webp" alt="" loading="lazy" width="480" height="672"><span><span class="eyebrow">Чоловікам</span><strong>Лофери</strong><em>${models(ctx.countCat('lora-vysoka'))}</em></span></a>
    <a class="mega__feature" href="${R}kedy/1140/"><img src="${R}img/c/kedy-m-480.webp" alt="" loading="lazy" width="480" height="628"><span><span class="eyebrow">Чоловікам</span><strong>Кеди</strong><em>${models(ctx.countCat('kedy/1140'))}</em></span></a>
  </div></div>`;
}

export function header(ctx, path) {
  const R = rel(path, '/');
  const isW = ctx.active === 'w', isM = ctx.active === 'm';
  return `<a class="skip" href="#main">Перейти до основного вмісту</a>
${SPRITE}
<div class="announce" role="note">
  <div class="announce__track">
    <span>${icon('clover')} Власне виробництво у Харкові</span>
    <span>${icon('truck')} Відправка протягом 3 робочих днів</span>
    <span>${icon('return')} Обмін і повернення — 14 днів</span>
  </div>
</div>
<header class="header" id="header">
  <div class="header__bar container">
    <button class="icon-btn header__burger" type="button" data-open="menu" aria-label="Відкрити меню" aria-controls="menu">${icon('menu')}</button>
    <nav class="nav" aria-label="Головна навігація">
      <ul class="nav__list">
        <li class="nav__item" data-mega="mega-w"><a class="nav__link${isW ? ' is-active' : ''}" href="${R}zhinochi/" aria-haspopup="true" aria-expanded="false">Жінкам</a></li>
        <li class="nav__item" data-mega="mega-m"><a class="nav__link${isM ? ' is-active' : ''}" href="${R}choloviche/" aria-haspopup="true" aria-expanded="false">Чоловікам</a></li>
        <li class="nav__item"><a class="nav__link" href="${R}lofery/">Лофери</a></li>
        <li class="nav__item"><a class="nav__link${ctx.active === 'about' ? ' is-active' : ''}" href="${R}pro-nas/">Про бренд</a></li>
        <li class="nav__item nav__item--drop"><button class="nav__link" type="button" aria-expanded="false" data-drop>Покупцям ${icon('chevron')}</button>
          <ul class="drop">
            <li><a href="${R}oplata-i-dostavka/">Оплата і доставка</a></li>
            <li><a href="${R}obmin-ta-povernennya/">Обмін та повернення</a></li>
            <li><a href="${R}yak-pravylno-robyty-zamiry-stopy/">Як підібрати розмір</a></li>
            <li><a href="${R}store-reviews/">Відгуки</a></li>
            <li><a href="${R}blog/">Блог</a></li>
            <li><a href="${R}kontaktna-informatsiya/">Контакти</a></li>
          </ul></li>
      </ul>
    </nav>
    <a class="logo" href="${R}" aria-label="KOHANI — на головну"><img src="${R}img/ui/logo-plum.webp" width="533" height="106" alt="KOHANI"></a>
    <div class="header__actions">
      <a class="header__phone" href="tel:${SITE.phone}"><span>${SITE.phoneHuman}</span><small>${SITE.hours.replace('Щодня з ', 'щодня ').replace(' до ', '–')}</small></a>
      <button class="icon-btn" type="button" data-open="search" aria-label="Пошук">${icon('search')}</button>
      <a class="icon-btn header__wish" href="${R}profile/favorites/" aria-label="Бажання">${icon('heart')}<span class="count" data-wish-count hidden>0</span></a>
      <button class="icon-btn" type="button" data-open="cart" aria-label="Кошик">${icon('bag')}<span class="count" data-cart-count hidden>0</span></button>
    </div>
  </div>
  ${megaWomen(ctx, path)}
  ${megaMen(ctx, path)}
</header>`;
}

export function mobileMenu(ctx, path) {
  const R = rel(path, '/');
  const w = ['lofery', 'cherevyky', 'choboty', 'kozaky', 'uhhi', 'kedy', 'tufli', 'bosonizhky', 'tapky', 'odiah'];
  const m = ['lora-vysoka', 'kedy/1140', 'krosivky', 'kaptsi', 'kaptsi/1145'];
  const li = (s) => `<li><a href="${R}${s}/">${esc(ctx.catBySlug[s].short)} <span>${ctx.countCat(s)}</span></a></li>`;
  return `<div class="drawer drawer--left" id="menu" role="dialog" aria-modal="true" aria-label="Меню" hidden>
  <div class="drawer__panel">
    <div class="drawer__head"><img src="${R}img/ui/logo-plum.webp" width="533" height="106" alt="KOHANI" class="drawer__logo"><button class="icon-btn" type="button" data-close aria-label="Закрити меню">${icon('close')}</button></div>
    <div class="drawer__body">
      <div class="tabs" data-tabs>
        <div class="tabs__list" role="tablist">
          <button role="tab" aria-selected="true" aria-controls="mm-w" id="mm-tw" type="button">Жінкам</button>
          <button role="tab" aria-selected="false" aria-controls="mm-m" id="mm-tm" type="button">Чоловікам</button>
        </div>
        <div role="tabpanel" id="mm-w" aria-labelledby="mm-tw"><ul class="mm-list">${w.map(li).join('')}<li><a href="${R}zhinochi/"><strong>Усе для жінок</strong> ${icon('arrow')}</a></li></ul></div>
        <div role="tabpanel" id="mm-m" aria-labelledby="mm-tm" hidden><ul class="mm-list">${m.map(li).join('')}<li><a href="${R}choloviche/"><strong>Усе для чоловіків</strong> ${icon('arrow')}</a></li></ul></div>
      </div>
      <ul class="mm-links">
        <li><a href="${R}katalog/">Весь каталог</a></li>
        <li><a href="${R}pro-nas/">Про бренд</a></li>
        <li><a href="${R}oplata-i-dostavka/">Оплата і доставка</a></li>
        <li><a href="${R}obmin-ta-povernennya/">Обмін та повернення</a></li>
        <li><a href="${R}yak-pravylno-robyty-zamiry-stopy/">Як підібрати розмір</a></li>
        <li><a href="${R}store-reviews/">Відгуки</a></li>
        <li><a href="${R}blog/">Блог</a></li>
        <li><a href="${R}kontaktna-informatsiya/">Контакти</a></li>
        <li><a href="${R}profile/favorites/">Бажання</a></li>
      </ul>
    </div>
    <div class="drawer__foot mm-contact">
      <a class="mm-phone" href="tel:${SITE.phone}">${SITE.phoneHuman}</a>
      <p class="muted">${SITE.hours}</p>
      <div class="messengers">${messengerLinks()}</div>
    </div>
  </div>
</div>`;
}

export const messengerLinks = (labels = false) => `
<a class="msg msg--tg" href="${SITE.telegram}" target="_blank" rel="noopener" data-track="telegram">${icon('telegram')}${labels ? '<span>Telegram</span>' : '<span class="sr">Telegram</span>'}</a>
<a class="msg msg--vb" href="${SITE.viber}" data-track="viber">${icon('viber')}${labels ? '<span>Viber</span>' : '<span class="sr">Viber</span>'}</a>
<a class="msg msg--ig" href="${SITE.instagram}" target="_blank" rel="noopener" data-track="instagram">${icon('instagram')}${labels ? '<span>Instagram</span>' : '<span class="sr">Instagram</span>'}</a>`;

export function helpBand(path) {
  return `<section class="help-band" aria-labelledby="help-band-t">
  <div class="container help-band__inner">
    <div>
      <p class="eyebrow eyebrow--light">Консультація</p>
      <h2 id="help-band-t" class="h2">Допоможемо з вибором моделі та розміру</h2>
      <p>Напишіть або зателефонуйте — менеджер KOHANI підкаже щодо посадки, матеріалу й підкладу. ${SITE.hours}.</p>
    </div>
    <div class="help-band__actions">
      <a class="btn btn--light" href="${SITE.telegram}" target="_blank" rel="noopener" data-track="telegram">${icon('telegram')} Написати в Telegram</a>
      <a class="btn btn--ghost-light" href="${SITE.viber}" data-track="viber">${icon('viber')} Viber</a>
      <button class="btn btn--ghost-light" type="button" data-open="callback">${icon('phone')} Передзвоніть мені</button>
    </div>
  </div>
</section>`;
}

export function footer(ctx, path) {
  const R = rel(path, '/');
  return `<footer class="footer">
  <div class="container footer__top">
    <div class="footer__brand">
      <a href="${R}" aria-label="KOHANI — на головну"><img src="${R}img/ui/logo-cream.webp" width="533" height="106" alt="KOHANI" class="footer__logo" loading="lazy"></a>
      <p>Український бренд взуття з власним виробництвом у Харкові. Створюємо своє. Обираємо якість. Цінуємо деталі.</p>
      <div class="messengers messengers--light">${messengerLinks()}<a class="msg" href="${SITE.tgChannel}" target="_blank" rel="noopener" aria-label="Telegram-канал KOHANI">${icon('telegram')}<span class="sr">Telegram-канал</span></a></div>
    </div>
    <nav class="footer__col" aria-label="Каталог"><p class="footer__h">Каталог</p><ul>
      <li><a href="${R}zhinochi/">Жінкам</a></li><li><a href="${R}choloviche/">Чоловікам</a></li><li><a href="${R}lofery/">Жіночі лофери</a></li><li><a href="${R}lora-vysoka/">Чоловічі лофери</a></li><li><a href="${R}odiah/">Одяг</a></li><li><a href="${R}katalog/">Весь каталог</a></li></ul></nav>
    <nav class="footer__col" aria-label="Покупцям"><p class="footer__h">Покупцям</p><ul>
      <li><a href="${R}oplata-i-dostavka/">Оплата і доставка</a></li><li><a href="${R}obmin-ta-povernennya/">Обмін та повернення</a></li><li><a href="${R}yak-pravylno-robyty-zamiry-stopy/">Як підібрати розмір</a></li><li><a href="${R}store-reviews/">Відгуки про магазин</a></li><li><a href="${R}privacypolicy/">Угода користувача</a></li></ul></nav>
    <nav class="footer__col" aria-label="KOHANI"><p class="footer__h">KOHANI</p><ul>
      <li><a href="${R}pro-nas/">Про бренд</a></li><li><a href="${R}blog/">Блог</a></li><li><a href="${R}kontaktna-informatsiya/">Контакти</a></li><li><a href="${R}profile/favorites/">Бажання</a></li></ul></nav>
    <div class="footer__col footer__contact"><p class="footer__h">Зв’язок</p>
      <a class="footer__phone" href="tel:${SITE.phone}">${SITE.phoneHuman}</a>
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <p>${SITE.hours} (за київським часом)</p>
      <button type="button" class="link-btn" data-open="callback">Замовити дзвінок ${icon('arrow')}</button>
    </div>
  </div>
  <div class="container footer__bottom">
    <p>© ${new Date().getFullYear()} KOHANI. Інтернет-магазин; фізичного шоуруму наразі немає.</p>
    <p class="footer__pay">Оплата на рахунок · накладений платіж · Hutko · PayPal</p>
  </div>
</footer>`;
}

export function globalUi(ctx, path) {
  const R = rel(path, '/');
  return `
<div class="drawer drawer--right" id="cart" role="dialog" aria-modal="true" aria-labelledby="cart-t" hidden>
  <div class="drawer__panel">
    <div class="drawer__head"><h2 class="drawer__title" id="cart-t">Кошик <span data-cart-count-text></span></h2><button class="icon-btn" type="button" data-close aria-label="Закрити кошик">${icon('close')}</button></div>
    <div class="drawer__body" data-cart-items></div>
    <div class="drawer__foot" data-cart-foot hidden>
      <div class="cart-total"><span>Разом</span><strong data-cart-total></strong></div>
      <p class="muted small">Доставка — за тарифами Нової Пошти. Оплата на рахунок або при отриманні.</p>
      <a class="btn btn--primary btn--block" href="${R}checkout/" data-track="begin_checkout">Оформити замовлення</a>
      <button class="btn btn--text btn--block" type="button" data-close>Продовжити покупки</button>
    </div>
  </div>
</div>
<div class="search" id="search" role="dialog" aria-modal="true" aria-label="Пошук" hidden>
  <div class="search__panel container">
    <form class="search__form" action="${R}katalog/" role="search">
      ${icon('search')}<label class="sr" for="search-q">Пошук товарів</label>
      <input id="search-q" name="q" type="search" placeholder="Пошук: лофери, замша, шоколад…" autocomplete="off">
      <button class="icon-btn" type="button" data-close aria-label="Закрити пошук">${icon('close')}</button>
    </form>
    <div class="search__results" data-search-results aria-live="polite">
      <p class="eyebrow">Популярне</p>
      <div class="chips">
        <a class="chip" href="${R}lofery/marsala/">Марсала</a><a class="chip" href="${R}lofery/">Жіночі лофери</a><a class="chip" href="${R}cherevyky/">Черевики</a><a class="chip" href="${R}choboty/">Чоботи</a><a class="chip" href="${R}lora-vysoka/">Чоловічі лофери</a><a class="chip" href="${R}kedy/1140/">Чоловічі кеди</a>
      </div>
    </div>
  </div>
</div>
<div class="modal" id="callback" role="dialog" aria-modal="true" aria-labelledby="cb-t" hidden>
  <div class="modal__panel">
    <button class="icon-btn modal__close" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <p class="eyebrow">Зворотний дзвінок</p>
    <h2 class="h3" id="cb-t">Передзвонимо та допоможемо з вибором</h2>
    <p class="muted">Залиште номер — менеджер KOHANI зв’яжеться з вами. ${SITE.hours}.</p>
    <form class="form" data-lead="callback" novalidate>
      <div class="field"><label for="cb-name">Ваше ім’я</label><input id="cb-name" name="name" autocomplete="given-name" required></div>
      <div class="field"><label for="cb-phone">Телефон</label><input id="cb-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required></div>
      <div class="field"><label for="cb-msg">Питання <span class="opt">(необов’язково)</span></label><input id="cb-msg" name="message" placeholder="Напр.: розмір лоферів «Марсала»"></div>
      <button class="btn btn--primary btn--block" type="submit">Чекаю на дзвінок</button>
      <p class="form__note">Натискаючи кнопку, ви погоджуєтеся з <a href="${R}privacypolicy/">угодою користувача</a>.</p>
    </form>
  </div>
</div>
<div class="modal" id="quick" role="dialog" aria-modal="true" aria-labelledby="qo-t" hidden>
  <div class="modal__panel">
    <button class="icon-btn modal__close" type="button" data-close aria-label="Закрити">${icon('close')}</button>
    <p class="eyebrow">Швидке замовлення</p>
    <h2 class="h3" id="qo-t">Купити в 1 клік</h2>
    <div class="qo-item" data-qo-item></div>
    <p class="muted small">Залиште ім’я та телефон — менеджер підтвердить наявність, розмір і доставку. Без реєстрації та передоплати.</p>
    <form class="form" data-lead="quick_order" novalidate>
      <div class="field"><label for="qo-name">Ваше ім’я</label><input id="qo-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="qo-phone">Телефон</label><input id="qo-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required></div>
      <button class="btn btn--primary btn--block" type="submit">Замовити</button>
      <p class="form__note">Натискаючи кнопку, ви погоджуєтеся з <a href="${R}privacypolicy/">угодою користувача</a>.</p>
    </form>
  </div>
</div>
<div class="fab" data-fab>
  <div class="fab__menu" id="fab-menu" hidden>
    <a href="${SITE.telegram}" target="_blank" rel="noopener" data-track="telegram">${icon('telegram')} Telegram</a>
    <a href="${SITE.viber}" data-track="viber">${icon('viber')} Viber</a>
    <a href="tel:${SITE.phone}" data-track="phone">${icon('phone')} ${SITE.phoneHuman}</a>
    <button type="button" data-open="callback">${icon('chat')} Передзвоніть мені</button>
  </div>
  <button class="fab__btn" type="button" aria-expanded="false" aria-controls="fab-menu" aria-label="Зв’язатися з KOHANI">${icon('chat')}<span>Допомога</span></button>
</div>
<div class="toast" role="status" aria-live="polite" data-toast hidden></div>`;
}

export function page(ctx, opts, body) {
  const { path } = opts;
  return `${head(opts)}
<body class="${opts.bodyClass || ''}">
${header(ctx, path)}
${mobileMenu(ctx, path)}
<main id="main" tabindex="-1">
${body}
</main>
${opts.noHelp ? '' : helpBand(path)}
${footer(ctx, path)}
${globalUi(ctx, path)}
</body>
</html>`;
}

export function breadcrumbs(path, items) {
  const R = rel(path, '/');
  const all = [{ name: 'Головна', url: '/' }, ...items];
  const html = `<nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol>${all
    .map((it, i) => (i === all.length - 1 ? `<li aria-current="page">${esc(it.name)}</li>` : `<li><a href="${rel(path, it.url)}">${esc(it.name)}</a></li>`))
    .join('')}</ol></nav>`;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE.url + it.url })) };
  return { html, ld };
}
