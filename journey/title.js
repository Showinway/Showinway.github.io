const heading=document.querySelector('h1')
const sign=document.createElement('canvas')
sign.id='sign'
document.body.append(sign)
function drawSign(){
 const box=heading.getBoundingClientRect()
 const em=parseFloat(getComputedStyle(heading).fontSize)
 const w=box.width+em*.25,h=em*1.2
 const scale=Math.max(2,devicePixelRatio)
 sign.width=w*scale;sign.height=h*scale
 Object.assign(sign.style,{left:box.x-em*.1+'px',top:box.y+'px',width:w+'px',height:h+'px'})
 const c=sign.getContext('2d')
 c.scale(scale*em,scale*em)
 c.font='900 1px SWCinema'
 c.letterSpacing='0.018px'
 const text='ABOUT ME',x=.1,y=.84
 const u=x+c.measureText('ABO').width+c.measureText('U').width/2
 const gradient=(a,b,d,e,colors)=>{
  const g=c.createLinearGradient(a,b,d,e)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
  return g
 }
 const side=gradient(0,0,4.9,0,['#27364c','#9bacc0','#364557','#151e33','#7b94ae','#1e3449','#566c89','#243248','#a9c7d9','#38445c','#182239'])
 c.lineJoin='round'
 c.lineWidth=.012
 for(let i=32;i>=0;i--){
  c.strokeStyle=i>0 && i<13 ? "#384863" : i===32?'#7c96b2':i<4?'#8fa9c3':side
  c.strokeText(text,x+i*.00135,y+i*.00225)
 }
 c.strokeStyle='#e3f5ff'
 c.lineWidth=.009
 c.strokeText(text,x,y)
 c.fillStyle=gradient(0,.13,.09,.87,['#fcffff','#d4e0eb','#a4b6ca','#899cb4','#b8c8d5','#f2f9ff'])
 c.fillText(text,x,y)
 c.globalCompositeOperation='source-atop'
 c.fillStyle=gradient(0,0,4.95,0,['#12346044','#ffffff11','#6994bd22','#ffffff55','#20304e44','#99dcff33','#fff6','#35578544'])
 c.fillRect(0,0,5.4,.94)
 c.globalCompositeOperation='source-over'
 const anchor=box.x+(u-.1)*em
 const top=box.y+.495*em
 const band=Math.min(.202*em,(innerHeight*.75-top)*.049)
 document.body.style.setProperty('--band',band+'px')
 document.body.style.setProperty('--wrap',em*.385+'px')
 document.body.style.setProperty('--x',anchor+'px')
 document.body.style.setProperty('--y',top+'px')
}
document.fonts.load('900 100px SWCinema').then(drawSign)
addEventListener('resize',drawSign)
