import { SITE, esc, icon, rel, dateUa, models } from '../util.mjs';
import { page, breadcrumbs, messengerLinks } from '../layout.mjs';
import { faq, faqLd, FAQ, sizeConsultModal, sectionHead } from '../components.mjs';

const head = (path, name, h1, sub = '', eyebrow = '') => {
  const bc = breadcrumbs(path, [{ name, url: path }]);
  return { bc, html: `<div class="page-head page-head--info container">${bc.html}${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1 class="h1">${h1}</h1>${sub ? `<p class="page-head__lead">${sub}</p>` : ''}</div>` };
};

export function about(ctx) {
  const path = '/pro-nas/';
  const R = rel(path, '/');
  const h = head(path, 'Про нас', 'Ми не просто обираємо взуття. <em>Ми створюємо його самі.</em>', 'KOHANI — український бренд взуття, за яким стоїть власне виробництво в Харкові. Кожна модель — результат продуманої роботи команди, уваги до деталей і прагнення поєднати естетику, якість та комфорт.', 'Про бренд');
  const block = (img, t, ps, rev = false, n) => `<section class="story${rev ? ' story--rev' : ''}">
    <div class="container story__grid">
      <figure class="story__media reveal"><img src="${R}img/c/${img}-800.webp" alt="" loading="lazy" width="800" height="1067"></figure>
      <div class="story__text"><span class="story__no">${n}</span><h2 class="h2">${t}</h2>${ps.map((p) => `<p>${p}</p>`).join('')}</div>
    </div></section>`;
  const body = `${h.html}
<div class="container"><figure class="about-hero reveal"><img src="${R}img/ui/hero-1440.webp" srcset="${R}img/ui/hero-800.webp 800w, ${R}img/ui/hero-1440.webp 1440w, ${R}img/ui/hero-2400.webp 2400w" sizes="100vw" alt="Взуття KOHANI" width="1440" height="576"></figure></div>
<section class="section section--tight"><div class="container about-claim">
  <p>Ми не перепродаємо готові моделі інших виробників. Ми створюємо взуття під власним ім’ям: <strong>від першої ідеї та розробки конструкції до вибору матеріалів і виготовлення готової пари.</strong></p>
</div></section>
${block('lofery', 'Власне виробництво — наша основа', ['Для нас власне виробництво — це передусім можливість відповідати за кожен етап створення взуття.', 'Ми самостійно розробляємо моделі, працюємо над їхньою формою, пропорціями та посадкою, підбираємо матеріали й контролюємо процес виготовлення.', 'Саме такий підхід дозволяє нам розвивати власний стиль, вдосконалювати моделі та приділяти увагу деталям, з яких складається якісний продукт.'], false, '01')}
${block('liuso', 'Матеріали, які говорять самі за себе', ['Ми використовуємо натуральну шкіру, замшу та велюр, ретельно підбираючи матеріали відповідно до особливостей кожної моделі.', 'Ми цінуємо не лише зовнішній вигляд, а й тактильні відчуття, практичність та комфорт у повсякденному носінні.', 'У характеристиках кожної моделі ви знайдете детальну інформацію про матеріал верху, підкладку, підошву, доступні розміри, кольори та вартість.'], true, '02')}
${block('choboty', 'Естетика поза швидкоплинними трендами', ['Філософія KOHANI — це лаконічний дизайн, гармонійні пропорції та увага до деталей.', 'Ми створюємо моделі, які легко стають частиною гардероба, доповнюють різні образи та залишаються актуальними незалежно від сезону.', 'Для нас важливо, щоб взуття було не лише красивим, а й доречним у щоденному житті.'], false, '03')}
${block('marsala', 'Відповідальність за кожну пару', ['Власне виробництво дає нам можливість контролювати шлях кожної моделі — від задуму до готового виробу.', 'Ми відкриті до запитань і завжди готові допомогти з вибором розміру, матеріалу, підкладки чи особливостей посадки.', 'Наша мета — щоб ви розуміли, що саме обираєте, і були впевнені у своєму замовленні.'], true, '04')}
<section class="manifesto">
  <div class="container">
    ${icon('clover', 'manifesto__mark')}
    <p class="manifesto__t">KOHANI — <em>створюємо своє.</em> Обираємо якість. Цінуємо деталі.</p>
    <p class="manifesto__s">Ми — український бренд із власним виробництвом, власним баченням і відповідальністю за продукт, який створюємо. За кожною парою стоїть робота людей, увага до деталей та бажання створювати взуття, яке хочеться носити.</p>
    <div class="manifesto__cta"><a class="btn btn--light btn--lg" href="${R}zhinochi/">Жіноче взуття</a><a class="btn btn--ghost-light btn--lg" href="${R}choloviche/">Чоловіче взуття</a></div>
  </div>
</section>
<section class="section"><div class="container">
  ${sectionHead({ eyebrow: 'Блог', title: 'Як ми працюємо над якістю', link: R + 'blog/', linkText: 'Усі статті' })}
  <div class="post-list">${ctx.blog.slice(0, 5).map((b) => `<a class="post" href="${R}${b.slug}/"><span class="post__date">${dateUa(b.date)} · ${b.minutes} хв</span><span class="post__title">${esc(b.title)}</span>${icon('arrow')}</a>`).join('')}</div>
</div></section>`;
  return page({ ...ctx, active: 'about' }, { path, title: 'Власне виробництво взуття KOHANI — про український бренд', description: 'KOHANI — український бренд взуття з власним виробництвом у Харкові. Розробляємо моделі від ідеї до готової пари, працюємо з натуральною шкірою, замшею та велюром.', jsonld: [h.bc.ld] }, body);
}

