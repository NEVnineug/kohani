// KOHANI static site generator: node build/index.mjs → docs/
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, CLOVER_PATHS, rel } from './util.mjs';
import { home } from './pages/home.mjs';
import { categoryPage, hubPage, catalogPage } from './pages/listing.mjs';
import { productPage } from './pages/product.mjs';
import { about, delivery, exchange, contacts, reviews, privacy, blogList, article, checkout, favorites, notFound } from './pages/info.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/catalog.json'), 'utf8'));
const blog = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/blog.json'), 'utf8'));
const privacyHtml = fs.readFileSync(path.join(ROOT, 'src/data/privacy.html'), 'utf8');

const products = data.products.slice().sort((a, b) => a.rank - b.rank);
const categories = data.categories;
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
const byId = Object.fromEntries(products.map((p) => [p.id, p]));
// products that share a display name get a distinguishing qualifier in SEO title/description (facts taken from the original URLs/specs)
const QUAL = { 3235: 'підошва крем', 3251: 'чорна підошва', 1618: 'без підкладу', 4763: 'на хутрі' };
const nameCount = products.reduce((m, p) => m.set(p.name, (m.get(p.name) || 0) + 1), new Map());
products.forEach((p) => { if (nameCount.get(p.name) > 1) p.qual = QUAL[p.id] || `арт. ${p.sku}`; });
const countCat = (slug) => products.filter((p) => p.cat === slug || catBySlug[p.cat].parent === slug).length;
const ctx = { products, categories, catBySlug, byId, countCat, blog, privacy: privacyHtml, active: '' };

const written = [];
function write(sitePath, html) {
  const file = sitePath.endsWith('.html') ? path.join(OUT, sitePath) : path.join(OUT, sitePath, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!sitePath.endsWith('.html')) { const pre = rel(sitePath, ''); html = html.replace(/(href|src)="\/(?!\/)/g, `$1="${pre}`); }
  fs.writeFileSync(file, html.replace(/\n\s*\n/g, '\n'));
  written.push(sitePath);
}

// clean generated html (keep img/fonts)
for (const entry of fs.readdirSync(OUT)) {
  if (['img', 'fonts'].includes(entry)) continue;
  fs.rmSync(path.join(OUT, entry), { recursive: true, force: true });
}

write('/', home(ctx));
write('/katalog/', catalogPage(ctx));
write('/zhinochi/', hubPage(ctx, 'w'));
write('/choloviche/', hubPage(ctx, 'm'));
for (const c of categories) write(`/${c.slug}/`, categoryPage({ ...ctx, active: c.gender }, c));
for (const p of products) write(p.path, productPage(ctx, p));
write('/pro-nas/', about(ctx));
write('/oplata-i-dostavka/', delivery(ctx));
write('/obmin-ta-povernennya/', exchange(ctx));
write('/kontaktna-informatsiya/', contacts(ctx));
write('/store-reviews/', reviews(ctx));
write('/privacypolicy/', privacy(ctx));
write('/blog/', blogList(ctx));
for (const b of blog) write(`/${b.slug}/`, article(ctx, b));
write('/checkout/', checkout(ctx));
write('/profile/favorites/', favorites(ctx));
// 404.html is served at any depth, so it needs root-absolute URLs. BASE_PATH is the site's path on the host:
// '/' for a custom domain, '/kohani/' for GitHub Pages (the Pages workflow passes it in).
const BASE = ('/' + (process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '') + '/').replace(/\/+/g, '/');
const abs = (u) => BASE + u.replace(/^\.\//, '');
const html404 = notFound(ctx)
  .replace(/(href|src)="(?!https?:|#|mailto:|tel:|viber:|data:|\/)([^"]*)"/g, (_, a, u) => `${a}="${abs(u)}"`)
  .replace(/srcset="([^"]*)"/g, (_, v) => `srcset="${v.split(',').map((x) => { const [u, w] = x.trim().split(/\s+/); return /^(https?:|\/)/.test(u) ? x.trim() : abs(u) + (w ? ' ' + w : ''); }).join(', ')}"`)
  .replace(/data-root="[^"]*"/, `data-root="${BASE}"`);
write('/404.html', html404);

// assets
const copyDir = (src, dst) => {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
};
copyDir(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'));
// fonts css inlined at top of main.css
const fontsCss = fs.readFileSync(path.join(OUT, 'fonts/fonts.css'), 'utf8').replaceAll('url(../fonts/', 'url(../../fonts/');
const mainCss = path.join(OUT, 'assets/css/main.css');
fs.writeFileSync(mainCss, fontsCss + '\n' + fs.readFileSync(mainCss, 'utf8'));

// client product index for cart / search / wishlist
const index = products.map((p) => ({
  id: p.id, u: p.path.replace(/^\//, ''), n: p.model, c: p.color, m: p.material, pr: p.price, op: p.oldPrice || undefined,
  im: p.imgs.length ? 1 : 0, s: p.sizes, v: p.variants.length > 1 ? p.variants : undefined, l: p.variants[0]?.lining, k: catBySlug[p.cat].name, sku: p.sku,
  q: `${p.name} ${catBySlug[p.cat].name} ${p.sku} ${p.gender === 'w' ? 'жіночі' : 'чоловічі'}`.toLowerCase(),
}));
fs.writeFileSync(path.join(OUT, 'assets/products.json'), JSON.stringify(index));

// favicon
fs.writeFileSync(path.join(OUT, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 -40 80 80"><g fill="none" stroke="#704344" stroke-width="5" stroke-linejoin="round">${CLOVER_PATHS}</g></svg>`);
fs.copyFileSync(path.join(OUT, 'img/ui/favicon-orig.png'), path.join(OUT, 'favicon.png'));

// sitemap + robots
const today = new Date().toISOString().slice(0, 10);
const urls = written.filter((u) => !['/checkout/', '/profile/favorites/', '/404.html'].includes(u));
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE.url}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /checkout/\nDisallow: /profile/\nSitemap: ${SITE.url}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

console.log(`Built ${written.length} pages → docs/`);
