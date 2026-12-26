
// Metres, Y up, +Z forward. Place under the central chair's dummy root.
function createShowinway(T,portrait){
const root=new T.Group();root.name='Showinway'
function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
const v=(...a)=>new T.Vector3(...a),materials={}
function mesh(g,geo,col,x=0,y=0,z=0){let m=new T.Mesh(geo,typeof col==='object'?col:materials[col]??=new T.MeshStandardMaterial({color:col,roughness:.76}));g.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
const ballGeo=new T.SphereGeometry(1,24,16),boxGeo=new T.BoxGeometry()
function ball(g,c,x,y,z,w,h,d){let m=mesh(g,ballGeo,c,x,y,z);m.scale.set(w,h,d);return m}
function box(g,c,x,y,z,w,h,d){let m=mesh(g,boxGeo,c,x,y,z);m.scale.set(w,h,d);return m}
function line(g,c,r,...p){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>v(...a))),24,r,10),c)}
const skin=0xd39174,hair=0x14111c,navy=0x14192b,ink=0x101322,metal=0x323d54

const body=group(root,0,.223,-.004),H=group(root,0,1.2,.021),eyes=[]
body.scale.set(.28,.345,.29)
const neckProfile=[[.049,1.022],[.051,1.042],[.052,1.061],[.05,1.09],[.055,1.119],[.06,1.155]]
const neck=mesh(root,new T.LatheGeometry(neckProfile.map(p=>new T.Vector2(...p)),36),0xb77b67)
neck.scale.z=1.04
const profile=[[.54,1.096],[.671,1.15],[.68,1.25],[.715,1.32],[.684,1.46],[.731,1.89],[.748,2.107],[.664,2.234],[.49,2.31],[.287,2.404],[.21,2.408]]
const knit=mesh(body,new T.LatheGeometry(new T.SplineCurve(profile.map(p=>new T.Vector2(...p))).getPoints(52),56),navy);knit.scale.z=.593
const fabric=knit.geometry.attributes.position
for(let i=0;i<fabric.count;i++){
 const x=fabric.getX(i),y=fabric.getY(i),z=fabric.getZ(i)
 const fold=(.014*Math.sin(23*y+6*x)+.008*Math.cos(34*y-4*x))*Math.min(1,Math.abs(x)*2)
 const tension=Math.exp(-(((Math.abs(x)-.55)/.17)**2+((y-1.89)/.37)**2))
 const ripple=.022*tension*Math.sin(28*y+15*Math.abs(x))
 const dip=.095*Math.max(0,z)*Math.exp(-((2.35-y)**2)/.012)
 fabric.setXYZ(i,x*(1+fold*.48),y-dip+fold*.38,z*(1-fold*.55)+ripple)
}

knit.geometry.computeVertexNormals()
const collar=mesh(body,new T.TorusGeometry(.263,.023,12,64),ink,0,2.379,0)
collar.rotation.x=1.94;collar.scale.y=.91
ball(body,ink,0,1.23,0,.68,.28,.43)
// Dimensions in portrait pixels relative to the bridge of the nose.
const profileFace=[[51,5,5],[75,62,54],[100,74,72],[125,78,80],[145,78,83],[154,77,84],[162,77,84],[170,76,84],[178,75,84],[189,73,85],[199,71,85],[207,69,85],[214,67,85],[220,65,86],[229,63,87],[239,60,88],[246,57,87],[254,52,84],[264,44,80],[274,33,77],[282,22,72],[287,11,65],[289,1,58]]
const unit=1/146
function point(x,y,z){return [x*unit,(172-y)*unit,z*unit]}
function front(x,y){
 const i=Math.max(1,profileFace.findIndex(row=>row[0]>=y)),[a,w,d]=profileFace[i-1],[b,W,D]=profileFace[i],t=(y-a)/(b-a)
 const q=Math.abs(x),peak=(u,v,r,h)=>Math.exp(-(((q-u)/r)**2+((y-v)/h)**2))
 return (d+(D-d)*t)*Math.sqrt(Math.max(0,1-(x/(w+(W-w)*t))**2))+
  9*peak(0,211,10,9)+6*peak(0,192,8,23)+5*peak(13,214,6,5)-4*peak(34,170,19,10)+5*peak(45,197,19,18)+3*peak(0,271,25,13)
}

