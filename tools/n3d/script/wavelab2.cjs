/* WAVE LAB 2 (n17, 29 Dec 2026): the moves of the script (tools/n3d/SCRIPT-wave-upgroove.md), same reading side: wavelab.py. Before that: WAVE LAB (n14, 29 Dec 2026): what does the page's REAL tracker give back of a small arm movement? The drawn child (doll.js) holds an arm out, moves one joint, the tracker looks.
     NODE_PATH=/opt/npm-tools/node_modules node tools/n3d/qa/wavelab.cjs <out folder>      then   python3 -I tools/n3d/qa/wavelab.py <out folder>/sig.json
   Needs the tracker package (MP_DIR, see README.md). About 7 minutes. Numbers and what they changed: WAVE-SEEING.md. */
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'../../..'),DOLL=process.env.DOLL||ROOT+'/tools/n3d/qa/doll.js',MP=process.env.MP_DIR||'/dev/shm/p/mp/package',OUT=process.argv[2]||'/dev/shm/out/wavelab';fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];let f=u==='/'?null:u.startsWith('/mp/')?MP+u.slice(3):u==='/doll.js'?DOLL:u==='/bench.js'?ROOT+'/tools/n3d/games/bench_page.js':ROOT+u;
 if(!f){r.setHeader('content-type','text/html');return r.end('<script src=/doll.js></script><script src=/bench.js></script>');}
 if(!fs.existsSync(f)){r.statusCode=404;return r.end();} r.setHeader('content-type',/js$/.test(f)?'text/javascript':/wasm$/.test(f)?'application/wasm':/json$/.test(f)?'application/json':'application/octet-stream');fs.createReadStream(f).pipe(r);}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:'+srv.address().port+'/');
 const out=await p.evaluate(async()=>{
  const mp=await import('/mp/vision_bundle.mjs'),fsr=await mp.FilesetResolver.forVisionTasks(location.origin+'/mp/wasm');
  const base=await (await fetch('/tools/n3d/games/lm/sway-mid.json')).json(),basef=await (await fetch('/tools/n3d/games/lm/sway-far.json')).json();
  const RES={},cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)};
  const get=(d,t)=>{const N=d.f.length,m=2*(N-1),i0=Math.floor(t*d.fps)%m,i=i0<N?i0:m-i0,f=d.f[i]||d.f[0],P=Array.from({length:33},()=>null);d.pts.forEach((j,q)=>P[j]={x:f[q*3]/1e4,y:f[q*3+1]/1e4,z:0,visibility:f[q*3+2]/100});const FILL={1:0,2:0,3:0,4:0,5:0,6:0,9:0,10:0,17:15,21:15,18:16,22:16,29:27,31:27,30:28,32:28};for(const j in FILL)P[j]={...P[FILL[j]]};return P;};
  let ts=0;
  const bump=u=>Array.from({length:8},(_,k)=>{const d=Math.abs(k-u)/1.7;return d<1?Math.cos(d*Math.PI/2)**2:0;});
  const body2d=(lv,out,amp)=>[0,1].map(s=>{const g=s?1:-1,l=s?lv.slice(4):[lv[3],lv[2],lv[1],lv[0]],o=out[s],S=[g*.5,.14*l[0]*amp],a=(1-o)*-1.35,X=[.72,.66,.36],y=[0,.26*l[1]*amp-.05*l[2],.24*l[2]*amp-.02,-.10+.20*l[3]*amp];const P=[S];let px=S[0],py=S[1];for(let i=0;i<3;i++){const dy=cl((y[i+1]-y[i])/X[i],-.92,.92),an=Math.asin(dy)*o+a;px+=g*Math.cos(an)*X[i];py+=Math.sin(an)*X[i];P.push([px,py]);}return P;});
  const CASES=[];/* the new moves of the script: handup = the hand bends up at the wrist, forearm still (1 = 65 degrees, .5 = 33); handdrop = the same downwards; bucket = elbow up, forearm and hand hang down (1 = hers, .5 = half) */
  for(const vn of ['mid','far'])for(const k of ['bstill','still'])CASES.push([vn,k,1,1,20]);
  for(const vn of ['mid','far'])for(const k of ['handup','handdrop','bucket'])for(const amp of [1,.5])CASES.push([vn,k,amp,1,14]);
  for(const [vn,kind,amp,o,len] of CASES){const d=vn==='mid'?base:basef;
   const lm=await mp.PoseLandmarker.createFromOptions(fsr,{baseOptions:{modelAssetPath:'/public/n3d/puppet/pose.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1});
   const cv=document.createElement('canvas');cv.width=480;cv.height=640;const g=cv.getContext('2d',{willReadFrequently:true}),A=.75,rows=[];
   const D=kind==='full'?6.6:kind==='r1'?3.8:1.9,W=kind==='full'||kind==='r1'?1.6:2.2;
   for(let i=0;i<len*18;i++){const t=i/18,B=get(d,t);let lv=new Array(8).fill(0),k=t<2?-1:((t-2)%(D+W))/D,l=0,extra=null;if(k>=0&&k<1){if(kind==='wrist')l=lv[6]=ss(.5-.5*Math.cos(k*2*Math.PI));if(kind==='elbow')l=lv[5]=ss(.5-.5*Math.cos(k*2*Math.PI));if(kind==='shoulder')l=lv[4]=ss(.5-.5*Math.cos(k*2*Math.PI));if(/^(hand|bucket)/.test(kind))l=ss(.5-.5*Math.cos(k*2*Math.PI));if(kind==='r1'){lv=bump(8.4+(2.6-8.4)*k).map((v,i)=>i>3?v:0);l=.5;}if(kind==='full'){lv=bump(8.4+(-1.4-8.4)*k);l=.5;}}
    const out=[kind==='full'?o:0,o],c=[(B[11].x+B[12].x)/2,(B[11].y+B[12].y)/2],sw=Math.hypot((B[11].x-B[12].x)*A,B[11].y-B[12].y),b=body2d(lv,out,amp);
    const R1=b[1],go=(i,an,L)=>{R1[i]=[R1[i-1][0]+Math.cos(an)*L,R1[i-1][1]+Math.sin(an)*L];};if(/^hand/.test(kind)||kind==='still'){go(1,0,.72);go(2,-.03,.66);go(3,-.05+(kind==='handup'?1.13:kind==='handdrop'?-1.13:0)*l*amp,.36);}if(/^b/.test(kind)){const A0=-.44,A1=.36;go(1,A0+(A1-A0)*l*amp,.72);go(2,-1.31-.17*l*amp,.66);go(3,-1.45,.36);}if(kind==='fore'){b[1][2][1]+=.3*l*amp;b[1][3][1]+=.44*l*amp;}
    [[1,[12,14,16,20]],[0,[11,13,15,19]]].forEach(([s,I])=>b[s].forEach((q,k)=>{const x=1-(.5+q[0]*sw/A)+(c[0]-.5);if(k)B[I[k]]={x,y:c[1]-q[1]*sw,z:0,visibility:.95};else B[I[0]]={...B[I[0]],y:B[I[0]].y-q[1]*sw};}));
    DOLL.paint(g,480,640,B,{});const r=lm.detectForVideo(cv,ts+=56),K=r.landmarks[0];rows.push(K?[+t.toFixed(3),+l.toFixed(3),[7,8,11,12,13,14,15,16,19,20].map(j=>[+K[j].x.toFixed(5),+K[j].y.toFixed(5),+K[j].visibility.toFixed(2)])]:null);}
   RES[[vn,kind,amp,o].join(' ')]=rows;lm.close();}
  return RES;});
 fs.writeFileSync(OUT+'/sig.json',JSON.stringify(out));await b.close();srv.close();});
