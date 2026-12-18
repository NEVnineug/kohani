const { chromium } = require('playwright');
const fs = require('fs');
const OUT = './.scrape/data';
const B = 'https://kohani.com.ua';
const L = JSON.parse(fs.readFileSync(OUT+'/listing.json'));
const items = L.katalog;
const res = fs.existsSync(OUT+'/products.json') ? JSON.parse(fs.readFileSync(OUT+'/products.json')) : {};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}});
  await ctx.route(/googletagmanager|facebook|cloudflareinsights|google-analytics|binotel|tiktok/, r=>r.abort());
  let idx=0;
  async function worker(){
    const page = await ctx.newPage();
    while(idx<items.length){
      const it = items[idx++]; if (res[it.id]) continue;
      try {
      await page.goto(it.url, {waitUntil:'domcontentloaded', timeout:60000});
      for(let k=0;k<5;k++){ if(await page.$('h1')) break; await page.waitForTimeout(1500);}
      await page.waitForTimeout(700);
      const d = await page.evaluate(() => {
        const t = s => (document.querySelector(s)?.innerText||'').trim();
        const mods = [...document.querySelectorAll('.product__modifications .modification')].map(m=>({
          title: m.querySelector('.modification__title')?.innerText.trim(),
          options: [...m.querySelectorAll('.modification__button, .modification__list a, .modification__list span')].map(b=>({label:b.innerText.trim(), title:b.getAttribute('title')||'', active:b.className.includes('active'), disabled:b.className.includes('disabled')||b.className.includes('unavailable'), href:b.getAttribute('href'), img:(b.querySelector('img')||{}).src||''})).filter(o=>o.label||o.title||o.img)
        }));
        const gallery = [...document.querySelectorAll('.gallery__link')].map(a=>a.getAttribute('href')).filter(Boolean);
        const tabs = [...document.querySelectorAll('.product-heading__tab, .product-heading__title')].map(e=>e.innerText.trim());
        const sections = [...document.querySelectorAll('.product__section, .product__group-item, .product__column-item')].map(s=>({cls:s.className, text:s.innerText.slice(0,3000)}));
        const features = [...document.querySelectorAll('.product-features__row, table tr, [class*=features] [class*=row], [class*=characteristics] tr')].map(r=>r.innerText.replace(/\s*\n\s*/g,' | ').trim());
        const desc = document.querySelector('.product-description, .j-product-description, [class*=description]:not(.product-short-description)');
        return {
          h1: t('h1'), sku: t('.product-header__code').replace('Артикул:','').trim(), avail: t('.product-header__availability'),
          price: t('.product-price__item'), oldPrice: t('.product-price__old, .product-price__item--old, [class*=price__old]'),
          shortDesc: t('.product-short-description'), mods, gallery, tabs, features,
          descText: desc? desc.innerText.trim():'', descHtml: desc? desc.innerHTML:'',
          crumbs: [...document.querySelectorAll('.breadcrumbs-i span[itemprop=name]')].map(s=>s.innerText.trim()),
          stickers: [...document.querySelectorAll('.product [class*=sticker]')].map(s=>s.innerText.trim()).filter(Boolean),
          metaDesc: document.querySelector('meta[name=description]')?.content, title: document.title,
          sections
        };
      });
      res[it.id] = {id:it.id, url:it.url, path:new URL(it.url).pathname, ...d};
      console.log(idx, it.id, d.h1, d.gallery.length, d.mods.map(m=>m.title+':'+m.options.length).join(','), d.features.length, d.descText.length);
      if (idx%10===0) fs.writeFileSync(OUT+'/products.json', JSON.stringify(res,null,1));
      } catch(e){ console.log('ERR', it.url, e.message); }
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  fs.writeFileSync(OUT+'/products.json', JSON.stringify(res,null,1));
  await browser.close();
})();
