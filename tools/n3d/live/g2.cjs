const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>console.log('PAGE',e.message));await p.route('**/npm/three@0.188.0/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('/dev/shm/t/package/'+r.request().url().split('three@0.188.0/')[1])}));
await p.goto('http://127.0.0.1:8978/site/live.html?film=1&c='+process.argv[2]+(process.argv[3]||''));await p.waitForFunction('window.ready',null,{timeout:90000});console.log('ready');
if(process.argv[2]==='nova'){await p.evaluate('begin(false)');await p.waitForTimeout(400)}
const shots=JSON.parse(process.argv[4]);let t=0;for(const [T,n,tap] of shots){if(tap){await p.evaluate(()=>document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown')));await p.waitForTimeout(1500)}
 await p.evaluate(`(()=>{const r=__n.renderer.render;__n.renderer.render=()=>{};for(let i=0;i<${Math.round((T-t)*30)}-1;i++)step(1/30);__n.renderer.render=r;step(1/30)})()`);t=T;const d=await p.evaluate(()=>document.getElementById('c').toDataURL('image/jpeg',.85));fs.writeFileSync(n+'.jpg',Buffer.from(d.split(',')[1],'base64'));console.log(n,await p.evaluate('JSON.stringify([P.n,LOG.slice(-1)])'))}
await b.close()})()