export function delivery(ctx) {
  const path = '/oplata-i-dostavka/';
  const R = rel(path, '/');
  const h = head(path, 'Оплата і доставка', 'Оплата і доставка', 'Відправляємо Новою Поштою по Україні та за кордон. Оплатити можна на рахунок або при отриманні.', 'Покупцям');
  const qa = [FAQ[0], FAQ[1], FAQ[2], FAQ[6]];
  const body = `${h.html}
<section class="section section--tight"><div class="container">
  <div class="info-cards">
    <article class="info-card">
      <div class="info-card__top">${icon('truck')}<p class="eyebrow">Україна</p></div>
      <h2 class="h3">Доставка по Україні</h2>
      <dl class="kv"><div><dt>Перевізник</dt><dd>Нова Пошта</dd></div><div><dt>Відправлення</dt><dd>протягом 3 робочих днів</dd></div><div><dt>Термін доставки</dt><dd>орієнтовно 2–3 дні</dd></div><div><dt>Вартість</dt><dd>оплачується перевізнику за чинними тарифами Нової Пошти</dd></div></dl>
    </article>
    <article class="info-card">
      <div class="info-card__top">${icon('globe')}<p class="eyebrow">Інші країни</p></div>
      <h2 class="h3">Міжнародна доставка</h2>
      <dl class="kv"><div><dt>Перевізник</dt><dd>Нова Пошта</dd></div><div><dt>Термін доставки</dt><dd>орієнтовно до 7 днів</dd></div><div><dt>Вартість</dt><dd>розраховується індивідуально та додається до суми замовлення</dd></div><div><dt>Оплата</dt><dd>100% передоплата: Hutko або PayPal</dd></div></dl>
    </article>
  </div>
  <p class="callout">${icon('clock')}<span><strong>Важливо!</strong> Термін безкоштовного зберігання посилки у відділенні — 5 календарних днів, включно з днем прибуття. На 6-й день Нова Пошта автоматично повертає посилку відправнику.</span></p>
</div></section>
<section class="section section--tight" id="payment"><div class="container">
  ${sectionHead({ eyebrow: 'Оплата', title: 'Способи оплати' })}
  <div class="pay-grid">
    <article class="pay"><span class="pay__tag">Рекомендуємо</span>${icon('card')}<h3>Повна оплата на рахунок</h3><p>Зручний спосіб оплати без додаткової комісії за переказ коштів при отриманні.</p></article>
    <article class="pay">${icon('return')}<h3>Накладений платіж</h3><p>Оплата безпосередньо при отриманні, без передоплати. Нова Пошта стягує комісію за переказ: <strong>20 грн + 2%</strong> від суми.</p></article>
    <article class="pay">${icon('globe')}<h3>Міжнародні замовлення</h3><p>100% передоплата, що включає повну вартість товару та доставку. Оплата через <strong>Hutko</strong> або <strong>PayPal</strong>.</p></article>
  </div>
</div></section>
<section class="section section--tight"><div class="container faq-sec__grid">
  <div class="faq-sec__aside"><p class="eyebrow">Додатково</p><h2 class="h2">Маєте запитання?</h2><p class="muted">Якщо у вас є питання щодо термінів, вартості доставки чи оплати — зверніться до менеджера KOHANI до оформлення замовлення. Ми з радістю допоможемо.</p>
  <div class="messengers messengers--labels">${messengerLinks(true)}</div></div>
  ${faq(qa, 'faq-d')}
</div></section>`;
  return page(ctx, { path, title: 'Оплата і доставка KOHANI — Україна та міжнародні замовлення', description: 'Доставка KOHANI Новою Поштою: відправка протягом 3 робочих днів, по Україні 2–3 дні, за кордон до 7 днів. Оплата на рахунок, накладений платіж, Hutko або PayPal.', jsonld: [h.bc.ld, faqLd(qa)] }, body);
}

