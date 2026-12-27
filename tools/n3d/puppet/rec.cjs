const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process');const [,,A,B,out]=process.argv,FPS=25;(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:540,height:960}});p.on('pageerror',e=>console.log('PAGE',e.message));
await p.addInitScript(()=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}});
await p.route('**/npm/three@0.188.0/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync('/dev/shm/t/package/'+r.request().url().split('three@0.188.0/')[1])}));
await p.goto('http://127.0.0.1:' + (process.env.PORT || 8978) + '/site/puppet.html?film=1&bot=1');await p.waitForFunction('window.ready',null,{timeout:90000});await p.evaluate('begin(false)');await p.waitForTimeout(800);
await p.addStyleTag({content:'*{transition:none!important}'});
if(+A)await p.evaluate(n=>{const u=__n.renderer.render;__n.renderer.render=()=>{};for(let i=0;i<n;i++)step(1/25);__n.renderer.render=u},+A);
const f=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',out]);const t0=Date.now();
for(let i=+A;i<+B;i++){await p.evaluate('step(1/25)');const j=await p.screenshot({type:'jpeg',quality:93});if(!f.stdin.write(j))await new Promise(r=>f.stdin.once('drain',r));if((i-A)%50===0)console.log(i,((Date.now()-t0)/1000/(i-A+1)).toFixed(2))}
f.stdin.end();await new Promise(r=>f.on('close',r));fs.writeFileSync(out+'.log.json',JSON.stringify(await p.evaluate('LOG')));console.log('DONE',out);await b.close()})()
