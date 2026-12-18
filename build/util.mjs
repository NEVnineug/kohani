// Shared helpers for the static site generator.
export const SITE = {
  url: 'https://kohani.com.ua',
  name: 'KOHANI',
  phone: '+380991000088',
  phoneHuman: '+38 (099) 100-00-88',
  email: 'kohanibtq@gmail.com',
  telegram: 'https://t.me/kohani_btq',
  viber: 'viber://chat?number=%2B380991000088',
  instagram: 'https://www.instagram.com/kohani_btq_/',
  tgChannel: 'https://t.me/kohani_btq_ua',
  hours: 'Щодня з 8:00 до 22:00',
};

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const money = (n) => (n == null ? '' : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + '\u00a0грн');

export function plural(n, one, few, many) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}
export const models = (n) => `${n} ${plural(n, 'модель', 'моделі', 'моделей')}`;

export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
export const dateUa = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};

// Relative URL from a page located at `from` (site path like "/lofery/marsala/") to `to`.
export function rel(from, to) {
  const depth = from.split('/').filter(Boolean).length;
  const prefix = depth ? '../'.repeat(depth) : './';
  if (to.startsWith('http') || to.startsWith('mailto:') || to.startsWith('tel:') || to.startsWith('viber:') || to.startsWith('#')) return to;
  const clean = to.replace(/^\//, '');
  return prefix + clean;
}

export const icon = (name, cls = '') => `<svg class="i ${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

const HEART = 'M0,0 C-6,-6 -16,-14 -16,-24 C-16,-31 -11,-35 -6,-35 C-3,-35 -1,-33 0,-30 C1,-33 3,-35 6,-35 C11,-35 16,-31 16,-24 C16,-14 6,-6 0,0Z';
export const CLOVER_PATHS = [0, 90, 180, 270].map((r) => `<path d="${HEART}" transform="rotate(${r})"/>`).join('');

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<symbol id="i-clover" viewBox="-40 -40 80 80"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round">${CLOVER_PATHS}</g></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></g></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/></symbol>
<symbol id="i-bag" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 8h14l-1 12.5H6L5 8Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/></g></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" d="M7.5 3.5h-2a2 2 0 0 0-2 2.2c.9 8 6.8 13.9 14.8 14.8a2 2 0 0 0 2.2-2v-2l-4-1.5-1.8 1.8a11 11 0 0 1-5.5-5.5L11 9.5 9.5 5.5l-2-2Z"/></symbol>
<symbol id="i-telegram" viewBox="0 0 24 24"><path fill="currentColor" d="M20.7 4.3 2.9 11.2c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 1.7 5.3c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14c.3-1.3-.5-1.8-1.5-1.4ZM9 14.6l8.6-5.4c.4-.3.8-.1.5.2l-7.3 6.6-.3 3-1.5-4.4Z"/></symbol>
<symbol id="i-viber" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 2.8c5.4 0 8.4 2.3 8.4 7.4s-3 7.4-8.4 7.4c-.8 0-1.6 0-2.3-.2L6.5 20v-3.3c-2-1.2-2.9-3.4-2.9-6.5 0-5.1 3-7.4 8.4-7.4Z"/><path d="M9.3 7.6c.4-.4.9-.3 1.1.1l.7 1.3c.2.4.1.7-.2 1l-.4.4c.4 1 1.2 1.8 2.2 2.2l.4-.4c.3-.3.6-.4 1-.2l1.3.7c.4.2.5.7.1 1.1-.7.8-1.6 1-2.6.5a8 8 0 0 1-4.1-4.1c-.5-1-.3-1.9.5-2.6Z"/></g></symbol>
<symbol id="i-instagram" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/></g></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5.5" width="18" height="13" rx="1"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></g></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="m6 6 12 12M18 6 6 18"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M3.5 7.5h17M3.5 12h17M3.5 16.5h11"/></symbol>
<symbol id="i-chevron" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="m6 9.5 6 6 6-6"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M4 12h15.5M14 6.5l5.5 5.5-5.5 5.5"/></symbol>
<symbol id="i-arrow-l" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M20 12H4.5M10 6.5 4.5 12l5.5 5.5"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.6" d="m4.5 12.5 5 5 10-11"/></symbol>
<symbol id="i-truck" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M2.5 6.5h11v10h-11zM13.5 9.5h4l3.5 3.5v3.5h-7.5"/><circle cx="6.5" cy="17.5" r="1.8" fill="var(--bg,#fff)"/><circle cx="17" cy="17.5" r="1.8" fill="var(--bg,#fff)"/></g></symbol>
<symbol id="i-return" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 9h11a5 5 0 0 1 0 10H8"/><path d="M8 5 4 9l4 4"/></g></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2.5" y="5.5" width="19" height="13" rx="1.5"/><path d="M2.5 9.5h19M6 15h4"/></g></symbol>
<symbol id="i-ruler" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 16.5 16.5 3l4.5 4.5L7.5 21z"/><path d="m7 12.5 2 2M10 9.5l1.5 1.5M13 6.5l2 2"/></g></symbol>
<symbol id="i-needle" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 20 18.5 5.5a2.1 2.1 0 0 0-3-3L1 17"/><path d="M14 4c-3 .5-5 2.5-5.5 5.5M9 21c5-2 9-6 11-11"/></g></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 19c-1-8 4-14 15-14 0 11-6 16-14 15Z"/><path d="M5 19 14 10"/></g></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></g></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></g></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/></g></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5S9.5 6.1 12 3.5Z"/></g></symbol>
<symbol id="i-filter" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></g></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.5" d="M5 12h14"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z"/><path d="M8 9.5h8M8 12.5h5"/></g></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path fill="currentColor" d="m12 3.5 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 17l-5.4 3 1.2-6-4.5-4.2 6.1-.7z"/></symbol>
<symbol id="i-zoom" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 8v5M8 10.5h5"/></g></symbol>
</svg>`;

export const productImg = (R, id, i, size = 480) => `${R}img/p/${id}-${i}-${size}.webp`;

export function imgTag(R, p, i, { sizes = '(min-width: 1200px) 22vw, (min-width: 720px) 30vw, 48vw', cls = '', lazy = true, alt = '' } = {}) {
  const m = p.imgs[i];
  if (!m) return '';
  const w = 480, h = Math.round((m.h * 480) / m.w);
  return `<img class="${cls}" src="${productImg(R, p.id, i, 480)}" srcset="${productImg(R, p.id, i, 480)} 480w, ${productImg(R, p.id, i, 960)} 960w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'}>`;
}
