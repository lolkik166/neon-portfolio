'use strict'
const k=document.body.className, site=sites[k], {items}=site
const vpn=k==='iris',club=k==='core',studio=k==='pulse',lesson=k==='flux',hourly=club||studio
const root=$('#root'), modal=$('dialog'), panel=$('#panel')
const storeKey='neon.4.'+k, sessionKey=storeKey+'.id'
const money=v=>v.toLocaleString('ru-RU')+' ₽'
const pad=n=>String(n).padStart(2,'0')
const format=(ms,opts={day:'numeric',month:'short'})=>new Date(ms).toLocaleDateString('ru-RU',opts)
const hm=ms=>new Date(ms).toTimeString().slice(0,5)
const image=i=>'../media/'+k+i+'.webp'
const btn=(a,html,cl='',attrs='')=>`<button type="button" class="${cl}" data-act="${a}" ${attrs}>${html}</button>`
const iconBtn=(a,key,label,cl='')=>btn(a,I(key),'icon '+cl,`title="${label}" aria-label="${label}"`)
const mainBtn=(a,text,icon='ArrowRight')=>btn(a,text+I(icon),'primary')
const actions={}
let timer
function note(t){const n=$('#notice');(modal.open?modal:document.body).append(n);n.textContent=t;n.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>n.classList.remove('visible'),2900)}
const read=()=>JSON.parse(localStorage.getItem(storeKey)||'{}')
let db=read(),id=sessionStorage.getItem(sessionKey),me=db[id],filter=-1,favorites=false,order,chosen,old=null
function persist(){localStorage.setItem(storeKey,JSON.stringify(db))}
function refresh(){db=read();me=db[id]}
async function act(el){
 const [a,...args]=el.dataset.act.split(':')
 if(!actions[a])return
 try{await actions[a](...args)}catch(e){console.error(e);note('Ошибка. Проверь доступ к хранилищу браузера.')}
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-act]');if(el&&!el.disabled)act(el)})
function show(title,html,back='',label=''){modal.classList.remove('refresh')
 panel.innerHTML=`<div class="modal-top">${back?iconBtn(back,'ArrowLeft','Назад'):logo(k)}<small>${label}</small>${iconBtn('close','X','Закрыть')}</div><h2 id="heading">${title}</h2>${html}`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
actions.close=()=>modal.close()
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
function header(signed){
 return `<header><a class="mark" href="./index.html">${logo(k)}</a>
 ${signed?`<nav>${btn('catalog',site.label,'navitem selected')}${btn('history',site.history,'navitem')}${vpn?btn('donate','Донат','navitem'):''}</nav>`:''}
 <div class="tools">${signed?iconBtn('favorites','Heart','Избранное',favorites?'liked':'')+btn('profile',`<b>${me.nick[0].toUpperCase()}</b><span>${me.nick}</span>`,'avatar','aria-label="Профиль"'):
 `<a href="../index.html#works" class="gallery-link">${I('LayoutGrid',17)}Все проекты</a>${iconBtn('info','CircleHelp','Как это работает?')}`}</div></header>`
}
actions.info=()=>show('Как это работает?',`<p>${site.intro}</p><p>Создай локальный профиль с тестовым паролем. После демооплаты через СБП получишь отдельные логин и пароль для доступа к заказу.</p><p>Все данные остаются в этом браузере. После очистки данных сайта они исчезнут. Оплата, ${vpn?'VPN и донаты':'запись и расписание'} работают в деморежиме.</p>${mainBtn('close','Понятно','Check')}`)
function poster(){
 return `<section class="poster" id="art">
 <div class="scene">${vpn||lesson?'<canvas></canvas>':`<img alt="" src="${image(0)}">`}</div>
 <div class="shade"></div>
 <div class="posthead"><span class="live">${site.badge}</span>${iconBtn('pause','Pause','Остановить анимацию','motion')}</div>
 <div class="caption"><div class="stamp">${k==='ronin'?'浪 人':k==='core'?'PC GAMING':k==='pulse'?'AUDIO LAB':vpn?'PRIVATE NETWORK':'3D ACADEMY'}</div>
 <div class="word">${site.name}<em>.</em></div></div>
 ${studio?'<div class="meter">'+Array.from({length:38},(_,i)=>`<i style="--i:${i}"></i>`).join('')+'</div>':''}
 </section>`
}
function fields(login,access=false){
 return `<label>${access?'Логин из заказа':'Никнейм'}<span class="field">${I('UserRound',19)}<input id="nick" name="nickname" required minlength="3" maxlength="24" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${access?k+'-…':'Например, neon_01'}"></span></label>
 <label>${access?'Пароль из заказа':'Пароль'}<span class="field">${I('LockKeyhole',19)}<input id="pass" name="demo-password" required type="password" maxlength="64" minlength="${login?4:6}" autocomplete="off" placeholder="${login?'Введи пароль':'Минимум 6 символов'}">${iconBtn('reveal','Eye','Показать пароль')}</span></label>
 <div id="error" role="alert"></div>`
}
function gate(login=false,access=false){
 modal.close()
 root.className='landing'
 root.innerHTML=header(false)+`<main class="split">${poster()}<section class="formbox" id="entry"></section></main>`
 drawForm(login,access)
 window.scrollTo(0,0)
 window.startArt?.()
}
function drawForm(login=false,access=false){
 $('#entry').innerHTML=`<div class="enter"><div class="eyebrow"><i></i>${site.word} &nbsp; / &nbsp; ДЕМО</div>
 <h1>${access?'Доступ к заказу':login?'С возвращением':'Регистрация'}</h1>
 <p>${access?'Введи данные, выданные после покупки в этом браузере.':login?'Войди в свой профиль, чтобы открыть каталог и заказы.':site.intro}</p>
 <div class="tabs">${btn('register','Регистрация',login?'':'selected')}${btn('login','Вход',login?'selected':'')}</div>
 <form id="auth">${fields(login,access)}
 <button type="submit" class="primary">${access?'Открыть заказ':login?'Войти':'Создать аккаунт'}${I('ArrowRight')}</button>
 </form>
 ${login?btn(access?'login':'access',I('KeyRound',16)+(access?'Вход в профиль':'Войти по данным из заказа'),'link access'):''}
 <div class="hint">${I('ShieldCheck',17)}<span>Демо в этом браузере. Используй тестовый пароль.</span></div></div>`
 $('#auth').onsubmit=e=>{e.preventDefault();authorize(e.target,login,access)}
}
actions.reveal=()=>{
 const p=$('#pass'),see=p.type==='password';p.type=see?'text':'password'
 const btn=$('[data-act="reveal"]');btn.innerHTML=I(see?'EyeOff':'Eye');btn.title=see?'Скрыть пароль':'Показать пароль';btn.setAttribute('aria-label',btn.title)
}
actions.login=()=>drawForm(true)
actions.register=()=>drawForm()
actions.access=()=>drawForm(true,true)
async function digest(pass,salt){
 let enc=new TextEncoder(),material=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits'])
 let bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:210000,hash:'SHA-256'},material,256)
 return Array.from(new Uint8Array(bits)).join('-')
}
const exclusive=fn=>navigator.locks?navigator.locks.request(storeKey,fn):fn()
function legacy(name){return vpn&&JSON.parse(localStorage.getItem('iris-shop-v1')||'{}').people?.[name]}
async function authorize(form,login,access){
 const nick=$('#nick').value.trim(),name='@'+nick.toLowerCase(),pass=$('#pass').value,err=$('#error'),submit=form.querySelector('button[type=submit]')
 submit.disabled=true
 try{
 await exclusive(async()=>{
 refresh()
 if(access||(login&&nick.startsWith(k+'-'))){
 const record=Object.values(db).flatMap(person=>person.orders).find(o=>o.login===nick&&pass===o.pass)
 if(!record||record.cancel||expired(record)){err.textContent='Проверь данные заказа. Возможно, срок действия истёк или бронь отменена.';return}
 return portal(record)
 }
 if(!/^[а-яёa-z0-9_]{3,18}$/i.test(nick)){err.textContent='Ник — от 3 до 18 букв, цифр или символов _';return}
 const found=db[name]||legacy(name)
 if(!login&&found){err.textContent='Такой ник уже занят. Попробуй войти.';return}
 if(!login&&pass.trim().length<6){err.textContent='Придумай пароль из 6 или более символов.';return}
 const salt=found?.salt||crypto.randomUUID(),hash=await digest(pass,salt)
 if(!form.isConnected)return
 if(login&&hash!==found?.hash){err.textContent='Ник или пароль не совпадает.';return}
 id=name
 me=db[id]??={nick,salt,hash,orders:[],hearts:[],archive:found?.orders||[]}
 persist();sessionStorage.setItem(sessionKey,id);catalog()
 })
 }catch(e){console.error(e);err.textContent='Разреши сайту сохранять данные в браузере и попробуй снова.'}
 finally{submit.disabled=false}
}
actions.logout=()=>{sessionStorage.removeItem(sessionKey);id=null;me=null;reset();gate(true)}
function reset(){filter=-1;favorites=false;order=old=null}

