(()=>{
 const ether=document.querySelector('#ether'),dust=document.querySelector('#dust')
 const canvas=document.querySelector('#rays'),g=canvas.getContext('2d')
 let previous=0,clock=-1,W,H
 const palette=['','161,111,255','67,198,255','43,247,183','255,157,68']
 const rgba=(i,a)=>'rgba('+palette[i]+','+a+')'
 const strength=[0,0,0,0,0]
 function glow(x,y,r,i,a){
  const gr=g.createRadialGradient(x,y,0,x,y,r)
  gr.addColorStop(0,rgba(i,a));gr.addColorStop(.37,rgba(i,a*.38));gr.addColorStop(1,rgba(i,0))
  g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)
 }
 window.drawNebula=(t,mx,my,active)=>{
  const fade=flight?1-ease(0,.44,flight.time):reveal
  ether.style.opacity=fade
  if(!fade)return
  const w=innerWidth,h=innerHeight
  if(W!==w||H!==h){
   W=w;H=h
   const dpr=Math.min(devicePixelRatio,1.5)
   canvas.width=W*dpr;canvas.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)
   g.globalCompositeOperation='lighter';clock=-1
  }
  if(!reduce&&clock>=0&&t-clock<.03&&previous===active)return
  clock=t;previous=active
  dust.style.transform='translate('+(mx*-13+7*Math.sin(t*.13))+'px,'+(my*-10+6*Math.cos(t*.16))+'px)'
  g.clearRect(0,0,w,h)
  for(let i=1;i<=4;i++){
   strength[i]+=((active===i?1:0)-strength[i])*(reduce?1:.15)
   const s=strength[i],o=worlds[i]
   const u=o.x*w-mx*4,v=o.y*h-my*4
   glow(u,v,h*.36,i,.17+.24*s+.035*Math.sin(i+t*.6))
   glow(u,v+h*.086,h*.19,i,.19+.12*s)
  }
 }
})()
