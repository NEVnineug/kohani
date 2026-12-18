const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('https://kohani.com.ua/', { waitUntil: 'networkidle' }).catch(()=>{});
  await page.waitForTimeout(3000);
  const r = await page.evaluate(() => {
    const out = {};
    const cs = (sel) => { const e=document.querySelector(sel); if(!e) return null; const s=getComputedStyle(e); return {font:s.fontFamily, color:s.color, bg:s.backgroundColor, size:s.fontSize}; };
    out.body = cs('body');
    out.h1 = cs('h1');
    const colors = {};
    document.querySelectorAll('*').forEach(e=>{const s=getComputedStyle(e); [s.color,s.backgroundColor,s.borderTopColor].forEach(c=>{colors[c]=(colors[c]||0)+1;});});
    out.colors = Object.entries(colors).sort((a,b)=>b[1]-a[1]).slice(0,30);
    const fonts={}; document.querySelectorAll('*').forEach(e=>{const f=getComputedStyle(e).fontFamily; fonts[f]=(fonts[f]||0)+1}); out.fonts=fonts;
    out.imgs = [...document.querySelectorAll('img')].map(i=>[i.currentSrc||i.src, i.alt, i.className, i.naturalWidth+'x'+i.naturalHeight]);
    out.bgs = [...document.querySelectorAll('*')].map(e=>getComputedStyle(e).backgroundImage).filter(b=>b!=='none');
    out.svgs = [...document.querySelectorAll('.logo, [class*=logo]')].map(e=>e.outerHTML.slice(0,800));
    out.fontfaces = [...document.fonts].map(f=>f.family+' '+f.weight+' '+f.status);
    return out;
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})();