const tex=new T.Texture(portrait);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;tex.anisotropy=4
function surface(name,rows,sample,brightness){
 const pos=[],uv=[],idx=[],colors=[],N=72
 for(let j=0;j<=rows;j++)for(let i=0;i<=N;i++){
 const a=i*2*Math.PI/N, [x,y,z,u,v,k]=sample(j,a)
 pos.push(...point(x,y,z));uv.push(u/274,1-v/298);colors.push(k,k,k)
 if(i&&j){const b=j*(N+1)+i;idx.push(b-1,b,b-N-1,b-1,b-N-1,b-N-2)}
 }
 const geo=new T.BufferGeometry()
 for(const [key,arr,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 geo.setIndex(idx);geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({map:tex,color:0xc4c4c4,roughness:.9,vertexColors:true,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:brightness,side:T.DoubleSide})
 const m=mesh(H,geo,mat);m.name=name
}
surface('Face',profileFace.length-1,(j,a)=>{
 const [y,w]=profileFace[j],c=Math.cos(a),x=w*Math.sin(a)
 const z=c>0?front(x,y):c*w*1.16
 const u=136+(c>=0?x*.994:Math.sign(x)*w*.973)
 return [x,y,z+(1-Math.max(0,c))*Math.max(0,y-249)*1.42,u,Math.min(284,Math.max(96,y)),.68+.32*Math.max(0,c)]
},.47)
for(const s of [-1,1]){
 const ear=group(H,...point(s*75,197,0));ear.rotation.z=-s*.235;ear.rotation.y=s*.46;ball(ear,skin,0,0,0,.094,.179,.066)
 ball(ear,0xc7725e,0,.012,.054,.059,.114,.014)
 line(ear,skin,.012,[-s*.028,.052,.063],[s*.02,.087,.067],[s*.035,.033,.07],[s*.016,-.05,.066])
}
surface('Waves',22,(j,a)=>{
 const c=Math.cos(a),t=j/22,q=Math.sin(a)

 const edge=c>0?88+18*q*q+79*Math.pow(Math.abs(q),5)+2*Math.sin(17*a):185-37*c
 const wave=3*Math.sin(13*a+6*t)+2*Math.sin(21*a-6*t)
 const lat=t*Math.acos((122-edge)/103)
 const r=(101+wave)*Math.sin(lat)
 const x=q*r+11*(1-t)**2,y=122-103*Math.cos(lat)+(wave-q*13)*Math.sin(Math.PI*t)
 const z=c*r*1.1-9+Math.max(0,c)*9*t
 const mix=Math.min(1,Math.max(0,(c+.42)/.68))
 const u=136+x*(.55+.39*mix),v=Math.min(y+1,89+77*Math.pow(Math.abs(x)/100,4))
 const back=61+15*Math.sin(3*a+2*t)+8*Math.cos(8*t+q)

 return [x,y,z,u,Math.max(29,back*(1-mix)+v*mix),.52+.48*mix]
},.27)

// Wavy, tapered locks around the part and temples.
const tones=[0x14121c,0x211e29,0x11101a,0x22202c]
for(const side of [-1,1]){
 for(let j=0;j<13;j++){
 const d=j/12,h=(side>0?9:-7)+4*Math.sin(j*2.6)
 const curve=new T.CatmullRomCurve3([
 [4,71-27*d,82-80*d],[side*35,39-h-7*d,75-102*d],
 [side*75,56-h+9*d,63-126*d],[side*(95+4*Math.cos(j*2)),95+14*d,32-98*d],
 [side*(84-17*d),141+41*d,18-86*d]
 ].map(p=>v(...point(...p))))
 const geo=new T.TubeGeometry(curve,18,1,7),p=geo.attributes.position
 for(let i=0;i<=18;i++){
 const t=i/18,o=curve.getPointAt(t),r=(.059+.017*Math.cos(j*4))*Math.pow(Math.sin(.05+3.09*t),.68)
 for(let k=i*8;k<i*8+8;k++){
 const pt=v().fromBufferAttribute(p,k).sub(o).multiplyScalar(r).add(o)
 p.setXYZ(k,pt.x,pt.y,pt.z)
 }}
 geo.computeVertexNormals();mesh(H,geo,tones[j%4])
 if(j%2===0){
  for(let m=0;m<3;m++){
   const strandPath=[]
   for(let n=0;n<18;n++)strandPath.push(v().fromBufferAttribute(p,n*8+m+1))
   mesh(H,new T.TubeGeometry(new T.CatmullRomCurve3(strandPath),18,.003,4),tones[(j+m+1)%4])
  }
 }
 }
}
// Swept fringe and temple wisps with tapered ends.
function strand(path,width,tone){
 const curve=new T.CatmullRomCurve3(path.map(p=>v(...point(...p))))
 const geo=new T.TubeGeometry(curve,20,1,5),p=geo.attributes.position
 for(let i=0;i<=20;i++){
  const t=i/20,o=curve.getPointAt(t),r=width*unit*(.008+Math.pow(Math.sin(.48+2.66*t),.9))
  for(let j=0;j<6;j++){
   const k=i*6+j,pt=v().fromBufferAttribute(p,k).sub(o).multiplyScalar(r).add(o)
   p.setXYZ(k,pt.x,pt.y,pt.z)
  }
 }
 geo.computeVertexNormals();mesh(H,geo,tone)
}
for(let j=0;j<8;j++){
 const d=j-3
 strand([[3,60,81],[21,43+d,87],[39+d,66,102],[36+d,103,94],[18+d*1.8,127-d,82]],j%2?1.3:2.35,tones[j%4])
}
for(const s of [-1,1])for(let j=0;j<10;j++){
 const d=j*2
 strand([[s*6,67,79],[s*(37+d),56-d,82-d],[s*(78+d),89,65-d],[s*(93+d*.36),121,33-d],[s*(77+d*.55),158+d,21-d]],j%3===1?2:1,tones[j%4])
}
function limb(color,points,widths){
 const path=new T.CatmullRomCurve3(points.map(a=>v(...a)))
 const geo=new T.TubeGeometry(path,44,1,24),p=geo.attributes.position
 for(let i=0;i<=44;i++){
  const t=i/44,center=path.getPointAt(t),f=t*(widths.length-1),k=Math.min(widths.length-2,Math.floor(f))
  for(let j=0;j<=24;j++){
   const a=j*Math.PI/12
   const bunch=Math.exp(-(((t-.5)/.175)**2))+.68*Math.exp(-(((t-.89)/.1)**2))
   const r=T.MathUtils.lerp(widths[k],widths[k+1],f-k)*(1+bunch*(.049*Math.sin(63*t+2.4*Math.cos(a))+.023*Math.sin(93*t+3*a)))
   const id=i*25+j,q=v().fromBufferAttribute(p,id).sub(center).multiplyScalar(r).add(center);p.setXYZ(id,q.x,q.y,q.z)
  }
 }
 geo.computeVertexNormals();mesh(root,geo,color)
}
for(const s of [-1,1]){
 const x=s<0?-.106:.156,y=s<0?.828:.811
 limb(navy,[[s*.121,.924,0],[s*.181,.923,.014],[s*.221,.785,.155],[s*.205,.775,.234],[x,y,.472]],[.079,.071,.057,.064,.054,.052,.037])
 const cuff=group(root,x+s*.007,y-.003,.453)
 cuff.rotation.y=-s*(s<0?.39:.19);cuff.rotation.x=-.16
 const band=mesh(cuff,new T.CylinderGeometry(.034,.041,.049,32),ink)
 band.rotation.x=Math.PI/2
 for(let k of [-.018,.018])mesh(cuff,new T.TorusGeometry(k<0?.04:.034,.0018,6,28),navy,0,0,k)
 ball(root,0xd39174,x,y,.487,.029,.021,.038)
 const hand=group(root,x,y,.53);hand.name=s<0?'MouseHand':'KeyboardHand'
 ball(hand,skin,0,0,-.01,.044,.021,.047)
 for(let j=0;j<4;j++){
  const dx=(j-1.5)*.019,z=[.054,.066,.063,.05][j],lift=s>0?.003:0
  const finger=line(hand,skin,.009, [dx*.84,.003,.009],[dx,.004+lift,.032],[dx*1.04,-.004+lift,z-.009],[dx*1.04,-.009+lift,z])
  ball(hand,skin,dx*1.04,-.009+lift,z,.009,.009,.009)
 }
 ball(hand,skin,-s*.04,-.009,.003,.013,.014,.029)
 limb(0x212334,[[s*.089,.584,0],[s*.107,.56,.306],[s*.115,.534,.421],[s*.12,.437,.448],[s*.13,.096,.498]],[.086,.081,.075,.072,.062,.054,.049])
 const shoe=group(root,s*.13,.01,.548);shoe.scale.set(.269,.32,.337);shoe.rotation.y=s*.09
 const sole=mesh(shoe,new T.CylinderGeometry(1,1,.086,32),0xbfc2cd,0,.057,.028);sole.scale.set(.227,1,.384)
 ball(shoe,0xbfc4d0,0,.146,.044,.226,.103,.376)
 ball(shoe,0xb5b8c7,0,.203,-.071,.215,.138,.266)
 for(let j=0;j<4;j++){
 const z=.014+j*.042,h=.337-.016*j
 line(shoe,0xe3e4e5,.011,[-.106,h-.028,z],[0,h,z+.006],[.106,h-.028,z+.01])
 }
 const trim=mesh(shoe,new T.TorusGeometry(1,.036,6,48),0xf0f0ef,0,.092,.028)
 trim.rotation.x=Math.PI/2;trim.scale.set(.227,.384,.26)
}
const logo=document.createElement('canvas');logo.width=512;logo.height=200
const ctx=logo.getContext('2d');ctx.strokeStyle='#eef2ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,95);ctx.lineTo(256,72);ctx.moveTo(256,7);ctx.lineTo(186,119);ctx.lineTo(326,119);ctx.closePath();ctx.stroke()
;['#ffa298','#ffe39e','#7deaff','#ad92ff'].forEach((c,i)=>{ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(256,72);ctx.lineTo(511,24+i*31);ctx.stroke()})
ctx.fillStyle='white';ctx.font='36px Arial';ctx.textAlign='center';ctx.fillText('S H O W I N W A Y',256,180)
const badge=new T.PlaneGeometry(.57,.223,16,4),bp=badge.attributes.position
for(let i=0;i<bp.count;i++){
 const x=bp.getX(i),y=bp.getY(i)
 bp.setZ(i,.449+.023*y-.425*x*x)
}
let emblem=mesh(body,badge,new T.MeshBasicMaterial({map:new T.CanvasTexture(logo),transparent:true}),0,2.026,0);emblem.rotation.x=0;emblem.castShadow=false


H.name='Head';H.scale.setScalar(.156)
eyes.forEach((e,i)=>e.name=i?'EyeL':'EyeR')
return root
}


function model0(portrait){const renderer=engine;const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.04,60);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const v=(...p)=>new T.Vector3(...p),pi=Math.PI;
// Procedural material library, deterministic on every load
let seed=171;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const studio=texture(512,256,c=>{
 c.fillStyle='#19191f';c.fillRect(0,0,512,256);
 for(const [x,y,w,h,col] of [[10,28,100,88,'#fff2d8'],[145,45,17,110,'#ffffff'],[240,14,100,61,'#b5cfff'],[395,58,85,39,'#fff0d9'],[0,185,512,71,'#473528']]){
 c.fillStyle=col;c.fillRect(x,y,w,h)}
});
studio.mapping=T.EquirectangularReflectionMapping;scene.environment=studio;
function pbr(color,roughness=.58,metalness=0,map=null){
 return new T.MeshStandardMaterial({color,roughness,metalness,map,envMapIntensity:.48})
}
const noise=Float32Array.from({length:65536},rand);
function n(x,y){
 const a=Math.floor(x),b=Math.floor(y);
 let u=x-a,w=y-b;u=u*u*(3-2*u);w=w*w*(3-2*w);
 const i=(a+256*b)&65535;
 return (1-w)*((1-u)*noise[i]+u*noise[(i+1)&65535])+w*((1-u)*noise[(i+256)&65535]+u*noise[(i+257)&65535])
}
function walnut(planks){
 return texture(1024,512,(c,w,h)=>{
 const data=c.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const row=planks?Math.floor(y/39):0,u=x/128+row*18,t=y/62;
  const grain=t+.95*n(u*.8,t*.85)+.095*n(u*1.4,t*2)+.013*n(u*3,t*12);
  const streak=n(u*.68,grain*23);
  let a=48+77*n(u*.54,grain*5)+50*streak+29*n(u*2,grain*94)+18*rand()-20*Math.pow(.5+.5*Math.sin(grain*108),5);
  if(planks){a*=.70+.38*noise[row];if(y%39===0||(x+row*171)%457===0)a*=.46}
  let i=(y*w+x)*4;data.data[i]=a;data.data[i+1]=a*.68-4;data.data[i+2]=a*.47-5;data.data[i+3]=255
 }c.putImageData(data,0,0)
 })
}
const grain=walnut(false),upright=grain.clone();upright.center.set(.5,.5);upright.rotation=pi/2;
const wood=pbr(0xfff5e8,.52,0,grain),floor=pbr(0xd7c5b3,.59,0,walnut(true));
const batten=pbr(0xe5d8be,.48,0,upright),smoked=pbr(0xb0a090,.55,0,upright);
const cloth=texture(512,512,(c,w,h)=>{
 const d=c.createImageData(w,h);
 for(let i=0;i<w*h;i++){
 const q=64+rand()*136+(i%2?19:0)+(Math.floor(i/w)%3?0:25);
 d.data.set([q,q,q,255],4*i)
 }c.putImageData(d,0,0)
});
const rug=pbr(0x918882,.96,0,cloth),meshSeat=pbr(0x525865,.89,0,cloth);
const white=pbr(0xf5e5c7,.78),warm=pbr(0x793d26,.7),light=pbr(0x30343a,.34,.62),gray=pbr(0x17191e,.53,.22),dark=pbr(0x090b10,.26,.26);
const brass=pbr(0xe3ae63,.28,.78),ceramic=pbr(0xd2bf9b,.26),green=pbr(0x809632),olive=pbr(0xb1b655);
const charcoal=pbr(0x333538,.68),leather=pbr(0x272529,.78);
const covers=[pbr(0x43424a),pbr(0x967353),pbr(0x344144),pbr(0x593a2b)];
const ink=pbr(0x65432f),paper=pbr(0xada89c,.95);
const pages=texture(512,384,(c,w,h)=>{
 c.fillStyle='#eddfc8';c.fillRect(0,0,w,h);
 c.strokeStyle='#a28c6f';c.lineWidth=1;
 for(let y=30;y<h;y+=13){c.beginPath();c.moveTo(24,y);c.lineTo(w-20,y);c.stroke()}
 c.strokeStyle='#493a2b';c.lineWidth=2;
 c.beginPath();c.ellipse(232,176,25,93,0,0,2*pi);c.stroke();
 for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(45,176+i*25);c.lineTo(232,176+i*25);c.lineTo(432,176-i*7);c.stroke()}
});
paper.map=pages;
const foliage=texture(128,64,(c,w,h)=>{
 c.fillStyle='#b8be78';c.fillRect(0,0,w,h);
 for(let i=0;i<96;i++){c.fillStyle='rgba(70,90,20,.2)';c.fillRect(rand()*w,rand()*h,rand()*24,1)}
});
green.map=olive.map=foliage;
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function group(parent,x,y,z){return add(parent,new T.Group(),x,y,z)}
function mesh(g,geo,m,...pos){
 const a=add(g,new T.Mesh(geo,m),...pos);a.castShadow=a.receiveShadow=true;return a
}
function box(g,m,x,y,z,w,h,d,r=0){
 return mesh(g,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function cyl(g,m,x,y,z,r,h,top=r){
 return mesh(g,new T.CylinderGeometry(top,r,h,32),m,x,y,z)
}
const sphere=new T.SphereGeometry(1,24,16);
function oval(g,m,x,y,z,a,b=a,c=a){
 const o=mesh(g,sphere,m,x,y,z);o.scale.set(a,b,c);return o
}
function rod(g,m,a,b,r,t=r){
 const start=v(...a),end=v(...b),dir=end.clone().sub(start);
 const o=cyl(g,m,...start.lerp(end,.5).toArray(),r,dir.length(),t);
 o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return o
}
function ring(g,m,x,y,z,r,t){
 return mesh(g,new T.TorusGeometry(r,t,12,48),m,x,y,z)
}
// Soft contact at the bases of small objects, in addition to the directional shadow.
const pad=document.createElement('canvas');pad.width=pad.height=128;
const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#000');grad.addColorStop(.48,'#0009');grad.addColorStop(1,'#0000');
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const tex=new T.CanvasTexture(pad);
function shade(g,x,y,z,w,d,opacity=.24){
 const o=add(g,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false})),x,y+.0006,z);
 o.rotation.x=-pi/2
}
scene.add(new T.HemisphereLight(0xfff6ee,0xe5cfbc,.42));
const key=add(scene,new T.DirectionalLight(0xffecd7,.79),-3,7,4);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:1,far:15});
key.shadow.bias=-.00018;key.shadow.normalBias=.0015;
add(scene,new T.DirectionalLight(0xc4d9ff,1.6),3,3,-5);
const base=group(scene);
// Dimensions are in metres. The chair faces +Z.
box(base,dark,0,-.087,0,2.73,.048,2.07,.016);
box(base,light,0,-.04,0,2.78,.067,2.12,.018);
box(base,floor,0,-.007,0,2.72,.014,2.06,.006);
box(base,gray,0,.006,.04,2.2,.012,1.73,.006);
box(base,rug,0,.012,.04,2.16,.004,1.69);
shade(base,0,-.115,.04,4.3,3.6,.85);
shade(base,0,.014,.16,2.45,1.64,.23);
shade(base,0,.014,-.4,1.23,.94,.4);
// Partial wall, fluted screen and open shelves
box(base,smoked,-.30,.43,-.96,1.94,.86,.06,.008);
for(let j=0;j<33;j++){
 const h=j<10?1.5:j<14?1.5-(j-9)*.155:.88;
 box(base,j%4?batten:smoked,-1.24+j*.059,h/2,-.895,.038,h,.087,.003)
}
for(let j=0;j<5;j++)box(base,batten,-1.255,.75,-.811+j*.058,.075,1.5,.036,.004);
box(base,wood,-.95,1.016,-.718,.69,.032,.308,.006);
for(let j=0;j<4;j++)box(base,wood,.98,.021+.28*j,-.827,.626,.042,.31,.006);
for(const x of [.686,1.272])box(base,batten,x,.44,-.828,.04,.88,.31,.005);
box(base,gray,.98,.44,-.974,.57,.82,.016);
function books(g,x,y,z,n){
 for(let i=0;i<n;i++){
  const w=.033+(i*7%5)*.007,h=.161+(i*3%7)*.011;
  const book=group(g,x+w/2,y,z);
  box(book,covers[i%4],0,h/2,0,w,h,.145,.004);
  if(i%3!==1)box(book,brass,0,.032,.073,w*.85,.005,.002);
  x+=w+.003
 }
}
books(base,.715,.602,-.765,8);books(base,.94,.322,-.774,6);
books(base,-.88,1.032,-.72,5);
for(let j=0;j<2;j++){
 box(base,light,.847+j*.265,.13,-.81,.248,.166,.225,.009);
 box(base,brass,.847+j*.265,.153,-.696,.064,.014,.005,.002)
}
// Potted foliage with tapered leaves
const plant=group(base,-1.06,1.032,-.705);
cyl(plant,ceramic,0,.078,0,.074,.156,.101);
cyl(plant,gray,0,.157,0,.095,.004);
for(let j=0;j<23;j++){
 const a=j*2.4,l=.066+(j%7)*.017,h=.30-(j%7)*.042;
 const p=[Math.cos(a)*l,.15+h,Math.sin(a)*l+.05];
 rod(plant,gray,[0,.14,0],p,.0023);
 const leaf=oval(plant,j%3?green:olive,...p,.047,.098,.007);
 leaf.rotation.order='YXZ';leaf.rotation.y=pi/2-a;leaf.rotation.x=.38+j%7*.28
}
// Task chair
const chair=group(base,0,.014,-.35);
for(let j=0;j<5;j++){
 const leg=group(chair);leg.rotation.y=2*pi*j/5;
 rod(leg,light,[0,.139,0],[0,.084,.299],.029,.019);
 cyl(leg,gray,0,.066,.3,.013,.041);
 for(const x of [-.018,.018])cyl(leg,dark,x,.035,.3,.035,.027).rotation.z=pi/2;
 shade(leg,0,0,.30,.15,.16)
}
cyl(chair,gray,0,.249,0,.038,.268);
cyl(chair,light,0,.343,0,.029,.144);
box(chair,gray,0,.39,0,.37,.066,.36,.03);
box(chair,meshSeat,0,.444,0,.525,.095,.492,.046);
const back=group(chair,0,.42,-.21);back.rotation.x=-.143;
box(back,gray,0,.326,0,.511,.66,.085,.042);
box(back,meshSeat,0,.34,.026,.484,.618,.08,.039);
box(back,charcoal,0,.17,.056,.45,.137,.054,.027);
for(const s of [-1,1]){
 rod(chair,gray,[s*.17,.372,-.05],[s*.285,.42,-.05],.023);
 box(chair,gray,s*.285,.537,-.05,.037,.25,.052,.012);
 box(chair,light,s*.285,.663,-.035,.076,.044,.272,.021)
}
// Desk, trestles, drawer
const desk=group(base,0,.76,.355);
box(desk,wood,0,-.026,0,1.87,.052,.79,.019);
for(const x of [-.85,.85]){
 for(const z of [-.298,.298]){
  box(desk,light,x,-.399,z,.053,.694,.053,.006);
  shade(desk,x,-.746,z,.22,.21,.38)
 }
 box(desk,light,x,-.722,0,.053,.047,.646,.006);
 box(desk,light,x,-.076,0,.055,.05,.646,.006)
}
box(desk,gray,0,-.626,.285,1.7,.038,.04,.005);
box(desk,wood,.57,-.128,.018,.441,.155,.595,.009);
box(desk,wood,.57,-.127,-.288,.426,.132,.02,.005);
box(desk,gray,.57,-.103,-.302,.118,.012,.013,.003);
box(desk,leather,.133,.004,-.14,.664,.008,.353,.004);
box(desk,gray,.219,.016,-.159,.414,.019,.143,.007);
for(let i=0;i<6;i++)for(let j=0;j<18;j++){
 if(i===0&&j>4&&j<11)continue;
 const wide=i===0&&j===4;
 box(desk,i%2?light:charcoal,.027+j*.0226+(wide?.068:0),.029,-.214+i*.022,wide?.155:.019,.008,.018,.002)
}
oval(desk,charcoal,-.106,.026,-.15,.037,.027,.059);
shade(desk,-.106,.008,-.15,.125,.187);
const screen=group(desk,.665,.325,-.005);screen.rotation.y=.524;
box(screen,light,0,0,0,.566,.334,.032,.012);
box(screen,dark,0,0,-.017,.547,.313,.005,.002);
box(screen,gray,0,0,.024,.253,.18,.031,.014);
box(screen,gray,0,0,.047,.091,.091,.018,.005);
cyl(desk,gray,.837,.015,.239,.076,.03);
cyl(desk,light,.837,.132,.239,.027,.216);
rod(desk,light,[.837,.22,.239],[.87,.34,.139],.023);
rod(desk,light,[.87,.34,.139],[.69,.325,.04],.02);
for(const a of [[.837,.22,.239],[.87,.34,.139],[.70,.325,.03]])oval(desk,gray,...a,.032);
shade(desk,.834,0,.24,.24,.24);
for(let i=0;i<2;i++){
 const b=group(desk,.512,.005+i*.037,.222);b.rotation.y=-.22+i*.33;
 box(b,white,0,.014,0,.17,.028,.219,.004);
 for(const y of [-.002,.03])box(b,i?warm:gray,0,y,0,.177,.005,.224,.002)
}
shade(desk,.51,0,.224,.37,.38);
// Notebook, optical prism and pencil
const notes=group(desk,-.466,0,-.079);notes.rotation.y=-.19;
shade(notes,0,0,0,.66,.42,.32);
box(notes,gray,0,.006,0,.406,.011,.262,.005);
for(const side of [-1,1]){
 box(notes,paper,side*.099,.018,0,.194,.018,.252,.007).rotation.z=-side*.029;
 for(let i=0;i<6;i++)box(notes,ink,side*.093,.028,-.082+i*.014,.13,.001,.0015)
}
const cross=new T.Shape();
cross.moveTo(-.05,0);cross.lineTo(.05,0);cross.lineTo(0,.0866);cross.closePath();
const prism=mesh(notes,new T.ExtrudeGeometry(cross,{depth:.08,bevelSize:.001,bevelThickness:.001,bevelSegments:2}),
 new T.MeshPhongMaterial({color:0x566678,specular:0xffffff,shininess:65,transparent:true,opacity:.39,side:2}),.081,.031,.01);
