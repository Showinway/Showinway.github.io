(()=>{const pi=Math.PI;const iris=document.createElement('canvas');iris.width=iris.height=1536
const g=iris.getContext('2d');g.translate(768,768)
let seed=71
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const brown=g.createRadialGradient(0,0,0,0,0,755)
;[[0,'#030305'],[.39,'#030305'],[.43,'#35170a'],[.57,'#88431b'],[.73,'#58250c'],[.94,'#281312'],[1,'#11090b']].forEach(([p,col])=>brown.addColorStop(p,col))
g.beginPath();g.arc(0,0,754,0,2*pi);g.fillStyle=brown;g.fill()
for(let k=0;k<5300;k++){
 const a=rnd()*pi*2,r=310+rnd()*255,b= Math.min(738,r+50+rnd()*350)
 g.save();g.rotate(a);g.strokeStyle=rnd()<.42?'rgba(255,173,84,'+rnd()*.27+')':'rgba(12,4,3,'+rnd()*.63+')'
 g.lineWidth=1+rnd()**3*10
 g.beginPath();g.moveTo(r,0);g.bezierCurveTo(r+40,rnd()*30-15,b-40,rnd()*54-27,b,rnd()*18-9);g.stroke();g.restore()
}
const shadow=g.createLinearGradient(0,-650,0,620);shadow.addColorStop(0,'#06030bf7');shadow.addColorStop(.66,'#00000011');shadow.addColorStop(1,'#ffaa4320')
g.beginPath();g.arc(0,0,754,0,2*pi);g.fillStyle=shadow;g.fill()
g.beginPath();g.arc(0,0,305,0,2*pi);g.fillStyle='#030305';g.fill()
// Blend the macro texture into the existing eyelids and limbal ring.
g.globalCompositeOperation='destination-in'
const rim=g.createRadialGradient(0,0,480,0,0,754)
rim.addColorStop(0,'black');rim.addColorStop(1,'transparent')
g.fillStyle=rim;g.fillRect(-768,-768,1536,1536)
const lids=g.createLinearGradient(0,-550,0,630)
for(const [p,a] of [[0,0],[.23,1],[.73,1],[1,0]])lids.addColorStop(p,'rgba(0,0,0,'+a+')')
g.fillStyle=lids;g.fillRect(-768,-768,1536,1536)
const $=s=>document.querySelector(s),v=$('#view'),c=v.getContext('2d'),face=$('main canvas')
const clamp=x=>Math.max(0,Math.min(1,x)),S=(a,b,x)=>{let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
let t=0,target=0,ready=false,last=0,frame
const lens=document.createElement('canvas')
let warp
function capture(){
 const stage=parent.document.querySelector('.prism-stage')
 stage.dispatchEvent(new Event('snapshot'))
 const src=stage.querySelector(stage.dataset.renderer==='webgl2'?'.prism-gl':'.prism-fx')
 const w=lens.width=Math.min(1400,src.width),h=lens.height=Math.round(w*src.height/src.width)
 const ctx=lens.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(src,0,0,w,h)
 const pixels=ctx.getImageData(0,0,w,h),out=ctx.createImageData(w,h)
 let previous=-1
 warp=curve=>{
 if(previous===curve)return
 previous=curve
 const input=new Uint32Array(pixels.data.buffer),result=new Uint32Array(out.data.buffer)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=i/w-.5,b=j/h-.5,r=4*(u*u+b*b),k=1+curve*(-.11+.34*r)
  const x=Math.floor(w*(.5+u*k)),y=Math.floor(h*(.5+b*k))
  const p=j*w+i
  const q=Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x))
  result[p]=input[q]
  out.data[p*4+3]=255*(1-S(.46,.78,r)*curve)*(1-S(.5-.18*curve,.5,Math.max(Math.abs(u),Math.abs(b))))
 }
 ctx.putImageData(out,0,0)
 }
}

