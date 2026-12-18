import { SITE, esc, money, icon, rel, models, dateUa, plural } from '../util.mjs';
import { page } from '../layout.mjs';
import { catTile, sectionHead, rail, faq, faqLd, sizeConsultForm, sizeConsultModal } from '../components.mjs';

export function home(ctx) {
  const path = '/';
  const R = './';
  const withImg = ctx.products.filter((p) => p.imgs.length);
  const popular = withImg.slice(0, 12);
  const popularW = withImg.filter((p) => p.gender === 'w').slice(0, 12);
  const popularM = withImg.filter((p) => p.gender === 'm').slice(0, 12);

  const lines = ['lofery/marsala', 'lofery/loretto', 'lofery/lora', 'lofery/lora-sabo', 'liuso', 'iva'].map((s) => {
    const ps = ctx.products.filter((p) => p.cat === s);
    const min = Math.min(...ps.map((p) => p.price));
    const mats = [...new Set(ps.map((p) => p.materialFamily).filter(Boolean))].map((m) => m.toLowerCase()).join(', ');
    const colors = new Set(ps.map((p) => p.color).filter(Boolean)).size;
    return { s, c: ctx.catBySlug[s], min, mats, colors, n: ps.length };
  });

  const posts = ctx.blog;
  const featured = posts.find((b) => b.slug === 'yak-pravylno-robyty-zamiry-stopy');
  const others = posts.filter((b) => b !== featured).slice(0, 3);

  const body = `
<section class="hero" aria-labelledby="hero-t">
  <picture class="hero__media">
    <source media="(max-width: 700px)" srcset="${R}img/ui/hero-800.webp">
    <source media="(max-width: 1500px)" srcset="${R}img/ui/hero-1440.webp">
    <img src="${R}img/ui/hero-2400.webp" alt="Жіночі черевики KOHANI на бетонному схилі біля моря" width="2400" height="960" fetchpriority="high">
  </picture>
  <div class="hero__shade" aria-hidden="true"></div>
  <div class="container hero__content">
    <p class="eyebrow eyebrow--light reveal">Український бренд · власне виробництво, Харків</p>
    <h1 id="hero-t" class="hero__title reveal">Українське взуття <em>власного виробництва</em></h1>
    <p class="hero__lead reveal">Лофери, черевики, чоботи й кеди з натуральної шкіри, замші та велюру. Від ідеї та конструкції до готової пари — створюємо самі.</p>
    <div class="hero__cta reveal">
      <a class="btn btn--light btn--lg" href="${R}zhinochi/">Жіноче взуття</a>
      <a class="btn btn--ghost-light btn--lg" href="${R}choloviche/">Чоловіче взуття</a>
    </div>
  </div>
  <div class="hero__facts" role="list">
    <div class="container hero__facts-inner">
      <span role="listitem">${icon('return')} Обмін і повернення — 14 днів</span>
      <span role="listitem">${icon('card')} Оплата при отриманні або на рахунок</span>
      <span role="listitem">${icon('truck')} Відправка за 3 робочі дні</span>
      <span role="listitem">${icon('clock')} На зв’язку щодня 8:00–22:00</span>
    </div>
  </div>
</section>

<section class="section cats-home" aria-labelledby="cats-t">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Каталог</p><h2 class="h2" id="cats-t">Оберіть, що шукаєте</h2></div>
      <div class="seg" data-tabs role="tablist" aria-label="Для кого">
        <button role="tab" type="button" aria-selected="true" aria-controls="cats-w" id="cats-tw">Жінкам</button>
        <button role="tab" type="button" aria-selected="false" aria-controls="cats-m" id="cats-tm">Чоловікам</button>
      </div>
    </div>
    <div class="tiles tiles--w" id="cats-w" role="tabpanel" aria-labelledby="cats-tw">
      ${catTile(ctx, 'lofery', path, { big: true, label: 'Лофери' })}
      ${['cherevyky', 'choboty', 'kozaky', 'uhhi', 'kedy', 'tufli', 'tapky', 'odiah'].map((s) => catTile(ctx, s, path)).join('')}
    </div>
    <div class="tiles tiles--m" id="cats-m" role="tabpanel" aria-labelledby="cats-tm" hidden>
      ${catTile(ctx, 'lora-vysoka', path, { big: true, label: 'Лофери' })}
      ${['kedy/1140', 'krosivky', 'kaptsi', 'kaptsi/1145'].map((s) => catTile(ctx, s, path)).join('')}
    </div>
  </div>
</section>

<section class="section section--tight" aria-labelledby="pop-t">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Популярне</p><h2 class="h2" id="pop-t">Обирають найчастіше</h2></div>
      <div class="seg" data-tabs role="tablist" aria-label="Фільтр популярного">
        <button role="tab" type="button" aria-selected="true" aria-controls="pop-a" id="pop-ta">Усе</button>
        <button role="tab" type="button" aria-selected="false" aria-controls="pop-w" id="pop-tw">Жінкам</button>
        <button role="tab" type="button" aria-selected="false" aria-controls="pop-m" id="pop-tm">Чоловікам</button>
      </div>
    </div>
    <div id="pop-a" role="tabpanel" aria-labelledby="pop-ta">${rail(ctx, popular, path, 'Популярні моделі')}</div>
    <div id="pop-w" role="tabpanel" aria-labelledby="pop-tw" hidden>${rail(ctx, popularW, path, 'Популярне для жінок')}</div>
    <div id="pop-m" role="tabpanel" aria-labelledby="pop-tm" hidden>${rail(ctx, popularM, path, 'Популярне для чоловіків')}</div>
    <div class="center-cta"><a class="btn btn--outline" href="${R}katalog/">Дивитися весь каталог · ${models(ctx.products.length)}</a></div>
  </div>
</section>

<section class="section loafers" aria-labelledby="lf-t">
  <div class="container loafers__grid">
    <div class="loafers__intro">
      <p class="eyebrow eyebrow--light">Фірмова категорія</p>
      <h2 class="h1" id="lf-t">Лофери <em>KOHANI</em></h2>
      <p>Шість лінійок жіночих лоферів, які ми розробляємо й виготовляємо на власному виробництві у Харкові. Закриті моделі й варіанти з відкритою п’ятою, з натуральної замші, шкіри та велюру.</p>
      <p class="loafers__tip">${icon('ruler')} Однаковий номер розміру може сідати по-різному на різних колодках — орієнтуйтеся на рекомендації в картці моделі.</p>
      <a class="btn btn--light" href="${R}lofery/">Усі жіночі лофери</a>
    </div>
    <ol class="lines" data-lines>
      ${lines.map((l, i) => `<li class="lines__item${i === 0 ? ' is-active' : ''}">
        <a href="${R}${l.s}/" data-line-img="${R}img/c/${l.c.img}-800.webp">
          <span class="lines__no">0${i + 1}</span>
          <span class="lines__name">${esc(l.c.name)}</span>
          <span class="lines__meta">${l.colors} ${plural(l.colors, 'колір', 'кольори', 'кольорів')}${l.mats ? ' · ' + l.mats : ''}</span>
          <span class="lines__price">від ${money(l.min)}</span>
          ${icon('arrow', 'lines__arrow')}
        </a></li>`).join('')}
    </ol>
    <figure class="loafers__media" aria-hidden="true"><img data-line-target src="${R}img/c/marsala-800.webp" alt="" loading="lazy" width="800" height="1067"></figure>
  </div>
</section>

<section class="section brand" aria-labelledby="brand-t">
  <div class="container brand__grid">
    <div class="brand__media">
      <img class="brand__img1 reveal" src="${R}img/c/lora-800.webp" alt="Жіночі лофери KOHANI з натуральної замші" loading="lazy" width="800" height="1067">
      <img class="brand__img2 reveal" src="${R}img/c/cherevyky-480.webp" alt="Черевики KOHANI з замші" loading="lazy" width="480" height="700">
      <span class="brand__stamp" aria-hidden="true">${icon('clover')}</span>
    </div>
    <div class="brand__text">
      <p class="eyebrow">Про KOHANI</p>
      <h2 class="h2" id="brand-t">Ми не просто обираємо взуття. Ми створюємо його самі.</h2>
      <p class="lead">За брендом стоїть власне виробництво в Харкові. Ми не перепродаємо готові моделі інших виробників — розробляємо кожну пару від першої ідеї до готового виробу.</p>
      <ol class="pillars">
        <li><span>01</span><div><h3>Власне виробництво</h3><p>Самостійно розробляємо моделі, працюємо над формою, пропорціями й посадкою та контролюємо виготовлення.</p></div></li>
        <li><span>02</span><div><h3>Натуральні матеріали</h3><p>Шкіра, замша та велюр, підібрані під кожну модель. Склад верху, підкладу й підошви — у характеристиках.</p></div></li>
        <li><span>03</span><div><h3>Поза швидкоплинними трендами</h3><p>Лаконічний дизайн і гармонійні пропорції — моделі, що лишаються актуальними незалежно від сезону.</p></div></li>
        <li><span>04</span><div><h3>Відповідальність за кожну пару</h3><p>Допомагаємо з вибором розміру, матеріалу, підкладу та посадки — щоб ви були впевнені в замовленні.</p></div></li>
      </ol>
      <a class="link" href="${R}pro-nas/">Більше про бренд і виробництво ${icon('arrow')}</a>
    </div>
  </div>
</section>

<section class="section consult" id="size" aria-labelledby="consult-t">
  <div class="container consult__grid">
    <div class="consult__info">
      <p class="eyebrow">Розмір без сумнівів</p>
      <h2 class="h2" id="consult-t">Не впевнені з розміром? Підберемо його за вас</h2>
      <p class="lead">Однакова довжина устілки ще не гарантує однакову посадку. Ми — виробник, тому радимо з урахуванням колодки й конструкції конкретної моделі.</p>
      <ol class="steps">
        <li><span>1</span><p><strong>Виміряйте ввечері, стоячи.</strong> Поставте п’яту до стіни, позначте найдовший палець на аркуші.</p></li>
        <li><span>2</span><p><strong>Запишіть обидві стопи в міліметрах.</strong> Беріть більше значення, запас не додавайте.</p></li>
        <li><span>3</span><p><strong>Надішліть нам.</strong> Менеджер порадить розмір для обраної моделі.</p></li>
      </ol>
      <a class="link" href="${R}yak-pravylno-robyty-zamiry-stopy/">Повна інструкція з вимірювання ${icon('arrow')}</a>
    </div>
    <div class="consult__card">
      <p class="h3">Консультація з розміру</p>
      <p class="muted">Безкоштовно, відповідаємо щодня з 8:00 до 22:00.</p>
      ${sizeConsultForm(path, { id: 'hsc' })}
    </div>
  </div>
</section>

<section class="section service" aria-labelledby="svc-t">
  <div class="container">
    ${sectionHead({ eyebrow: 'Сервіс', title: 'Купувати онлайн — просто', id: 'svc-t' })}
    <div class="service__grid">
      <article class="svc">
        ${icon('truck', 'svc__i')}
        <h3>Доставка</h3>
        <ul><li>Відправка Новою Поштою протягом 3 робочих днів</li><li>По Україні — орієнтовно 2–3 дні</li><li>Міжнародна доставка — орієнтовно до 7 днів</li></ul>
        <a class="link" href="${R}oplata-i-dostavka/">Умови доставки ${icon('arrow')}</a>
      </article>
      <article class="svc">
        ${icon('card', 'svc__i')}
        <h3>Оплата</h3>
        <ul><li>Повна оплата на рахунок — без комісії при отриманні</li><li>Накладений платіж — без передоплати</li><li>Для інших країн — Hutko або PayPal</li></ul>
        <a class="link" href="${R}oplata-i-dostavka/#payment">Способи оплати ${icon('arrow')}</a>
      </article>
      <article class="svc">
        ${icon('return', 'svc__i')}
        <h3>Обмін і повернення</h3>
        <ul><li>14 календарних днів з дати отримання</li><li>Окрема комісія за повернення не стягується</li><li>Повернення коштів — протягом 5 робочих днів</li></ul>
        <a class="link" href="${R}obmin-ta-povernennya/">Як оформити ${icon('arrow')}</a>
      </article>
    </div>
  </div>
</section>

<section class="section journal" aria-labelledby="blog-t">
  <div class="container">
    ${sectionHead({ eyebrow: 'Блог', title: 'Про взуття — від виробника', id: 'blog-t', link: R + 'blog/', linkText: 'Усі статті' })}
    <div class="journal__grid">
      <a class="post post--feature" href="${R}${featured.slug}/">
        <img src="${R}img/b/${featured.img}-1200.webp" alt="" loading="lazy" width="1200" height="800">
        <span class="post__body"><span class="post__date">${dateUa(featured.date)} · ${featured.minutes} хв</span><span class="post__title">${esc(featured.title)}</span><span class="post__ex">${esc(featured.excerpt)}</span></span>
      </a>
      <div class="journal__list">
        ${others.map((b) => `<a class="post" href="${R}${b.slug}/"><span class="post__date">${dateUa(b.date)} · ${b.minutes} хв</span><span class="post__title">${esc(b.title)}</span>${icon('arrow')}</a>`).join('')}
      </div>
    </div>
  </div>
</section>

<section class="section faq-sec" aria-labelledby="faq-t">
  <div class="container faq-sec__grid">
    <div class="faq-sec__aside">
      <p class="eyebrow">Питання та відповіді</p>
      <h2 class="h2" id="faq-t">Часті запитання</h2>
      <div class="contact-card">
        <p>Не знайшли відповіді? Напишіть — менеджер відповість ${SITE.hours.toLowerCase()}.</p>
        <a class="contact-card__phone" href="tel:${SITE.phone}">${SITE.phoneHuman}</a>
        <div class="contact-card__btns">
          <a class="btn btn--primary btn--sm" href="${SITE.telegram}" target="_blank" rel="noopener" data-track="telegram">${icon('telegram')} Telegram</a>
          <a class="btn btn--outline btn--sm" href="${SITE.viber}" data-track="viber">${icon('viber')} Viber</a>
        </div>
      </div>
    </div>
    ${faq()}
  </div>
</section>
${sizeConsultModal(path)}`;

  const org = {
    '@context': 'https://schema.org', '@type': 'OnlineStore', '@id': SITE.url + '/#online-store', name: 'KOHANI', alternateName: 'KOHANI — взуття власного виробництва', url: SITE.url + '/',
    logo: SITE.url + '/img/ui/logo-plum.png', description: 'KOHANI — український бренд жіночого та чоловічого взуття з власним виробництвом у Харкові. Ми не перепродаємо готові моделі.',
    email: SITE.email, telephone: SITE.phone, sameAs: [SITE.instagram, SITE.tgChannel], areaServed: { '@type': 'Country', name: 'Ukraine' },
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', email: SITE.email, telephone: SITE.phone, availableLanguage: ['uk', 'en'] },
    hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'UA', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility', merchantReturnLink: SITE.url + '/obmin-ta-povernennya/' },
  };
  return page(ctx, {
    path, title: 'KOHANI — українське взуття власного виробництва', bodyClass: 'is-home',
    description: 'Жіноче та чоловіче взуття KOHANI з натуральної шкіри, замші й велюру — власне виробництво у Харкові. Лофери, черевики, чоботи, кеди. Доставка по Україні й світу.',
    jsonld: [org, faqLd()],
    preload: `<link rel="preload" as="image" href="${R}img/ui/hero-1440.webp" media="(min-width: 701px) and (max-width: 1500px)"><link rel="preload" as="image" href="${R}img/ui/hero-800.webp" media="(max-width: 700px)">`,
  }, body);
}