prism.add(new T.LineSegments(new T.EdgesGeometry(prism.geometry,15),new T.LineBasicMaterial({color:0xd8e5ef,transparent:true,opacity:.7})));
rod(notes,gray,[-.085,.006,.19],[.088,.006,.151],.005);
rod(notes,brass,[.088,.006,.151],[.104,.006,.147],.005,0);
const mug=group(desk,-.549,0,.231);
shade(mug,0,0,0,.204,.197);
cyl(mug,ceramic,0,.047,0,.043,.094,.046);
cyl(mug,dark,0,.094,0,.042,.001);
ring(mug,ceramic,0,.095,0,.044,.0025).rotation.x=pi/2;
ring(mug,ceramic,-.042,.049,0,.027,.007);
// Articulated lamp
const lamp=group(desk,-.807,0,.195);
shade(lamp,0,0,0,.269,.269);
cyl(lamp,light,0,.011,0,.091,.022,.081);
cyl(lamp,brass,0,.045,0,.022,.049);
const joints=[[0,.073,0],[-.09,.371,-.016],[.21,.565,-.149]];
for(const a of joints)cyl(lamp,brass,...a,.023,.059).rotation.x=pi/2;
for(let i=0;i<2;i++)for(const z of [-.016,.016]){
 const ends=joints.slice(i,i+2).map(([x,y,d])=>[x,y,d+z]);
 rod(lamp,light,...ends,.0085)
}
const head=group(lamp,...joints[2]);head.rotation.z=.48;
cyl(head,gray,0,-.045,0,.036,.081);
cyl(head,light,0,-.123,0,.104,.086,.038);
cyl(head,new T.MeshBasicMaterial({color:0xffefc2}),0,-.167,0,.099,.004);
ring(head,brass,0,-.164,0,.102,.003).rotation.x=pi/2;
cyl(head,new T.MeshBasicMaterial({color:0xffde92}),0,-.169,0,.101,.004);
const bulb=add(head,new T.SpotLight(0xffd48d,1.42,1.35,.975,.86,2),0,-.185,0);
bulb.target=add(notes,new T.Group(),.026,.01,0);
bulb.castShadow=true;bulb.shadow.mapSize.set(512,512);
bulb.shadow.camera.near=.024;bulb.shadow.normalBias=.001;
add(head,new T.PointLight(0xffb459,.16,.65),0,-.195,0);
add(base,new T.PointLight(0xffbd70,.88,1.52),-.58,1.45,-.34);
add(base,new T.PointLight(0xffbf78,.12,1.1),.90,.75,-.55);
const spectrum=texture(128,64,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);
 ['#ff4411','#ffb514','#fff951','#62ef35','#35dafa','#303aff','#a621fd'].forEach((col,i)=>g.addColorStop(i/6,col));
 c.fillStyle=g;c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h);c.lineTo(w,0);c.fill();
 c.globalCompositeOperation='destination-in';
 const fade=c.createLinearGradient(0,0,w,0);fade.addColorStop(0,'#fff');fade.addColorStop(.62,'#fffa');fade.addColorStop(1,'#fff0');c.fillStyle=fade;c.fillRect(0,0,w,h)
});
const band=add(notes,new T.Mesh(new T.PlaneGeometry(.12,.064),new T.MeshBasicMaterial({map:spectrum,transparent:true,depthWrite:false})),.143,.032,.061);
band.rotation.x=-pi/2;
// Warm bounce under the shade and contact below equipment
add(base,new T.PointLight(0xffd9a2,.44,1.55),-.29,1.35,.6);
add(base,new T.PointLight(0xffcf94,.18,1.2),.30,1.02,-.65);
for(const x of [-.85,.85])shade(desk,x,-.746,0,.23,1.16,.54);
shade(desk,.217,.008,-.159,.64,.28,.74);
shade(desk,-.47,0,-.07,.75,.47,.72);
shade(desk,-.80,0,.19,.30,.30,.61);
shade(base,-.766,1.032,-.72,.41,.28,.66);
for(let i=0;i<3;i++)shade(base,.983,.042+i*.28,-.798,.94,.42,.83);
for(let i=0;i<25;i++){
 const x=-1.23+i*.098;shade(base,x,0,-.879,.24,.46,.7);
}
shade(desk,-.55,0,.23,.24,.24,.48);
shade(desk,.68,0,.04,.50,.64,.28);
shade(base,-1.055,1.033,-.728,.30,.27,.62);
shade(base,.08,.014,-.64,2.75,.5,.64);
shade(base,0,.014,.29,2.53,1.35,.52);
// Optional seated scale dummy
const dummy=group(base,0,0,-.35);
dummy.visible=false;
const putty=pbr(0xb8a995);
oval(dummy,putty,0,.605,0,.173,.119,.129);
rod(dummy,putty,[0,.624,0],[0,.959,-.012],.131,.16).scale.z=.69;
oval(dummy,putty,0,.943,-.01,.218,.105,.117);
cyl(dummy,putty,0,1.062,-.012,.056,.14);
oval(dummy,putty,0,1.223,.014,.092,.124,.11);
oval(dummy,putty,0,1.173,.047,.079,.083,.078);
oval(dummy,putty,0,1.198,.12,.012,.02,.015);
for(const s of [-1,1]){
 const hip=[s*.091,.582,0],knee=[s*.115,.536,.424],ankle=[s*.13,.103,.497];
 const shoulder=[s*.18,.934,0],elbow=[s*.207,.75,.196],wrist=[s*(s<0?.106:.158),.815,.475];
 for(const [a,b,r,t] of [[hip,knee,.082,.064],[knee,ankle,.061,.036],[shoulder,elbow,.056,.043],[elbow,wrist,.043,.029]]){
  rod(dummy,putty,a,b,r,t);oval(dummy,putty,...a,r);oval(dummy,putty,...b,t)
 }
 oval(dummy,putty,s*.13,.066,.565,.055,.052,.127);
 oval(dummy,putty,s*(s<0?.106:.156),s<0?.828:.811,.546,.043,.025,.076);
 oval(dummy,putty,s*.091,1.208,.011,.012,.021,.015)
}
// One camera, with framing based on the platform and tall objects
const anchors=[];
for(const x of [-1.39,1.39])for(const z of [-1.06,1.06])for(const y of [-.11,.014])anchors.push(v(x,y,z));
for(const x of [-1.29,-.69])for(const z of [-.99,-.48])anchors.push(v(x,1.55,z));
anchors.push(v(1.3,.9,-1),v(.92,1.26,-.1),v(.48,1.26,.56),v(-.92,1.35,.21),v(0,1.36,-.42));
dummy.visible=false;const seated=createShowinway(T,portrait);seated.position.copy(dummy.position);base.add(seated);return {scene,anchors,head:scene.getObjectByName("Head")}}
function model1(portrait){const renderer=engine;const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.04,60);
renderer.toneMapping=4;renderer.toneMappingExposure=.88;renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const v=(...p)=>new T.Vector3(...p),pi=Math.PI;
// Procedural material library, deterministic on every load
let seed=171;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const studio=texture(512,256,c=>{
 c.fillStyle='#19191f';c.fillRect(0,0,512,256);
 for(const [x,y,w,h,col] of [[10,28,100,88,'#fff2d8'],[145,45,17,110,'#ffffff'],[240,14,100,61,'#b4caff'],[395,58,85,39,'#fff0d9'],[0,185,512,71,'#393040']]){
 c.fillStyle=col;c.fillRect(x,y,w,h)}
});
studio.mapping=T.EquirectangularReflectionMapping;scene.environment=studio;
function pbr(color,roughness=.58,metalness=0,map=null){
 return new T.MeshStandardMaterial({color,roughness,metalness,map,envMapIntensity:.92})
}

const white=pbr(0xc1c2cb,.265,.68),light=pbr(0x545561,.32,.57),gray=pbr(0x32333d,.38,.44),dark=pbr(0x0e1018,.37,.22);
const ivory=pbr(0xd7cfc2,.54),paper=pbr(0xffe8bd,.82),brass=pbr(0xeaad57,.27,.72),silver=pbr(0xbabac4,.39,.76);
const lens=pbr(0x302758,.14,.4),stone=pbr(0x363541,.72,.15);
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function group(parent,x,y,z){return add(parent,new T.Group(),x,y,z)}
function mesh(g,geo,m,...pos){
 const a=add(g,new T.Mesh(geo,m),...pos);a.castShadow=a.receiveShadow=true;return a
}
function box(g,m,x,y,z,w,h,d,r=0){
 return mesh(g,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function cyl(g,m,x,y,z,r,h,top=r){
 return mesh(g,new T.CylinderGeometry(top,r,h,32),m,x,y,z)
}
const sphere=new T.SphereGeometry(1,24,16);
function oval(g,m,x,y,z,a,b=a,c=a){
 const o=mesh(g,sphere,m,x,y,z);o.scale.set(a,b,c);return o
}
function rod(g,m,a,b,r,t=r){
 const start=v(...a),end=v(...b),dir=end.clone().sub(start);
 const o=cyl(g,m,...start.lerp(end,.5).toArray(),r,dir.length(),t);
 o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return o
}
function ring(g,m,x,y,z,r,t){
 return mesh(g,new T.TorusGeometry(r,t,12,48),m,x,y,z)
}
// Soft contact at the bases of small objects, in addition to the directional shadow.
const pad=document.createElement('canvas');pad.width=pad.height=128;
const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#000');grad.addColorStop(.48,'#0009');grad.addColorStop(1,'#0000');
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const tex=new T.CanvasTexture(pad);
function shade(g,x,y,z,w,d,opacity=.24){
 const o=add(g,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false})),x,y+.0006,z);
 o.rotation.x=-pi/2
}
scene.add(new T.HemisphereLight(0xe7ebff,0xb8b2ce,.85));
const key=add(scene,new T.DirectionalLight(0xffe7d6,1.74),-3,7,4);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:1,far:15});
key.shadow.bias=-.00018;key.shadow.normalBias=.0015;
add(scene,new T.DirectionalLight(0xcccaff,1.55),5,6,-1);
const base=group(scene),bench=group(base,0,.78,0);
box(base,gray,0,-.052,0,3.06,.094,1.98,.025);
box(base,stone,0,-.007,0,3,.014,1.92,.006);
shade(base,0,.001,0,3.7,2.55,.68);
for(const x of [-1.12,1.12])for(const z of [-.59,.59]){
 const foot=group(base,x,0,z);
 shade(foot,0,0,0,.53,.49,.6);
 for(const [y,r,h,m] of [[.025,.15,.05,gray],[.265,.118,.43,light],[.47,.124,.04,gray],[.518,.101,.057,white],[.562,.132,.045,gray]])cyl(foot,m,0,y,0,r,h);
 for(let i=0;i<8;i++)cyl(foot,white,.134*Math.cos(i*pi/4),.054,.134*Math.sin(i*pi/4),.009,.008)
}
box(bench,pbr(0x353540,.42,.33),0,-.125,0,2.79,.15,1.61,.013);
box(bench,silver,0,-.036,0,2.82,.068,1.64,.009);
const plate=document.createElement('canvas');plate.width=2240;plate.height=1280;
const pc=plate.getContext('2d');pc.fillStyle='#ededed';pc.fillRect(0,0,2240,1280);
for(let x=20;x<2240;x+=40)for(let z=20;z<1280;z+=40){
 for(const [dy,r,color] of [[1,5,'#fff'],[0,4.3,'#888'],[0,3.2,'#414141']]){
 pc.beginPath();pc.arc(x,z+dy,r,0,2*pi);pc.fillStyle=color;pc.fill()
 }}
// Horizontal machining marks
for(let y=0;y<1280;y++){
 pc.fillStyle='rgba(18,17,26,'+rand()*.115+')';pc.fillRect(0,y,2240,1);
}
const holes=new T.CanvasTexture(plate);holes.anisotropy=8;
const topFace=mesh(bench,new T.PlaneGeometry(2.8,1.6),pbr(0x84818a,.53,.58,holes),0,0,0);
topFace.rotation.x=-pi/2;topFace.castShadow=false;
const H=.224,F=.30,R=-.215,X=-.80;
const glass=new T.MeshPhongMaterial({color:0x8363dd,shininess:85,specular:0xffffff,opacity:.35,transparent:true,side:2,depthWrite:false});
function pane(g,x,y,z,w,h,d){
 const obj=box(g,glass,x,y,z,w,h,d);obj.castShadow=false;
 obj.add(new T.LineSegments(new T.EdgesGeometry(obj.geometry),new T.LineBasicMaterial({color:0xceceff,transparent:true,opacity:.68})));return obj
}
function mount(x,z,w=.122,d=.112){
 const g=group(bench,x,0,z);
 shade(g,0,0,0,w*2,d*2,.52);
 box(g,gray,0,.014,0,w,.028,d,.004);
 for(const a of [-1,1])for(const b of [-1,1])cyl(g,white,a*(w/2-.014),.03,b*(d/2-.014),.007,.005);
 return g
}
function post(x,z){
 const g=mount(x,z);
 cyl(g,silver,0,.082,0,.024,.111);cyl(g,white,0,.157,0,.014,.074);
 cyl(g,gray,0,.135,0,.026,.013);
 rod(g,gray,[0,.105,0],[0,.105,.038],.009);
 return group(g,0,H,0)
}
function stage(x,z,w=.24){
 const g=mount(x,z,w,.21);
 for(let i=0;i<2;i++){
 const s=group(g,0,.048+i*.043,0);s.rotation.y=i*pi/2;
 box(s,light,0,0,0,.184,.031,.171,.004);box(s,gray,0,.019,0,.166,.01,.155);
 rod(s,gray,[0,0,.082],[0,0,.163],.009);
 rod(s,white,[0,0,.119],[0,0,.176],.018);
 for(let j=0;j<5;j++)rod(s,gray,[0,0,.127+j*.009],[0,0,.129+j*.009],.0185)
 }return g
}
function barrel(g,r,length,material=gray){
 rod(g,material,[-length/2,0,0],[length/2,0,0],r);
 for(const a of [-1,1]){
 const t=ring(g,light,a*length/2,0,0,r*.84,r*.11);t.rotation.y=pi/2;
 rod(g,lens,[a*length/2,0,0],[a*(length/2+.002),0,0],r*.71)
 }}