let detailsReady=false
async function detail(url){
 const img=new Image()
 img.src=url
 await img.decode()
 const layer=document.createElement('canvas')
 const w=layer.width=img.width,h=layer.height=img.height
 const ctx=layer.getContext('2d')
 ctx.drawImage(img,0,0)
 ctx.globalCompositeOperation='destination-in'
 for(const [x,y] of [[w,0],[0,h]]){
  const feather=ctx.createLinearGradient(0,0,x,y)
  for(const [at,alpha] of [[0,0],[.13,1],[.87,1],[1,0]])feather.addColorStop(at,'rgba(0,0,0,'+alpha+')')
  ctx.fillStyle=feather;ctx.fillRect(0,0,w,h)
 }
 return layer
}
let macro,eyes
Promise.all([detail('macro.png'),detail('eyes.png')]).then(pair=>{
 ;[macro,eyes]=pair
}).finally(()=>{detailsReady=true})
function eye(t){
 const w=innerWidth,h=innerHeight,m=w/h<1.2,d=Math.min(2,devicePixelRatio)
 if(t===0||t===1){
  window.lockLight=false
  // Release the snapshot, both pixel arrays and the overlay between transitions.
  warp=null
  if(lens.width)lens.width=0
  if(v.width)v.width=0
 }
 $('main').style.visibility=t?'visible':'hidden'
 const size=m?Math.min(1.61*w,.81*h):Math.min(.93*w,1.21*h)
 const end=size/1254,ax=(m?.5:.73)*w+(916/1254-.71)*size,ay=(m?.46:.48)*h+(518/1254-.4)*size
 const shift=S(.41,.87,t),x=w/2+(ax-w/2)*shift,y=h/2+(ay-h/2)*shift
 const initial=Math.max(w,h)/14,s=initial*(end/initial)**S(0,.98,t)
 face.style.transform='translate(-71%,-40%) translate('+(x-ax)+'px,'+(y-ay)+'px) scale('+s/end+')'
 for(const e of document.querySelectorAll('main h1,main p'))e.style.opacity=S(.81,.99,t)
 
 if(t>0&&t<.8){
  if(!window.lockLight||!warp){window.lockLight=true;capture()}
  if(v.width!==Math.round(w*d)||v.height!==Math.round(h*d)){v.width=Math.round(w*d);v.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
  c.save();c.translate(x,y);c.scale(s,s)
  if(macro){
   // Coordinates in the original 1254 px portrait, relative to the reflected pupil.
   c.globalAlpha=1-S(.63,.8,t)
   c.drawImage(eyes,-272.35,-112.05,449.86,224.93)
   c.globalAlpha=1-S(.49,.64,t)
   c.drawImage(macro,-79.55,-38.68,154.83,77.415)
  }
  c.beginPath();c.moveTo(-34,5);c.quadraticCurveTo(-18,-37,43,0);c.quadraticCurveTo(20,33,-34,5);c.clip()
  c.globalAlpha=macro?1-S(.22,.41,t):1-S(.36,.62,t);c.drawImage(iris,-20.6,-20.6,41.2,41.2)
  const curve=S(0,.135,t),a=w/initial,b=h/initial
  warp(curve)
  c.globalAlpha=1-S(.5,.77,t)
  c.drawImage(lens,-a/2,-b/2,a,b)
  c.globalAlpha=macro?0:S(.08,.33,t)*(1-S(.42,.65,t))
  c.fillStyle='#e6efffd9';c.beginPath();c.ellipse(7,-10,2.65,1.35,-.36,0,2*pi);c.fill()
  c.restore()
 }else if(v.width)c.clearRect(0,0,v.width,v.height)
}
function draw(){
 const p=clamp((t-.48)/.52)
 if(!p){
  window.studio(0)
  face.style.cssText=''
  eye(clamp(t/.40))
 }else{
  if(lastPhase===undefined||lastPhase==='home'||window.lockLight)eye(1)
  face.style.transformOrigin='0 0'
  window.studio(p)
 }
 window.setPortrait(!p&&t>=.4)
 const phase=t===0?'home':t===1?'services':t>=.4&&t<=.48?'about':'moving'
 if(ready && phase!==lastPhase){
  lastPhase=phase
  send({phase})
 }
}
let lastPhase
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const step=dir=>dir>0?(target<.44?.44:1):(target>.44?.44:0)
let glide=null
function tick(now){
 frame=0
 const dt=Math.min(65,now-last);last=now
 if(glide){
  const u=clamp((now-glide.start)/2500)
  t=glide.from+(target-glide.from)*u*u*(3-2*u)
  if(u===1){t=target;glide=null}
 }else{
  t+=(target-t)*(1-Math.exp(-dt/105))
  if(Math.abs(t-target)<.001)t=target
 }
 draw()
 if(t!==target)frame=requestAnimationFrame(tick)
}
let portraitHold=0
function seek(value,direct=false,auto=false){
 if(!ready)return
 const next=clamp(value)
 if(target<.44 && next===.44)portraitHold=3
 else if(next!==.44)portraitHold=0
 glide=auto&&!direct?{start:performance.now(),from:t}:null
 target=next
 if(direct){t=target;draw();return}
 if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
}
window.returnToProfile=()=>seek(.44,reduced.matches,true)
function scrollJourney(pixels){
 if(!pixels)return
 if(pixels>0 && portraitHold>0){
  // Ignore incoming momentum until the portrait appears. Accumulate fine trackpad deltas.
  if(lastPhase!=='about')return
  const notch=pixels>=48?1:pixels/(4200*.56/6)
  portraitHold=Math.max(0,portraitHold-notch)
  return
 }
 const stop=step(pixels)
 if(reduced.matches)return seek(stop,true)
 // Each side of the portrait spans six wheel notches. Keep small touchpad deltas continuous.
 const span=target<.44||(target===.44&&pixels<0) ? .44 : .56
 const distance=Math.abs(pixels)>=48?span/6:Math.abs(pixels)/4200
 seek(Math.abs(stop-target)<=distance+1e-6?stop:target+Math.sign(pixels)*distance)
}
addEventListener('wheel',e=>{
 if(e.ctrlKey)return
 e.preventDefault()
 scrollJourney(e.deltaY*(e.deltaMode?16:1))
},{passive:false})
onresize=()=>{if(!t)window.lockLight=false;draw()}
function start(){if(!detailsReady||!window.worldReady||!window.studio)return requestAnimationFrame(start);ready=true
 const at=new URLSearchParams(location.search).get('at')
 seek(at==='services'?1:at==='about'?.44:0,true)}
addEventListener('message',e=>{
 if(e.source!==parent||e.origin!==location.origin||!ready)return
 if(typeof e.data?.wheel==='number')return scrollJourney(e.data.wheel)
 if(typeof e.data?.to==='number')return seek(e.data.to,reduced.matches,e.data.auto)
 if(typeof e.data?.active!=='boolean'||window.spaceBusy)return
 window.paused=!e.data.active
 if(window.paused)window.lockLight=true
 else {
  window.resetStudio()
  seek(locationOfReturn(),true)
 }
})
function locationOfReturn(){return parent.location.hash==='#services'?1:parent.location.hash==='#about'?.44:0}
start()})()