export function exchange(ctx) {
  const path = '/obmin-ta-povernennya/';
  const h = head(path, 'Обмін та повернення', 'Обмін і повернення', 'Обмін або повернення можливі протягом 14 календарних днів з дати отримання посилки — якщо товар не був у використанні та збережено товарний вигляд, споживчі властивості, ярлики й розрахунковий документ.', 'Покупцям');
  const qa = [FAQ[3], FAQ[4]];
  const body = `${h.html}
<section class="section section--tight"><div class="container">
  <div class="facts">
    <div><strong>14</strong><span>календарних днів на обмін або повернення</span></div>
    <div><strong>3–5</strong><span>днів зазвичай триває обмін</span></div>
    <div><strong>5</strong><span>робочих днів на повернення коштів</span></div>
    <div><strong>0&nbsp;грн</strong><span>окрема комісія за повернення не стягується</span></div>
  </div>
  <p class="callout">${icon('eye')}<span><strong>Перед оформленням</strong> уважно перевірте взуття при хорошому освітленні. На виробі не має бути видимих слідів носіння чи пошкоджень: подряпин, потертостей, вм’ятин, тріщин та інших дефектів, що виникли внаслідок експлуатації.</span></p>
</div></section>
<section class="section section--tight"><div class="container flows">
  <article class="flow">
    <h2 class="h3">${icon('return')} Повернення товару</h2>
    <p class="muted">До кожного замовлення додається бланк повернення.</p>
    <ol class="flow__steps">
      <li>Заповніть бланк повернення.</li>
      <li>Покладіть заповнений бланк у коробку разом із взуттям.</li>
      <li>Перед відправленням зв’яжіться з менеджером KOHANI, щоб отримати актуальні реквізити та інструкції.</li>
      <li>Відправте товар перевізником за наданими реквізитами.</li>
    </ol>
  </article>
  <article class="flow">
    <h2 class="h3">${icon('clover')} Обмін товару</h2>
    <p class="muted">Хочете інший розмір чи модель?</p>
    <ol class="flow__steps">
      <li>Зв’яжіться з менеджером KOHANI та уточніть наявність потрібної моделі й розміру.</li>
      <li>Узгодьте деталі та сформуйте нове замовлення.</li>
      <li>Відправте попередню пару перевізником за реквізитами, наданими менеджером.</li>
    </ol>
    <p class="small muted">Після отримання поверненої пари ми відправляємо товар на обмін наступного дня або після завершення виготовлення необхідної пари на виробництві.</p>
  </article>
</div></section>
<section class="section section--tight"><div class="container two-col">
  <div>
    <h2 class="h3">Строки та витрати</h2>
    <ul class="ticks"><li>Витрати на доставку під час обміну або повернення оплачує покупець.</li><li>Окрема комісія за повернення товару не стягується.</li><li>Повернення коштів — протягом 5 робочих днів після того, як KOHANI отримав заповнену заяву на повернення коштів <em>і</em> повернений товар надійшов на склад.</li></ul>
  </div>
  <div class="contact-card">
    <p class="h4">Перед відправленням — напишіть нам</p>
    <p>Менеджер надасть реквізити та супроводить вас на кожному етапі. ${SITE.hours}.</p>
    <a class="contact-card__phone" href="tel:${SITE.phone}">${SITE.phoneHuman}</a>
    <div class="messengers messengers--labels">${messengerLinks(true)}</div>
  </div>
</div></section>`;
  return page(ctx, { path, title: 'Обмін і повернення KOHANI — умови та строки', description: 'Обмін і повернення взуття KOHANI протягом 14 днів. Обмін зазвичай 3–5 днів, повернення коштів протягом 5 робочих днів. Покрокова інструкція.', jsonld: [h.bc.ld, faqLd(qa)] }, body);
}