const laser=mount(-1.146,F,.36,.215);
for(const x of [-.13,.13])for(const z of [-.075,.075])cyl(laser,light,x,.081,z,.022,.108);
box(laser,light,0,H,0,.34,.18,.193,.013);
for(let i=0;i<10;i++)box(laser,light,0,H+.094,-.081+i*.018,.314,.012,.009,.003);
for(let i=0;i<6;i++)box(laser,gray,0,H-.055+i*.022,.097,.297,.011,.006);
barrel(group(laser,.19,H,0),.041,.048);
const splitter=mount(X,F,.164,.144);
for(const x of [-.052,.052])cyl(splitter,light,x,.087,0,.015,.12);
box(splitter,gray,0,H-.071,0,.15,.022,.14,.003);
pane(splitter,0,H,0,.12,.12,.12);
pane(splitter,0,H,0,.168,.118,.001).rotation.y=pi/4;
barrel(post(-.408,F),.041,.091);
const sample=stage(.016,F);
box(sample,gray,0,.128,0,.126,.029,.124,.004);
for(const z of [-.055,.055])box(sample,light,0,.18,z,.123,.102,.019,.004);
pane(sample,0,.257,0,.086,.23,.086);
box(sample,new T.MeshPhongMaterial({color:0x0377d5,emissive:0x004fb9,transparent:true,opacity:.69}),0,.209,0,.077,.129,.077);
barrel(post(.391,F),.061,.124,light);
const filter=post(.684,F);
for(const s of [-1,1]){
 box(filter,gray,0,s*.066,0,.027,.018,.151,.003);
 box(filter,gray,0,0,s*.066,.027,.117,.018,.003)
}
pane(filter,0,0,0,.006,.116,.116);
const ccd=stage(1.145,F,.274);
box(ccd,light,0,H,0,.196,.222,.22,.015);
for(let i=0;i<9;i++)box(ccd,gray,0,H-.075+i*.019,.112,.144,.007,.009);
for(let i=0;i<3;i++)barrel(group(ccd,-.13-.057*i,H,0),.093-i*.015,.056);
// The splitter and turning mirror share a normal. +X reflects to -Z, then back to +X.
const turn=post(X,R);turn.rotation.y=pi/4;
rod(turn,gray,[0,0,-.046],[0,0,-.005],.078);
rod(turn,white,[0,0,-.005],[0,0,0],.060);
for(const s of [-1,1])rod(turn,light,[s*.048,.049,-.03],[s*.048,.049,-.092],.012);
const spare=post(-1.048,-.308);spare.rotation.y=-.39;barrel(spare,.058,.041);
for(const [x,r,d] of [[-.452,.058,.04],[-.142,.03,.032],[.163,.083,.066],[.484,.06,.029]]){
 const g=post(x,R);
 rod(g,light,[0,-.083,0],[0,-r,0],.012);
 ring(g,gray,0,0,0,r,.012).rotation.y=pi/2;
 for(const a of [-1,1])ring(g,light,a*d/2,0,0,r,.009).rotation.y=pi/2;
 rod(g,gray,[0,r,0],[0,r+.033,0],.009);
 if(x===.163)for(let i=0;i<24;i++)rod(g,white,[-.03,r*Math.sin(i*pi/12),r*Math.cos(i*pi/12)],[.03,r*Math.sin(i*pi/12),r*Math.cos(i*pi/12)],.004)
}
const diode=stage(.926,R);
box(diode,light,0,H-.021,0,.159,.18,.132,.009);
barrel(group(diode,-.102,H,0),.037,.055);
rod(diode,gray,[.08,H,0],[.149,H,0],.014);
const shelf=group(bench,-.21,0,-.625);
box(shelf,silver,0,.271,0,2.18,.033,.337,.007);
for(const x of [-.996,0,.996])for(const z of [-.118,.118])cyl(shelf,gray,x,.129,z,.021,.26);
const scope=group(shelf,-.297,.452,0);
box(scope,ivory,0,0,0,.578,.325,.29,.021);
box(scope,gray,-.093,.012,.148,.337,.215,.015,.005);
for(let j=0;j<3;j++)for(let i=0;i<4;i++)rod(scope,i%2?gray:light,[.118+j*.061,-.092+i*.066,.142],[.118+j*.061,-.092+i*.066,.176],.018);
for(let i=0;i<7;i++)box(scope,silver,-.23+i*.045,-.118,.149,.03,.017,.017,.003);
const laptop=group(shelf,.405,.304,0);
box(laptop,light,0,0,0,.603,.03,.354,.01);
for(let i=0;i<6;i++)for(let j=0;j<16;j++)box(laptop,dark,-.25+j*.033,.018,-.118+i*.032,.029,.008,.027);
box(laptop,silver,0,.016,.114,.185,.004,.09);
const lid=group(laptop,0,0,-.161);lid.rotation.x=-.19;
box(lid,gray,0,.185,0,.60,.37,.021,.01);
function graph(g,x,y,z,w,h,sine){
 const c=document.createElement('canvas');c.width=480;c.height=280;
 const a=c.getContext('2d');a.fillStyle='#010614';a.fillRect(0,0,480,280);
 a.strokeStyle='#17283b';a.beginPath();
 for(let i=0;i<480;i+=40){a.moveTo(i,0);a.lineTo(i,280);a.moveTo(0,i);a.lineTo(480,i)}a.stroke();
 a.strokeStyle=sine?'#28fffb':'#1c94ff';a.shadowBlur=12;a.shadowColor=a.strokeStyle;a.lineWidth=4;a.beginPath();
 for(let i=0;i<480;i++)a.lineTo(i,sine?140-85*Math.sin(i*.05):240-208/(1+((i-216)/14)**2)-28/(1+((i-302)/21)**2));
 a.stroke();mesh(g,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),toneMapped:false}),x,y,z)
}
graph(scope,-.093,.012,.157,.31,.19,true);graph(lid,0,.186,.012,.572,.327,false);
const tray=mount(-1.225,-.045,.247,.197);
for(let i=0;i<4;i++)box(tray,pbr([0x9c206a,0x462e94,0x163b87,0x02779d][i],.19,.45),0,.079,-.072+i*.047,.144,.102,.01,.003);
const book=group(bench,-.25,.015,.635);book.rotation.y=-.115;
box(book,gray,0,0,0,.40,.022,.23,.008);
for(const s of [-1,1])box(book,paper,s*.097,.018,0,.19,.023,.22,.008).rotation.z=-s*.045;
rod(book,brass,[.012,.046,.015],[.159,.046,.068],.008);
const tri=new T.Shape();tri.moveTo(-.062,0);tri.lineTo(.062,0);tri.lineTo(0,.107);tri.closePath();
const prism=mesh(bench,new T.ExtrudeGeometry(tri,{depth:.105,bevelEnabled:false}),glass,-.65,.001,.561);
prism.add(new T.LineSegments(new T.EdgesGeometry(prism.geometry,20),new T.LineBasicMaterial({color:0xd8d9ff,transparent:true,opacity:.72})));
add(base,new T.PointLight(0xc3daff,.94,3),-1.86,.54,1.19);
add(base,new T.PointLight(0xffd3b9,.65,2.8),1.91,.63,1.05);
add(bench,new T.PointLight(0xe5e1ff,.29,1.31),-.71,.52,1.06);
function wire(points){
 for(let i=1;i<points.length;i++){rod(bench,dark,points[i-1],points[i],.008);oval(bench,dark,...points[i],.008)}
}
wire([[1.075,H,R],[1.22,.21,R],[1.31,.09,-.30],[1.31,.014,-.48],[1.22,.014,-.61],[.93,.014,-.65],[.93,.315,-.65],[.49,.315,-.65]]);
wire([[1.24,H,F],[1.33,.2,.29],[1.36,.08,.14],[1.36,.016,-.53],[1.28,.016,-.68],[.98,.016,-.72],[.98,.315,-.71],[.49,.315,-.71]]);
// Diffuse pools and specular highlights on the plate
add(bench,new T.PointLight(0xffce9e,.21,1.48),-.48,.59,.84);
add(bench,new T.PointLight(0xafc6ff,.26,1.26),.88,.59,.54);
add(bench,new T.PointLight(0xffaf61,.09,.8),-.17,.39,-.365);
for(const x of [-1.21,-.63,0,.62,1.21])shade(bench,x,0,-.627,.94,.51,.48);
shade(bench,-.25,0,.635,.59,.39,.58);
shade(shelf,-.30,.288,.02,.84,.47,.83);
shade(shelf,.4,.288,0,.91,.49,.72);
const rays=group(bench);
const halo=texture(128,128,c=>{
 const grad=c.createRadialGradient(64,64,0,64,64,64);
 for(const [t,a] of [[0,1],[.16,.55],[.47,.16],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')');
 c.fillStyle=grad;c.fillRect(0,0,128,128)
});
function bloom(x,z,color,strength){
 add(rays,new T.PointLight(color,strength,.58),x,.145,z);
 const pool=add(rays,new T.Mesh(new T.PlaneGeometry(.41,.78),new T.MeshBasicMaterial({map:halo,color,transparent:true,opacity:.55,depthWrite:false,blending:2})),x,.001,z);
 pool.rotation.x=-pi/2
}
function glow(x,z,color,r){
 const mat=new T.MeshBasicMaterial({color,map:halo,transparent:true,depthWrite:false,blending:2});
 const glint=add(rays,new T.Mesh(new T.PlaneGeometry(r,r),mat),x,H,z);
 glint.onBeforeRender=()=>{glint.quaternion.copy(camera.quaternion);glint.updateMatrixWorld()}
}
for(const x of [-.933,X,-.408])bloom(x,F,0x8924ff,.135);
for(const x of [.016,.391,.684,.874])bloom(x,F,0x006aff,.11);
for(const x of [X,.163,.796])bloom(x,R,0xa323ff,.076);
for(const x of [-.935,X,-.455,-.362])glow(x,F,0xac3cff,.117);
for(const x of [X,-.452,-.142,.163,.484,.796])glow(x,R,0xb75bff,.097);
for(const x of [.016,.327,.457,.684,.875])glow(x,F,0x008aff,.14);

function beam(a,b,color){
 const mat=new T.MeshBasicMaterial({toneMapped:false,color:color===0x008aff?0x77e5ff:0xd5aeff});
 for(const r of [.014,.022,.031])rod(rays,new T.MeshBasicMaterial({color,transparent:true,opacity:.095,blending:2,depthWrite:false}),a,b,r).castShadow=false;
 rod(rays,mat,a,b,.0042).castShadow=false;
 rod(rays,new T.MeshBasicMaterial({color,transparent:true,opacity:.17,depthWrite:false}),a,b,.011).castShadow=false;
 oval(rays,mat,...a,.009).castShadow=false
}
const violet=0x8528ff,split=[X,H,F],corner=[X,H,R],cell=[.016,H,F];
beam([-.934,H,F],split,violet);beam(split,corner,violet);beam(corner,[.796,H,R],violet);
beam(split,cell,violet);beam(cell,[.873,H,F],0x008aff);
const anchors=[];
for(const x of [-1.53,1.53])for(const z of [-.99,.99])for(const y of [-.098,.79])anchors.push(v(x,y,z));
for(const x of [-.83,.51])for(const z of [-.88,-.45])anchors.push(v(x,1.47,z));
for(const x of [-1.32,1.29])anchors.push(v(x,1.12,.415));
return {scene,anchors,head:scene.getObjectByName("Head")}}
function model2(portrait){const renderer=engine;const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.04,60);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const v=(...p)=>new T.Vector3(...p),pi=Math.PI;
// Procedural material library, deterministic on every load
let seed=171;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const studio=texture(512,256,c=>{
 c.fillStyle='#19191f';c.fillRect(0,0,512,256);
 for(const [x,y,w,h,col] of [[10,28,100,88,'#fff2d8'],[145,45,17,110,'#ffffff'],[240,14,100,61,'#b5cfff'],[395,58,85,39,'#fff0d9'],[0,185,512,71,'#473528']]){
 c.fillStyle=col;c.fillRect(x,y,w,h)}
});
studio.mapping=T.EquirectangularReflectionMapping;scene.environment=studio;
function pbr(color,roughness=.58,metalness=0,map=null){
 return new T.MeshStandardMaterial({color,roughness,metalness,map,envMapIntensity:.66})
}
const noise=Float32Array.from({length:65536},rand);
function n(x,y){
 const a=Math.floor(x),b=Math.floor(y);
 let u=x-a,w=y-b;u=u*u*(3-2*u);w=w*w*(3-2*w);
 const i=(a+256*b)&65535;
 return (1-w)*((1-u)*noise[i]+u*noise[(i+1)&65535])+w*((1-u)*noise[(i+256)&65535]+u*noise[(i+257)&65535])
}
function walnut(planks){
 return texture(1024,512,(c,w,h)=>{
 const data=c.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const row=planks?Math.floor(y/39):0,u=x/128+row*18,t=y/62;
  const grain=t+.95*n(u*.8,t*.85)+.095*n(u*1.4,t*2)+.013*n(u*3,t*12);
  const streak=n(u*.68,grain*23);
  let a=48+77*n(u*.54,grain*5)+50*streak+29*n(u*2,grain*94)+18*rand()-20*Math.pow(.5+.5*Math.sin(grain*108),5);
  if(planks){a*=.70+.38*noise[row];if(y%39===0||(x+row*171)%457===0)a*=.46}
  let i=(y*w+x)*4;data.data[i]=a;data.data[i+1]=a*.68-4;data.data[i+2]=a*.47-5;data.data[i+3]=255
 }c.putImageData(data,0,0)
 })
}
const grain=walnut(false),upright=grain.clone();upright.center.set(.5,.5);upright.rotation=pi/2;
const wood=pbr(0xfff5e8,.52,0,grain),floor=pbr(0xd7c5b3,.59,0,walnut(true));
const batten=pbr(0xe5d8be,.48,0,upright),smoked=pbr(0xb0a090,.55,0,upright);
const cloth=texture(512,512,(c,w,h)=>{
 const d=c.createImageData(w,h);
 for(let i=0;i<w*h;i++){
 const q=64+rand()*136+(i%2?19:0)+(Math.floor(i/w)%3?0:25);
 d.data.set([q,q,q,255],4*i)
 }c.putImageData(d,0,0)
});
const rug=pbr(0x918882,.96,0,cloth),meshSeat=pbr(0x525865,.89,0,cloth);
const white=pbr(0xf5e5c7,.78),warm=pbr(0x793d26,.7),light=pbr(0x30343a,.34,.62),gray=pbr(0x17191e,.53,.22),dark=pbr(0x090b10,.26,.26);
const brass=pbr(0xe3ae63,.28,.78),ceramic=pbr(0xd2bf9b,.26),green=pbr(0x809632),olive=pbr(0xb1b655);
const charcoal=pbr(0x333538,.68),leather=pbr(0x272529,.78);
const covers=[pbr(0x43424a),pbr(0x967353),pbr(0x344144),pbr(0x593a2b)];
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function group(parent,x,y,z){return add(parent,new T.Group(),x,y,z)}
function mesh(g,geo,m,...pos){
 const a=add(g,new T.Mesh(geo,m),...pos);a.castShadow=a.receiveShadow=true;return a
}
function box(g,m,x,y,z,w,h,d,r=0){
 return mesh(g,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function cyl(g,m,x,y,z,r,h,top=r){
 return mesh(g,new T.CylinderGeometry(top,r,h,32),m,x,y,z)
}
const sphere=new T.SphereGeometry(1,24,16);
function oval(g,m,x,y,z,a,b=a,c=a){
 const o=mesh(g,sphere,m,x,y,z);o.scale.set(a,b,c);return o
}
function rod(g,m,a,b,r,t=r){
 const start=v(...a),end=v(...b),dir=end.clone().sub(start);
 const o=cyl(g,m,...start.lerp(end,.5).toArray(),r,dir.length(),t);
 o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return o
}
function ring(g,m,x,y,z,r,t){
 return mesh(g,new T.TorusGeometry(r,t,12,48),m,x,y,z)
}
// Soft contact at the bases of small objects, in addition to the directional shadow.
const pad=document.createElement('canvas');pad.width=pad.height=128;
const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#000');grad.addColorStop(.48,'#0009');grad.addColorStop(1,'#0000');
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const tex=new T.CanvasTexture(pad);
function shade(g,x,y,z,w,d,opacity=.24){
 const o=add(g,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false})),x,y+.0006,z);
 o.rotation.x=-pi/2
}
scene.add(new T.HemisphereLight(0xdffaff,0xffe2c3,.71));
const key=add(scene,new T.DirectionalLight(0xffe5cd,1.19),-3,7,4);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:15});
key.shadow.bias=-.00018;key.shadow.normalBias=.0015;
add(scene,new T.DirectionalLight(0xc1e1ff,1.65),3,3,-5);
const silver=pbr(0xc1bebe,.32,.64),teal=pbr(0x257177,.84,0,cloth),orange=pbr(0xf57b28,.46),canvasBag=pbr(0xa77d4d,.86,0,cloth),concrete=pbr(0x777575,.88),chrome=pbr(0xff8219,.16,.52);
const ocean=pbr(0x2d7786,.43),sky=new T.MeshBasicMaterial({color:0x62faff});
const base=group(scene),wall=group(base,0,0,-1.25),side=group(base,1.71,0,0);
side.rotation.y=-pi/2;
const B=box,C=cyl,O=oval,G=group,L=rod,W=white,A=light,D=gray,K=dark,M=warm;
function disc(g,m,x,y,z,r,d){return L(g,m,[x,y,z-d/2],[x,y,z+d/2],r)}
function path(g,m,ps,r){ps.forEach((p,i)=>{if(i)L(g,m,ps[i-1],p,r);O(g,m,...p,r)})}
function arc(g,m,x,y,z,r,a,b,t){
 const o=ring(g,m,x,y,z,r,t);
 const p=o.geometry.getAttribute('position'),uv=o.geometry.getAttribute('uv');
 for(let i=0;i<p.count;i++){
 const u=a+(b-a)*uv.getX(i),q=r+t*Math.cos(uv.getY(i)*2*pi);
 p.setXYZ(i,q*Math.cos(u),q*Math.sin(u),p.getZ(i))}
 o.geometry.computeVertexNormals();return o
}
B(base,D,0,-.065,0,3.68,.128,2.82,.024);B(base,concrete,0,-.007,0,3.64,.014,2.78);
B(wall,D,0,1.16,-.054,3.56,2.32,.104,.012);
B(side,charcoal,0,1.16,-.035,2.70,2.32,.08);
const board=document.createElement('canvas');board.width=2048;board.height=1024;
const c=board.getContext('2d');c.fillStyle='#d1d1d1';c.fillRect(0,0,2048,1024);
for(let i=16;i<2048;i+=32)for(let j=16;j<1024;j+=32){
 c.fillStyle='#555';c.beginPath();c.arc(i,j,5,0,pi*2);c.fill()
}
const wash=c.createLinearGradient(0,0,0,448);
wash.addColorStop(0,'#00dcff');wash.addColorStop(.37,'#007b9144');wash.addColorStop(1,'#00293300');
c.fillStyle=wash;c.fillRect(0,0,2048,448);
const map=new T.CanvasTexture(board);map.anisotropy=8;
mesh(wall,new T.PlaneGeometry(3.19,1.54),pbr(0x354048,.68,.19,map),-.13,1.51,.002);
B(wall,A,-.13,2.279,.038,3.23,.082,.104,.01);
B(wall,sky,-.13,2.229,.066,3.14,.017,.035);
B(wall,leather,-.135,.38,.266,3.08,.74,.52,.013);
B(wall,wood,-.135,.781,.279,3.16,.065,.59,.012);
for(let i=0;i<3;i++){
 const x=-1.15+i*1.015,n=i===1?4:2;
 for(let j=0;j<n;j++){
 const y=.052+(j+.5)*.69/n;
 B(wall,charcoal,x,y,.535,.993,.69/n-.014,.038,.006);B(wall,pbr(0x999897,.49,.59),x,y+.19/n,.57,.51,.017,.031,.007)
 }}
