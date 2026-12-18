const { chromium } = require('playwright');
const fs = require('fs');
const OUT = './.scrape/data';
const P = JSON.parse(fs.readFileSync(OUT+'/products.json'));
const ids = Object.keys(P).filter(id=>!P[id].gallery2);
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}});
  await ctx.route(/googletagmanager|facebook|cloudflareinsights|google-analytics|binotel|tiktok/, r=>r.abort());
  let i=0;
  async function worker(){
    const page = await ctx.newPage();
    while(i<ids.length){
      const id = ids[i++]; const p=P[id];
      try{
      await page.goto(p.url,{waitUntil:'domcontentloaded',timeout:60000});
      for(let k=0;k<5;k++){ if(await page.$('h1')) break; await page.waitForTimeout(1500);}
      await page.waitForTimeout(500);
      const d = await page.evaluate(()=>{
        const gallery=[...document.querySelectorAll('.gallery__link')].map(a=>a.getAttribute('data-href')).filter(Boolean);
        const feats=[...document.querySelectorAll('tr.product-features__row')].map(r=>{
          const th=r.querySelector('th'); const td=r.querySelector('td.product-features__cell');
          let name=th?th.childNodes[0].textContent.trim():''; if(!name&&th) name=th.innerText.split('\n')[0].trim();
          return [name, td?td.innerText.trim():''];
        });
        const sizeTables=[...document.querySelectorAll('.product-features table:not(.product-features__table) , .sizeChart')].map(t=>t.outerHTML).slice(0,3);
        const m = n => document.querySelector(`meta[property="${n}"]`)?.content||'';
        return {gallery, feats, sizeTables, ogImage:m('og:image'), color:m('product:color'), category:m('product:category'), canonical: document.querySelector('link[rel=canonical]')?.href};
      });
      Object.assign(p,{gallery2:d.gallery, feats:d.feats, ogImage:d.ogImage, color:d.color, ogCategory:d.category, canonical:d.canonical});
      if (d.sizeTables.length && !fs.existsSync(OUT+'/sizechart_'+id+'.html')) fs.writeFileSync(OUT+'/sizechart_'+id+'.html', d.sizeTables.join('\n<hr>\n'));
      console.log(i,id,d.gallery.length,d.feats.map(f=>f[0]).join('/'), d.color);
      }catch(e){console.log('ERR',id,e.message)}
    }
  }
  await Promise.all([worker(),worker(),worker()]);
  fs.writeFileSync(OUT+'/products.json', JSON.stringify(P,null,1));
  await browser.close();
})();
