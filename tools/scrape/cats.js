const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const res = {};
  for (const u of ['https://kohani.com.ua/zhinochi/','https://kohani.com.ua/choloviche/','https://kohani.com.ua/lofery/','https://kohani.com.ua/odiah/','https://kohani.com.ua/kedy/','https://kohani.com.ua/kaptsi/','https://kohani.com.ua/lora-vysoka/']) {
    await page.goto(u, { waitUntil: 'networkidle' }).catch(()=>{});
    await page.waitForTimeout(1500);
    if ((await page.content()).length < 3000) await page.waitForTimeout(3000);
    res[u] = await page.evaluate(() => {
      const main = document.querySelector('main, #main, .main') || document.body;
      const h1 = document.querySelector('h1')?.innerText;
      const crumbs = [...document.querySelectorAll('.breadcrumbs a, .breadcrumbs span, [class*=breadcrumb] a')].map(a=>a.innerText.trim());
      const cats = [...document.querySelectorAll('a')].filter(a=>a.closest('[class*=catalog]') || a.closest('[class*=category]')).map(a=>[a.getAttribute('href'), a.innerText.trim(), (a.querySelector('img')||{}).src||'']).filter(x=>x[1]);
      const prods = (window.products||[]).length;
      const desc = document.querySelector('.seo-text, [class*=description], .text')?.innerText?.slice(0,1500);
      return {h1, crumbs, cats: cats.slice(0,40), prods, desc};
    });
  }
  console.log(JSON.stringify(res,null,1));
  await browser.close();
})();