function cameraBody(g,x,y,z,s){
 const o=G(g,x,y,z);o.scale.setScalar(s);
 B(o,A,0,0,0,.28,.157,.12,.02);B(o,D,-.106,0,.05,.079,.156,.092,.019);
 B(o,W,0,.095,0,.111,.044,.077,.011);C(o,K,-.092,.087,0,.022,.019);
 disc(o,K,.016,0,.126,.079,.153);disc(o,silver,.016,0,.189,.086,.027);disc(o,ocean,.016,0,.206,.062,.012);
 ring(o,brass,.016,0,.21,.053,.004)
}
for(const x of [-1.409,-.975]){
 const g=G(wall,x,1.943,.099);
 B(g,x< -1?W:A,0,0,0,.265,.139,.085,.041);
 for(const k of [-1,1]){
 O(g,x< -1?W:A,k*.135,-.041,0,.053,.126,.048).rotation.z=k*.37;
 disc(g,K,k*.051,-.029,.052,.027,.027);
 }
 for(let j=0;j<4;j++)disc(g,K,.105+.028*Math.cos(j*pi/2),.028+.028*Math.sin(j*pi/2),.054,.01,.013);
 for(let j=0;j<2;j++)B(g,K,-.105,.021,.053,.066,.017,.01).rotation.z=j*pi/2
}
const rim=pbr(0x51545d,.29,.48);
const hp=G(wall,-.50,1.937,.106);
arc(hp,rim,0,0,0,.166,-.2,pi+.2,.02);
for(const k of [-1,1]){const a=G(hp,.143*k,-.088,0);a.rotation.z=-k*.35;O(a,rim,0,0,0,.052,.104,.078);O(a,K,-k*.038,0,0,.034,.096,.08)}
const drone=G(wall,.199,1.89,.145);
B(drone,ceramic,0,0,0,.15,.335,.112,.045);
disc(drone,K,0,-.161,.042,.044,.084);
for(const a of [-1,1])for(const b of [-1,1]){
 const x=a*.268,y=b*.154;
 L(drone,silver,[a*.038,b*.079,0],[x,y,0],.028,.016);disc(drone,D,x,y,.031,.037,.079);
 O(drone,K,x,y,.076,.135,.016,.008).rotation.z=-a*b*.64;disc(drone,orange,x,y,.089,.015,.012)
}
const ball=G(wall,.994,1.94,.207);
O(ball,W,0,0,0,.179);
for(const x of [-1,1])for(const y of [-1,1])for(const p of [[0,x,1.618*y],[x,y*1.618,0],[1.618*x,0,y]]){
 const axis=v(...p).normalize(),patch=mesh(ball,new T.CylinderGeometry(.061,.061,.016,5),K,...axis.clone().multiplyScalar(.173).toArray());
 patch.quaternion.setFromUnitVectors(v(0,1,0),axis)
}
ring(ball,D,0,-.11,0,.151,.012).rotation.x=pi/2;
cameraBody(wall,-1.389,1.537,.081,1.12);
for(const x of [-1.019,-.771]){
 C(wall,D,x,1.515,.11,.078,.204);
 for(let i=0;i<4;i++)C(wall,i===3?brass:K,x,1.45+i*.046,.11,.081,.009)
 B(wall,A,x,1.401,.10,.18,.018,.2)
}
B(wall,D,-.282,1.532,.075,.378,.155,.095,.047);
for(const a of [-1,1])O(wall,chrome,-.282+.081*a,1.523,.116,.094,.079,.039).rotation.z=a*.16;
for(let i=0;i<5;i++){C(wall,W,.09+i*.059,1.53,.061,.006,.22);C(wall,i%2?orange:D,.09+i*.059,1.48,.061,.016,.109)}
const prints=["data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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"];
let index=0;
function photo(g,x,y,z,s){
 const f=G(g,x,y,z);f.scale.setScalar(s);
 B(f,W,0,0,0,.209,.223,.011);
 const image=new Image(),t=new T.CanvasTexture(image);
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 image.onload=()=>{t.needsUpdate=true;refresh()};
 image.src=prints[index++];
 const pic=mesh(f,new T.PlaneGeometry(.184,.181),new T.MeshBasicMaterial({map:t}),0,.008,.006);
 pic.castShadow=false;
 return f
}
L(wall,D,[-1.03,1.338,.092],[.524,1.338,.092],.004);
for(let i=0;i<6;i++){
 const x=-.91+i*.249;
 if(i<4)photo(wall,x,1.199,.094,1).rotation.z=.07*Math.cos(i*2);
 else{B(wall,W,x,1.206,.092,.149,.208,.012);for(let j=0;j<5;j++)B(wall,D,x,1.15+.027*j,.1,.096,.005,.002)}
 B(wall,brass,x,1.32,.103,.02,.073,.021,.005)
}
// Articulated arm, keyboard and printer
const arm=G(wall,-1.437,.815,.293);
C(arm,D,0,.025,0,.151,.05);C(arm,W,0,.084,0,.109,.101,.083);
const joints=[[0,.15,0],[-.108,.368,0],[.121,.55,0],[.28,.46,0],[.334,.388,0]];
joints.forEach((p,i)=>{
 if(i)L(arm,W,joints[i-1],p,.079-i*.009,.072-i*.009);
 disc(arm,A,...p,.08-i*.011,.131-i*.013);disc(arm,K,p[0],p[1],.069-i*.006,.055-i*.008,.019)
});
for(const k of [-1,1])path(arm,D,[[.334,.388,0],[.334+k*.045,.342,0],[.357+k*.034,.289,0]],.01);
B(wall,D,-.212,.836,.359,.657,.041,.204,.012);
for(let i=0;i<16;i++)for(let j=0;j<5;j++)B(wall,i>13?orange:W,-.506+i*.039,.864,.289+j*.036,.034,.022,.03,.005);
const printer=G(wall,.924,.815,.273);
B(printer,rim,0,.041,0,.55,.082,.463,.012);
for(const k of [-1,1])B(printer,rim,k*.232,.316,0,.035,.573,.05);
for(const y of [.37,.6])B(printer,rim,0,y,0,.508,.034,.053);
B(printer,A,0,.13,0,.39,.023,.36);
B(printer,orange,.043,.341,.046,.092,.099,.084,.01);C(printer,K,.043,.277,.046,.015,.045);
L(printer,orange,[.246,.336,0],[.417,.336,0],.102);
for(const x of [.287,.41])L(printer,D,[x,.336,0],[x+.012,.336,0],.141);
// Return wall
const shelf=G(side,-.26,0,.148);
B(shelf,smoked,0,1.16,-.13,1.37,2.31,.046);
for(const k of [-1,1])B(shelf,batten,k*.671,1.16,0,.041,2.32,.34);
for(let i=0;i<6;i++)B(shelf,wood,0,.455+i*.368,0,1.357,.032,.347);
B(shelf,wood,0,.222,0,1.3,.44,.302);B(shelf,M,-.115,1.559,0,.025,.736,.323);
cameraBody(shelf,-.465,2.016,.02,1);cameraBody(shelf,-.136,2.016,.023,.935);
for(let i=0;i<3;i++)C(shelf,K,.138+i*.179,2.039,.046,.066,.181+i*.024);
photo(shelf,.258,1.559,.178,2.92);
const atlas=texture(512,256,(a,w,h)=>{
 a.fillStyle='#305453';a.fillRect(0,0,w,h);
 for(let i=0;i<800;i++){a.fillStyle='#deb16d88';a.fillRect(rand()*w,rand()*h,1,1)}
 for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(n(x/54,y/45)+n(x/15,y/14)*.3+n(x/5,y/5)*.15>.91){a.fillStyle='#cca863';a.fillRect(x,y,1,1)}
});
O(shelf,pbr(0xffffff,.49,0,atlas),-.408,1.749,.029,.125);ring(shelf,brass,-.408,1.749,.029,.141,.008);C(shelf,brass,-.408,1.595,.03,.065,.034);
for(let i=0;i<10;i++)B(shelf,covers[i%4],-.612+i*.041,1.384,.037,.031,.307,.213);
disc(shelf,K,-.286,1.372,.158,.138,.02);disc(shelf,orange,-.286,1.372,.173,.04,.01);
for(let i=0;i<5;i++){C(shelf,D,-.51+i*.253,.882,.045,.085,.046);const x=-.51+i*.253;
 if(i===0){B(shelf,orange,x,.967,.045,.17,.122,.12);B(shelf,D,x,1.048,.045,.138,.138,.135).rotation.z=.785}
 if(i===1){C(shelf,A,x,.985,.04,.067,.16,.037);C(shelf,D,x,1.08,.04,.054,.044)}
 if(i===2)O(shelf,W,x,.997,.045,.094);
 if(i===3)C(shelf,W,x,1.007,.045,.103,.205,.003);
 if(i===4){C(shelf,A,x,.99,.04,.063,.17,.048);C(shelf,orange,x,1.098,.04,.069,.048,.014)}}
for(let i=0;i<12;i++)B(shelf,covers[i%4],-.586+i*.069,.603,.025,.059,.268,.241);
for(const x of [.679,.892]){
 B(side,x>.8?orange:ocean,x,.906,.098,.168,1.795,.051,.025);O(side,x>.8?orange:ocean,x,1.782,.12,.084,.136,.038);
 for(const y of [.699,.947])B(side,D,x,y,.155,.101,.132,.091,.02)
}
const luggage=G(side,.809,.056,.406);
B(luggage,silver,0,.339,0,.448,.681,.256,.057);
for(let i=-5;i<=5;i++)B(luggage,silver,i*.034,.34,.129,.014,.579,.015,.006);
for(const k of [-1,1])O(luggage,K,k*.151,-.013,0,.043);
B(luggage,D,0,.694,0,.162,.034,.04,.012);
photo(luggage,-.08,.483,.15,.6).rotation.z=.15;photo(luggage,.078,.319,.15,.58).rotation.z=-.2;
const lounge=G(base,0,0,0);
B(lounge,rug,-.05,.012,.416,2.407,.024,1.545,.012);
const chair=G(lounge,.436,.029,.536);chair.rotation.y=-1.16;
shade(chair,0,0,0,1.52,1.33,.63);
for(let i=-2;i<=2;i++){
 const x=i*.155;
 B(chair,teal,x,.19,0,.19,.369,.813,.09);
 B(chair,teal,x,.464,-.313,.19,.69,.266,.093).rotation.x=-.27;
}
for(const k of [-1,1])B(chair,teal,k*.405,.27,0,.202,.473,.841,.095);
B(chair,pbr(0xff8c32,.94,0,cloth),.042,.529,-.089,.377,.344,.164,.08).rotation.z=.24;
for(let j=0;j<10;j++){const z=-.158+j*.031;path(chair,j%4?M:W,[[-.305,.429,z],[-.369,.519,z],[-.451,.519,z],[-.519,.443,z],[-.532,.17+.016*Math.cos(j),z]],.018)}
const bag=G(lounge,-.53,.028,.776);bag.rotation.y=-.31;
shade(bag,0,0,0,.64,.41,.54);
B(bag,canvasBag,0,.222,0,.377,.45,.226,.078);
B(bag,canvasBag,0,.147,.12,.302,.193,.098,.034);
B(bag,canvasBag,0,.338,.104,.35,.152,.079,.039);
arc(bag,D,0,.433,0,.065,0,pi,.012);
for(const k of [-1,1]){
 B(bag,warm,k*.094,.287,.151,.029,.199,.02,.009);
 B(bag,brass,k*.094,.257,.165,.048,.046,.018,.005);
 const shoe=G(lounge,-.976+k*.076,.026,.616);shoe.rotation.y=-.41;
 B(shoe,A,0,.023,0,.126,.046,.323,.023);O(shoe,W,0,.064,0,.059,.046,.153);
 O(shoe,W,0,.093,-.074,.063,.076,.079);O(shoe,K,0,.153,-.074,.041,.012,.05);
 for(let i=0;i<4;i++)L(shoe,D,[-.035,.134-i*.009,-.015+i*.022],[.035,.134-i*.009,-.015+i*.022],.004)
}
// Grazing cyan wall light and warm recessed cabinet lights
for(let i=0;i<8;i++)add(wall,new T.PointLight(0x00dafa,.22,1.24),-1.55+i*.402,2.373,.319);
for(const y of [2.213,1.84,1.105,.742])for(const x of [-.375,.35]){
 add(shelf,new T.PointLight(0xff9c40,.155,.74),x,y,.193)
}
add(wall,new T.PointLight(0x75ecff,.65,1.95),-.59,1.39,.824);
add(wall,new T.PointLight(0xffc083,.305,1.42),.82,1.51,.74);
add(base,new T.PointLight(0xffd6a7,.78,2.03),.565,1.36,.824);
shade(wall,-1.437,.814,.293,.46,.46,.62);shade(wall,.924,.814,.273,.9,.72,.67);
shade(wall,-.212,.814,.359,1,.38,.66);
shade(base,-.15,.001,-.699,4.38,.63,.57);shade(base,1.32,.001,0,.82,3.53,.51);
shade(base,1.298,.001,.825,.47,.71,.8);
for(let j=0;j<5;j++)shade(shelf,0,.471+j*.368,.017,1.95,.413,.69);
for(const x of [.679,.892]){
 for(const y of [1.27,1.38,1.49])B(side,x>.8?D:W,x,y,.125,.157,.028,.004).rotation.z=.45
}
for(const k of [-1,1])ring(hp,brass,.143*k,-.088,.065,.036,.003);
for(let i=0;i<3;i++)ring(wall,i===2?K:rim,-1.371,1.537,.319,.051-i*.012,.006);
for(let j=0;j<4;j++)B(drone,D,0,.044+j*.015,.058,.086,.006,.004);
B(wall,chrome,-.282,1.542,.125,.085,.061,.043,.017);
for(const x of [-.989,.967])add(wall,new T.PointLight(0xffdeac,.27,1.34),x,1.227,.694);
for(const z of [-.71,-.17,.38])add(side,new T.PointLight(0xffc17c,.07,.75),z,1.94,.537);
add(base,new T.PointLight(0xb6eeff,.48,1.52),-.15,1.33,1.25);
for(const i of [-1,1])shade(lounge,-.976+i*.076,.024,.616,.24,.5,.76);
shade(lounge,.436,.024,.536,1.6,1.41,.74);
shade(lounge,-.53,.024,.776,.709,.53,.76);
const anchors=[];
for(const x of [-1.84,1.84])for(const z of [-1.41,1.41]){
 anchors.push(v(x,-.129,z));if(x>0||z<0)anchors.push(v(x,2.33,z))
}
return {scene,anchors,head:scene.getObjectByName("Head")}}
function model3(portrait){const renderer=engine;const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.04,60);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const v=(...p)=>new T.Vector3(...p),pi=Math.PI;
const clay=(color,s=0x151515)=>new T.MeshPhongMaterial({color,specular:s,shininess:32});
const white=clay(0xf2f0e9),warm=clay(0xe1dbcf),light=clay(0xd6d7d6),gray=clay(0xa9aeb3),dark=clay(0x82878e);
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function group(parent,x,y,z){return add(parent,new T.Group(),x,y,z)}
function mesh(g,geo,m,...pos){
 const a=add(g,new T.Mesh(geo,m),...pos);a.castShadow=a.receiveShadow=true;return a
}
function box(g,m,x,y,z,w,h,d,r=0){
 return mesh(g,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function cyl(g,m,x,y,z,r,h,top=r){
 return mesh(g,new T.CylinderGeometry(top,r,h,32),m,x,y,z)
}
const sphere=new T.SphereGeometry(1,24,16);
function oval(g,m,x,y,z,a,b=a,c=a){
 const o=mesh(g,sphere,m,x,y,z);o.scale.set(a,b,c);return o
}
function rod(g,m,a,b,r,t=r){
 const start=v(...a),end=v(...b),dir=end.clone().sub(start);
 const o=cyl(g,m,...start.lerp(end,.5).toArray(),r,dir.length(),t);
 o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return o
}
function ring(g,m,x,y,z,r,t){
 return mesh(g,new T.TorusGeometry(r,t,12,48),m,x,y,z)
}
// Soft contact at the bases of small objects, in addition to the directional shadow.
const pad=document.createElement('canvas');pad.width=pad.height=128;
const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#000');grad.addColorStop(.48,'#0009');grad.addColorStop(1,'#0000');
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const tex=new T.CanvasTexture(pad);
function shade(g,x,y,z,w,d,opacity=.24){
 const o=add(g,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false})),x,y+.0006,z);
 o.rotation.x=-pi/2
}
scene.add(new T.HemisphereLight(0xeaffff,0x948f84,.75));
const key=add(scene,new T.DirectionalLight(0xffecd5,1.32),-3,7,4);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:15});
key.shadow.bias=-.00018;key.shadow.normalBias=.0015;
add(scene,new T.DirectionalLight(0xcbffe9,1.6),3,3,-5);
const base=group(scene),frameSet=group(base);