function product(i){
 let [name,price,desc,icon,a,b]=items[i],liked=me.hearts.includes(i)
 return `<article class="card enter slot${i}" style="--delay:${i*.055}s"><div class="media">
 <button class="picture" data-act="choose:${i}" aria-label="Подробнее о ${name}"><img src="${image(i+1)}" alt=""></button>
 ${iconBtn('heart:'+i,'Heart',liked?'Убрать из избранного':'В избранное',liked?'liked':'')}
 </div><div class="cardbody"><div class="indexNo">0${i+1}</div>
 <div class="cardtitle"><h2>${name}</h2>${I(icon,23)}</div><p>${desc}</p>
 <div class="specs"><span>${a}</span><span>${b}</span></div>
 <div class="price">${money(price)} <small>${vpn?'/ 30 дней':hourly?'/ час'+(club?' за ПК':''):''}</small></div>
 ${mainBtn('choose:'+i,site.button,'ArrowUpRight')}
 </div></article>`
}
function drawList(){
 const shown=[0,1,2].filter(i=>(filter<0||i===filter)&&(!favorites||me.hearts.includes(i)))
 $('#list').innerHTML=shown.length?shown.map(product).join(''):`<div class="empty">${I('Heart',36)}<h2>Пока пусто</h2><p>Сохраняй понравившиеся варианты сердечком в каталоге.</p>${mainBtn('catalog','В каталог')}</div>`
 $('#filters').innerHTML=['Все',...site.filters].map((f,i)=>btn('filter:'+(i-1),f,filter===i-1?'selected':'')).join('')
}
function catalog(){
 modal.close();refresh();if(!me)return gate()
 window.stopArt?.()
 root.className='inside'
 root.innerHTML=header(true)+`<main class="catalog">
 <div class="intro"><div><div class="eyebrow"><i></i>${site.type} &nbsp; / &nbsp; ДЕМО</div>
 <h1>${favorites?'Избранное':site.title}</h1></div>
 ${btn('finder',I('SlidersHorizontal',18)+'Подобрать','outline')}</div>
 ${club&&!favorites?'<div class="arena"><div><small>CORE &nbsp; / &nbsp; CYBER ARENA</small><h2>ВЫБИРАЙ<br><em>СВОЙ ЗАЛ</em></h2></div><img src="../media/core0.webp" alt=""></div>':''}
 <section class="toolbar"><span>${site.sub}</span><div id="filters"></div></section>
 <div class="grid" id="list"></div>
 <footer><a href="../index.html#works">${I('LayoutGrid',16)}Все проекты</a>
 ${btn('info',I('CircleHelp',16)+'Как это работает?','link')}<span>Демо · Без списаний</span></footer></main>`
 drawList()
 window.scrollTo(0,0)
}
actions.filter=i=>{filter=+i;drawList()}
actions.favorites=()=>{filter=-1;favorites=!favorites;catalog()}
actions.heart=i=>{refresh();i=+i;let h=me.hearts;me.hearts=h.includes(i)?h.filter(j=>j!==i):[...h,i];persist()
 if(favorites)drawList()
 else{const b=$('[data-act="heart:'+i+'"]');b.classList.toggle('liked',me.hearts.includes(i));b.title=me.hearts.includes(i)?'Убрать из избранного':'В избранное';b.setAttribute('aria-label',b.title)}
 note(me.hearts.includes(i)?'Сохранено в избранном':'Убрано из избранного')
}
actions.catalog=()=>{reset();catalog()}
let query
actions.finder=()=>{
 refresh()
 query={devices:1,term:0,day:0,part:0,max:'',people:1}
 if(!vpn&&!club&&new Date().getHours()>=21)query.day=1
 if(club&&new Date().getHours()===23)query.day=1
 const days=Array.from({length:8},(_,i)=>startDay(i))
 let form=vpn?`<h3>Сколько устройств?</h3>${chips('devices',[1,2,3,4,5,6,7,8,9,10],0)}
 <h3>Срок подписки</h3>${chips('period',site.when,0)}`:
 `<h3>Дата</h3><div class="dates">${days.map((d,i)=>btn('date:'+i,`<span>${format(d,{weekday:'short'})}</span>${new Date(d).getDate()}`,i===query.day?'selected':'','title="'+format(d)+'"')).join('')}</div>
 <h3>Когда удобно?</h3>${chips('part',['Любое','До 12','12 – 18','С 18'],0)}
 ${club||studio?`<h3>Сколько человек?</h3>${chips('people',Array.from({length:club?12:8},(_,n)=>n+1),0)}`:''}`
 show(vpn?'Подбор тарифа':'Найти время',form+`<label class="budget">Бюджет${hourly?' за первый час':''}, ₽<span class="field"><input id="max" type="number" min="1" step="1" inputmode="numeric" placeholder="Без ограничений"></span></label><div id="suggestions" aria-live="polite"></div>`)
 $('#max').oninput=e=>{query.max=e.target.value;suggest()}
 suggest()
}
for(const prop of ['devices','period','date','part','people']){
 actions[prop]=num=>{
 query[({date:'day',period:'term'})[prop]||prop]=+num+(['devices','people'].includes(prop)?1:0)
 document.querySelectorAll('[data-act^="'+prop+':"]').forEach((b,i)=>b.classList.toggle('selected',i===+num))
 suggest()
 }
}
function suggest(){
 const {devices,term,day,part,max,people}=query
 old=null;let results=[]
 for(const [i,item] of items.entries()){
 if(vpn&&[1,5,10][i]<devices||club&&site.units[i]<people||studio&&[2,3,8][i]<people)continue
 const a={i,city:0,term,day:startDay(day),hours:1,seats:[],engineer:false,person:0}
 if(!vpn){
 const start=club?0:600,end=club?1440:1320
 let found=false
 for(let m=start;m+duration(a)<=end&&!found;m+=hourly?60:30){
 if(m<[0,0,720,1080][part]||m>=[1440,720,1080,1440][part])continue
 a.start=a.day+m*minute
 if(a.start<=Date.now())continue
 if(club){
 a.seats=seats(i).filter(n=>free({...a,seats:[n]})).slice(0,people)
 found=a.seats.length===people
 }else{
 for(let j=0;j<(studio?1:3);j++){
 a.person=lesson?(i+j)%3:j
 if(free(a)){found=true;break}
 }
 }
 }
 if(!found)continue
 }
 if(max!==''&&calc(a)>+max)continue
 results.push(a)
 }
 results.sort((a,b)=>calc(a)-calc(b))
 query.results=results
 $('#suggestions').innerHTML=results.length?`<h3>${vpn?'Подходящие тарифы':'Ближайшее время'}<small>${vpn?'За весь срок':format(startDay(day))}</small></h3>`+results.map((a,i)=>btn('match:'+i,`<img src="${image(a.i+1)}" alt=""><div>${title(a)}<p>${vpn?items[a.i][4]:hm(a.start)+(club?' · ПК × '+people:studio?' · 1 ч':' · '+site.options[a.person])}</p></div><b>${money(calc(a))}</b>${I('ArrowRight',16)}`,'row suggestion')).join(''):'<p>Нет вариантов. Попробуй изменить '+(vpn?'срок или бюджет.':'дату, время или бюджет.')+'</p>'
}
actions.match=n=>{order=query.results[n];old=null;configure()}

