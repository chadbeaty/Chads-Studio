const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1080,height:1920}, deviceScaleFactor:1 });
  await p.goto('file://' + __dirname + '/overlay.html'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const show = async (id) => p.evaluate((id)=>{for(const e of document.querySelectorAll('.layer'))e.style.display='none';document.getElementById(id).style.display='block'},id);
  await show('bg'); await p.screenshot({path:'bg.png'});
  await p.evaluate(()=>document.getElementById('cap').style.visibility='hidden'); await p.screenshot({path:'bg-nocap.png'});
  await show('done'); await p.screenshot({path:'done.png', omitBackground:true});
  await show('dirty'); await p.screenshot({path:'dirty.png', omitBackground:true});
  await b.close();
})();