function texture(size,draw){
 const c=document.createElement('canvas');c.width=c.height=size;
 draw(c.getContext('2d'),size);return new T.CanvasTexture(c)
}
const studio=texture(512,(a,w)=>{
 a.fillStyle='#10141a';a.fillRect(0,0,w,w);
 for(const [x,y,b,h,col] of [[0,82,76,141,'#ffe4bf'],[109,80,15,280,'#ffffff'],[218,35,151,78,'#e0edff'],[400,121,57,110,'#fff5d8'],[286,224,8,180,'#7dffce'],[0,382,512,94,'#353531']]){
 a.fillStyle=col;a.fillRect(x,y,b,h)}
});
studio.mapping=T.EquirectangularReflectionMapping;studio.colorSpace=T.SRGBColorSpace;scene.environment=studio;
const alloy=(color,roughness,metalness=.75)=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:1.17});
const lit=color=>new T.MeshBasicMaterial({color});
const W=alloy(0x97999a,.42),A=alloy(0x75797a,.36),D=alloy(0x454944,.32),K=lit(0x010606),B=box;
const gold=alloy(0xf2ba64,.23),mint=lit(0x74ffba),edge=lit(0x249969),spark=lit(0xffdc8b);
const soft=texture(128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [u,a] of [[0,1],[.14,.58],[.42,.16],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128)
});
function glow(g,x,y,z,r,color,opacity){
 const o=add(g,new T.Sprite(new T.SpriteMaterial({map:soft,color,opacity,blending:2,depthWrite:false,transparent:true})),x,y,z);o.scale.setScalar(r)
}

B(base,D,0,-.067,0,3.55,.124,2.97,.012);
B(base,alloy(0x1d2324,.36),0,-.005,0,3.52,.012,2.94,.005);
shade(base,0,-.135,0,5.3,4.7,.74);
const plaque=document.createElement('canvas');plaque.width=768;plaque.height=100;
const ctxLabel=plaque.getContext('2d');ctxLabel.font='76px Georgia';ctxLabel.fillStyle='#ffc87c';ctxLabel.textAlign='center';ctxLabel.fillText('What if ...?',384,76);
mesh(base,new T.PlaneGeometry(.72,.094),new T.MeshBasicMaterial({map:new T.CanvasTexture(plaque),transparent:true}),.92,-.066,1.486);
const gauze=new T.MeshPhongMaterial({color:0x41c893,transparent:true,opacity:.13,side:2,depthWrite:false});
function portalFrame(g,x,y,z,w,h,t,m){
 for(const k of [-1,1]){
 B(g,m,x+k*w/2,y,z,t,h+t,t,.002);
 B(g,m,x,y+k*h/2,z,w,t,t,.002);
 if(t<.027&&g!==north&&g!==left)continue;const film=t*.18;
 B(g,edge,x+k*(w-t)*.5,y,z+t*.506,film,h,film);
 B(g,edge,x,y+k*(h-t)*.5,z+t*.506,w,film,film);
 if(t>.03)for(const side of [-1,1])B(g,gold,x+k*w/2,y+side*h/2,z,t*1.32,t*1.32,t*1.32,.004)
 }}
const north=group(frameSet,0,0,-1.31);
portalFrame(north,.06,1.083,0,3.15,2.14,.049,A);
for(let i=0;i<3;i++){
 const q=1-i*.255;
 portalFrame(north,.95,1.58,.11+i*.119,1.47*q,1.34*q,.032-i*.004,i?D:W);
}
const left=group(frameSet,-1.59,0,-.12);left.rotation.y=pi/2;
portalFrame(left,0,1.165,0,2.35,2.307,.054,W);
for(let i=0;i<3;i++)portalFrame(left,.68,1.68,.124+i*.113,1.04-i*.251,1.23-i*.286,.035,i===0?A:D);
B(left,A,-.57,1.25,0,.038,2.48,.038);
B(left,A,.294,2.475,0,1.76,.041,.041);
B(frameSet,A,-.47,2.475,-1.29,2.28,.041,.041);
B(frameSet,A,.67,2.31,-1.29,.041,.33,.041);
B(frameSet,gauze,-1.57,.805,.81,.016,1.61,.355);
B(frameSet,gauze,1.39,.474,-.90,.39,.95,.016);
for(const [x,y,z] of [[-1.59,2.475,-1.29],[.67,2.475,-1.29],[-1.59,2.318,1.055],[-1.59,.046,1.055],[1.638,2.15,-1.31]])B(frameSet,gold,x,y,z,.082,.082,.082,.008);
const stage=group(base);stage.rotation.y=.56;
// Closed centreline, a half twist concentrated in the left arc.
// The two edges exchange places at the seam.
function point(t){
 const a=Math.cos(t),b=Math.sin(t);
 return v(1.42*a-.05-.61*Math.exp(-((a-1)**2)*10)*Math.max(0,Math.tanh(5*b))**2,1.048+.735*Math.tanh(2*b)-.137*a-.46*Math.exp(-((a-1)**2)*10)*Math.max(0,Math.tanh(7*b))**2*Math.exp(-b*b*6),-.97*b)
}
function section(t){
 const center=point(t),tangent=point(t+.0001).sub(point(t-.0001)).normalize();
 const u=v().crossVectors(tangent,v(0,1,0)).normalize();
 const phase=Math.max(0,Math.min(1,(t-2.53)/1.94));
 u.applyAxisAngle(tangent,pi*phase*phase*(3-2*phase));
 return {center,u,n:v().crossVectors(u,tangent).normalize(),tangent}
}
const loop=group(stage);
const cuts=360;
function strip(a,b,m){
 const geo=new T.PlaneGeometry(1,1,cuts,1),pos=geo.attributes.position;
 for(let i=0;i<=cuts;i++){
  const {center,u,n}=section(2*pi*i/cuts);
  for(const [j,[l,h]] of [a,b].entries()){
   const p=center.clone().addScaledVector(u,l).addScaledVector(n,h);
   pos.setXYZ(i+j*(cuts+1),p.x,p.y,p.z)
  }
 }
 geo.computeVertexNormals();const mat=m.clone();mat.side=2;mesh(loop,geo,mat)
}
for(const k of [-1,1]){
 strip([-.186,k*.023],[.186,k*.023],W);
 strip([k*.186,-.023],[k*.186,.023],D);
 for(const s of [-1,1])strip([s*.156,k*.026],[s*.182,k*.026],mint)
}
function tread(t,h){
 const {center,u,n}=section(t);
 const p=center.clone().addScaledVector(n,h/2);
 const o=B(stage,W,...p.toArray(),.374,Math.abs(h),.123,.004);
 o.rotation.y=Math.atan2(-u.z,u.x);
}
for(let i=0;i<9;i++)tread(5.61+i*.076,-.096);
for(let i=0;i<8;i++)tread(1.715+i*.081,-.078-i*.016);
// The ribbon forms the landing above the fifth tread.
for(let i=0;i<5;i++){
 B(stage,W,-.26,.061*(i+.5),1.372-i*.055,.403,.061,.092,.004)
}
// Fit the final riser to the sloping underside of the ribbon.
const riser=B(stage,W,-.26,.305,1.136,.39,.04,.048);
const verts=riser.geometry.attributes.position;
for(let i=0;i<verts.count;i++){
 const x=verts.getX(i)-.26;
 const height=point(2*pi-Math.acos((x+.05)/1.55)).y;
 verts.setY(i,verts.getY(i)>0?height-.305-.019:-.004)
}
riser.geometry.computeVertexNormals();
const portal=group(stage,1.37,1.277,.097);portal.scale.z=.24;
for(let j=0;j<15;j++){
 const scale=.89**j,d=-j*.024;
 portalFrame(portal,0,0,d,.689*scale,.777*scale,(j===0?.047:.010)*scale,j===0?W:lit(new T.Color(0x00ffad).multiplyScalar(1.25*Math.exp(-.19*j))));
}
B(portal,K,0,0,-.356,.74,.824,.028);
for(const k of [-1,1]){
 B(portal,K,k*.353,0,-.178,.015,.79,.355);
 B(portal,K,0,k*.398,-.178,.71,.016,.355)
}
B(stage,gauze,1.56,.45,-.27,.029,.9,.45);
B(stage,gauze,.683,.205,.756,.026,.41,.244);
shade(stage,0,.002,0,2.5,1.31,.32);
const core=group(stage,-.12,1.092,.038);
core.rotation.z=.47;
const geo=new T.IcosahedronGeometry(.485,1),pos=geo.attributes.position;
const faces=[],edges=[],nodes=[];
for(let i=0;i<pos.count;i+=3){
 const pts=[0,1,2].map(j=>v().fromBufferAttribute(pos,i+j));
 const middle=pts.reduce((s,p)=>s.add(p),v()).multiplyScalar(1/3);
 if(middle.x>.38&&middle.y>0)continue;
 if(middle.x+.28*middle.y<.085)faces.push(...pts.flatMap(p=>p.toArray()));
 if(middle.x+.28*middle.y>-.04)for(let j=0;j<3;j++)edges.push(...pts[j].toArray(),...pts[(j+1)%3].toArray());
 if(middle.x>0)nodes.push(pts[0])
}
function geometry(coords){
 const obj=new T.BufferGeometry();obj.setAttribute('position',new T.Float32BufferAttribute(coords,3));obj.computeVertexNormals();return obj
}
// Facet-dependent optical shading, with a mint rim and internal glints.
const crystal=new T.ShaderMaterial({
 transparent:true,depthWrite:false,side:2,
 vertexShader:'varying vec3 N,V,P;void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);V=-p.xyz;P=position;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 N,V,P;void main(){vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);float f=pow(1.-abs(dot(n,v)),2.);float q=abs(sin(7.*r.x+4.*r.y+P.z*6.));float caustic=pow(q,14.);float d=clamp(.47-.78*P.y+.28*r.y,.0,1.);vec3 col=mix(vec3(.001,.018,.015),vec3(.005,.81,.33),d*d*d)+vec3(.35,.78,.52)*caustic*.95+vec3(.55,.86,.82)*f;gl_FragColor=vec4(col,.68+.29*f);\n#include <colorspace_fragment>\n}'
});
mesh(core,geometry(faces),crystal);

core.add(new T.LineSegments(geometry(edges),new T.LineBasicMaterial({color:0xffe4a6,transparent:true,opacity:.59})));
core.scale.set(1.29,1.10,.92);
for(const p of nodes){oval(core,spark,...p.toArray(),.009);glow(core,...p.toArray(),.115,0xffb63e,.56)}
glow(core,-.24,-.19,0,1.3,0x00e993,.21);
add(stage,new T.PointLight(0x00ff93,.21,2.38),-.21,.78,.13);
add(stage,new T.PointLight(0x12eea3,.044,1.15),1.36,1.32,.31);
add(stage,new T.PointLight(0xffc774,.18,1.75),.43,.72,1.13);
const caustics=texture(512,(c,w)=>{
 c.translate(256,256);c.globalCompositeOperation='lighter';
 for(let i=0;i<21;i++){
 c.rotate(2.39);c.save();c.scale(1,.026+.016*(i%4));
 const gr=c.createRadialGradient(0,0,0,0,0,178);
 gr.addColorStop(0,'#6cffa654');gr.addColorStop(1,'#00e78800');c.fillStyle=gr;
 c.fillRect(-195,-195,390,390);c.restore()}
});
const pool=add(stage,new T.Mesh(new T.PlaneGeometry(1.7,1.7),new T.MeshBasicMaterial({map:caustics,transparent:true,depthWrite:false,blending:2,opacity:.65})),-.34,.003,.31);pool.rotation.x=-pi/2;

