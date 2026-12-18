(()=>{
let frame=0,observer
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let paused=reduce
window.stopArt=()=>{cancelAnimationFrame(frame);observer?.disconnect();document.onpointermove=null;document.onpointerleave=null}
window.startArt=()=>{
 window.stopArt()
 const art=$('#art');if(!art)return
 const image=$('.scene'),c=$('canvas'),g=vpn?c.getContext('2d'):null,tex=vpn?texture():null
 let t=0,x=0,y=0,tx=0,ty=0,last=0,dirty=true
 document.onpointermove=e=>{
 const box=art.getBoundingClientRect()
 tx=Math.tanh((e.clientX-box.left-box.width/2)/box.width*2.3)
 ty=Math.tanh((e.clientY-box.top-box.height/2)/box.height*2.3)
 }
 document.onpointerleave=()=>tx=ty=0
 observer=new ResizeObserver(()=>{
 if(g){const d=Math.min(2,devicePixelRatio);c.width=c.clientWidth*d;c.height=c.clientHeight*d}
 dirty=true
 })
 observer.observe(art)
 actions.pause=()=>{paused=!paused;setIcon()}
 function setIcon(){
 const b=$('.motion')
 b.innerHTML=I(paused?'Play':'Pause',16)
 b.title=paused?'Запустить анимацию':'Остановить анимацию';b.setAttribute('aria-label',b.title)
 art.classList.toggle('paused',paused)
 }
 setIcon()
 function loop(now){
 frame=requestAnimationFrame(loop)
 let dt=Math.min(.04,(now-last)/1000);last=now
 if(paused&&!dirty)return
 if(!paused){
 x+=(tx-x)*(1-Math.exp(-6*dt));y+=(ty-y)*(1-Math.exp(-6*dt));t+=dt
 }
 dirty=false
 if(g)eye(g,tex,x,y,t)
 else if(lesson)window.metal?.(c.clientWidth,c.clientHeight,t,x,y)
 else{
 image.style.transform=`scale(${1.06+.009*Math.sin(t)}) translate(${x*1.7}%,${y*1.5}%)`
 art.style.setProperty('--x',(x+1)*50+'%');art.style.setProperty('--y',(y+1)*50+'%')
 }
 }
 frame=requestAnimationFrame(loop)
}
const {sin,cos,PI,random}=Math,T=PI*2
function disk(g,x,y,r,fill){g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,T);g.fill()}
function radial(g,r,colors){
 const fill=g.createRadialGradient(0,0,0,0,0,r)
 colors.forEach(([stop,col])=>fill.addColorStop(stop,col));disk(g,0,0,r,fill)
}
function texture(){
 let c=document.createElement('canvas');c.width=c.height=1000;const g=c.getContext('2d')
 g.translate(500,500)
 radial(g,500,[[0,'#00317b'],[.43,'#82feff'],[.48,'#16b5ff'],[.72,'#034bc2'],[.96,'#001032'],[1,'#115999']])
 for(let i=0;i<13000;i++){
 let a=random()*T,r0=175+random()*165,r1=300+random()*180
 g.strokeStyle=['#e0ffff66','#126eff50','#00224477','#001437cc','#80fffdaa'][i%5]
 g.lineWidth=random()*2.5;g.beginPath()
 for(let j=0;j<15;j++){
 let r=r0+(r1-r0)*j/14,u=a+.014*sin(j*.52+a*24)+random()*.01
 g.lineTo(r*cos(u),r*sin(u))
 }g.stroke()
 }
 radial(g,500,[[0,'#000413'],[.38,'#00030b'],[.4,'#00071a'],[.425,'#7bffff'],[.48,'#00faff77'],[.58,'#0077ff00'],[.82,'#008dff22'],[.96,'#00021add'],[1,'#48caff']])
 return c
}
function eye(g,tex,x,y,t){
 const {width:w,height:h}=g.canvas,s=Math.min(w,h*1.05)/1000
 g.clearRect(0,0,w,h);g.save();g.translate(w/2,h*.475);g.scale(s,s)
 function arc(r,color,width=1,a=0,b=T){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.arc(0,0,r,a,b);g.stroke()
 }
 radial(g,562,[[0,'#1c9fff80'],[.63,'#047cff66'],[1,'#00113700']])
 for(let j=0;j<3;j++){
 g.save();g.rotate(t*[.1,-.15,.035][j]);let r=318+j*63
 arc(r+35,'#62ecff47',1.2)
 for(let n=0;n<160;n++){
 g.rotate(T/160);g.fillStyle=n%10?'#95cfff77':'#b1eeff';g.fillRect(-.6,r,1.6,n%10?5:19)
 }
 for(let n=0;n<4;n++){let a=n*PI/2;arc(r+12,'#73e9ff94',j===1?4:2,a,a+.88);disk(g,(r+12)*cos(a),(r+12)*sin(a),5,'#7bfaff')}
 g.restore()
 }
 g.save();g.translate(x*14,y*14)
 radial(g,298,[[0,'#1786ee'],[.45,'#005ce1'],[.6,'#00205a'],[.82,'#030b26'],[.95,'#092860'],[.98,'#399be5'],[1,'#b6fbff']])
 g.beginPath();g.arc(0,0,297,0,T);g.clip()
 g.save();g.translate(x*101,y*84);g.rotate(.13*sin(t))
 g.drawImage(tex,-196,-196,392,392)
 for(let i=0;i<7;i++){arc(202+i*8,'#9bdefd48',1.4,.5+i,4.7+i)}
 g.restore()
 let shine=g.createLinearGradient(-130,-280,50,245)
 ;['#ffffff99','#80ceff00','#080a3800','#0095ff44'].forEach((c,i)=>shine.addColorStop(i/3,c))
 disk(g,0,0,297,shine)
 arc(277,'#ccffffbd',6,3.65,4.6);arc(280,'#ddffffcc',4,.4,1.55)
 g.filter='blur('+3*s+'px)'
 g.fillStyle='#ffffffae';g.beginPath();g.ellipse(-110,-152,71,18,-.59,0,T);g.fill()
 g.filter='none'
 disk(g,-75,-95,11,'#ebffffe3')
 disk(g,120,110,6,'#ffffffbf')
 g.restore()
 g.restore()
}
window.startArt()
})()

