'use strict'
const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const cases=[
 ['velune','VÉLUNE','Магазин косметики','Подбор ухода','Покупатель собирает набор за два шага и оформляет заказ. В разделе «Управление» можно загрузить фото товара, изменить цену и посмотреть заказы.','Каталог и заказы'],
 ['monster-energy','Monster Energy','Промосайт','3D-витрина','Прокрутите страницу, чтобы рассмотреть банку в 3D и увидеть, как меняются вкусы и оформление витрины.','Сайт услуг'],
 ['core','CORE','Компьютерный клуб','Бронирование мест','Игрок сравнивает сборки, отмечает на схеме сразу несколько свободных компьютеров и видит цену за всю команду.','Онлайн-запись'],
 ['ronin','RONIN','Барбершоп','Запись к мастеру','Клиент выбирает услугу, мастера и время. Если планы изменятся, он сможет перенести визит через личный кабинет.','Онлайн-запись'],
 ['iris','IRIS','VPN-сервис','Продажа подписок','Покупатель указывает число устройств и срок, сравнивает тарифы в своём бюджете и получает тестовый доступ.','Каталог и заказы'],
 ['pulse','PULSE','Студия звукозаписи','Аренда студии','Музыканты подбирают зал по составу группы и оборудованию. Можно добавить звукорежиссёра и увидеть стоимость всей сессии.','Онлайн-запись'],
 ['flux','FLUX','Школа 3D','Выбор занятия','Ученик находит урок по уровню подготовки, выбирает наставника и управляет записью в личном кабинете.','Личный кабинет']
]
const offer=['Сайт услуг','Онлайн-запись','Каталог и заказы','Личный кабинет','Нужна консультация']
const up='<svg><use href="#up"/></svg>'
const asset=(key,type)=>'media/'+key+'-'+type+'.webp'
let current=0,selected=0,pref='',service=''
const showcase=$('.showcase'),box=$('.mockups')
function rotate(n){
 current=(current+n+cases.length)%cases.length
 const [key,name,type]=cases[current]
 const a=$('.desktop img'),b=$('.mobile img')
 a.src=asset(key,'catalog');b.src=asset(key,'phone')
 a.alt='Каталог '+name;b.alt=name+' на смартфоне'
 $('#caption').innerHTML=name+' · '+(key==='velune'?'Косметика':type)+' '+up
 $('#count').textContent='0'+(current+1)+' / '+String(cases.length).padStart(2,'0')
 if(!reduce.matches)box.animate([{opacity:.22,translate:'18px 0'},{opacity:1,translate:'0 0'}],{duration:420,easing:'ease-out'})
}
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
$('#prev').onclick=()=>rotate(-1)
$('#next').onclick=()=>rotate(1)
const follows=(el,a,b)=>{
 el.onpointermove=e=>{
 if(reduce.matches||e.pointerType!=='mouse')return
 const r=el.getBoundingClientRect()
 el.style.setProperty('--x',((e.clientX-r.left)/r.width-.5)*a+'px')
 el.style.setProperty('--y',((e.clientY-r.top)/r.height-.5)*b+'px')
 }
 el.onpointerleave=()=>{el.style.setProperty('--x','0px');el.style.setProperty('--y','0px')}
}
follows(showcase,29,26)
let touchX,touchY
box.ontouchstart=e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY}
box.ontouchend=e=>{let dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5))rotate(dx<0?1:-1)}
$('#projects').innerHTML=cases.map(([key,name,type,goal,description],n)=>`<article class="project ${key}">
 <button class="cover" data-project="${n}" aria-label="Смотреть проект ${name}">
 <img class="still" alt="" loading="lazy" src="media/${key}0.webp"><div class="cover-label">${name}</div><span>${up}</span></button>
 <button class="project-title" data-project="${n}"><h3>${name}</h3><small>${type}</small></button>
 <p>${description}</p>
 <button class="textlink" data-project="${n}">Смотреть проект ${up}</button>
 </article>`).join('')
all('.cover').forEach(a=>follows(a,17,12))
function view(mode){
 const [key,name]=cases[selected]
 $('#shot').src=asset(key,mode)
 $('#shot').alt=name+' — '+document.querySelector('[data-view='+mode+']').textContent
 $('.screen').classList.toggle('portrait',mode==='phone')
 all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)))
}
function showProject(n,mode='catalog'){
 selected=n
 let [key,name,type,topic,desc]=cases[n]
 $('#caseName').textContent=name+' · '+topic
 $('#caseType').textContent=type
 const monster=key==='monster-energy'
 const beauty=key==='velune'
 $('[data-view=catalog]').textContent=monster?'3D-витрина':beauty?'Витрина':'Каталог'
 $('[data-view=start]').textContent=monster?'Первый экран':beauty?'Каталог':'Регистрация'
 $('.caseinfo small').textContent=monster?'Неофициальный концепт. Для просмотра нужен WebGL 2.':beauty?'Демо без регистрации. Изменения видны только в вашем браузере, оплата тестовая.':'Демоверсия с тестовой регистрацией. Без реальных списаний.'
 $('#demo').href=key+'/'
 $('#explain').textContent=desc
 view(mode)
 $('#case').showModal()
 $('#case').scrollTop=0
}
all('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view))
all('[data-project]').forEach(b=>b.onclick=()=>showProject(+b.dataset.project))
$('.desktop').onclick=$('#caption').onclick=()=>showProject(current)
$('.mobile').onclick=()=>showProject(current,'phone')
function draft(){
 const msg=['Здравствуйте, Юсуф! Хочу обсудить разработку сайта.',service==='Нужна консультация'?'Нужна помощь с выбором формата.':'Интересует формат «'+service+'».',pref?'Понравился пример '+pref+' из вашего портфолио.':'',$('#task').value.trim(),'Подскажите, пожалуйста, стоимость и сроки.']
 $('#message').href='https://wa.me/79965861394?text='+encodeURIComponent(msg.filter(Boolean).join('\n'))
}
function pick(name){
 service=name||offer.at(-1)
 all('#options button').forEach(b=>b.setAttribute('aria-pressed',String(service===b.textContent)))
 draft()
}
$('#task').oninput=draft
$('#options').innerHTML=offer.map(t=>'<button>'+t+'</button>').join('')
all('#options button').forEach(b=>b.onclick=()=>pick(b.textContent))
function openForm(name,example=''){
 pref=example
 $('#context').textContent=pref?'За основу возьмём проект '+pref+'. Что важно для вашего сайта?':'Что нужно вашему бизнесу?'
 pick(name)
 $('#request').showModal()
 $('#request').scrollTop=0
}
all('[data-order]').forEach(b=>b.onclick=()=>openForm(b.dataset.order))
$('#similar').onclick=()=>{$('#case').close();openForm(cases[selected][5],cases[selected][1])}
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.onclick=e=>{
 const rect=d.getBoundingClientRect()
 if(e.target===d&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))d.close()
})
const menu=$('.menu')
function toggle(o){menu.setAttribute('aria-expanded',String(o));$('#nav').classList.toggle('open',o)}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')==='false')
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
all('details').forEach(d=>d.ontoggle=()=>{if(d.open)all('details').forEach(x=>{if(d!==x)x.open=false})})