export function contacts(ctx) {
  const path = '/kontaktna-informatsiya/';
  const R = rel(path, '/');
  const h = head(path, 'Контакти', 'Контакти KOHANI', 'Звертайтеся щодо вибору моделі й розміру, матеріалів, наявності, оформлення замовлення, доставки або обміну.', 'Ми на зв’язку');
  const body = `${h.html}
<section class="section section--tight"><div class="container contact-grid">
  <div class="contact-list">
    <a class="cl" href="tel:${SITE.phone}" data-track="phone">${icon('phone')}<span><small>Телефон</small><strong>${SITE.phoneHuman}</strong></span>${icon('arrow')}</a>
    <a class="cl" href="${SITE.telegram}" target="_blank" rel="noopener" data-track="telegram">${icon('telegram')}<span><small>Telegram</small><strong>Менеджер KOHANI</strong></span>${icon('arrow')}</a>
    <a class="cl" href="${SITE.viber}" data-track="viber">${icon('viber')}<span><small>Viber</small><strong>Менеджер KOHANI</strong></span>${icon('arrow')}</a>
    <a class="cl" href="mailto:${SITE.email}" data-track="email">${icon('mail')}<span><small>Електронна пошта</small><strong>${SITE.email}</strong></span>${icon('arrow')}</a>
    <a class="cl" href="${SITE.instagram}" target="_blank" rel="noopener">${icon('instagram')}<span><small>Instagram</small><strong>@kohani_btq_</strong></span>${icon('arrow')}</a>
    <a class="cl" href="${SITE.tgChannel}" target="_blank" rel="noopener">${icon('telegram')}<span><small>Telegram-канал</small><strong>kohani_btq_ua</strong></span>${icon('arrow')}</a>
  </div>
  <aside class="contact-side">
    <div class="hours">${icon('clock')}<div><p class="h4">Графік роботи</p><p>${SITE.hours} за київським часом — інтернет-магазин і підтримка.</p></div></div>
    <div class="hours">${icon('clover')}<div><p class="h4">Онлайн-магазин</p><p>KOHANI — український бренд взуття з власним виробництвом у Харкові. Фізичного шоуруму наразі немає.</p></div></div>
    <div class="consult__card">
      <p class="h3">Передзвонимо вам</p>
      <form class="form" data-lead="callback" novalidate>
        <div class="field"><label for="ct-name">Ім’я</label><input id="ct-name" name="name" autocomplete="given-name" required></div>
        <div class="field"><label for="ct-phone">Телефон</label><input id="ct-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required></div>
        <div class="field"><label for="ct-msg">Питання <span class="opt">(необов’язково)</span></label><textarea id="ct-msg" name="message" rows="3"></textarea></div>
        <button class="btn btn--primary btn--block" type="submit">Надіслати</button>
        <p class="form__note">Натискаючи кнопку, ви погоджуєтеся з <a href="${R}privacypolicy/">угодою користувача</a>.</p>
      </form>
    </div>
  </aside>
</div></section>
<section class="section section--tight"><div class="container">
  <div class="links-row"><a class="link" href="${R}oplata-i-dostavka/">Оплата і доставка ${icon('arrow')}</a><a class="link" href="${R}obmin-ta-povernennya/">Обмін та повернення ${icon('arrow')}</a><a class="link" href="${R}pro-nas/">Про KOHANI та власне виробництво ${icon('arrow')}</a></div>
</div></section>`;
  const ld = { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Контакти KOHANI', url: SITE.url + path };
  return page(ctx, { path, title: 'Контакти KOHANI — телефон, месенджери та графік роботи', description: `Контакти KOHANI: ${SITE.phoneHuman}, Telegram, Viber, ${SITE.email}. Працюємо щодня з 8:00 до 22:00. Інтернет-магазин українського взуття.`, jsonld: [h.bc.ld, ld], noHelp: true }, body);
}

export function reviews(ctx) {
  const path = '/store-reviews/';
  const R = rel(path, '/');
  const h = head(path, 'Відгуки про магазин', 'Відгуки покупців', 'Поділіться досвідом покупки в KOHANI: вибором моделі й розміру, якістю виготовлення, доставкою, обміном та носінням взуття. Конкретні деталі допомагають іншим покупцям зробити зважений вибір.', 'Відгуки');
  const body = `${h.html}
<section class="section section--tight"><div class="container two-col two-col--reviews">
  <div>
    <div class="empty empty--static">${icon('clover', 'empty__mark')}<p class="h3">Поки що відгуків немає</p><p class="muted">Станьте першим, хто поділиться враженнями про KOHANI.</p></div>
    <div class="prose policy">
      <h2 class="h4">Як ми працюємо з відгуками</h2>
      <p>Ми публікуємо відгуки, надіслані покупцями через цю форму або отримані з підтвердженого каналу комунікації. KOHANI не створює відгуки від імені клієнтів і не змінює їхній зміст.</p>
      <p>Перед публікацією ми можемо прибрати персональні дані та відхиляємо спам, образи або повідомлення, що не стосуються досвіду покупки. Позитивна оцінка не є умовою публікації.</p>
    </div>
  </div>
  <div class="consult__card">
    <p class="h3">Новий відгук</p>
    <form class="form" data-lead="review" novalidate>
      <fieldset class="rating"><legend>Оцініть магазин</legend>
        <div class="rating__stars">${[5, 4, 3, 2, 1].map((n) => `<input type="radio" id="rt${n}" name="rating" value="${n}" required><label for="rt${n}" title="${n}">${icon('star')}<span class="sr">${n} з 5</span></label>`).join('')}</div>
      </fieldset>
      <div class="form__row"><div class="field"><label for="rv-name">Ім’я та прізвище</label><input id="rv-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="rv-mail">Е-пошта</label><input id="rv-mail" name="email" type="email" autocomplete="email" required></div></div>
      <div class="field"><label for="rv-text">Ваш досвід</label><textarea id="rv-text" name="message" rows="5" required placeholder="Модель, розмір, посадка, доставка…"></textarea></div>
      <button class="btn btn--primary btn--block" type="submit">Надіслати відгук</button>
      <p class="form__note">Натискаючи кнопку, ви погоджуєтеся з <a href="${R}privacypolicy/">угодою користувача</a>.</p>
    </form>
  </div>
</div></section>`;
  return page(ctx, { path, title: 'Реальні відгуки покупців про KOHANI', description: 'Відгуки покупців про інтернет-магазин KOHANI. Поділіться досвідом покупки: модель, розмір, якість, доставка та обмін.', jsonld: [h.bc.ld] }, body);
}

export function privacy(ctx) {
  const path = '/privacypolicy/';
  const h = head(path, 'Угода користувача', 'Угода користувача', '', 'Документи');
  const body = `${h.html}<section class="section section--tight"><div class="container"><div class="prose prose--doc">${ctx.privacy}</div></div></section>`;
  return page(ctx, { path, title: 'Угода користувача інтернет-магазину KOHANI', description: 'Угода користувача інтернет-магазину KOHANI: умови використання сайту, оформлення замовлень, обробка персональних даних.', jsonld: [h.bc.ld] }, body);
}

export function blogList(ctx) {
  const path = '/blog/';
  const R = rel(path, '/');
  const h = head(path, 'Блог', 'Блог KOHANI', 'Про матеріали, колодку, якість та догляд — від тих, хто створює взуття.', 'Блог');
  const body = `${h.html}
<section class="section section--tight"><div class="container blog-grid">
${ctx.blog.map((b, i) => `<a class="bcard${b.img ? ' bcard--img' : ''}" href="${R}${b.slug}/">
  ${b.img ? `<img src="${R}img/b/${b.img}-600.webp" srcset="${R}img/b/${b.img}-600.webp 600w, ${R}img/b/${b.img}-1200.webp 1200w" sizes="(min-width: 900px) 33vw, 100vw" alt="" loading="${i < 3 ? 'eager' : 'lazy'}" width="600" height="400">` : `<span class="bcard__ph">${icon('clover')}</span>`}
  <span class="bcard__body"><span class="post__date">${dateUa(b.date)} · ${b.minutes} хв читання</span><span class="bcard__t">${esc(b.title)}</span><span class="bcard__ex">${esc(b.excerpt)}</span><span class="link">Читати ${icon('arrow')}</span></span>
</a>`).join('')}
</div></section>`;
  return page(ctx, { path, title: 'Блог KOHANI — про взуття, матеріали та догляд', description: 'Статті KOHANI про виробництво взуття: колодка, матеріали, клейові системи, догляд за взуттям і вибір розміру онлайн.', jsonld: [h.bc.ld] }, body);
}

export function article(ctx, b) {
  const path = `/${b.slug}/`;
  const R = rel(path, '/');
  const bc = breadcrumbs(path, [{ name: 'Блог', url: '/blog/' }, { name: b.title, url: path }]);
  const isSize = b.slug === 'yak-pravylno-robyty-zamiry-stopy';
  const more = ctx.blog.filter((x) => x !== b).slice(0, 3);
  const body = `
<article class="article">
  <header class="container article__head">
    ${bc.html}
    <p class="eyebrow">${dateUa(b.date)} · ${b.minutes} хв читання</p>
    <h1 class="h1 article__title">${esc(b.title)}</h1>
  </header>
  ${b.img ? `<figure class="container article__cover"><img src="${R}img/b/${b.img}-1200.webp" alt="" width="1200" height="800" fetchpriority="high"></figure>` : ''}
  <div class="container"><div class="prose article__body">${b.html}</div></div>
  <aside class="container"><div class="article__cta">
    ${icon('clover', 'article__mark')}
    ${isSize
      ? `<div><p class="h3">Надішліть довжину стопи — підберемо розмір</p><p>Менеджер порадить розмір з урахуванням колодки обраної моделі.</p></div><button class="btn btn--light" type="button" data-open="size-consult">Підібрати розмір</button>`
      : `<div><p class="h3">Взуття, створене нами</p><p>Лофери, черевики, чоботи та кеди власного виробництва у Харкові.</p></div><a class="btn btn--light" href="${R}katalog/">Перейти до каталогу</a>`}
  </div></aside>
</article>
<section class="section section--tight"><div class="container">
  ${sectionHead({ eyebrow: 'Читайте також', title: 'Інші статті', link: R + 'blog/', linkText: 'Усі статті' })}
  <div class="post-list">${more.map((x) => `<a class="post" href="${R}${x.slug}/"><span class="post__date">${dateUa(x.date)} · ${x.minutes} хв</span><span class="post__title">${esc(x.title)}</span>${icon('arrow')}</a>`).join('')}</div>
</div></section>
${sizeConsultModal(path)}`;
  const ld = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: b.title, datePublished: b.date, author: { '@type': 'Organization', name: 'KOHANI' }, publisher: { '@type': 'Organization', name: 'KOHANI', logo: { '@type': 'ImageObject', url: SITE.url + '/img/ui/logo-plum.png' } }, mainEntityOfPage: SITE.url + path, image: b.img ? SITE.url + `/img/b/${b.img}-1200.webp` : undefined };
  return page(ctx, { path, title: b.metaTitle || b.title + ' | KOHANI', description: b.metaDesc, type: 'article', image: b.img ? `img/b/${b.img}-1200.webp` : null, jsonld: [bc.ld, ld] }, body);
}

