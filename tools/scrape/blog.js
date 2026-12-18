const { chromium } = require('playwright');
const fs = require('fs');
const OUT = './.scrape/data';
const slugs = ['kleiovi-systemy-na-vodnii-osnovi-kohani','materialy-u-vyrobnytstvi-vzuttia','erp-na-vzuttievomu-vyrobnytstvi','kolodka-prykhovana-arkhitektura-vzuttia','yak-kohani-stvoriuie-yakist-vzuttia','yak-pravylno-dohliadaty-za-vzuttiam-porady-dlia-dovhovichnosti-ta-idealnoho-vyhliadu','yak-pravylno-obyraty-vzuttia-onlain-holovni-porady-ta-osoblyvosti','yak-pravylno-robyty-zamiry-stopy','privacypolicy','pro-nas','oplata-i-dostavka','obmin-ta-povernennya','kontaktna-informatsiya','store-reviews'];
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  await ctx.route(/googletagmanager|facebook|cloudflareinsights|google-analytics|binotel|tiktok/, r=>r.abort());
  const page = await ctx.newPage();
  const res = {};
  // blog listing images
  await page.goto('https://kohani.com.ua/blog/',{waitUntil:'domcontentloaded'}); for(let k=0;k<5;k++){ if(await page.$('h1')) break; await page.waitForTimeout(1500);}
  res._list = await page.evaluate(()=>[...document.querySelectorAll('a')].filter(a=>a.querySelector('img')).map(a=>[a.getAttribute('href'), a.querySelector('img').currentSrc||a.querySelector('img').src, a.closest('article,li,div')?.innerText.slice(0,300)]));
  for (const s of slugs) {
    await page.goto('https://kohani.com.ua/'+s+'/',{waitUntil:'domcontentloaded'}); for(let k=0;k<5;k++){ if(await page.$('h1')) break; await page.waitForTimeout(1500);}
    await page.waitForTimeout(500);
    res[s] = await page.evaluate(()=>{
      const h1=document.querySelector('h1');
      let c = h1; // find content container: nearest ancestor with lots of text
      let best=null; document.querySelectorAll('.text, article, .article, .content, main').forEach(e=>{ if(!best || (e.innerText.length>best.innerText.length && !e.querySelector('footer'))) best=e; });
      const t = document.querySelector('.article-text, .text') || best;
      return {h1:h1?.innerText, title:document.title, metaDesc:document.querySelector('meta[name=description]')?.content, html:t?t.innerHTML:'', date:(document.querySelector('[class*=date], time')||{}).innerText||'', imgs:[...(t?t.querySelectorAll('img'):[])].map(i=>i.src), ogImage: document.querySelector('meta[property="og:image"]')?.content};
    });
    console.log(s, res[s].h1, res[s].html.length, res[s].date, res[s].imgs.length);
  }
  fs.writeFileSync(OUT+'/pages.json', JSON.stringify(res,null,1));
  await browser.close();
})();
