const { chromium } = require('playwright');
const fs = require('fs');
const OUT = './.scrape/data';
const B = 'https://kohani.com.ua';
const CATS = [
 ['katalog','Каталог',null],
 ['choboty','Чоботи','w'],['cherevyky','Черевики','w'],['kozaky','Казаки','w'],['uhhi','Угг','w'],
 ['lofery','Жіночі лофери','w'],['lofery/loretto','Мерієль','w-lofery'],['lofery/marsala','Марсала','w-lofery'],['lofery/lora-sabo','Лора сабо','w-lofery'],['lofery/lora','Аврора','w-lofery'],['liuso','Люссо','w-lofery'],['iva','Іва','w-lofery'],
 ['kedy','Кеди','w'],['bosonizhky','Жіночі босоніжки','w'],['tapky','Капці','w'],['tufli','Жіночі туфлі','w'],
 ['odiah','Одяг','w'],['zhylety','Жилети','w-odiah'],['kurtky','Куртки','w-odiah'],['briuky','Штани/Брюки','w-odiah'],['palto','Пальто','w-odiah'],
 ['krosivky','Кросівки','m'],['kedy/1140','Кеди','m'],['lora-vysoka','Лофери','m'],['kaptsi','Сабо','m'],['kaptsi/1145','Капці','m'],
];
async function settle(page){ for(let k=0;k<4;k++){ if((await page.content()).length>5000) return; await page.waitForTimeout(1500);} }
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}});
  await ctx.route(/googletagmanager|facebook|cloudflareinsights|google-analytics|binotel|tiktok/, r=>r.abort());
  const page = await ctx.newPage();
  const listing = {}; const catInfo = {};
  if (!fs.existsSync(OUT+'/listing.json')) {
  for (const [path,name,grp] of CATS) {
    listing[path] = [];
    for (let n=1; n<20; n++) {
      const u = n===1 ? `${B}/${path}/` : `${B}/${path}/filter/page=${n}/`;
      await page.goto(u, {waitUntil:'domcontentloaded', timeout:60000}).catch(e=>console.log('E',e.message));
      await settle(page); await page.waitForTimeout(800);
      const r = await page.evaluate(() => {
        const prods = (window.products||[]);
        const cards = prods.map(p => {
          const path = new URL(p.url).pathname;
          const a = [...document.querySelectorAll(`a[href="${path}"], a[href="${p.url}"]`)].find(a=>a.querySelector('img'));
          let card = a; for(let i=0;i<6&&card&&card.parentElement;i++){ card=card.parentElement; if(card.innerText && card.innerText.includes('грн')) break; }
          const img = a ? (a.querySelector('img').currentSrc || a.querySelector('img').src) : '';
          const stick = card ? [...card.querySelectorAll('[class*=stick], [class*=label], [class*=badge]')].map(s=>s.innerText.trim()).filter(Boolean) : [];
          const oldp = card ? [...card.querySelectorAll('[class*=old]')].map(s=>s.innerText.trim()).filter(Boolean) : [];
          return {...p, path, img, stick, oldp, cardText: card? card.innerText.slice(0,300):''};
        });
        const desc = (document.querySelector('.seo-text, .text, [class*=seo]')||{}).innerHTML || '';
        return {cards, desc, h1: document.querySelector('h1')?.innerText, url: location.href};
      });
      if (n===1) catInfo[path] = {name, grp, h1:r.h1, desc:r.desc};
      if (!r.cards.length) break;
      const before = listing[path].length;
      for (const c of r.cards) if (!listing[path].some(x=>x.id===c.id)) listing[path].push(c);
      console.log(path, n, r.cards.length, 'total', listing[path].length, r.url);
      if (listing[path].length===before) break;
      if (r.cards.length < 20) break;
    }
  }
  fs.writeFileSync(OUT+'/listing.json', JSON.stringify(listing,null,1));
  fs.writeFileSync(OUT+'/categories.json', JSON.stringify(catInfo,null,1));
  }
  console.log('listing done');
  await browser.close();
})();