const minute=60000
const startDay=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return +d}
function duration(a){return hourly?a.hours*60:site.duration?.[a.i]||0}
function calc(a){
 if(a.tip)return a.tip
 const rate=items[a.i][1]
 return vpn?Math.round(rate*[1,2.7,9][a.term]):club?rate*a.hours*a.seats.length:studio?(rate+(a.engineer?600:0))*a.hours:rate
}
function resources(a){
 if(club)return a.seats.map(s=>a.i+'-'+s)
 return [studio?a.i:a.person]
}
function free(a,ignore){
 if(a.start<=Date.now())return false
 const end=a.start+duration(a)*minute,used=resources(a)
 for(const owner of Object.values(db))for(const o of owner.orders){
 if(o.cancel||o.uid===ignore||!o.start)continue
 if(o.start<end&&o.start+duration(o)*minute>a.start&&resources(o).some(r=>used.includes(r)))return false
 }
 return true
}
function seats(i){return Array.from({length:site.units[i]},(_,n)=>n+1)}
function slots(a){
 let result=[]
 for(let m=club?0:600;m+(club?1:duration(a))<=(club?1440:1320);m+=hourly?60:30){
 let start=a.day+m*minute
 if(start>Date.now()){
 const ok=club?seats(a.i).some(n=>free({...a,start,seats:[n]},old?.uid)):free({...a,start},old?.uid)
 result.push({start,ok})
 }
 }
 return result
}
function setDay(n,prefer=0){
 order.day=startDay(n)
 let available=slots(order).filter(s=>s.ok)
 order.start=available.find(s=>s.start===prefer)?.start||available[0]?.start||0
 if(club)order.seats=[]
}
function firstDay(){
 for(let i=0;i<8;i++){setDay(i);if(order.start)break}
}
actions.choose=n=>{
 refresh();old=null;chosen=+n
 order={i:chosen,term:0,city:0,hours:1,seats:[],person:lesson?chosen:0,engineer:false}
 if(!vpn)firstDay()
 configure()
}
function chips(action,options,active,disabled=false){
 return `<div class="chips">${options.map((o,n)=>btn(action+':'+n,o,n===active?'selected':'',disabled?'disabled':'')).join('')}</div>`
}
function configure(){
 const a=order,[name,price,desc,icon,f1,f2,long]=items[a.i],num=club?a.seats.length:1
 let html=`<div class="infobar"><img src="${image(a.i+1)}" alt=""><div><strong>${f1} · ${f2}</strong><p>${long}</p></div></div>`
 if(vpn){
 html+=`<h3>Срок</h3>${chips('term',['30 дней','90 дней −10%','365 дней −25%'],a.term)}
 <h3>Локация сервера</h3>${chips('city',site.options.slice(0,a.i+3),a.city)}
 <p class="fine">Тестовая подписка без автопродления. VPN не меняет IP в деморежиме.</p>`
 }else{
 if(hourly)html+=`<h3>Длительность · ${money(price)} / ч${club?' за ПК':''}</h3>${chips('hours',site.when.map(h=>h+' ч'),site.when.indexOf(a.hours),!!old)}`
 else html+=`<h3>${lesson?'Наставник':'Мастер'}</h3>${chips('person',site.options,a.person)}<p class="fine">${site.special[a.person]}</p>`
 if(studio)html+=btn('engineer',`<span>Звукорежиссёр · +600 ₽/ч</span><i class="toggle ${a.engineer?'on':''}"></i>`,'row',old?'disabled':'')
 const dates=Array.from({length:8},(_,n)=>startDay(n)),times=slots(a)
 html+=`<h3>Дата <small>${format(a.day,{month:'long',year:'numeric'})}</small></h3><div class="dates">${dates.map((day,n)=>btn('day:'+n,`<span>${format(day,{weekday:'short'})}</span>${new Date(day).getDate()}`,day===a.day?'selected':'')).join('')}</div>
 <h3>Начало <small>Местное время</small></h3><div class="times">${times.length?times.map(({start,ok})=>btn('time:'+start,hm(start),start===a.start?'selected':'',ok?'':'disabled')).join(''):'На сегодня сеансов нет'}</div>`
 if(!a.start)html+='<p>Выбери другую дату или время.</p>'
 if(club&&a.start){
 const numbers=seats(a.i),count=old?old.seats.length:null
 html+=`<h3>${old?'Выбери столько же мест ('+count+')':'Места'}<small>Занятые недоступны</small></h3>
 <div class="seatmap seats${numbers.length}">${numbers.map(n=>btn('seat:'+n,I('Monitor',17)+pad(n),a.seats.includes(n)?'selected':'',free({...a,seats:[n]},old?.uid)?'':'disabled')).join('')}</div>`
 }
 }
 const valid=vpn||a.start&&num&&(!old||!club||num===old.seats.length)
 html+=`<div class="dock">${btn(old?'move':'review',`<span>${old?'Сохранить перенос':club&&!num?'Выбери место':'Продолжить'}</span><span>${num?money(calc(a)):''} ${I('ArrowRight',18)}</span>`,'primary',valid?'':'disabled')} </div>`
 show(old?'Перенос записи':name,html,old?'history':'',vpn?'Тариф':'Бронирование')
}
function redraw(){
 const top=modal.scrollTop,inner=$('.times')?.scrollTop||0
 configure()
 modal.classList.add('refresh');modal.scrollTop=top
 if($('.times'))$('.times').scrollTop=inner
}
for(const property of ['person','city','term'])actions[property]=i=>{order[property]=+i;if(!vpn)setDay(Math.round((order.day-startDay(0))/86400000),order.start);redraw()}
actions.engineer=()=>{order.engineer=!order.engineer;redraw()}
actions.hours=n=>{order.hours=site.when[n];setDay(Math.round((order.day-startDay(0))/86400000),order.start);redraw()}
actions.day=n=>{setDay(+n);redraw();$('.times').scrollTop=0}
actions.time=ms=>{order.start=+ms;order.seats=[];redraw()}
actions.seat=n=>{let s=order.seats;n=+n;order.seats=s.includes(n)?s.filter(i=>i!==n):[...s,n].sort((a,b)=>a-b);redraw()}
actions.configure=configure

