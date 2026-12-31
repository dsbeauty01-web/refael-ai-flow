// Rio's own first picture: the start screen of c=rio-up without buttons, phone and wide.  node poster.cjs PORT OUTDIR
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),fs=require('fs');const [port,out]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio']});
for(const [n,w,h,d] of [['p',384,693,2],['w',1280,720,1.5]]){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:d}),p=await ctx.newPage();
await p.route('**/npm/three@0.188.0/**',r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync('/dev/shm/t/package/'+r.request().url().split('three@0.188.0/')[1])}));
await p.goto(`http://127.0.0.1:${port}/site/play.html?c=rio-up`);await p.waitForFunction('window.ready===true',null,{timeout:200000});await p.waitForTimeout(6000);
await p.addStyleTag({content:'body>*:not(#c),#cr#cr#cr#cr{display:none!important;visibility:hidden!important;opacity:0!important}'});await p.waitForTimeout(1500);await p.screenshot({path:`${out}/rio-hello-${n}.png`});await ctx.close()}await b.close()})();