let seed=191;
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<135;i++){
 const a=rnd(),r=.045+.105*a;
 oval(core,i%3?spark:mint,.32+.505*a,.13+Math.sin(a*5)*.054+(rnd()-.5)*r*2,(rnd()-.5)*.28,.002+rnd()*.005)
}
add(stage,new T.PointLight(0x32ffb3,.125,1.54),-.18,.266,-.15);
add(stage,new T.PointLight(0xe2f4ff,.51,2.58),-1.27,1.51,1.38);
add(stage,new T.PointLight(0xffe9be,.43,2.14),1.41,1.77,1.22);
const reflected=add(stage,new T.Mesh(new T.PlaneGeometry(2.2,1.6),new T.MeshBasicMaterial({map:soft,color:0x00de79,blending:2,transparent:true,opacity:.54,depthWrite:false})),-.33,.0025,.31);
reflected.rotation.x=-pi/2;
const anchors=[];
for(const x of [-1.78,1.78])for(const z of [-1.49,1.49])anchors.push(v(x,-.13,z));
for(const x of [-1.63,1.68])for(const z of [-1.34,1.1])anchors.push(v(x,x<0?2.5:2.15,z));
return {scene,anchors,head:scene.getObjectByName("Head")}}
function model4(portrait){const renderer=engine;const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.04,60);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const v=(...p)=>new T.Vector3(...p),pi=Math.PI;
const clay=(color,s=0x151515)=>new T.MeshPhongMaterial({color,specular:s,shininess:32});
const white=clay(0xf2f0e9),warm=clay(0xe1dbcf),light=clay(0xd6d7d6),gray=clay(0xa9aeb3),dark=clay(0x82878e);
function add(parent,obj,x=0,y=0,z=0){
 parent.add(obj);obj.position.set(x,y,z);return obj
}
function group(parent,x,y,z){return add(parent,new T.Group(),x,y,z)}
function mesh(g,geo,m,...pos){
 const a=add(g,new T.Mesh(geo,m),...pos);a.castShadow=a.receiveShadow=true;return a
}
function box(g,m,x,y,z,w,h,d,r=0){
 return mesh(g,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function cyl(g,m,x,y,z,r,h,top=r){
 return mesh(g,new T.CylinderGeometry(top,r,h,32),m,x,y,z)
}
const sphere=new T.SphereGeometry(1,24,16);
function oval(g,m,x,y,z,a,b=a,c=a){
 const o=mesh(g,sphere,m,x,y,z);o.scale.set(a,b,c);return o
}
function rod(g,m,a,b,r,t=r){
 const start=v(...a),end=v(...b),dir=end.clone().sub(start);
 const o=cyl(g,m,...start.lerp(end,.5).toArray(),r,dir.length(),t);
 o.quaternion.setFromUnitVectors(v(0,1,0),dir.normalize());return o
}
function ring(g,m,x,y,z,r,t){
 return mesh(g,new T.TorusGeometry(r,t,12,48),m,x,y,z)
}
// Soft contact at the bases of small objects, in addition to the directional shadow.
const pad=document.createElement('canvas');pad.width=pad.height=128;
const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#000');grad.addColorStop(.48,'#0009');grad.addColorStop(1,'#0000');
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
const tex=new T.CanvasTexture(pad);
function shade(g,x,y,z,w,d,opacity=.24){
 const o=add(g,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:tex,transparent:true,opacity,depthWrite:false})),x,y+.0006,z);
 o.rotation.x=-pi/2
}
scene.add(new T.HemisphereLight(0xbed4ff,0x6b554c,.53));
const key=add(scene,new T.DirectionalLight(0xffefdc,1.2),-3,7,4);
key.castShadow=true;key.shadow.mapSize.set(1024,1024);
Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:15});
key.shadow.bias=-.00018;key.shadow.normalBias=.0015;
add(scene,new T.DirectionalLight(0x9ec5ff,2.05),3,3,-5);
const base=group(scene),frameSet=group(base);
function metal(color,s=0x888888){return clay(color,s)}
white.color.setHex(0xb7bdc3);white.specular.setHex(0x646974);
light.color.setHex(0x49515c);gray.color.setHex(0x28303c);dark.color.setHex(0x101620);
const brass=metal(0xb38044),graphite=metal(0x222631),rust=metal(0xb33220),wood=clay(0xaf6734);
const lit=color=>new T.MeshBasicMaterial({color});
const glass=lit(0xffbd68),red=lit(0xff3825),bulb=lit(0xffedbd);
function paint(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 fn(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const noise=paint(256,256,c=>{
 for(let i=0;i<48000;i++){
 const k=Math.random()*90+140;c.fillStyle='rgb('+k+','+k+','+k+')';c.fillRect(Math.random()*256,Math.random()*256,2,2)
 }
});
function mineral(color){return new T.MeshPhongMaterial({color,map:noise,bumpMap:noise,bumpScale:.014,flatShading:true,specular:0x080808})}
const slate=mineral(0x676d79),stone=mineral(0x908174);
const lens=metal(0x0e2442);lens.emissive.setHex(0x0b1833);
function monitor(n){
 return new T.MeshBasicMaterial({map:paint(320,180,c=>{
 c.fillStyle='#081b35';c.fillRect(0,0,320,180);c.translate(160,90);
 c.strokeStyle='#325376';for(let i=-160;i<162;i+=20){c.strokeRect(i,-90,20,180);c.strokeRect(-160,i,320,20)}
 if(n===1){
 c.strokeStyle='#62ffd3';c.lineWidth=3;c.beginPath();
 for(let i=-160;i<=160;i++)c.lineTo(i,Math.sin(i*.86)*(12+65*Math.exp(-i*i/800))*Math.random());c.stroke()
 }else{
 for(let j=0;j<300;j++){c.fillStyle=j%6?'#d3eeff':'#ffbd60';c.fillRect(Math.random()*320-160,Math.random()*180-90,2,2)}
 c.strokeStyle=n?'#6194ea':'#ffca7e';c.lineWidth=2;
 for(let r=15;r<90;r+=16){c.beginPath();c.ellipse(0,0,r,r*(n?.36:1),-.45,0,7);c.stroke()}
 }
 })})
}

const W=white,A=light,D=gray,K=dark,B=box;
const C=cyl,R=rod,P=oval,H=group;
B(base,K,0,-.11,0,4.6,.12,3.3,.05);
B(base,graphite,0,-.04,0,4.58,.08,3.28,.025);
let seed=42;
function random(){return (seed=seed*16807%2147483647)/2147483647}
const rock=new T.IcosahedronGeometry(1);
function rocks(x,z,h,r){
 const o=mesh(base,rock,random()<.55?stone:slate,x,h*.32,z);
 o.rotation.y=random()*5;o.scale.set(r,h*.69,r*.86);
}
B(base,D,0,.32,-.43,3.85,.64,1.86,.12);
for(let i=0;i<140;i++){
 const x=random()*3.86-1.93,z=random()*2.63-1.32;
 if(z>.19&&x> -1.4&&x<1.65)continue;
 rocks(x,z,.22+random()*.49,.15+random()*.21)
}
for(let i=0;i<40;i++)rocks(1.52+random()*.38,.45+random()*.89,.15+random()*.39,.18);
for(let i=0;i<55;i++){
 const x=i%2?1.38+random()*.52:-1.96+random()*.35;
 const z=.47+random()*.8;
 rocks(x,z,.22+.55*(1.33-z)+random()*.12,.24+random()*.1)
}
B(base,slate,0,.67,-.45,3.88,.09,1.95,.045);
function rail(g,a,b,n){
 for(let j=0;j<=n;j++){
 const [x,y,z]=a.map((k,i)=>k+(b[i]-k)*j/n);
 R(g,D,[x,y,z],[x,y+.17,z],.009)
 }
 for(const h of [.085,.17])R(g,brass,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.008)
}
const obs=H(base,-.92,.715,-.39);
C(obs,A,0,.22,0,.78,.44);
for(const y of [.02,.39,.45])C(obs,W,0,y,0,.81,.035);
for(let i=0;i<32;i++){
 const g=H(obs);g.rotation.y=i*pi/16;
 B(g,i%4?K:glass,0,.21,.78,.12,.21,.016);
 B(g,W,.084,.21,.78,.015,.38,.02);
}
C(obs,A,0,.10,0,.95,.04);
for(let i=0;i<32;i++){
 const pt=t=>[.93*Math.sin(t*pi/16),.12,.93*Math.cos(t*pi/16)];
 if(i!==3&&i!==4)rail(obs,pt(i),pt(i+1),1)
}
const dome=H(frameSet,-.92,1.185,-.39);dome.rotation.y=.57;
const shell=white.clone();shell.side=T.DoubleSide;
for(const side of [-1,1]){
 const half=H(dome);half.rotation.z=side*pi/2;
 for(let i=0;i<16;i++){
 const start=side*pi/2;
 mesh(half,new T.SphereGeometry(.796,6,28,start+i*pi/16+.002,pi/16-.004,0,1.225),shell);
 }

}
for(const s of [-1,1])for(let i=0;i<32;i++){
 const arc=t=>[s*.27,.75*Math.sin(t*pi/32),.75*Math.cos(t*pi/32)];
 R(dome,W,arc(i),arc(i+1),.022)
}
C(obs,D,0,.56,0,.16,.23);
const scope=H(obs,0,.72,0);scope.rotation.order='YXZ';scope.rotation.y=.57;scope.rotation.x=.98;
C(scope,W,0,.28,0,.176,1.04);
for(const y of [-.22,.05,.43,.72,.8])C(scope,D,0,y,0,.19,.04);
C(scope,lens,0,.825,0,.156,.012);
ring(scope,W,0,.84,0,.168,.015).rotation.x=pi/2;
function dish(x,z,size,angle){
 const g=H(base,x,.715,z);g.scale.setScalar(size);
 C(g,A,0,.08,0,.38,.16,.32);
 for(const y of [.03,.16,.21])C(g,W,0,y,0,.35,.03);
 C(g,D,0,.39,0,.25,.37,.13);
 const bowl=H(g,0,.69,0);bowl.rotation.order='YXZ';bowl.rotation.y=angle;bowl.rotation.x=.92;
 C(bowl,A,0,-.08,0,.16,.25);
 const geo=new T.SphereGeometry(1,72,24,0,pi*2,0,pi/2);
 const pos=geo.attributes.position;
 for(let j=0;j<pos.count;j++){
 const x=.72*pos.getX(j),z=.72*pos.getZ(j);
 pos.setXYZ(j,x,.51*(x*x+z*z),z)
 }
 geo.computeVertexNormals();mesh(bowl,geo,shell);
 ring(bowl,W,0,.264,0,.72,.014).rotation.x=pi/2;
 for(let i=0;i<24;i++){
 const f=H(bowl);f.rotation.y=i*pi/12;
 R(f,A,[0,-.15,.09],[0,.26,.72],.01);
 R(f,D,[0,-.15,.09],[0,.08,.42],.009);
 R(f,D,[0,.08,.42],[0,.051,.42],.009);
 for(let j=0;j<8;j++){
 const p=k=>[0,.51*(k*.09)**2,k*.09];
 R(f,A,p(j),p(j+1),.004)
 }
 if(i%6===0)R(f,D,[0,.19,.6],[0,.69,0],.012);
 }
 C(bowl,D,0,.66,0,.059,.22,.084);
 C(bowl,W,0,.78,0,.09,.04)
}
dish(1.17,-.36,1,1.16);dish(1.72,.26,.29,1.42);
const mast=H(base,.36,.715,-1.04);
for(let i=0;i<4;i++){
 const f=H(mast);f.rotation.y=i*pi/2;
 const p=(j,s)=>[s*(.115-j*.008),j*.16,.115-j*.008];
 R(f,rust,p(0,1),p(10,1),.014);
 for(let j=0;j<10;j++){
 R(f,A,p(j,1),p(j,-1),.008);R(f,j%4<2?rust:W,p(j,1),p(j+1,-1),.007)
 }
 B(f,A,0,1.34,.082,.056,.28,.036)
}
C(mast,D,0,1.68,0,.013,.22);P(mast,red,0,1.8,0,.035);
const room=H(base,-.45,0,1);
B(room,A,0,.04,0,1.66,.08,1);
B(room,A,0,.71,0,1.72,.075,1.04,.014);
for(const s of [-1,1])B(room,A,s*.79,.37,0,.07,.66,.97);
B(room,K,0,.37,-.445,1.56,.63,.06);
B(room,wood,-.13,.315,-.095,1.17,.035,.4,.012);
for(const x of [-.66,.4])B(room,D,x,.2,-.09,.045,.24,.36);
for(let i=-1;i<=1;i++){
 const m=H(room,-.13+i*.345,.48,-.18);m.rotation.y=-i*.22;
 B(m,D,0,0,0,.34,.206,.023,.009);B(m,monitor(i),0,0,.014,.317,.181,.006);
 C(m,D,0,-.115,0,.014,.065)
}
B(room,D,-.13,.34,.036,.25,.013,.081);
B(room,A,.6,.353,-.12,.25,.55,.42);
for(let j=0;j<8;j++)B(room,K,.6,.13+j*.065,.1,.217,.052,.025);
C(room,D,-.13,.17,.265,.027,.18);
C(room,D,-.13,.096,.265,.124,.022);
B(room,A,-.13,.26,.265,.23,.045,.204,.021);
B(room,D,-.13,.365,.361,.22,.22,.04,.02);
for(let i=0;i<14;i++){
 const h=.715*(14-i)/14;
 B(base,A,.768,h/2,.502+i*.079,.57,h,.08,.005);
}
for(const x of [.51,1.026])rail(base,[x,.715,.502],[x,.05,1.529],6);
rail(base,[-1.28,.75,1.47],[.38,.75,1.47],8);
rail(base,[.38,.75,.54],[.38,.75,1.47],4);
for(let i=0;i<8;i++){
 const h=.12*(8-i)/8;
 B(base,W,-.32,.749+h/2,.26+i*.093,.292,h,.094);
}
for(const x of [-.46,-.18])rail(base,[x,.87,.26],[x,.758,.911],4);

const bloom=paint(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [p,a] of [[0,1],[.12,.65],[.34,.19],[.7,.033],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128)
});
function glow(g,x,y,z,d,color=0xff8b24){
 const s=add(g,new T.Sprite(new T.SpriteMaterial({map:bloom,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y,z);
 s.scale.set(d,d,1)
}
function lamp(g,x,y,z,p,r,color=0xff963a){add(g,new T.PointLight(color,p,r,1.7),x,y,z)}
function post(g,x,y,z){
 C(g,graphite,x,y+.045,z,.017,.09);
 C(g,bulb,x,y+.112,z,.017,.05);
 C(g,brass,x,y+.14,z,.021,.009);
 glow(g,x,y+.116,z,.28);
 const pool=add(g,new T.Mesh(new T.PlaneGeometry(.36,.36),new T.MeshBasicMaterial({map:bloom,color:0xff8429,transparent:true,depthWrite:false,blending:T.AdditiveBlending})),x,y+.003,z);pool.rotation.x=-pi/2;
}
for(let i=0;i<14;i+=3)for(const x of [.548,.988])post(base,x,.715*(14-i)/14,.502+i*.079);
for(let i=0;i<16;i++){
 const a=i*pi/8;
 if(i!==2)post(obs,.866*Math.sin(a),.12,.866*Math.cos(a))
}
for(const x of [1.03,1.42,1.82])post(base,x,.715,.4);
for(const x of [-1.23,.33])post(base,x,.748,1.4);
lamp(base,.77,.58,1.12,.53,.95);
lamp(base,1.32,.9,.18,.83,1.17);
lamp(obs,0,.56,.46,1.1,1);
lamp(obs,-.4,.29,.82,.085,.72);
lamp(obs,.53,.3,.73,.08,.77);
lamp(room,-.45,.58,.18,.95,1.12);
lamp(room,.48,.58,.21,.55,.93);
lamp(room,-.15,.44,.02,.021,.45,0x5dbeff);
lamp(base,.31,1.1,-.9,.41,.9);
glow(mast,0,1.81,0,.55,0xff2211);
for(const x of [-.52,.46]){
 B(room,bulb,x,.666,.12,.29,.012,.05);
 glow(room,x,.64,.12,.37)
}
for(let j=0;j<8;j++)for(let i=0;i<5;i++)B(room,i===0?glass:lit(0x5dcdff),.53+i*.032,.13+j*.065,.114,.015,.008,.005);
for(let i=0;i<24;i++){
 const a=i*pi/12;
 C(obs,D,.75*Math.cos(a),.475,.75*Math.sin(a),.009,.025)
}
for(let j=0;j<3;j++)ring(scope,j===0?brass:D,0,.842,.0,.15-j*.016,.004).rotation.x=pi/2;
P(scope,lit(0x89bfff),-.06,.842,-.057,.018,.002,.01);
const plate=new T.MeshBasicMaterial({map:paint(768,80,c=>{
 c.fillStyle='#bd8c52';c.fillRect(0,0,768,80);c.fillStyle='#1b1511';c.font='bold 45px Georgia';c.textAlign='center';c.fillText('SHOWINWAY  OBSERVATORY',384,56)
})});
B(base,plate,0,-.095,1.654,1.01,.102,.012);

lamp(base,-1.29,.67,1.34,.39,.85);
lamp(base,1.25,.58,1.28,.36,1.01);
lamp(base,1.74,1.55,.52,.45,1.35,0xbcdcff);
for(let i=0;i<4;i++){
 const unit=H(base,-.02+i*.16,.715,-.62);
 B(unit,A,0,.104,0,.15,.208,.17,.008);
 for(let j=0;j<7;j++)B(unit,D,0,.045+j*.019,.088,.123,.01,.009);
 C(unit,K,0,.212,0,.057,.008)
}
for(let i=0;i<8;i++){
 const a=i*pi/4;
 B(obs,D,.74*Math.cos(a),.218,.74*Math.sin(a),.02,.25,.02)
}
for(const x of [-1.38,1.17])post(base,x,.005,1.49);
for(let i=0;i<12;i++){
 const m=H(obs);m.rotation.y=i*pi/6;
 B(m,K,0,.213,.79,.011,.2,.012)
}


const anchors=[v(.36,2.57,-1.04)];
for(const x of [-2.3,2.3])for(const z of [-1.65,1.65])anchors.push(v(x,-.17,z));
for(const x of [-1.6,1.92])for(const z of [-.94,.16])anchors.push(v(x,2.02,z));



return {scene,anchors,head:scene.getObjectByName("Head")}}
let progress=0,reveal=0
const main=document.querySelector('main'),face=main.querySelector('canvas'),stage=document.querySelector('section')
const ease=(a,b,t)=>{let k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)}
const v=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k
const camera=new T.PerspectiveCamera(25,1,.01,300)
window.studio=p=>{
 if(p===0&&progress===0&&stage.style.opacity==="0")return
 progress=p;labels.forEach(l=>l.tabIndex=p===1?0:-1);reveal=ease(.66,1,p)
 stage.style.opacity=ease(.21,.32,p)
 stage.style.pointerEvents=p===1?'auto':'none'
 main.style.visibility=p>.39?'hidden':'visible'
 for(const el of stage.querySelectorAll('aside,label,#sky')){
  el.style.visibility=p>.72?'visible':'hidden'
  el.style.filter=(el.id==='sky'?'blur(6px) ':'')+'opacity('+ease(el.tagName==='LABEL'?.84:.72,.97,p)+')'
 }
 if(p<1){
  focus=-1;px=py=mx=my=0;view.style.cursor='default'
  for(const o of worlds){
   if(o.amount)for(const [color,original] of o.colors)color.copy(original)
   o.amount=o.dim=0
   o.stamp=null
  }
 }
 cancelAnimationFrame(frame);draw(performance.now())
}
function route(o,i,cam){
 const track=ease(.48,1,progress)
 if(i){
  cam.fov=innerHeight>=innerWidth?19:11;cam.updateProjectionMatrix();cam.matrix.multiply(new T.Matrix4().makeTranslation(0,0,-o.d*.79*(1-ease(.49,.99,progress))/o.scale))
  return
 }
 const w=innerWidth,h=innerHeight,mobile=w/h<1.2
 const p=Math.min(1,progress/.66),head=o.head
 const pull=ease(0,.76,p),rise=ease(.59,1,p),blend=ease(.414,.546,p)
  const start=Math.min(w*(mobile?1.61:.93),h*(mobile?.81:1.21))
 const distance=1.1*Math.pow(5.1,pull)*Math.pow(Math.max(1,.92*h/w),.68*ease(.15,.56,p)+.32*rise)*Math.pow(1.6,rise)
 const theta=.56*rise,yaw=.44*rise
 const look=v(0,1.2-.55*rise,-.329+.329*rise)
 camera.aspect=w/h;camera.fov=25;camera.updateProjectionMatrix()
 camera.position.copy(look).addScaledVector(v(Math.sin(yaw)*Math.cos(theta),Math.sin(theta),Math.cos(yaw)*Math.cos(theta)),distance)
 camera.lookAt(look);camera.updateMatrixWorld()
 head.rotation.set(0,-.23*(1-rise),-.118*(1-rise),'YXZ')
 o.scene.updateMatrixWorld()
 const project=(x,y)=>{let a=head.localToWorld(v(x/146,y/146,78/146)).project(camera);return [(1+a.x)*w/2,(1-a.y)*h/2]}
 const l=project(-34,2),r=project(35,2)
 const match=ease(.02,.405,p)
 const size=mix(start,Math.hypot(r[0]-l[0],r[1]-l[1])*1254/203,match)
 const mx=mix(w*(mobile?.5:.73)-.056*start,(l[0]+r[0])/2,match)
 const my=mix(h*(mobile?.46:.48),(l[1]+r[1])/2,match)
 Object.assign(face.style,{width:size+'px',left:mx+'px',top:my+'px',transform:'translate(-65.39%,-40.03%)',opacity:1-blend})
 const feather=ease(.07,.38,p)
 face.style.maskImage='linear-gradient(180deg,black '+(mobile?65:98-34*feather)+'%,transparent '+(mobile?85:119-37*feather)+'%),linear-gradient(90deg,transparent 13%,black 24%,black 88%,transparent 100%)'
 face.style.maskComposite='intersect'
 for(let e of main.querySelectorAll('h1,p'))e.style.opacity=1-ease(.015,.28,p)

 const goal=new T.PerspectiveCamera()
 cam.matrix.decompose(goal.position,goal.quaternion,goal.scale)
 const aimEnd=v()
 const axis=v(0,0,1).applyQuaternion(goal.quaternion)
 aimEnd.copy(goal.position).addScaledVector(axis,-o.d/o.scale)
 const range=distance*((o.d/o.scale)/distance)**track
 camera.quaternion.slerp(goal.quaternion,track)
 camera.position.copy(look.lerp(aimEnd,track)).addScaledVector(v(0,0,1).applyQuaternion(camera.quaternion),range)
 camera.updateMatrixWorld()
 cam.matrix.copy(camera.matrixWorld)
 cam.fov=mix(25,h>=w?19:11,track)
 cam.updateProjectionMatrix()
 head.rotation.y=mix(head.rotation.y,o.initial.y,track)
 head.rotation.x=mix(head.rotation.x,o.initial.x,track)
}


const view=document.querySelector('#space'),engine=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true});
engine.autoClear=false;
const portrait=new Image(),labels=document.querySelectorAll('label');

