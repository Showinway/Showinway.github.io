// 01B: animate the existing React heading and the WebGL camera on the same clock.
const aside=document.querySelector('aside')
window.flyToSection=(id,title,onReturn)=>{
 const index=sections.indexOf(id)+1
 if(!index||!worlds||progress!==1||reduce)return false
 if(flight){
  if(flight.index!==index)return false
  flight.direction=onReturn?-1:1
  flight.onReturn=onReturn
  return true
 }
 const panel=title.closest('[data-detail]')
 if(!panel)return false
 const label=labels[index-1],color=getComputedStyle(label)
 const root=panel.ownerDocument.documentElement
 root.classList.add('space-flight')
 parent.scrollTo({top:0,behavior:'instant'})
 window.spaceBusy=true
 window.paused=false
 const o=worlds[index]
 o.buffer.setSize(view.width,view.height)
 o.layer.renderOrder=10
 flight={index,title,panel,label,root,onReturn,time:onReturn?1:0,direction:onReturn?-1:1,last:0,
  hue:color.getPropertyValue('--mid'),endColor:color.getPropertyValue('--end')}
 label.style.transition='none'
 label.style.outline='none'
 label.querySelector('span').style.visibility='hidden'
 measureTitle()
 refresh()
 return true
}
function measureTitle(){
 if(!flight)return
 const f=flight
 f.title.style.transform=''
 f.end=f.title.getBoundingClientRect()
 f.start=f.label.querySelector('span').getBoundingClientRect()
 moveTitle(f)
}
window.addEventListener('resize',measureTitle)
function moveTitle(f){
 const t=f.time, a=f.start, b=f.end
 const pan=ease(.13,.85,t), grow=ease(.23,.9,t)
 const w=a.width+(b.width-a.width)*grow,h=a.height+(b.height-a.height)*grow
 const dx=(a.left+a.width/2-b.left-b.width/2)*(1-pan)+(b.width-w)/2
 const dy=(a.top+a.height/2-b.top-b.height/2)*(1-pan)+(b.height-h)/2
 f.title.style.transform='translate('+dx+'px,'+dy+'px) scale('+(w/b.width)+','+(h/b.height)+')'
 const hue=f.hue
 const silver=ease(.27,.83,t)*100
 f.title.style.backgroundImage='linear-gradient(180deg,color-mix(in srgb,'+hue+',#646973 '+silver+'%),color-mix(in srgb,'+f.endColor+',#BBCCD7 '+silver+'%))'
 const contrast=ease(.12,.37,t)*(1-ease(.68,.93,t))
 f.title.style.filter='drop-shadow(0 2px 5px rgba(0,0,0,'+contrast+')) brightness('+(1+.5*contrast)+')'
 const backdrop=ease(.34,.82,t)
 f.panel.style.backgroundColor='rgba(12,12,12,'+backdrop+')'
 f.panel.style.setProperty('--content',ease(.76,1,t))
 f.label.querySelector('b').style.opacity=1-ease(.03,.2,t)
}

function advance(ms){
 const f=flight
 const dt=f.last?Math.max(0,Math.min(64,ms-f.last)):0
 f.last=ms
 f.time=Math.max(0,Math.min(1,f.time+dt/(f.direction>0?1640:-1120)))
 const t=f.time
 f.zoom=1+2.55*ease(.04,1,t)
 f.pan=ease(0,.78,t)
 moveTitle(f)
 const ui=1-ease(0,.24,t)
 for(const el of [aside,...labels])if(el!==f.label)el.style.opacity=ui
 if((t===1&&f.direction>0)||(t===0&&f.direction<0))finishFlight()
}
function finishFlight(){
 const f=flight
 flight=null
 window.spaceBusy=false
 window.paused=!f.onReturn
 f.title.style.filter=''
 f.title.style.transform=''
 f.title.style.backgroundImage=''
 f.panel.style.backgroundColor=''
 f.panel.style.removeProperty('--content')
 f.root.classList.remove('space-flight')
 f.label.style.transition=''
 f.label.style.outline=''
 f.label.querySelector('span').style.visibility=''
 f.label.querySelector('b').style.opacity=''
 for(const el of [aside,...labels])el.style.removeProperty('opacity')
 for(const [i,o] of worlds.entries()){
  o.layer.material.opacity=1
  o.layer.renderOrder=i
 }
 sizeView(worlds[f.index],f.index)
 focus=-1
 if(f.onReturn)f.onReturn()
}
function drawDive(o,x,y){
 const {zoom,pan}=flight
 const centerX=(x-.5)*(1-pan),centerY=(.5-y)*(1-pan)
 // Dolly along the optical axis while tracking the chosen platform.
 cam.matrix.multiply(new T.Matrix4().makeTranslation(
  ((o.x-.5)-centerX/zoom)*o.width/o.scale,
  ((.5-o.y)-centerY/zoom)*o.height/o.scale,
  -o.d*(1-1/zoom)/o.scale))
 cam.matrixWorldNeedsUpdate=true
 cam.near=.3
 cam.updateProjectionMatrix()
 engine.setRenderTarget(o.buffer)
 engine.clear()
 engine.render(o.scene,cam)
 engine.setRenderTarget(null)
 cam.near=.01
 cam.updateProjectionMatrix()
 o.layer.position.set(.5,.5,0)
 o.layer.scale.set(1,1,1)
}
function composeDive(){
 const {index,zoom,pan}=flight
 const subject=worlds[index]
 worlds.forEach((o,i)=>{
  if(i===index)return
  const p=o.layer.position
  p.x=.5+(p.x-.5-(subject.x-.5)*pan)*zoom
  p.y=.5+(p.y-.5-(.5-subject.y)*pan)*zoom
  o.layer.scale.multiplyScalar(zoom)
  o.layer.material.opacity=1-ease(.05,.58,flight.time)
  o.layer.material.color.multiplyScalar(o.layer.material.opacity)
 })
}
