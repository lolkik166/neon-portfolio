const $=s=>document.querySelector(s), dialog=$('dialog'),content=$('#content'),mode=document.body.className
function show(html){content.innerHTML=html;if(!dialog.open)dialog.showModal()}
document.querySelectorAll('.works').forEach(b=>b.onclick=()=>show($('template').innerHTML))
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&& !dialog.matches(':hover'))dialog.close()}
if(mode==='iris'){
 const sum=$('#sum'),choices=[...document.querySelectorAll('[data-value]')]
 sum.oninput=()=>choices.forEach(b=>b.classList.toggle('active',+sum.value===+b.dataset.value))
 choices.forEach(b=>b.onclick=()=>{sum.value=b.dataset.value;sum.oninput()})
 $('#donate').onsubmit=e=>{
 e.preventDefault()
 const amount=(+sum.value).toLocaleString('ru-RU')+' ₽'
 show('<small>СБП / СИМУЛЯЦИЯ</small><h2>'+amount+'</h2><p>Поддержать lolkik166 в деморежиме? Банк не подключён, списания не будет.</p><button class="solid">Подтвердить демо ↗</button><br><button id="cancel">Отмена</button>')
 $('#cancel').onclick=()=>dialog.close()
 $('#content .solid').onclick=()=>{
 show('<small>IRIS / ДЕМО</small><h2>Спасибо!</h2><p>Тестовый донат на '+amount+' завершён. Деньги не переводились.</p><button class="solid">Готово ✓</button>')
 $('#content button').onclick=()=>dialog.close()
 }
 }
}
const c=$('canvas'),g=mode==='flux'?null:c.getContext('2d'),{sin,cos,PI,random}=Math,T=PI*2
let w,h,d,x=0,y=0,tx=0,ty=0,t=0,last=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,draw,dirty=true
onpointermove=e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(mode==="iris"){let r=c.getBoundingClientRect();tx=Math.tanh((e.clientX-r.left-w/2)/(w*.36));ty=Math.tanh((e.clientY-r.top-h/2)/(h*.37))}}
document.onpointerleave=()=>tx=ty=0
function label(){$('#motion').textContent=paused?'▶ Старт':'Ⅱ Пауза'}
label();$('#motion').onclick=()=>{paused=!paused;label()}
function resize(){
 w=c.clientWidth;h=c.clientHeight;d=Math.min(devicePixelRatio,2)
 if(g){c.width=w*d;c.height=h*d;g.scale(d,d);draw=({pulse,ronin,iris})[mode]()}
 dirty=true
}
function loop(now){
 requestAnimationFrame(loop)
 let dt=Math.min(.05,(now-last)/1000);last=now
 if(paused&&!dirty)return
 if(!paused){t+=dt;x+=(tx-x)*(1-Math.exp(-dt*5));y+=(ty-y)*(1-Math.exp(-dt*5))}
 dirty=false
 $('.stage').style.cssText='--x:'+(x+1)*50+'%;--y:'+(y+1)*50+'%'
 if(g){g.clearRect(0,0,w,h);g.save();draw();g.restore()}else window.metal?.(w,h,t,x,y)
}
function circle(ctx,a,b,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(a,b,r,0,T);ctx.fill()}
function layer(W,H){let l=document.createElement('canvas');l.width=W;l.height=H;return l.getContext('2d')}
let shape=0,mix=0
if(mode==='pulse')$('#switch').onclick=()=>{shape=1-shape;$('#model').textContent=shape?'SPHERE':'TORUS';mix=paused?shape:mix;dirty=true}
function pulse(){
 let R=Math.min(w,h*.91)*.405,stars=Array.from({length:220},()=>[random()*w,random()*h,random()*2])
 return ()=>{
 g.fillStyle='#baff8666';for(let [a,b,r] of stars)g.fillRect(a+x*r*14,(b+t*r*5)%h,r,r)
 g.translate(w*.5,h*.49)
 g.strokeStyle='#caff8626';g.lineWidth=1
 for(let r of [1.06,1.13]){g.beginPath();g.arc(0,0,R*r,0,T);g.stroke()}
 for(let i=0;i<120;i++){g.rotate(T/120);g.fillStyle=i%10?'#baff7677':'#beff93';g.fillRect(0,R*1.06,1,i%10?3:10)}
 mix+=(shape-mix)*.06
 let A=.96+.34*sin(t*.55)+y*.75,B=t*.24+x,ca=cos(A),sa=sin(A),cb=cos(B),sb=sin(B)
 g.globalCompositeOperation='lighter'
 for(let j=0;j<80;j++){
 let v=j*T/80
 g.fillStyle=['#55fb91aa','#b6ff52cc','#70ff9977','#adff5566'][j%4]
 for(let i=0;i<210;i++){
 let u=i*T/210,p=v+3*u+t*.65,r=.25+.065*sin(5*u+t)+.04*cos(v*4),a=.645+r*cos(p),z=r*sin(p)+.23*sin(3*u+t*.5)
 a+=(.91*sin(v/2)-a)*mix;z+=(.91*cos(v/2)-z)*mix
 let X=a*cos(u),Y=a*sin(u)*ca-z*sa,Z=a*sin(u)*sa+z*ca,s=R/(1-Z*.21),size=(1.32+Z)*R/270
 g.fillRect((X*cb-Y*sb)*s,(X*sb+Y*cb)*s,size,size)
 }}
 }
}
function ronin(){
 let sky=layer(w,h),gradient=sky.createLinearGradient(0,0,0,h)
 ;['#130e19','#76232e','#ff6450','#ff8b60','#421823'].forEach((v,i)=>gradient.addColorStop(i/4,v))
 sky.fillStyle=gradient;sky.fillRect(0,0,w,h)
 let r=Math.min(w*.34,h*.33)
 circle(sky,w*.5,h*.45,r,'#ff3928')
 for(let i=0;i<85;i++){sky.fillStyle='#ffdbaa13';sky.fillRect(random()*w,random()*h*.72,random()*w*.6,random()*3)}
 let layers=['#9e3035','#712330','#471827','#280f1c','#150d18','#090911'].map((color,j)=>{
 let l=layer(w+160,h),prev=0
 let trees=new Path2D();l.fillStyle=color;l.beginPath();l.moveTo(0,h)
 for(let a=0;a<w+160;a++){
 let b=(a-80)/w-.5
 prev=.93*prev+random()*5-2.5
 let height=h*(.55+j*.073-Math.abs(b)*(.42+.28*sin(j*2))+.052*sin(10*b+j*2)+.017*sin(33*b+j)+.009*cos(77*b+j))+prev
 l.lineTo(a,height)
 if(j>=3&&random()<.21){
 let s=(.2+random())*(j-2)*h*.014
 for(let k=0;k<5;k++){let q=height-s+k*s*.18;trees.moveTo(a,q);trees.lineTo(a-s*(.045+.025*k),q+s*.38);trees.lineTo(a+s*(.045+.025*k),q+s*.38);trees.closePath()}
 l.lineTo(a,height)
 }
 }
 // fill continuous ridge separately using the silhouette
 l.lineTo(w+160,h);l.closePath();l.fill();l.fill(trees)
 return l.canvas
 })
 let noise=layer(w,h),img=noise.createImageData(w,h)
 for(let i=0;i<img.data.length;i+=4){img.data[i]=img.data[i+1]=img.data[i+2]=random()*255;img.data[i+3]=24}noise.putImageData(img,0,0)
 return ()=>{
 g.drawImage(sky.canvas,0,0)
 layers.forEach((l,j)=>g.drawImage(l,-80-x*(j+1)*9,y*(j+1)*3,l.width,h+20))
 g.drawImage(noise.canvas,0,0)
 for(let i=0;i<65;i++){
 g.save();g.translate((i*237+t*(12+i%23))%(w+30)-15,(i*67+t*(9+i%17)+sin(t+i)*18)%h);g.rotate(i+t);g.fillStyle=i%3?'#ff5e45':'#280d1c';g.beginPath();g.ellipse(0,0,i%5+2,1.5,0,0,T);g.fill();g.restore()
 }
 }
}

