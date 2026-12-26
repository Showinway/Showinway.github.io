(()=>{let active=true;const c=document.querySelector('canvas'),g=c.getContext('2d'),img=document.querySelector('img');
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let src,out,press,drag=false,pulls=[],until=0,mood='',frame=0,last=0
let x=0,y=0,tx=0,ty=0,dx=0,dy=0,vx=0,vy=0,a=800,b=600
const states={smile:0,shock:0,angry:0,puff:0}
const grid=new Float32Array(101*101*2)
function paint(t){
 frame=0
 const h=Math.min(0.032,(t-last)/1000);last=t
 const f=1-Math.exp(-14*h)
 x+=(tx-x)*f;y+=(ty-y)*f
 for(const k in states)states[k]+=((k===mood&&t<until?1:0)-states[k])*f
 vx=(vx+340*h*((press?press.dx:0)-dx))*Math.exp(-18*h)
 vy=(vy+340*h*((press?press.dy:0)-dy))*Math.exp(-18*h)
 dx+=vx*h;dy+=vy*h
 const {smile:s,shock:o,angry:r,puff:p}=states
 const fields=[[a,b,184,174,dx,dy],[620,621,105,108,-36*p,0],[1007,646,120,115,41*p,0],
 [704,694,70,67,-14*s+25*p,15*o-23*s+7*r],[891,706,74,69,14*s-25*p,15*o-25*s+9*r],
 [786,738,94,45,0,23*o+9*s],[793,676,85,36,0,-10*o],
 [778,436,65,48,1,23*r-20*o],[887,449,69,47,0,22*r-22*o]]
 for(const [u,v] of [[724,486],[914,519]])fields.push([u,v,45,22,x,y],[u,v-20,60,23,0,8*r-10*o],[u,v+20,58,26,0,-8*s-4*r+5*o])
 grid.fill(0)
 for(const [u,v,w,l,X,Y] of fields){
 for(let j=Math.max(0,Math.floor((v-l-240)/8));j<=100&&240+j*8<v+l;j++)
 for(let i=Math.max(0,Math.floor((u-w-400)/8));i<=100&&400+i*8<u+w;i++){
 let q=1-((400+8*i-u)/w)**2-((240+8*j-v)/l)**2
 if(q<=0)continue
 q=q*q*(3-2*q);let k=2*(101*j+i);grid[k]+=X*q;grid[k+1]+=Y*q
 }}
 const data=src.data,d=out.data;d.set(data)
 for(let j=0;j<800;j++)for(let i=0;i<800;i+=8){
 const k=202*(j>>3)+(i>>2),m=(j%8)/8
 let U=grid[k]*(1-m)+grid[k+202]*m,V=grid[k+1]*(1-m)+grid[k+203]*m
 const A=grid[k+2]*(1-m)+grid[k+204]*m,B=grid[k+3]*(1-m)+grid[k+205]*m
 if(Math.abs(U)+Math.abs(V)+Math.abs(A)+Math.abs(B)<.02)continue
 for(let n=0;n<8;n++){
 const u=i+n-U-(A-U)*n/8,v=j-V-(B-V)*n/8
 const z=4*((v|0)*800+(u|0)),D=4*(j*800+i+n),L=u%1,M=v%1
 for(let q=0;q<3;q++)d[D+q]=(data[z+q]*(1-L)+data[z+q+4]*L)*(1-M)+(data[z+3200+q]*(1-L)+data[z+3204+q]*L)*M
 }}
 g.putImageData(out,400,240)
 if(t<until+470||Math.abs(dx)+Math.abs(dy)+Math.abs(vx)+Math.abs(vy)+Math.abs(tx-x)+Math.abs(ty-y)>.05)wake()
}
function wake(){if(!frame)frame=requestAnimationFrame(paint)}
function point(e){
 const box=c.getBoundingClientRect()
 return [(e.clientX-box.left)*1254/box.width,(e.clientY-box.top)*1254/box.height]
}
function hit(u,v){return ((u-855)/259)**2+((v-570)/274)**2<1}
img.decode().then(()=>{
 g.drawImage(img,0,0,1254,1254);src=g.getImageData(400,240,800,800);out=g.createImageData(800,800)
 c.style.touchAction='none'
 c.onpointerdown=e=>{
 if(press||e.button!==0||!hit(...point(e)))return
 ;[a,b]=point(e);drag=false;press={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
 e.stopPropagation();c.setPointerCapture(e.pointerId);c.style.cursor='grabbing';until=0
 }
 window.onpointermove=e=>{if(!active)return;
 if(press){
 if(e.pointerId!==press.id)return
 const X=e.clientX-press.x,Y=e.clientY-press.y,l=Math.hypot(X,Y)
 if(l>4)drag=true
 if(drag){const scale=Math.min(100/Math.max(1,l),1254/c.getBoundingClientRect().width);press.dx=X*scale;press.dy=Y*scale;wake()}
 return
 }
 c.style.cursor=hit(...point(e))?'grab':'default'
 if(reduced)return
 tx=8*(2*e.clientX/innerWidth-1);ty=4*(2*e.clientY/innerHeight-1)
 c.style.translate=tx*.08+'vw '+ty*.11+'vh';wake()
 }
 c.onpointerup=e=>{
 if(!press||press.id!==e.pointerId)return
 const now=performance.now()
 if(drag)pulls=[...pulls.filter(t=>now-t<14000),now]
 mood=drag?(pulls.length>=5?'angry':'shock'):b<448?'angry':b<550?'shock':b>750?'smile':a<708||a>904?'puff':b>645?'smile':'shock'
 until=now+(drag&&mood==='shock'?360:1150);press=null;c.style.cursor='grab';wake()
 }
 c.onlostpointercapture=e=>{if(press?.id===e.pointerId){press=null;wake()}}
 document.documentElement.onpointerleave=()=>{tx=ty=0;c.style.translate='none';wake()}
})

window.setPortrait=enabled=>{
 if(active===enabled)return
 active=enabled; c.style.pointerEvents=enabled?'auto':'none'
 if(!enabled){press=null;drag=false;until=0;tx=ty=0;c.style.translate='none';wake()}
}
})()
