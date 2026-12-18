'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const rub=n=>n.toLocaleString('ru-RU')+' ₽'
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const ico=k=>`<svg aria-hidden="true"><use href="icons.svg#${k}"/></svg>`
const btn=(action,caption,id='',cls='',aria='')=>`<button type="button" class="${cls}" data-act="${action}" data-id="${esc(id)}" ${aria?'aria-label="'+esc(aria)+'"':''}>${caption}</button>`
const cats=['Очищение','Тоники','Сыворотки','Кремы','Масла','Маски','Другое']
const base=[
 ['rose','Rose Dew','Увлажняющая сыворотка','Сыворотки','30 мл',2490,'Хит','Лёгкая водная текстура с тонким ароматом розы. Удобно наслаивать под крем утром или вечером.','Розовая вода, глицерин, гиалуроновая кислота.','Распределите две капли по чистой слегка влажной коже. Завершите уход кремом.'],
 ['silk','Silk Cream','Шёлковый крем для лица','Кремы','50 мл',2990,'','Мягкий крем с бархатистым финишем. Подходит для спокойного вечернего ритуала и как основа под макияж.','Сквалан, масло ши, пантенол.','Согрейте небольшую порцию в ладонях и мягко распределите по лицу и шее.'],
 ['foam','Cloud Foam','Воздушная пенка','Очищение','150 мл',1590,'Новинка','Нежная пена для ежедневного умывания. Одного нажатия достаточно, чтобы превратить воду в облако мелких пузырьков.','Экстракт овса, глицерин, бетаин.','Нанесите на влажное лицо, помассируйте и смойте тёплой водой.'],
 ['mist','Petal Mist','Освежающий тоник-мист','Тоники','100 мл',1690,'','Мелкое распыление и свежий цветочный аромат. Лёгкий первый слой после очищения.','Гидролат розы, пантенол, экстракт огурца.','Закройте глаза и распылите на лицо с расстояния 25 см.'],
 ['oil','Golden Oil','Питательное масло','Масла','30 мл',2790,'','Золотистое сухое масло с деликатным сиянием. Пара капель для завершающего шага вечернего ухода.','Масла жожоба и шиповника, витамин Е.','Разотрите одну-две капли в ладонях и приложите к коже после крема.'],
 ['mask','Soft Mask','Кремовая маска','Маски','75 мл',1990,'Новинка','Бархатистая маска для вечера, когда хочется уделить себе чуть больше времени.','Белая глина, экстракт овса, масло миндаля.','Нанесите тонким слоем, избегая области глаз. Через 10 минут смойте водой.']
].map(([id,name,kind,cat,size,price,badge,desc,ingredients,use])=>({id,name,kind,cat,size,price,badge,desc,ingredients,use,photo:'img/'+id+'.webp',stock:12,hidden:false}))
const key='velune.demo.1'
const init=()=>({items:structuredClone(base),cart:{},liked:[],promo:false,orders:[]})
let db=init(),filter='Все',timer,screen,trail=[],query='',delivery='pickup',pay='sbp',answer='',draftPhoto='',uploading=false
try{const state=JSON.parse(localStorage.getItem(key));if(Array.isArray(state?.items))db=state}catch{}
const panel=$('#panel'),content=$('#content'),sort=$('#sort'),toast=$('#toast')
function notify(s){
 clearTimeout(timer);(panel.open?panel:document.body).append(toast)
 toast.textContent=s;toast.classList.add('visible');timer=setTimeout(()=>toast.classList.remove('visible'),2350)
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));return true}
 catch{notify('Не удалось сохранить. Проверьте свободное место или разрешите хранение данных.');return false}
}
const get=id=>db.items.find(p=>p.id===id)
const visible=()=>db.items.filter(p=>!p.hidden)
const inCart=()=>visible().filter(p=>db.cart[p.id]>0)
const liked=p=>db.liked.includes(p.id)
const canAdd=p=>p&&!p.hidden&&p.stock>(db.cart[p.id]||0)
const addLabel=p=>!p.stock?'Нет в наличии':canAdd(p)?'В корзину':'Уже в корзине'
const image=p=>`<img src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">`
const love=p=>`<button class="love" data-act="love" data-id="${p.id}" aria-pressed="${liked(p)}" aria-label="${liked(p)?'Убрать из избранного':'В избранное'} · ${esc(p.name)}">${ico('Heart')}</button>`
function refresh(){
 const products=visible()
 const filters=['Все',...cats.filter(c=>products.some(p=>p.cat===c))]
 if(!filters.includes(filter))filter='Все'
 $('#filters').innerHTML=filters.map(c=>`<button data-act="filter" data-id="${c}" aria-pressed="${filter===c}">${c}</button>`).join('')
 const list=products.filter(p=>(filter==='Все'||filter===p.cat)&&(sort.value!=='fav'||liked(p)))
 if(['asc','desc'].includes(sort.value))list.sort((a,b)=>(a.price-b.price)*(sort.value==='asc'?1:-1))
 $('#amount').textContent='('+String(list.length).padStart(2,'0')+')'
 $('#products').innerHTML=list.map(p=>`<article class="product">
 <button class="photo" data-act="detail" data-id="${p.id}">${image(p)}</button>
 ${love(p)}${!p.stock||p.badge?'<span class="tag">'+(p.stock?esc(p.badge):'Нет в наличии')+'</span>':''}
 ${btn('detail',esc(p.name),p.id,'item-name')}
 <p>${esc(p.kind)} · ${esc(p.size)}</p>
 <div class="price">${rub(p.price)}${btn(canAdd(p)?'add':p.stock?'bag':'detail',ico(canAdd(p)?'Plus':p.stock?'Check':'Eye')+(canAdd(p)?'<span>В корзину</span>':''),p.id,'plus',addLabel(p)+' · '+p.name)}</div></article>`).join('')||empty('Flower2','Здесь пока пусто',products.length?'Попробуйте другую категорию или сохраните понравившееся средство.':'Добавьте первый товар в управлении.',products.length?'catalog':'manage',products.length?'Показать всё':'Открыть управление')
 for(const [sel,n] of [['#count',inCart().reduce((n,p)=>n+db.cart[p.id],0)],['#likes',products.filter(liked).length]]){
 const el=$(sel);el.hidden=!n;el.textContent=n}
 $$('.spot').forEach(s=>{const p=get(s.dataset.id);s.hidden=!p||p.hidden;if(p){s.querySelector('span').textContent=p.name;s.setAttribute('aria-label','Открыть '+p.name)}})
}
function empty(icon,title,text,act='catalog',action='К коллекции'){
 return `<div class="empty">${ico(icon)}<h3>${title}</h3><p>${text}</p>${btn(act,action,'','cta')}</div>`
}
function closePanel(){toast.classList.remove('visible');panel.close();trail=[];screen=null}
function open(name,id='',replace=false){
 if(screen&&!replace)trail.push(screen)
 screen={name,id};draw()
}
function back(){
 if(!trail.length)return closePanel()
 screen=trail.pop();draw()
}
function layout(title,html){toast.classList.remove('visible');
 $('#back').hidden=trail.length===0
 $('#panelTitle').textContent=title;content.innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function draw(){
 const {name,id}=screen
 if(name==='menu')layout('VÉLUNE',`<div class="panelmenu"><a href="#catalog" data-act="close">Каталог</a>${btn('quiz','Подбор ухода') }<a href="#brand" data-act="close">О бренде</a><a href="#faq" data-act="close">Вопросы и ответы</a>${btn('history','Мои заказы')}${btn('manage','Управление магазином')}<a href="../#works">Портфолио Юсуфа ↗</a></div>`)
 if(name==='detail'){
 const p=get(id)
 if(!p||p.hidden)return closePanel()
 layout(p.name,`<div class="photo">${image(p)}${love(p)}</div>
 <strong>${esc(p.kind)} · ${esc(p.size)}</strong>
 <div class="row" style="margin:8px 0"><b>${rub(p.price)}</b><small>${p.stock?'Осталось '+p.stock+' шт.':'Нет в наличии'}</small></div>
 <p>${esc(p.desc)}</p>
 ${p.stock?btn(canAdd(p)?'add':'bag',addLabel(p)+' '+ico('ShoppingBag'),id,'cta'):''}
 ${[['Ключевые компоненты',p.ingredients],['Как использовать',p.use]].filter(a=>a[1]).map(([k,v])=>`<details><summary>${k}</summary><p>${esc(v)}</p></details>`).join('')}
 <small style="margin-top:15px">Демотовар. Название, состав и способ применения приведены для примера.</small>`)
 }
 if(name==='search'){
 layout('Найти средство',`<input type="search" id="q" placeholder="Название, категория или компонент" aria-label="Поиск по коллекции" maxlength="90" value="${esc(query)}"><div id="results"></div>`)
 $('#q').oninput=e=>{query=e.target.value;results()};results();$('#q').focus()
 }
 if(name==='saved'){
 const list=visible().filter(liked)
 layout('Избранное',list.length?list.map(p=>line(p,btn('love',ico('X'),p.id,'icon','Убрать '+p.name)+addIcon(p))).join(''):empty('Heart','Сохраните любимое','Нажмите на сердечко в каталоге, чтобы вернуться к средству позже.'))
 }
 if(name==='bag')bag()
 if(name==='checkout')checkout()
 if(name==='pay')payment()
 if(name==='done')layout('Заказ оформлен',empty('PackageCheck','Заказ № '+esc(id),'Пробный заказ сохранён на этом устройстве. Деньги не списаны, доставка не оформлена.','history','Посмотреть заказы')+btn('catalog','Продолжить покупки','','secondary'))
 if(['quiz','time','kit'].includes(name))quiz(name,id)
 if(name==='manage')manage()
 if(name==='history'||name==='orders')historyView(name==='orders')
 if(name==='edit')editor(id)
 if(name==='remove')layout('Удалить товар?',`<p>«${esc(get(id).name)}» исчезнет из каталога и корзины. Уже оформленные заказы сохранятся.</p>${btn('delete','Удалить',id,'cta')}${btn('back','Отмена','','secondary')}`)
 if(name==='reset')layout('Вернуть коллекцию?',`<p>Исходные средства и остатки будут восстановлены. Добавленные товары, корзина и избранное будут удалены. История заказов сохранится.</p>${btn('restore','Восстановить каталог','','cta')}${btn('back','Отмена','','secondary')}`)
}
function line(p,actions,info='',admin=false){
 return `<div class="line">${btn(admin?'edit':'detail',image(p),p.id,'thumb')}
 <div>${btn(admin?'edit':'detail',esc(p.name),p.id,'name')}<small>${rub(p.price)} · ${esc(p.size)}</small>${info}</div>${actions}</div>`
}
function addIcon(p){return btn(canAdd(p)?'add':p.stock?'bag':'detail',ico(canAdd(p)?'Plus':p.stock?'Check':'Eye'),p.id,'icon',addLabel(p)+' '+p.name)}
function results(){
 const q=query.trim().toLowerCase()
 $('#results').innerHTML=visible().filter(p=>[p.name,p.kind,p.desc,p.cat,p.ingredients].join(' ').toLowerCase().includes(q)).map(p=>line(p,addIcon(p))).join('')||empty('Search','Ничего не нашли','Попробуйте «крем» или «роза».')
}
function calc(){
 const sum=inCart().reduce((n,p)=>n+p.price*db.cart[p.id],0)
 const discount=db.promo?Math.round(sum*.1):0,net=sum-discount
 const shipping=delivery==='courier'&&net<5000?350:0
 return {sum,discount,net,shipping,total:net+shipping}
}
function totals(final){
 const {sum,net,discount,shipping,total}=calc()
 return `<div class="row">Товары <span>${rub(sum)}</span></div>${discount?`<div class="row">Скидка 10% <span>−${rub(discount)}</span></div>`:''}
 ${final?`<div class="row">Доставка <span>${shipping?rub(shipping):'Бесплатно'}</span></div>`:''}
 <div class="total">Итого <span>${rub(final?total:net)}</span></div>`
}
function bag(){
 const {net}=calc()
 layout('Корзина',!net?empty('ShoppingBag','В корзине пусто','Добавьте средства из коллекции или пройдите подбор ухода.')+btn('quiz','Подобрать уход','','secondary'):
 `<div class="note">${net<5000?'До бесплатной доставки ещё '+rub(5000-net):'Доставка за наш счёт'}<progress max="5000" value="${Math.min(net,5000)}"></progress></div>
 ${inCart().map(p=>line(p,btn('drop',ico('Trash2'),p.id,'icon','Убрать '+p.name),
 `<div class="qty">${btn('dec',ico('Minus'),p.id,'','Уменьшить')}${db.cart[p.id]}${btn('inc',ico('Plus'),p.id,'','Увеличить')}</div>`)).join('')}
 <form id="promo" class="row"><input aria-label="Промокод" maxlength="25" placeholder="Промокод" ${db.promo?'value="VELUNE10" disabled':''}><button>${db.promo?'Убрать':'Применить'}</button></form>
 ${totals(false)}<small>Способ доставки выберете на следующем шаге</small>
 ${btn('checkout','Оформить заказ '+ico('ArrowRight'),'','cta')}${btn('catalog','Продолжить покупки','','secondary')}`)
 if($('#promo'))$('#promo').onsubmit=e=>{e.preventDefault();if(!db.promo&&$('#promo input').value.trim().toUpperCase()!=='VELUNE10')return notify('Попробуйте промокод VELUNE10');db.promo=!db.promo;save();bag()}
}
function checkout(){
 layout('Оформление',`<div class="note">Демозаказ с вымышленными данными. Личные данные и реквизиты не нужны.</div>
 <form id="checkout"><label>Получатель<input value="Алина · тестовый профиль" readonly></label>
 <label>Доставка<select id="delivery"><option value="pickup">Самовывоз · бесплатно</option><option value="courier">Курьер · ${calc().net>=5000?'бесплатно':'350 ₽'}</option></select></label>
 <small>${delivery==='courier'?'Демоадрес · ул. Цветочная, 7 · завтра':'Бутик VÉLUNE · ул. Садовая, 3 · сегодня'}</small>
 <label>Оплата<select id="method"><option value="sbp">СБП · демо</option><option value="later">При получении · демо</option></select></label>
 <details><summary>Состав заказа</summary>${inCart().map(p=>`<p>${esc(p.name)} × ${db.cart[p.id]} · ${rub(p.price*db.cart[p.id])}</p>`).join('')}</details>
 <div style="margin-top:18px">${totals(true)}</div>
 <button class="cta">${pay==='sbp'?'Перейти к демооплате':'Подтвердить демозаказ'}</button></form>`)
 $('#delivery').value=delivery;$('#method').value=pay
 $('#delivery').onchange=e=>{delivery=e.target.value;checkout()}
 $('#method').onchange=e=>{pay=e.target.value;checkout()}
 $('#checkout').onsubmit=e=>{e.preventDefault();pay==='sbp'?open('pay'):finish()}
}
function payment(){
 layout('СБП · демооплата',`<div class="empty">${ico('ShoppingBag')}<h3>VÉLUNE · ${rub(calc().total)}</h3><p>Имитация подтверждения платежа в банке. Ничего сканировать не нужно. Деньги не списываются.</p>
 ${btn('finish','Подтвердить демооплату','','cta')}${btn('back','Вернуться к оформлению','','secondary')}</div>`)
}
function finish(){
 if(!inCart().length||!['pay','checkout'].includes(screen?.name))return
 const id=String(Date.now()).slice(-7),items=inCart().map(p=>({name:p.name,qty:db.cart[p.id],price:p.price}))
 const before=structuredClone(db)
 db.orders.unshift({id,items,date:new Date().toLocaleString('ru-RU'),delivery,pay,...calc(),status:'Новый'})
 inCart().forEach(p=>p.stock-=db.cart[p.id])
 db.cart={};db.promo=false
 if(!save()){db=before;return}
 refresh();trail=[];open('done',id,true)
}

function quiz(name,id){
 const choice=(action,a)=>a.map(([k,t])=>btn(action,t+ico('ChevronRight'),k,'choice')).join('')
 if(name==='quiz')return layout('Подбор ухода',`<div class="photo"><img src="img/cream.webp" alt="" style="height:150px;object-fit:cover"></div><small>Вопрос 1 из 2</small><h3>Какие текстуры вам ближе?</h3>${choice('texture',[['air','Невесомые, как вода'],['velvet','Нежные и кремовые'],['glow','Масляные, с сиянием']])}`)
 if(name==='time')return layout('Подбор ухода',`<small>Вопрос 2 из 2</small><h3>Сколько времени на уход?</h3>${choice('kit',[['2','Пара минут · два средства'],['3','Пять минут · три шага'],['4','Вечер для себя · четыре шага']])}`)
 const order={air:['mist','rose','silk','foam'],velvet:['foam','silk','rose','mask'],glow:['silk','oil','rose','foam']}[answer]
 const rank=['foam','mask','mist','rose','silk','oil']
 const kit=order.map(get).filter(p=>p&&!p.hidden&&p.stock).slice(0,+id).sort((a,b)=>rank.indexOf(a.id)-rank.indexOf(b.id))
 if(!kit.length)return layout('Подбор ухода',empty('Flower2','Набор закончился','Посмотрите другие средства в каталоге.'))
 const total=kit.reduce((s,p)=>s+p.price,0)
 layout('Ваш ритуал',`<p>${kit.length<+id?'В наличии только часть набора. ':''}Средства в порядке применения. Нажмите на название, чтобы узнать больше.</p>${kit.map((p,i)=>line(p,'<small>Шаг '+(i+1)+'</small>','<small>'+esc(p.kind)+'</small>')).join('')}
 ${btn('bundle','Весь набор · '+rub(total),kit.map(p=>p.id).join(','),'cta')}${btn('quiz','Пройти заново','','secondary')}`)
}
const tabs=active=>`<div class="tabs">${btn('manage','Товары · '+db.items.length,'',active?'':'active')}${btn('orders','Заказы · '+db.orders.length,'',active?'active':'')}</div>`
function manage(){
 layout('Управление',`<div class="note">Демо для владельца магазина. Каталог и заказы сохраняются только в вашем браузере.</div>
 ${tabs(false)}${btn('edit',ico('Plus')+'Добавить товар','','cta')}
 ${db.items.map(p=>line(p,btn('hide',ico(p.hidden?'Eye':'EyeOff'),p.id,'icon',p.hidden?'Показать в каталоге':'Скрыть из каталога')+btn('edit',ico('Pencil'),p.id,'icon','Изменить '+p.name)+btn('remove',ico('Trash2'),p.id,'icon','Удалить '+p.name),'<small>'+(p.hidden?'Скрыт · ':'')+p.stock+' шт.</small>',true)).join('')}
 ${btn('catalog','Открыть витрину','','secondary')}${btn('reset','Восстановить исходную коллекцию','','link')}`)
}
function historyView(admin){
 layout(admin?'Управление':'Мои заказы',`<div class="note">Здесь видны только тестовые заказы из этого браузера.</div>${admin?tabs(true):''}${db.orders.map(o=>`<details><summary>№ ${o.id} · ${rub(o.total)} · ${esc(o.status)}</summary>
 <small>${esc(o.date)} · ${o.delivery==='courier'?'Курьер':'Самовывоз'} · ${o.pay==='sbp'?'СБП, демо':'При получении'}</small>
 ${o.items.map(l=>`<p>${esc(l.name)} × ${l.qty} · ${rub(l.price*l.qty)}</p>`).join('')}
 <p>Скидка ${rub(o.discount)} · Доставка ${rub(o.shipping)}</p>
 ${admin&&o.status!=='Выдан'?btn('advance',o.status==='Новый'?'Отметить собранным':'Отметить выданным',o.id,'secondary'):''}</details>`).join('')||empty('Package','Заказов пока нет','После пробной покупки здесь появится состав заказа и его статус.')}`)
}
function editor(id){
 const p=get(id)||{stock:10,size:'50 мл',photo:'img/cream.webp'}
 draftPhoto=p.photo;uploading=false
 const input=(title,k,len,ph='',type='text')=>`<label>${title}<input required name="${k}" type="${type}" ${type==='number'?'min="'+(k==='stock'?0:1)+'" max="999999" step="1"':'maxlength="'+len+'"'} placeholder="${ph}" value="${esc(p[k])}"></label>`
 layout(id?'Изменить товар':'Добавить товар',`<form id="editor">
 <div class="row"><img id="preview" class="thumb" alt="Фото товара" src="${esc(p.photo)}"><label>Фото товара<input type="file" accept="image/jpeg,image/png,image/webp" id="upload"></label></div>
 <small>JPG, PNG или WebP до 10 МБ. Без фото останется пример.</small>
 ${input('Название','name',42,'Например, Velvet Milk')}
 ${input('Краткое описание','kind',62,'Молочко для лица')}
 <div class="row"><label>Категория<select name="cat">${cats.map(c=>`<option ${p.cat===c?'selected':''}>${c}</option>`).join('')}</select></label>${input('Объём','size',15)}</div>
 <div class="row">${input('Цена, ₽','price',6,'1990','number')}${input('Остаток, шт.','stock',6,'10','number')}</div>
 <label>Метка<select name="badge">${['','Новинка','Хит'].map(c=>`<option value="${c}" ${c===p.badge?'selected':''}>${c||'Без метки'}</option>`).join('')}</select></label>
 ${[['О товаре','desc'],['Ключевые компоненты','ingredients'],['Как использовать','use']].map(([t,k])=>`<label>${t}<textarea name="${k}" maxlength="650" rows="2">${esc(p[k])}</textarea></label>`).join('')}
 <label><input type="checkbox" name="hidden" ${p.hidden?'checked':''}>Скрыть с витрины</label>
 <button class="cta" id="saveItem">Сохранить товар</button></form>`)
 const form=$('#editor')
 $('#upload').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 const submit=form.querySelector('#saveItem');uploading=true;submit.disabled=true
 try{
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10485760)throw Error()
 const bitmap=await createImageBitmap(file)
 const c=document.createElement('canvas'),scale=Math.min(1,840/Math.max(bitmap.width,bitmap.height))
 c.width=Math.max(1,Math.round(bitmap.width*scale));c.height=Math.max(1,Math.round(bitmap.height*scale))
 c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
 if(!form.isConnected)return
 draftPhoto=c.toDataURL('image/webp',.85);$('#preview').src=draftPhoto
 }catch{e.target.value='';notify('Не удалось загрузить фото. Выберите JPG, PNG или WebP до 10 МБ.')}
 finally{if(form.isConnected){uploading=false;submit.disabled=false}}
 }
 form.onsubmit=e=>{
 e.preventDefault();if(uploading)return
 const fields=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
 if(!fields.name||!fields.kind||!fields.size)return notify('Заполните название, описание и объём')
 const item={...fields,id:id||'v'+Date.now(),price:Number(fields.price),stock:Number(fields.stock),photo:draftPhoto,hidden:!!fields.hidden}
 const prev=structuredClone(db)
 if(id)db.items[db.items.indexOf(p)]=item
 else db.items.unshift(item)
 cleanCart()
 if(!save()){db=prev;return}
 filter='Все';sort.value='all';refresh();back();notify('Товар сохранён'+(item.hidden?' и скрыт':' на витрине'))
 }
}
function cleanCart(){
 for(const id of Object.keys(db.cart)){
 const p=get(id)
 if(!p||p.hidden||!p.stock)delete db.cart[id]
 else db.cart[id]=Math.min(p.stock,db.cart[id])
 }
 if(!inCart().length)db.promo=false
 db.liked=db.liked.filter(id=>get(id))
}
function redraw(){const pos=panel.scrollTop;draw();panel.scrollTop=pos}
function update(){save();refresh();if(panel.open)redraw()}
sort.onchange=refresh
panel.addEventListener('cancel',e=>{e.preventDefault();closePanel()})
document.addEventListener('click',e=>{
 if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)return closePanel()
 const target=e.target.closest('[data-act]')
 if(!target)return
 const {act,id=''}=target.dataset,p=get(id)
 if(act==='close')return closePanel()
 if(act==='back')return back()
 if(act==='catalog'){closePanel();sort.value='all';filter='Все';refresh();$('#catalog').scrollIntoView();return}
 if(act==='filter'){const pos=document.querySelector('#filters').scrollLeft;filter=id;refresh();document.querySelector('#filters').scrollLeft=pos;return}
 if(act==='love'){
 db.liked=liked(p)?db.liked.filter(i=>i!==id):[...db.liked,id]
 if(screen?.name==='detail'){
 save();refresh();$('.photo .love').outerHTML=love(p)
 }else update()
 notify(liked(p)?'Сохранено в избранном':'Удалено из избранного');return
 }
 if(act==='search')query=''
 if(act==='add'||act==='bundle'){
 const list=id.split(',').map(get)
 if(!list.every(canAdd))return notify('Недостаточно товара. Проверьте корзину.')
 list.forEach(item=>db.cart[item.id]=(db.cart[item.id]||0)+1)
 save();refresh();open('bag');return
 }
 if(['dec','inc','drop'].includes(act)){
 if(act==='inc'&&!canAdd(p))return notify('В корзине весь доступный остаток')
 db.cart[id]+=act==='dec'?-1:1
 if(act==='drop'||db.cart[id]<1)delete db.cart[id]
 cleanCart();return update()
 }
 if(act==='texture'){answer=id;return open('time')}
 if(act==='finish')return finish()
 if(act==='hide'){p.hidden=!p.hidden;cleanCart();update();return notify(p.hidden?'Товар скрыт':'Товар снова на витрине')}
 if(act==='delete'||act==='restore'){
 if(act==='delete')db.items=db.items.filter(i=>i.id!==id)
 else db={...init(),orders:db.orders}
 cleanCart();save();refresh();back();return notify(act==='delete'?'Товар удалён':'Коллекция восстановлена')
 }
 if(act==='advance'){
 const o=db.orders.find(o=>o.id===id)
 o.status=o.status==='Новый'?'Собран':'Выдан'
 save();redraw();return notify('Статус заказа обновлён')
 }
 if(['manage','orders'].includes(act))return open(act,id,['manage','orders'].includes(screen?.name))
 open(act,id)
})
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const scene=$('.scene'),hero=$('.hero')
 hero.onpointermove=e=>{
 if(e.pointerType!=='mouse')return
 const r=hero.getBoundingClientRect()
 scene.style.setProperty('--x',((e.clientX-r.left)/r.width-.5)*10+'px')
 scene.style.setProperty('--y',((e.clientY-r.top)/r.height-.5)*5+'px')
 }
 hero.onpointerleave=()=>scene.removeAttribute('style')
 $('#products').onpointermove=e=>{
 const card=e.target.closest('.photo')
 if(!card||e.pointerType!=='mouse')return
 const r=card.getBoundingClientRect()
 card.style.setProperty('--dx',((e.clientX-r.left)/r.width-.5)*10+'px')
 card.style.setProperty('--dy',((e.clientY-r.top)/r.height-.5)*10+'px')
 }
}
refresh()
// Quick links for a guided demonstration. Contents stay in this browser.
function demoLink(){
 const route=location.hash.slice(1)
 if(route==='manage'||route==='quiz'){
 if(panel.open)closePanel()
 open(route)
 history.replaceState(null,'',location.pathname+location.search)
 }
}
window.addEventListener('hashchange',demoLink)
demoLink()