export function checkout(ctx) {
  const path = '/checkout/';
  const R = rel(path, '/');
  const body = `
<div class="page-head container"><nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol><li><a href="${R}">Головна</a></li><li aria-current="page">Оформлення замовлення</li></ol></nav><h1 class="h1">Оформлення замовлення</h1></div>
<section class="section section--tight"><div class="container checkout" data-checkout>
  <form class="checkout__form form" data-lead="order" novalidate>
    <fieldset class="co-step"><legend><span>1</span> Контактні дані</legend>
      <div class="form__row"><div class="field"><label for="co-name">Ім’я та прізвище</label><input id="co-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="co-phone">Телефон</label><input id="co-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required></div></div>
      <div class="form__row"><div class="field"><label for="co-mail">Е-пошта <span class="opt">(необов’язково)</span></label><input id="co-mail" name="email" type="email" autocomplete="email"></div>
      <div class="field"><label for="co-ch">Як зручніше підтвердити замовлення</label><div class="select"><select id="co-ch" name="channel"><option>Дзвінок</option><option>Telegram</option><option>Viber</option></select>${icon('chevron')}</div></div></div>
    </fieldset>
    <fieldset class="co-step"><legend><span>2</span> Доставка</legend>
      <div class="radio-cards">
        <label class="rc"><input type="radio" name="delivery" value="Нова Пошта — Україна" checked data-ship="ua"><span><strong>Нова Пошта по Україні</strong><small>Відділення або поштомат · 2–3 дні · за тарифами перевізника</small></span></label>
        <label class="rc"><input type="radio" name="delivery" value="Міжнародна доставка" data-ship="intl"><span><strong>Міжнародна доставка</strong><small>Нова Пошта · орієнтовно до 7 днів · розраховується індивідуально</small></span></label>
      </div>
      <div class="form__row" data-ship-ua><div class="field"><label for="co-city">Місто</label><input id="co-city" name="city" autocomplete="address-level2" required></div>
      <div class="field"><label for="co-np">Відділення / поштомат №</label><input id="co-np" name="np_branch" required placeholder="Напр., Відділення №12"></div></div>
      <div data-ship-intl hidden><div class="form__row"><div class="field"><label for="co-country">Країна</label><input id="co-country" name="country" autocomplete="country-name"></div>
      <div class="field"><label for="co-addr">Місто, адреса, індекс</label><input id="co-addr" name="address" autocomplete="street-address"></div></div></div>
    </fieldset>
    <fieldset class="co-step"><legend><span>3</span> Оплата</legend>
      <div class="radio-cards" data-pay-ua>
        <label class="rc"><input type="radio" name="payment" value="Повна оплата на рахунок" checked><span><strong>Повна оплата на рахунок</strong><small>Без додаткової комісії при отриманні. Реквізити надішле менеджер.</small></span></label>
        <label class="rc"><input type="radio" name="payment" value="Накладений платіж"><span><strong>Накладений платіж</strong><small>Оплата при отриманні. Комісія Нової Пошти: 20 грн + 2% від суми.</small></span></label>
      </div>
      <div class="radio-cards" data-pay-intl hidden>
        <label class="rc"><input type="radio" name="payment_intl" value="Hutko" checked><span><strong>Hutko</strong><small>100% передоплата: товар + доставка</small></span></label>
        <label class="rc"><input type="radio" name="payment_intl" value="PayPal"><span><strong>PayPal</strong><small>100% передоплата: товар + доставка</small></span></label>
      </div>
    </fieldset>
    <fieldset class="co-step"><legend><span>4</span> Коментар</legend>
      <div class="field"><label for="co-com">Побажання до замовлення <span class="opt">(необов’язково)</span></label><textarea id="co-com" name="comment" rows="3" placeholder="Напр., довжина стопи 243 мм — підтвердіть розмір"></textarea></div>
    </fieldset>
    <button class="btn btn--primary btn--lg btn--block" type="submit" data-track="purchase">Підтвердити замовлення</button>
    <p class="form__note">Після підтвердження менеджер зв’яжеться з вами, щоб узгодити розмір, доставку й оплату. Натискаючи кнопку, ви погоджуєтеся з <a href="${R}privacypolicy/">угодою користувача</a>.</p>
  </form>
  <aside class="summary" aria-label="Ваше замовлення">
    <p class="h4">Ваше замовлення</p>
    <div data-summary-items></div>
    <div class="summary__total"><span>Товари</span><strong data-summary-total></strong></div>
    <p class="muted small">Доставка оплачується за тарифами перевізника.</p>
    <ul class="trust trust--compact"><li>${icon('return')}<span>Обмін і повернення — 14 днів</span></li><li>${icon('shield')}<span>Без передоплати при накладеному платежі</span></li><li>${icon('clock')}<span>Відправка протягом 3 робочих днів</span></li></ul>
  </aside>
  <div class="checkout__empty empty" data-checkout-empty hidden>${icon('bag', 'empty__mark')}<p class="h3">Кошик порожній</p><p class="muted">Додайте моделі з каталогу або замовте консультацію — підберемо пару разом.</p><a class="btn btn--primary" href="${R}katalog/">До каталогу</a></div>
</div></section>`;
  return page(ctx, { path, title: 'Оформлення замовлення | KOHANI', description: 'Оформлення замовлення в інтернет-магазині KOHANI.', noindex: true, noHelp: true, bodyClass: 'is-checkout' }, body);
}