function iris(){
 let R=Math.min(w*.41,h*.57),tex=layer(800,800)
 tex.translate(400,400)
 circle(tex,0,0,400,'#031425')
 for(let j=0;j<7600;j++){
 let a=random()*T,b=135+random()*100,end=300+random()*95
 tex.strokeStyle=['#62ecff70','#2b6fff70','#001828bb','#93ffff77'][j%4];tex.lineWidth=random()*2
 tex.beginPath()
 for(let k=0;k<16;k++){let r=b+(end-b)*k/15,u=a+.017*sin(k*.6+a*38)+.012*random();tex.lineTo(cos(u)*r,sin(u)*r)}tex.stroke()
 }
 let grad=tex.createRadialGradient(0,0,142,0,0,400)
 ;['#000512','#159aff44','#64feff11','#051024dd'].forEach((v,i)=>grad.addColorStop(i/3,v))
 circle(tex,0,0,400,grad);circle(tex,0,0,164,'#00030a')
 return ()=>{
 g.translate(w/2,h/2);g.scale(R,R)
 g.strokeStyle='#55cfff44';g.lineWidth=.002
 for(let i=0;i<160;i++){g.rotate(T/160);g.fillStyle=i%10?'#75dfff55':'#85eaff';g.fillRect(0,1.07,.003,i%10?.02:.06)}
 for(let i of [.79,1.03,1.19]){g.beginPath();g.arc(0,0,i,0,T);g.stroke()}
 g.scale(1,1-.985*Math.pow(Math.max(0,cos(t*1.16+2)),160))
 g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.35,-.81,.35,-.81,1,0);g.bezierCurveTo(.35,.81,-.35,.81,-1,0);g.closePath()
 g.strokeStyle='#87edff';g.lineWidth=.013;g.shadowColor='#139cff';g.shadowBlur=24;g.stroke();g.shadowBlur=0;g.clip()
 let light=g.createRadialGradient(0,0,.15,0,0,1)
 light.addColorStop(0,'#ffffff');light.addColorStop(.53,'#9ac8e9');light.addColorStop(1,'#091831');g.fillStyle=light;g.fill()
 g.translate(x*.48+.022*sin(t),y*.31);g.drawImage(tex.canvas,-.56,-.56,1.12,1.12)
 circle(g,-.14,-.17,.065,'#ffffffea');circle(g,-.24,-.09,.024,'white');circle(g,.22,.23,.042,'#c4fdffb0')
 }
}
onresize=resize;resize();requestAnimationFrame(loop)

