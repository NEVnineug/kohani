const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const out = process.argv[2];
  const urls = process.argv.slice(3);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const u of urls) {
    await page.goto(u, { waitUntil: 'networkidle', timeout: 60000 }).catch(e=>console.log('err',e.message));
    await page.waitForTimeout(2500);
    if ((await page.content()).length < 2000) { await page.waitForLoadState('networkidle').catch(()=>{}); await page.waitForTimeout(3000); }
    const slug = (new URL(page.url()).pathname.replace(/\//g,'_') || '_') ;
    const html = await page.content();
    fs.writeFileSync(`${out}/page${slug}.html`, html);
    // scroll to trigger lazy
    await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,150));}});
    await page.waitForTimeout(1000);
    await page.screenshot({ path: `${out}/shot${slug}.png`, fullPage: true });
    const text = await page.evaluate(()=>document.body.innerText);
    fs.writeFileSync(`${out}/text${slug}.txt`, text);
    const links = await page.evaluate(()=>[...document.querySelectorAll('a')].map(a=>a.href+' | '+a.innerText.trim().slice(0,60)));
    fs.writeFileSync(`${out}/links${slug}.txt`, [...new Set(links)].join('\n'));
    console.log(u, '->', page.url(), html.length, 'title:', await page.title());
  }
  await browser.close();
})();
