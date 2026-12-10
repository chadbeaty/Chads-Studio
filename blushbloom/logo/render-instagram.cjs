// Renders 1080x1080 Instagram profile pictures from instagram.html.
// node render-instagram.cjs  ->  instagram-1-blush.png, instagram-2-plum.png, instagram-3-wordmark.png, instagram-compare.png
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const word='<div class="word">Blush<i>&amp;</i>Bloom</div>';
const variants=[
  ['a','560','', 'instagram-1-blush.png'],
  ['b','560','', 'instagram-2-plum.png'],
  ['c','400',word,'instagram-3-wordmark.png'],
];
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080},deviceScaleFactor:1});
  const src=fs.readFileSync(path.join(__dirname,'instagram.html'),'utf8');
  for(const [cls,size,w,out] of variants){
    await p.setContent(src.replace('VARIANT',cls).replace(/SIZE/g,size).replace('WORD',w),{waitUntil:'networkidle'});
    await p.evaluate(()=>document.fonts.ready);
    await p.locator('#A').screenshot({path:path.join(__dirname,out)});
  }
  // Comparison sheet: each option as Instagram shows it (circle), big and at feed size.
  const imgs=variants.map(v=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,v[3])).toString('base64'));
  const labels=['1 · Blush','2 · Plum','3 · With name'];
  const cell=(src,i)=>`<div class="c"><img src="${src}" class="big"><div class="row"><img src="${src}" class="sm"><img src="${src}" class="xs"></div><p>${labels[i]}</p></div>`;
  await p.setViewportSize({width:1500,height:760});
  await p.setContent(`<html><body style="margin:0;background:#fafafa;font:600 30px system-ui,sans-serif;color:#222">
  <style>.w{display:flex;gap:40px;padding:50px;justify-content:center}.c{text-align:center}
  img{border-radius:50%;display:block}.big{width:420px;height:420px;box-shadow:0 0 0 1px #ddd}
  .row{display:flex;gap:24px;justify-content:center;align-items:center;margin-top:28px}.sm{width:150px;height:150px}.xs{width:44px;height:44px}
  p{margin:22px 0 0}</style><div class="w">${imgs.map(cell).join('')}</div></body></html>`);
  await p.screenshot({path:path.join(__dirname,'instagram-compare.png')});
  await b.close();
})();
