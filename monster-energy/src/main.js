import {studio} from './studio.js'
import {drinks,external} from './flavors.js'
import {clamp,mix,S,cameraPose,shade,replayAt,lookup} from './motion.js'
import {textures} from './resources.js'
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const root=document.documentElement, css=root.style
const params=new URLSearchParams(location.search)
const fixed=params.has('frame')
if(fixed)root.classList.add('testing')
let autoplay=params.has('demo'), startTime=0
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches&&!fixed
const now=()=>performance.now()
const samples=$('#samples'),rack=$('.rack'),orbit=$('#orbit'),floor=$('#ground'),menu=$('#menu')
const viewer=$('#viewer'),site=$('#site'),canvas=$('#scene')
const cardButtons=[],smallButtons=[]
let W,H,mobile,s,gpu,scroll=0,frameRequest,seen=-1,lastTime=0
const state={index:1,from:1,changed:-99999,light:1,wet:0,moisture:0,hover:[0,0,0,0,0],over:-1,small:-1,
 spin:0,pitch:0,zoom:1,velocity:0,lastDrag:0,dragging:false,open:false,menu:false}
const coords={mini:[],cards:[]},pointerMap=new Map()
let dragX,dragY,dragTime,origin,prevDistance,returnPoint,anim
let look=0,aim=0
let recentFrame=55
const px=n=>n+'px'
const set=(key,v)=>css.setProperty('--'+key,v)
const unit=(v)=>Math.round(v*1000)/1000