const sky=document.querySelector('#sky'),ctx=sky.getContext('2d');
const cam=new T.PerspectiveCamera(22,1,.01,300),cameraPose=new T.Matrix4();
cam.matrixAutoUpdate=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const stars=new T.Scene();
let seed=159;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<3;i++){
 const pts=[];
 for(let j=0;j<[13500,3500,510][i];j++){
 const d=[58,31,16][i]+rand()*10;
 pts.push((rand()-.5)*d*1.2,(rand()-.5)*d*.55,20-d)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 stars.add(new T.Points(g,new T.PointsMaterial({color:0xdbe9ff,size:[1,1.35,1.8][i],transparent:true,opacity:[.28,.55,.9][i],sizeAttenuation:false})))
}
function nebula(){
 sky.width=Math.round(innerWidth/3);sky.height=Math.round(innerHeight/3);seed=523;
 ctx.globalCompositeOperation='lighter';
 for(let j=0;j<850;j++){
 const u=rand(),x=u*sky.width,y=(.86-.72*u+(rand()+rand()+rand()-1.5)*.18)*sky.height;
 const r=(.004+rand()**3*.16)*sky.height;
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,j%3?'rgba(52,89,180,.036)':'rgba(139,65,165,.052)');g.addColorStop(1,'transparent');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
}
let worlds,frame=0,px=0,py=0,mx=0,my=0,focus=-1,last=0;
const colors=[0xffc98c,0xb581ff,0x5cdfff,0x56ffbd,0xffac61];
// Batch only static, opaque leaves. The head and its children move independently.
function batchStatic(scene,head){
 const groups=new Map()
 scene.updateMatrixWorld(true)
 scene.traverseVisible(node=>{
  if(!node.isMesh||node.children.length||node.isInstancedMesh||node.isSkinnedMesh)return
  if(Array.isArray(node.material)||node.material.transparent||node.matrixWorld.determinant()<=0)return
  for(let p=node;p;p=p.parent)if(p===head)return
  const g=node.geometry
  if(g.drawRange.count!==Infinity||Object.keys(g.morphAttributes).length)return
  const key=[node.material.id,node.castShadow,node.receiveShadow,node.renderOrder,!!g.index,...Object.keys(g.attributes)].join('/')
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(node)
 })
 for(const nodes of groups.values()){
  if(nodes.length<3)continue
  const geometry=T.mergeGeometries(nodes.map(n=>n.geometry.clone().applyMatrix4(n.matrixWorld)))
  if(!geometry)continue
  const {material,castShadow,receiveShadow,renderOrder}=nodes[0]
  scene.add(Object.assign(new T.Mesh(geometry,material),{castShadow,receiveShadow,renderOrder}))
  nodes.forEach(n=>n.removeFromParent())
 }
}
portrait.onload=()=>{
 worlds=[model0,model1,model2,model3,model4].map((fn,i)=>{
 const o=fn(portrait);
 batchStatic(o.scene,o.head)
 o.light=new T.HemisphereLight(colors[i],colors[i],0);o.scene.add(o.light);
 o.rot=new T.Matrix4().makeRotationFromEuler(new T.Euler(i?.365:.23,i?.32:.075,0,'XYZ'));
 const bounds=new T.Box3().setFromPoints(o.anchors.map(a=>a.clone().applyMatrix4(o.rot)));
 o.size=bounds.getSize(new T.Vector3());o.center=bounds.getCenter(new T.Vector3()).applyMatrix4(o.rot.clone().invert());
 
 o.amount=0;o.dim=0;
 const pigments=new Set();
 o.scene.traverse(node=>{
  if(!node.material)return;
  for(const m of [node.material].flat()){
   // Broaden subpixel specular highlights on the miniature objects.
   if(m.isMeshStandardMaterial && !m.transparent)m.roughness=Math.max(.32,m.roughness)
   if(m.color)pigments.add(m.color);
   if(m.emissive)pigments.add(m.emissive);
  }
 });
 o.colors=Array.from(pigments,c=>[c,c.clone()]);
 o.pose=new T.Matrix4();o.initial=o.head?.rotation.clone();return o
 });
 resize()
 // Prepare the next scene's shaders while the visitor reads the introduction.
 if(engine.extensions.has('KHR_parallel_shader_compile') && window.requestIdleCallback){
  let i=0
  function warm(){
   if(progress>0 || window.paused)return
   engine.toneMapping=i===1?T.ACESFilmicToneMapping:0
   engine.compileAsync(worlds[i++].scene,cam).then(()=>{
    if(i<worlds.length)requestIdleCallback(warm)
   })
  }
  requestIdleCallback(warm)
 }
};
portrait.src='avatar.png';
// Float the five live 3D views without rerasterizing thin geometry at changing subpixel positions.
const layers=new T.Scene(),screen=new T.OrthographicCamera(0,1,1,0,0,2)
screen.position.z=1
const quad=new T.PlaneGeometry(1,1)
function sizeView(o,i){
 const w=Math.ceil(view.width*o.bw*1.38),h=Math.ceil(view.height*o.bh*1.38)
 if(!o.buffer){
  const hdr=i===1&&engine.extensions.has('EXT_color_buffer_float')
  o.buffer=new T.WebGLRenderTarget(w,h,{samples:4,type:hdr?T.HalfFloatType:T.UnsignedByteType})
  const material=new T.MeshBasicMaterial({map:o.buffer.texture,transparent:true,depthTest:false,
   depthWrite:false,toneMapped:i===1,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
  o.layer=new T.Mesh(quad,material)
  o.layer.renderOrder=i
  layers.add(o.layer)
 }
 o.buffer.setSize(w,h)
 o.layer.scale.set(w/view.width,h/view.height,1)
 o.layer.material.opacity=1
 o.stamp=null
}
function renderView(o,i,x,y,breath){
 const {buffer,layer}=o
 layer.position.set(x,1-y,0)
 layer.scale.set(buffer.width/view.width,buffer.height/view.height,1)
 layer.material.color.setScalar((1+breath)*(1-.72*o.dim))
 if(flight?.index===i)return drawDive(o,x,y)
 const stamp=o.head ? [o.yaw.toFixed(4),o.head.rotation.x.toFixed(4),o.head.rotation.y.toFixed(4)].join('/') : o.amount
 if(stamp===o.stamp)return
 o.stamp=stamp
 const gain=1+.42*o.amount
 for(const [color,original] of o.colors)color.copy(original).multiplyScalar(gain)
 cam.near=1
 cam.setViewOffset(view.width,view.height,o.x*view.width-buffer.width/2,o.y*view.height-buffer.height/2,buffer.width,buffer.height)
 engine.setRenderTarget(buffer)
 engine.clear()
 engine.render(o.scene,cam)
 engine.setRenderTarget(null)
 cam.near=.01
 cam.clearViewOffset()
}
function resize(){
 if(!worlds)return;
 const w=innerWidth,h=innerHeight,tall=w<=h;
 engine.setPixelRatio(Math.min(1.25,devicePixelRatio,Math.sqrt(2100000/(w*h))));engine.setSize(w,h,false);nebula();
 cam.aspect=w/h;cam.fov=tall?19:11;cam.updateProjectionMatrix();
 const poses=tall?[[.5,.5,.71,.26],[.25,.213,.43,.193],[.75,.213,.43,.193],[.25,.775,.43,.19],[.75,.775,.43,.19]]:
 [[.5,.49,.35,.48],[.189,.237,.274,.32],[.811,.237,.274,.32],[.18,.704,.29,.329],[.82,.704,.29,.329]];
 worlds.forEach((o,i)=>{
 const [x,y,bw,bh]=poses[i],d=[20,25,25,17,17][i],height=2*d*Math.tan(cam.fov*Math.PI/360),width=height*cam.aspect;
 const scale=Math.min(width*bw/o.size.x,height*bh/o.size.y);

 Object.assign(o,{x,y,bw,bh,height,scale,d,width});
 sizeView(o,i)
 if(flight?.index===i)o.buffer.setSize(view.width,view.height)
 });window.worldReady=true;refresh()
}
cameraPose.makeTranslation(0,0,20);
window.resetStudio=()=>{
 focus=-1
 px=py=mx=my=0
 worlds.forEach(o=>{o.amount=o.dim=0;o.stamp=null})
 refresh()
}
function refresh(){if(!window.paused&&!frame)frame=requestAnimationFrame(draw)}
const turn=new T.Matrix4()
const offset=new T.Vector3(),uniformScale=new T.Vector3()
const driftRates=[.47,.64,.53,.59,.71]
let flight=null
let driftTime=0
function draw(ms){
 frame=0;if(window.paused||!worlds||progress===0)return;
 const dt=Math.max(0,Math.min(ms-last,50));last=ms
 if(flight)advance(ms)
 if(!reduce&&!flight)driftTime+=dt*.001
 const t=driftTime,k=reduce?1:1-Math.exp(-dt*.011);
 mx+=(px-mx)*k;my+=(py-my)*k;
 cam.fov=innerWidth<=innerHeight?19:11;cam.updateProjectionMatrix();cam.matrix.copy(cameraPose);cam.matrixWorldNeedsUpdate=true;
 window.drawNebula(t,mx,my,flight?flight.index:focus);
 engine.clear();if(reveal>0){stars.children.forEach((s,i)=>s.material.opacity=reveal*[.28,.55,.9][i]);engine.render(stars,cam);}engine.clearDepth();
 const active=flight?flight.index:focus;
 const tall=innerWidth<=innerHeight;
 worlds.forEach((o,i)=>{
 if(i&&progress<.50)return;const selected=i===active,dim=active>=0&&!selected;
 o.amount+=((selected?1:0)-o.amount)*k;
 o.dim+=((dim?1:0)-o.dim)*k;
 if(Math.abs(o.amount-Number(selected))<.0001)o.amount=Number(selected)
 if(Math.abs(o.dim-Number(dim))<.0001)o.dim=Number(dim)
 // Independent free drift about the projected centre of each platform.
 const phase=i*2.39,a=driftRates[i]*t+phase;
 const amp=reduce||!i?0:reveal;
 const bob=.009*amp*Math.sin(a),sway=.004*amp*Math.cos(a*.73+phase);

 const z=1+o.amount*(tall?.115:i?.16:.105);
 const size=o.scale*z;
 // Turn the desk around its own centre while the four corners float.
 o.yaw=i||reduce?0:reveal*(Math.PI/18)*Math.sin(t*Math.PI/12)
 o.pose.copy(o.rot)
 if(!i)o.pose.multiply(turn.makeRotationY(o.yaw))
 offset.copy(o.center).applyMatrix4(o.pose).multiplyScalar(size);
 const y=o.y-bob-o.amount*(i&&!tall?.008:0);
 o.pose.scale(uniformScale.setScalar(size));
 o.pose.setPosition((o.x-.5)*o.width-offset.x,(.5-o.y)*o.height-offset.y,20-o.d-offset.z);
 cam.matrix.copy(o.pose).invert().multiply(cameraPose);
 cam.matrix.scale(uniformScale);cam.matrixWorldNeedsUpdate=true;
 if(progress<1)route(o,i,cam);else if(o.head)o.head.rotation.copy(o.initial);o.light.intensity=o.amount*1.05;
 const breath=.05*amp*Math.sin(t*Math.PI/4+phase)

 if(o.head&&progress===1){
 o.head.rotation.y=o.initial.y+mx*.48;
 o.head.rotation.x=o.initial.x+my*.15
 }
 engine.toneMapping=i===1?4:0;engine.toneMappingExposure=i===1?.88:1;
 engine.shadowMap.needsUpdate=!o.lit;o.lit=true;
 if(progress===1)renderView(o,i,o.x+sway,y,breath)
 else engine.render(o.scene,cam)
 if(i){
 const l=labels[i-1];
 l.style.left=(o.x+sway)*100+'%';l.style.top=((y+o.bh*z/2)*100+(tall?1.6:4.2))+'%';
 l.classList.toggle('active',selected);l.classList.toggle('dim',dim)
 }
 });
 if(progress===1){
  if(flight)composeDive()
  engine.toneMapping=T.ACESFilmicToneMapping
  engine.toneMappingExposure=.88
  engine.render(layers,screen)
 }

 if(progress===1&&(!reduce||flight)&&!window.paused)refresh()
}
window.addEventListener('resize',resize);
function hit(e){
 if(!worlds)return -1;
 const x=e.clientX/innerWidth,y=e.clientY/innerHeight;
 const title=Array.from(labels).findIndex(l=>{
 const b=l.getBoundingClientRect();return e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom
 });
 if(title>=0)return title+1;
 return worlds.findIndex(o=>Math.abs(x-o.x)<o.bw/2&&y>o.y-o.bh/2&&y<o.y+o.bh/2);
}
labels.forEach((el,i)=>{
 el.setAttribute('role','link')
 el.onfocus=()=>{focus=i+1;refresh()}
 el.onblur=()=>{if(focus===i+1){focus=-1;refresh()}}
 el.onkeydown=e=>{if(e.key==='Enter'&&progress===1)enter(i+1)}
})
view.onpointermove=e=>{if(flight||progress<1)return;
 if(e.pointerType==='touch')return;
 const next=hit(e)
 focus=next
 view.style.cursor=next<0?'default':'pointer';
 px=2*e.clientX/innerWidth-1;py=2*e.clientY/innerHeight-1;refresh()
};
view.onclick=e=>{if(flight||progress<1)return;
 const next=hit(e);
 if(next>0)return enter(next)
 if(next===0)return window.returnToProfile()
 focus=-1;
 px=2*e.clientX/innerWidth-1;py=2*e.clientY/innerHeight-1;refresh()
};
function clearPreview(){
 px=py=0;focus=-1;view.style.cursor='default';refresh()
}
view.onpointerleave=view.onpointercancel=clearPreview
window.addEventListener('blur',clearPreview)
window.onkeydown=e=>{if(e.key==='Escape')clearPreview()};
