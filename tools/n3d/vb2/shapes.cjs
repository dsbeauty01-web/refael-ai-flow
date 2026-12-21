const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  const errs=[]; pg.on('pageerror',e=>errs.push(String(e))); pg.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await pg.goto('http://localhost:8765/n3d/versionB2.html',{waitUntil:'load'});
  await pg.waitForFunction(()=>!document.getElementById('play').disabled,{timeout:30000});
  await pg.evaluate(()=>{ document.getElementById('boot').style.display='none'; window.__lpLock=true; const v=document.getElementById('v-body'); v.pause(); v.currentTime=0; });
  await pg.waitForTimeout(400);
  await pg.screenshot({path:'full.png'});
  // mouth position on screen: canonical box -> frame track -> canvas
  const box=await pg.evaluate(()=>{ const v=document.getElementById('v-body'), cv=document.getElementById('stage'), r=cv.getBoundingClientRect();
    const s=Math.max(cv.width/720,cv.height/720)*0.5, x=(cv.width-720*s)/2, y=(cv.height-720*s)/2;
    const x0=297,y0=179,w=111,h=100; const k=cv.width/r.width;
    return {x:(x+(x0-5)*s)/k + r.left, y:(y+(y0-8)*s)/k + r.top, width:(w+10)*s/k, height:(60)*s/k}; });
  console.log(JSON.stringify(box)); for(const k of ['X','A','B','C','D','E','F','G','H']){
    await pg.evaluate(k=>{ Object.assign(window.__LP, window.__MOUTH[k]); },k); await pg.waitForTimeout(120);
    await pg.screenshot({path:`m_${k}.png`, clip:box});
  }
  console.log(JSON.stringify({box,errs:errs.slice(0,5)}));
  await b.close();
})();
