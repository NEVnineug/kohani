// fetch binary via browser context (passes the cookie challenge)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto('https://kohani.com.ua/', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(2500);
  const pairs = JSON.parse(fs.readFileSync(process.argv[2]));
  let i=0;
  const conc = 6;
  async function worker(){ while(i<pairs.length){ const [url,dest]=pairs[i++]; if(fs.existsSync(dest)) continue; try{ const r = await ctx.request.get(url,{timeout:60000}); if(r.ok()){ fs.writeFileSync(dest, await r.body()); } else console.log('fail', r.status(), url);}catch(e){console.log('err',url,e.message)} } }
  await Promise.all(Array.from({length:conc},worker));
  await browser.close();
})();