function title(a){return a.tip?'Поддержка IRIS':items[a.i][0]}
function summarize(a){
 if(a.tip)return 'Донат автору'
 if(vpn)return [site.when[a.term],items[a.i][4],site.options[a.city]].join(' · ')
 const end=a.start+duration(a)*minute
 return format(a.start)+' · '+hm(a.start)+' – '+hm(end)+(new Date(end).getDate()!==new Date(a.start).getDate()?' (+1 день)':'')+' · '+
 (club?'ПК '+a.seats.map(pad).join(', '):studio?a.engineer?'Со звукорежиссёром':'Самостоятельно':site.options[a.person])
}
actions.donate=()=>{
 old=null;show('Донат автору',`<p>Выбери сумму или введи свою. Донат не включает доступ к VPN.</p>
 ${chips('sum',[100,300,500,1000].map(v=>v+' ₽'),1)}
 <form id="tipform"><label>Сумма в рублях<span class="field"><input type="number" id="amount" value="300" min="1" max="100000" step="1" required></span></label><button class="primary">Продолжить ${I('ArrowRight')}</button></form>`)
 $('#tipform').onsubmit=e=>{e.preventDefault();order={tip:+$('#amount').value};actions.review()}
 $('#amount').oninput=()=>document.querySelectorAll('.chips button').forEach((b,i)=>b.classList.toggle('selected',[100,300,500,1000][i]===+$('#amount').value))
}
actions.sum=n=>{$('#amount').value=[100,300,500,1000][n];$('#amount').oninput()}
actions.review=()=>{
 const a=order
 show('Проверка заказа',`<div class="review"><h3>${title(a)}</h3><p>${summarize(a)}</p>${hourly?`<p>${money(items[a.i][1]+(a.engineer?600:0))} × ${a.hours} ч${club?' × '+a.seats.length+' ПК':''}</p>`:''}
 <div class="row">Итого <strong>${money(calc(a))}</strong></div></div>
 <div class="sbp">${I('CreditCard',25)}<div>СБП <small>Демо</small></div>${I('Check')}</div>
 <p class="fine">Это симуляция. Банк не подключён, деньги не спишутся. ${a.tip?'':'После подтверждения появятся логин и пароль к заказу.'}</p>
 ${mainBtn('buy','Подтвердить · '+money(calc(a)),'Check')}${btn('close','Отмена','link center')}`,a.tip?'donate':'configure','Демо СБП')
}
function randomCode(len){
 const symbols='23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
 return Array.from(crypto.getRandomValues(new Uint8Array(len)),b=>symbols[b%32]).join('')
}
function conflict(){
 note('Это время уже занято или прошло. Выбери другое.')
 firstDay();configure()
}
actions.buy=async()=>{
 const b=$('[data-act="buy"]')
 if(!b)return
 b.disabled=true
 await exclusive(async()=>{
 refresh()
 if(!me)return gate()
 if(!vpn&&!free(order))return conflict()
 const uid=randomCode(9),record={...order,uid,amount:calc(order),paid:Date.now()}
 if(!order.tip){record.login=k+'-'+uid.toLowerCase();record.pass=randomCode(6)+'-'+randomCode(6)}
 me.orders.unshift(record);persist()
 if(order.tip)return show('Спасибо!',`<p>Демонстрационный донат ${money(record.amount)} сохранён. Списания не было.</p>${mainBtn('close','Готово','Check')}`)
 receipt(record,true)
 })
}
function credential(label,value,kind){
 return `<div class="cred"><div><small>${label}</small><code id="${kind}">${value}</code></div>${iconBtn('copy:'+kind,'Copy','Скопировать '+label.toLowerCase())}</div>`
}
function expired(o){return !o.tip&&Date.now()>=(vpn?o.paid+[30,90,365][o.term]*86400000:o.start+duration(o)*minute)}
function receipt(o,fresh=false){
 show(fresh?'Заказ оформлен':title(o),`<div class="success">${I(o.cancel?'X':'CheckCheck')}${o.cancel?'Бронь отменена':expired(o)?'Завершено':'Демо СБП · Оплачено'} · ${money(o.amount)}</div>
 <h3>${title(o)}</h3><p>${summarize(o)}</p>
 ${o.cancel||o.tip||expired(o)?'':`<div class="ticket">${credential('Логин',o.login,'username')}${credential('Пароль',o.pass,'secret')}</div>
 <p class="fine">Эти данные откроют только этот заказ. После выхода выбери «Вход» → «Войти по данным из заказа» в том же браузере.</p>
 ${mainBtn('open:'+o.uid,site.action)}
 <div class="pair">${btn('save:'+o.uid,I('Download',16)+'Сохранить .txt','link')}${btn('history',site.history,'link')}</div>
 ${!vpn&&o.start>Date.now()?`<div class="pair edit">${btn('reschedule:'+o.uid,I('CalendarDays',16)+'Перенести','link')}${btn('cancel:'+o.uid,'Отменить бронь','link danger')}</div>`:''}`}
 `,fresh?'':'history','№ '+o.uid)
}
actions.copy=async field=>{
 const value=$('#'+field)
 try{await navigator.clipboard.writeText(value.textContent);note('Скопировано')}
 catch{window.getSelection().selectAllChildren(value);note('Выделено для копирования')}
}
const get=uid=>me.orders.find(o=>o.uid===uid)
actions.save=uid=>{
 const o=get(uid),blob=new Blob([['ДЕМО • '+site.word+' • '+title(o),summarize(o),money(o.amount),'Логин: '+o.login,'Пароль: '+o.pass,'Действует в браузере покупки. Вход → Войти по данным из заказа.',location.href.split('?')[0]].join('\n')],{type:'text/plain;charset=utf-8'})
 const a=document.createElement('a');a.download=k+'-'+uid+'.txt';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
actions.profile=()=>{
 refresh()
 show('@'+me.nick,`<p>Профиль хранится в этом браузере.</p>
 ${btn('history',I('Ticket')+site.history+' · '+me.orders.length+I('ChevronRight'),'row')}${btn('saved',I('Heart')+'Избранное · '+me.hearts.length+I('ChevronRight'),'row')}
 ${me.archive?.length?btn('archive',I('Download')+'Архив обоев'+I('ChevronRight'),'row'):''}
 ${btn('logout',I('LogOut')+'Выйти из профиля','row danger')}
 <a class="row" href="../index.html#works">${I('LayoutGrid')}Все проекты ${I('ArrowUpRight')}</a>`)
}
actions.archive=()=>show('Архив IRIS',me.archive.map(o=>o.items.filter(n=>['iris','pulse','ronin','flux'].includes(n)).map(n=>`<a class="row" download href="${n}.jpg">${n.toUpperCase()} 4K ${I('Download')}</a>`).join('')).join('')||'<p>Нет покупок обоев</p>','profile')
actions.saved=()=>{favorites=true;filter=-1;catalog()}
actions.history=()=>{
 refresh()
 show(site.history,me.orders.length?me.orders.map(o=>btn('receipt:'+o.uid,`<div><strong>${title(o)} · ${money(o.amount)}</strong><p>${summarize(o)}</p><small>${o.cancel?'Отменено':expired(o)?'Завершено':format(o.paid)+' / № '+o.uid}</small></div>${I('ChevronRight')}`,'row order')).join(''):`<p>Здесь появятся твои заказы и данные для входа.</p>${mainBtn('catalog','К каталогу')}`)
}
actions.receipt=uid=>{refresh();receipt(get(uid))}
actions.cancel=uid=>show('Отменить бронь?',`<p>${summarize(get(uid))}</p><p>Время освободится, а данные заказа перестанут работать.</p>${mainBtn('release:'+uid,'Отменить бронь','X')}${btn('receipt:'+uid,'Сохранить бронь','link center')}`,'receipt:'+uid)
actions.release=uid=>exclusive(async()=>{refresh();const o=get(uid);if(o.start>Date.now()){o.cancel=true;persist();note('Бронь отменена')}actions.history()})
actions.reschedule=uid=>{
 refresh();old=get(uid)
 if(old.cancel||old.start<=Date.now())return actions.history()
 order={...old,seats:[]};firstDay();configure()
}
actions.move=()=>exclusive(async()=>{
 refresh()
 const current=get(old.uid)
 if(current.cancel||current.start<=Date.now())return actions.history()
 if(!free(order,old.uid))return conflict()
 Object.assign(current,order);persist();old=null;receipt(current);note('Время обновлено')
})
actions.open=uid=>{refresh();let o=get(uid);if(o.cancel)return actions.history();portal(o)}
function portal(o){
 const active=!expired(o)
 show(title(o),`<div class="passview">${I(site.icon,42)}<h3>${active?vpn?'Демо VPN':'Бронь подтверждена':'Срок истёк'}</h3>
 <p>${summarize(o)}</p><small>№ ${o.uid}</small>
 ${vpn&&active?`<p>До ${format(o.paid+[30,90,365][o.term]*86400000,{day:'numeric',month:'long',year:'numeric'})}</p>
 <div class="chips">${site.options.slice(0,o.i+3).map((city,i)=>btn('server:'+i,city,i===o.city?'selected':'')).join('')}</div>
 <p id="signal">Отключено</p>${mainBtn('power','Демо подключения','Power')}`:''}</div>
 <p class="fine">${vpn?'Симуляция VPN. IP-адрес и сетевые настройки не меняются.':'Это демопропуск. Реальное посещение не оформляется.'}</p>
 ${btn('close','Закрыть','link center')}`,me?'receipt:'+o.uid:'','Демо')
}
actions.server=i=>{
 document.querySelectorAll('.passview .chips button').forEach((b,n)=>b.classList.toggle('selected',+i===n))
 if($('#signal').classList.contains('online'))$('#signal').textContent='Демо · '+site.options[i]
}
actions.power=()=>{
 const active=$('#signal').classList.toggle('online')
 $('#signal').textContent=active?'Демо · '+$('.passview .selected').textContent:'Отключено'
 $('[data-act="power"]').innerHTML=(active?'Отключить':'Демо подключения')+I('Power')
}
if(me)catalog();else gate()
