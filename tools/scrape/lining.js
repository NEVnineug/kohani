const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx=await b.newContext(); await ctx.route(/googletagmanager|facebook|cloudflareinsights/, r=>r.abort());
  const page = await ctx.newPage();
  for (const u of ['https://kohani.com.ua/lora-castore-zamsha-zi-shkirianoiu-pidkladko-36-rozmir/','https://kohani.com.ua/kedy-satone-kolir-chornyi-naturalna-shkira-shkirianyi-pidklad-40/','https://kohani.com.ua/lora-vysoka-zamsh-chornoho-koloru-shkirianyy-pidklad-pidoshva-krem/42-rozmir/']) {
    await page.goto(u,{waitUntil:'domcontentloaded'}); for(let k=0;k<5;k++){ if(await page.$('h1')) break; await page.waitForTimeout(1500);}
    await page.waitForTimeout(1000);
    const mods = await page.$$('.modification');
    const last = mods[mods.length-1]; const first=mods[0];
    for (const m of mods) {
      const title = await m.$eval('.modification__title', e=>e.innerText.trim());
      if (title==='Розмір') continue;
      const btns = await m.$$('.modification__button');
      for (let i=0;i<btns.length;i++){
        const bs = await (await page.$$('.modification'))[mods.indexOf(m)].$$('.modification__button');
        const lbl = await bs[i].innerText();
        await bs[i].click().catch(()=>{}); await page.waitForTimeout(2500);
        console.log(u.slice(22,60), title, lbl.trim(), '->', await page.$eval('.product-price__item', e=>e.innerText), await page.$eval('h1',e=>e.innerText), page.url().slice(22));
      }
    }
  }
  await b.close();
})();
