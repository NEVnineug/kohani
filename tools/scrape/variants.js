const { chromium } = require('playwright');
const fs=require('fs');
const OUT='./.scrape/data';
const P=JSON.parse(fs.readFileSync(OUT+'/products.json'));
const ids=Object.keys(P).filter(id=>P[id].mods.some(m=>m.title!=='Розмір'&&m.options.length>1));
console.log('todo',ids.length);
const V={};
(async () => {
  const b = await chromium.launch(); const ctx=await b.newContext(); await ctx.route(/googletagmanager|facebook|cloudflareinsights/, r=>r.abort());
  let i=0;
  async function w(){ const page=await ctx.newPage();
  while(i<ids.length){ const id=ids[i++]; const p=P[id]; V[id]=[];
    const mi=p.mods.findIndex(m=>m.title!=='Розмір'&&m.options.length>1);
    for (let k=0;k<p.mods[mi].options.length;k++){
      await page.goto(p.url,{waitUntil:'domcontentloaded'}); for(let q=0;q<5;q++){ if(await page.$('h1')) break; await page.waitForTimeout(1500);}
      await page.waitForTimeout(600);
      const mods=await page.$$('.product__modifications .modification');
      const btns=await mods[mi].$$('.modification__button');
      const lbl=(await btns[k].innerText()).trim();
      const active=(await btns[k].getAttribute('class')).includes('active');
      if(!active){ await btns[k].click().catch(()=>{}); await page.waitForTimeout(2500); }
      const r=await page.evaluate(()=>({price:document.querySelector('.product-price__item')?.innerText, old:document.querySelector('.product-price__old')?.innerText||'', h1:document.querySelector('h1').innerText, url:location.pathname, avail:document.querySelector('.product-header__availability')?.innerText.trim(), sizes:[...document.querySelectorAll('.modification')].filter(m=>m.querySelector('.modification__title').innerText.trim().startsWith('Розмір')).flatMap(m=>[...m.querySelectorAll('.modification__button')].map(b=>b.innerText.trim()))}));
      V[id].push({lining:lbl, ...r}); console.log(id,lbl,r.price,r.url);
    }
  }}
  await Promise.all([w(),w(),w()]);
  fs.writeFileSync(OUT+'/variants.json',JSON.stringify(V,null,1));
  await b.close();
})();