// The engraved flecks are stable between frames.
let seed=711
const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
$('#flecks').innerHTML=Array.from({length:135},()=>{
 const x=rand()*151,y=rand()*103,l=.17+rand()**3*1.86
 return `<path d="M${x} ${y}l${l*.4} ${-l}l${l*.17} ${l*.83}z" fill="#030807" opacity="${.045+rand()*.22}"/>`
}).join('')
for(const [i,d] of drinks.entries()){
 const sample=document.createElement('button')
 sample.className='sample'
 sample.setAttribute('aria-label',d.name)
 sample.onclick=()=>choose(i)
 sample.onpointerenter=()=>{state.small=i;request()}
 sample.onpointerleave=()=>{state.small=-1;request()}
 sample.onfocus=()=>{state.small=i;request()}
 sample.onblur=()=>{state.small=-1;request()}
 smallButtons.push(sample)
 samples.append(sample)
 const card=document.createElement('button')
 card.className='card'
 card.style.setProperty('--color',d.colors[0])
 card.innerHTML=`<strong>${d.name}</strong><span>${d.short}</span>`
 card.onclick=()=>choose(i)
 card.onpointerenter=()=>{state.over=i;request()}
 card.onpointerleave=()=>{state.over=-1;request()}
 card.onfocus=()=>{state.over=i;request()}
 card.onblur=()=>{state.over=-1;request()}
 rack.append(card)
 cardButtons.push(card)
 const tr=$('tbody').insertRow()
 tr.style.setProperty('--color',d.colors[0])
 tr.innerHTML=`<td><button>${d.name}</button></td><td>500 мл</td><td>${d.caffeine} мг</td><td>${d.sugar} г</td>`
 tr.querySelector('button').onclick=()=>{choose(i);go('about')}
}
function updateLabels(index){
 if(index===seen)return
 const d=drinks[index]
 document.title='Monster Energy — '+d.name
 $('#line').textContent=d.line
 $('h1').textContent=d.name
 $('h1').classList.toggle('wide',index===4)
 $('#intro').textContent=d.intro
 $('#index').textContent=String(index+1).padStart(2,'0')
 $('#name span').textContent=d.split[0]
 $('#name em').textContent=d.split[1]
 $('#name').classList.toggle('long',index===4)
 $('#copy').textContent=d.copy
 $('#caffeine').textContent=d.caffeine
 $('#sugar').textContent=d.sugar
 $('#visit').href=external(d)
 $('.picked strong').textContent=d.name
 $('#viewer span').textContent=d.name
 smallButtons.forEach((b,i)=>{
  b.setAttribute('aria-pressed',i===index)
  cardButtons[i].setAttribute('aria-pressed',i===index)
  $('tbody').rows[i].classList.toggle('active',i===index)
 })
 seen=index
}
function choose(next){
 if(state.index===next)return
 state.from=state.index
 state.index=(next+drinks.length)%drinks.length
 state.changed=now()
 state.velocity=state.pitch=state.spin=0
 state.zoom=1
 updateLabels(state.index)
 request()
}
function adjust(dir){choose((state.index+dir+5)%5)}
$('#prev').onclick=$('#view-prev').onclick=()=>adjust(-1)
$('#next').onclick=$('#view-next').onclick=()=>adjust(1)
$('#dew').onclick=()=>{state.wet=1-state.wet;request()}
$('#light').onclick=()=>{state.light=1-state.light;request()}
const cols=drinks.map(d=>d.colors.map(hex=>hex.slice(1).match(/../g).map(c=>parseInt(c,16))))
let themeStamp=''
function tint(index,from,age,power){
 const t=shade(age)
 const key=[index,from,t,power].join('-')
 if(themeStamp===key)return
 themeStamp=key
 const colors=['accent','top','middle','end','tint']
 colors.forEach((key,i)=>{
  let w=i===4?1:t
  const rgb=cols[index][i].map((to,c)=>Math.round(mix(cols[from][i][c],to,w)))
  set(key,'rgb('+rgb.join(',')+')')
 })
 set('power',power)
 set('bar',(1+mix(from,index,1-Math.pow(1-clamp(age/340),3)))/5)
}
function request(){
 if(!frameRequest&&!fixed&&gpu)frameRequest=requestAnimationFrame(tick)
}
function measure(){
 W=innerWidth;H=innerHeight;mobile=matchMedia('(max-aspect-ratio:23/20)').matches
 s=parseFloat(getComputedStyle(root).fontSize)
 set('H',px(H));set('V',px(H/100))
 const metric=e=>{const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.top+scrollY,width:b.width,h:b.height}}
 coords.mini=smallButtons.map(metric)
 coords.cards=cardButtons.map(metric)
 gpu?.size(W,H)
 if(fixed)renderFrame(recentFrame)
 else request()
}
function updateState(t,dt){
 const active=t-state.lastDrag
 look=mix(look,mobile||state.open||reduce?0:aim,1-Math.exp(-dt/105))
 if(!mobile&&!state.open&&!reduce&&Math.abs(look-aim)>.005)request()
 if(!state.dragging){
  if(Math.abs(state.velocity)>.0009){
   state.spin+=state.velocity*dt
   state.velocity*=Math.exp(-dt/108)
  }else state.velocity=0
  if(!state.open&&active>1700){
   const f=1-Math.exp(-dt/215)
   const target=Math.round(state.spin/360)*360
   state.spin=mix(state.spin,target,f)
   state.pitch=mix(state.pitch,0,f)
   if(Math.abs(state.spin-target)<.05)state.spin=0
   if(Math.abs(state.pitch)<.05)state.pitch=0
  }
 }
 state.hover=state.hover.map((h,i)=>{
  const goal=state.over===i?1:0
  if(Math.abs(h-goal)<.004||reduce)return goal
  return mix(h,goal,1-Math.exp(-dt/88))
 })
 state.moisture=mix(state.moisture,state.wet,reduce?1:1-Math.exp(-dt/35))
}
function tick(t){
 frameRequest=0
 const dt=clamp(t-lastTime,4,50);lastTime=t
 if(autoplay){
  const f=45+((t-startTime)*.03)%900
  renderFrame(f>=904?f+50:f)
  request()
  return
 }
 if(anim){
  const r=clamp((t-anim.start)/anim.duration)
  const p=lookup([[0,0],[.09,.016],[.25,.236],[.45,.484],[.65,.673],[.89,.919],[.97,.992],[1,1]],r)
  scrollTo(0,mix(anim.from,anim.to,p))
  if(r>=1)anim=null
 }
 updateState(t,dt)
 const age=reduce?2000:Math.max(0,t-state.changed)
 const moving=state.dragging||Math.abs(state.velocity)>.001||(!state.open&&(Math.abs(state.spin)+Math.abs(state.pitch)>.05))
 render({index:state.index,from:state.from,age,scroll:scrollY,light:state.light,wet:state.moisture,hover:state.hover,drag:state.spin},t)
 if(anim||moving||age<510||state.hover.some(v=>v>0&&v<1)||Math.abs(state.wet-state.moisture)>.001)request()
}
function renderFrame(f){
 if(!gpu)return
 recentFrame=f
 const p=replayAt(f)
 const pos=mobile?(p.scroll<266?p.scroll*H/266:H+(p.scroll-266)*(H/267)):p.scroll*H/253
 scrollTo(0,pos)
 p.scroll=scrollY
 render(p,f*1000/30)
 return {frame:f,scrollY,index:p.index}
}
function render(p,time){
 const {index,from,age,wet,light,hover,drag}=p
 scroll=p.scroll
 const allowMotion=!reduce||fixed||autoplay
 updateLabels(index)
 tint(index,from,age,light)
 $('#dew').setAttribute('aria-checked',(autoplay||fixed?wet:state.wet)>.3)
 $('#light').setAttribute('aria-checked',!!light)
 const copy=$('.copy'),fIn=1-(1-clamp(age/245))**3
 copy.style.opacity=String(.48+.52*fIn)
 copy.style.transform='translateY('+px((1-fIn)*2.65*s)+')'
 const pose=cameraPose(scroll,W,H,mobile,s,!allowMotion)
 if(state.open){
  Object.assign(pose,{x:W*.5,y:H*.47,r:Math.min(H*.142,W*.247)*state.zoom,
   roll:0,pitch:12,spin:0,focal:1.75*H*state.zoom,detail:0,alpha:1,floor:H*.88})
 }
 const rx=clamp(age/455)
 if(index===0&&!mobile&&!state.open){pose.x+=1.46*s*(1-pose.detail);pose.spin+=2.4}
 if(index>1&&!mobile&&!state.open)pose.x+=1.75*s*(1-pose.detail)
 pose.spin+=(index===2?3.2:.9)+drag-(fixed||autoplay?0:42.5*(1-rx)**2.7)
 pose.pitch+=state.pitch
 if(!fixed&&!autoplay&&!state.open&&!mobile&&!reduce){
  pose.spin+=look*3*(1-pose.detail)
  pose.x+=s*look*1.6*(1-pose.detail)
 }
 if(allowMotion)pose.roll+=.15*Math.sin(time*.00125)
 const m=pose.r
 const gap=mobile?W*.45:m*6.6
 floor.style.cssText=`width:${gap}px;height:${m*.95}px;transform:translate3d(${pose.x-gap/2}px,${pose.floor-m*.475}px,0);opacity:${state.open?0:pose.alpha}`
 const reach=state.open?Math.min(m*2.35,W*.28):m*1.57
 orbit.style.cssText=`width:${reach*2}px;height:${m*5.7}px;transform:translate3d(${pose.x-reach}px,${pose.y-2.85*m}px,0);${pose.alpha<.5?'visibility:hidden':''}`
 orbit.setAttribute('aria-valuenow',Math.floor(((pose.spin%360)+360)%360))
 gpu.begin()
 const fade=1-(1-clamp(age/240))**3
 if(!state.open){
  for(let i=0;i<5;i++){
   const a=coords.mini[i],b=coords.cards[i]
   const active=mix(i===from?1:0,i===index?1:0,fade)
   const hoverMini=state.small===i&&active<.8?1:0
   const mh=mobile?50:25.85
   const rh=(mh+(mobile?6.5:4.15)*active+2*hoverMini)*s/5.38
   const y=a.y+a.h-(mobile?11.8:11.2)*s-scroll-rh*2.69
   if(y>-rh*3&&y<H+rh*3)gpu.draw(i,{x:a.x+(mobile?0:.85*s),y,r:rh,pitch:9,roll:hoverMini?3:0,focal:rh*19},0,1,.78+.22*Math.max(active,hoverMini),true)
   const q=hover[i]
   const radius=(mobile?161:102.1)*(1+.084*active+.05*q)*s/5.36
   const yy=b.y+(mobile?94:46.45)*s-scroll-q*2*s
   if(yy>-radius*3&&yy<H+radius*3){
    gpu.draw(i,{x:b.x,y:yy,r:radius,pitch:10,roll:-6.8*active+6.6*q,spin:q*5,focal:radius*17},0,1,1,true)
   }
  }
 }
 gpu.draw(index,pose,wet,light,pose.alpha)
}
function clearMenu(){
 state.menu=false;menu.setAttribute('aria-expanded','false')
 document.body.classList.remove('hamburger');$('nav').classList.remove('open')
}
menu.onclick=()=>{
 if(state.menu){clearMenu();return}
 state.menu=true;menu.setAttribute('aria-expanded','true')
 document.body.classList.add('hamburger');$('nav').classList.add('open')
}
function go(id){
 clearMenu()
 const section=document.getElementById(id)
 if(!section)return
 const y=id==='about'&&!mobile?269/253*H:section.offsetTop
 if(reduce){scrollTo(0,y);request();return}
 anim={from:scrollY,to:y,start:now(),duration:clamp(694*Math.sqrt(Math.abs(y-scrollY)/H),320,988)}
 request()
}
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();go(a.hash.substring(1))})
function open3D(){
 if(state.open)return
 returnPoint=document.activeElement
 state.open=true;state.zoom=1;state.velocity=0;anim=null
 viewer.hidden=false;site.inert=true
 document.body.classList.add('view')
 $('#close').focus({preventScroll:true})
 request()
}
function close3D(){
 state.open=false;state.zoom=1;state.lastDrag=0;state.pitch=state.spin=state.velocity=0
 viewer.hidden=true;site.inert=false
 document.body.classList.remove('view')
 returnPoint?.focus({preventScroll:true})
 request()
}
$$('[data-open]').forEach(b=>{
 b.onclick=open3D
 // A fling can suppress the click immediately after a horizontal touch gesture.
 let origin
 b.addEventListener('touchstart',e=>{
   const t=e.touches[0];origin=e.touches.length===1?[t.clientX,t.clientY]:null
 },{passive:true})
 b.addEventListener('touchend',e=>{
   const t=e.changedTouches[0]
   if(!origin||e.touches.length||Math.hypot(t.clientX-origin[0],t.clientY-origin[1])>9)return
   if(e.cancelable)e.preventDefault()
   open3D()
 },{passive:false})
})
$('#close').onclick=close3D
viewer.onclick=e=>{if(e.target===viewer||e.target.matches('.halo'))close3D()}
function abortDemo(){
 anim=null
 if(!autoplay)return
 autoplay=false
 const p=replayAt(recentFrame)
 Object.assign(state,{index:p.index,from:p.index,wet:Math.round(p.wet),moisture:p.wet,light:p.light,spin:p.drag%360})
 request()
}
function pinch(){
 const [a,b]=pointerMap.values()
 return Math.hypot(a[0]-b[0],a[1]-b[1])
}
orbit.onpointerdown=e=>{
 if(e.button!==0)return
 orbit.setPointerCapture(e.pointerId)
 pointerMap.set(e.pointerId,[e.clientX,e.clientY])
 if(pointerMap.size===2)prevDistance=pinch()
 dragX=e.clientX;dragY=e.clientY;dragTime=now()
 origin=[dragX,dragY]
 state.dragging=true;state.velocity=0
 request()
}
orbit.onpointermove=e=>{
 if(!pointerMap.has(e.pointerId))return
 pointerMap.set(e.pointerId,[e.clientX,e.clientY])
 if(state.open&&pointerMap.size>1){
   const current=pinch()
   state.zoom=clamp(state.zoom*current/Math.max(1,prevDistance),.65,2.1)
   prevDistance=current
 }else{
   const dx=e.clientX-dragX,dy=e.clientY-dragY
   const speed=mobile?.94:1.45/s
   state.spin+=dx*speed
   state.pitch=clamp(state.pitch-dy*speed*.45,state.open?-94:-32,state.open?76:49)
   const elapsed=Math.max(9,now()-dragTime)
   state.velocity=reduce?0:clamp(mix(state.velocity,dx*speed/elapsed,.42),-1.6,1.6)
 }
 dragX=e.clientX;dragY=e.clientY;dragTime=now()
 request()
}
function endDrag(e){
 if(!pointerMap.delete(e.pointerId))return
 if(pointerMap.size){[dragX,dragY]=pointerMap.values().next().value;return}
 state.lastDrag=now();state.dragging=false
 if(state.lastDrag-dragTime>60)state.velocity=0
 if(e.type==='pointerup'&&Math.hypot(dragX-origin[0],dragY-origin[1])<3&&!state.open)open3D()
 request()
}
orbit.onpointerup=orbit.onpointercancel=orbit.onlostpointercapture=endDrag
window.addEventListener('wheel',e=>{
 abortDemo()
 if(state.open){e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-e.deltaY*.0012),.65,2.1);request()}
},{passive:false})
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return
 abortDemo()
 if(e.key==='Escape'){if(state.menu)clearMenu();else if(state.open)close3D();return}
 const dir=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(dir){
  e.preventDefault()
  if(e.target===orbit||state.open&&e.shiftKey){state.spin+=dir*22.5;state.lastDrag=now();request()}
  else adjust(dir)
 }
 if(e.target===orbit&&e.key==='Enter'&&!state.open)open3D()
 if(state.open&&(e.key==='+'||e.key==='-'||e.key==='=')){
   state.zoom=clamp(state.zoom+(e.key==='-'?-.12:.12),.65,2.1);request()
 }
})
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!mobile&&!reduce&&scrollY<H&&!state.dragging&&!state.open&&!autoplay&&!fixed){
  aim=clamp(2*e.clientX/W-1,-1,1)
  request()
 }
},{passive:true})
window.addEventListener('scroll',request,{passive:true})
window.addEventListener('pointerdown',abortDemo,true)
window.addEventListener('touchstart',abortDemo,{passive:true})
window.addEventListener('resize',()=>{if(innerWidth!==W||Math.abs(innerHeight-H)>1){clearMenu();measure()}})
async function init(){
 history.scrollRestoration='manual'
 updateLabels(1)
 await Promise.all([document.fonts.load('36px Anton'),document.fonts.load('700 14px Manrope','Главная'),document.fonts.ready])
 gpu=await studio(canvas,textures,request)
 window.monsterFrame=renderFrame
 measure()
 if(fixed)renderFrame(+params.get('frame'))
 else if(autoplay){startTime=now();renderFrame(45);request()}
 else{
  const id=location.hash.slice(1)
  scrollTo(0,id?document.getElementById(id)?.offsetTop||0:0)
  tick(now())
 }
 window.monsterReady=true
}
init()