export function favorites(ctx) {
  const path = '/profile/favorites/';
  const R = rel(path, '/');
  const body = `
<div class="page-head container"><nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol><li><a href="${R}">Головна</a></li><li aria-current="page">Бажання</li></ol></nav><h1 class="h1">Бажання</h1><p class="page-head__sub" data-fav-count></p></div>
<section class="section section--tight"><div class="container">
  <div class="grid grid--plain" data-favorites></div>
  <div class="empty" data-fav-empty hidden>${icon('heart', 'empty__mark')}<p class="h3">Тут поки порожньо</p><p class="muted">Натискайте ${icon('heart', 'inline')} на картках, щоб зберегти моделі, які сподобались.</p><a class="btn btn--primary" href="${R}katalog/">Перейти до каталогу</a></div>
</div></section>`;
  return page(ctx, { path, title: 'Бажання | KOHANI', description: 'Збережені моделі KOHANI.', noindex: true }, body);
}

export function notFound(ctx) {
  const path = '/404.html';
  // 404 is served from any depth on static hosts → use absolute-from-root links via base tag
  const body = `<section class="section nf"><div class="container nf__inner">${icon('clover', 'nf__mark')}<p class="eyebrow">Помилка 404</p><h1 class="h1">Такої сторінки немає</h1><p class="muted">Можливо, модель перенесли або посилання застаріло. Почніть з каталогу або напишіть нам — допоможемо знайти.</p><div class="nf__cta"><a class="btn btn--primary" href="katalog/">До каталогу</a><a class="btn btn--outline" href="./">На головну</a></div></div></section>`;
  return page(ctx, { path: '/', title: 'Сторінку не знайдено | KOHANI', description: 'Сторінку не знайдено.', noindex: true }, body);
}
