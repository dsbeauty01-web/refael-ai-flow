const {open}=require('./lib.cjs'),fs=require('fs');(async()=>{const {p,close,errors}=await open('t-up',{extra:'&px=1'});
const R=await p.evaluate(()=>{const n=window.__n,B=n.B,T=n.T,o={};
 /* T pose: force identity through the hook */
 const A=n.api;const h=A.poseHook;A.poseHook=q=>{for(let j=0;j<14;j++){q[j*4]=1;q[j*4+1]=q[j*4+2]=q[j*4+3]=0}for(let i=56;i<69;i++)q[i]=0;q[59]=0;q[62]=0};window.RAWHANDS=1;A.nX=0;A.nZ=0;for(let i=0;i<60;i++)step(1/30);
 const v=new T.Vector3();for(const k in B){let q=B[k].parent;o[k]={p:B[k].getWorldPosition(v).toArray().map(x=>+x.toFixed(5)),par:q&&q.isBone?q.name:null}}
 /* mesh extents: sole, nose, face */
 const out={};const bb={};n.scene.traverse(m=>{if(m.isSkinnedMesh){const g=m.geometry.attributes.position,b=new T.Box3();for(let i=0;i<g.count;i+=3){m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);b.expandByPoint(v)}bb[m.name+'|'+(m.material.name||'')]=[b.min.toArray().map(x=>+x.toFixed(3)),b.max.toArray().map(x=>+x.toFixed(3))]}});
 return {o,bb}});
fs.mkdirSync('/dev/shm/g/w/ellie/m',{recursive:true});fs.writeFileSync('/dev/shm/g/w/ellie/m/rest.json',JSON.stringify(R.o));
for(const k of ['Hips','Spine','Spine1','Spine2','Neck','Head','HeadTop_End','LeftEye','LeftShoulder','LeftArm','LeftForeArm','LeftHand','LeftHandMiddle1','LeftUpLeg','LeftLeg','LeftFoot','LeftToeBase','LeftToe_End'])console.log(k,R.o[k].p.join(' '),R.o[k].par);console.log(R.bb,errors);await p.screenshot({path:'/dev/shm/g/look/tpose.png'});await close()})()
