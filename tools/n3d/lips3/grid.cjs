const { chromium } = require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:3});
 const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('http://localhost:8811/n3d/lips.html?m=1');
 await p.waitForFunction(()=>window.__lips.state==='ready',null,{timeout:60000});
 await p.evaluate(()=>{document.getElementById('v-body').pause();});
 const shapes=['X','A','B','D','E','F','G'];
 for(const m of [1,2,3]){
   await p.evaluate(m=>{document.querySelector(`#methods button[data-m="${m}"]`).click();},m);
   for(const s of shapes){
     await p.evaluate(s=>window.__force(s),s); await p.waitForTimeout(250);
     const mp=await p.evaluate(()=>window.__lips.mouthPx);
     const W=Math.max(60,mp[2]*2.4), H=W*0.8;
     await p.screenshot({path:`g_${m}_${s}.png`,clip:{x:mp[0]-W/2,y:mp[1]-H*0.42,width:W,height:H}});
   }
 }
 await p.evaluate(()=>window.__force(null));
 await p.screenshot({path:'full.png'});
 console.log(JSON.stringify({errs,fps:await p.evaluate(()=>window.__lips.fps),load:await p.evaluate(()=>window.__lips.loadMs)}));
 await b.close();
})();
