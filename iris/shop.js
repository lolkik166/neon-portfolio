const goods={pulse:149,ronin:249,flux:199,iris:299}
const key='iris-shop-v1',db=JSON.parse(localStorage.getItem(key)||'{"guest":[],"people":{}}')
let id=sessionStorage.getItem(key)||'',user=db.people[id]
const cart=()=>user?user.cart:db.guest
const own=n=>user?.orders.some(o=>o.items.includes(n))
const total=items=>items.reduce((a,n)=>a+goods[n],0)
const link=n=>'<a href="'+n+'.jpg" download="IRIS-'+n+'-4K.jpg">Скачать ↓</a>'
function render(){
 localStorage.setItem(key,JSON.stringify(db))
 $('#account').textContent=user?'Профиль':'Вход'
 $('#bag').textContent='Корзина · '+cart().length
 $('#catalog').innerHTML=Object.keys(goods).map(n=>'<article class="card"><button data-view="'+n+'"><img src="'+n+'.webp" alt="Посмотреть '+n+'"></button><button class="buy" data-add="'+n+'"><strong>'+n.toUpperCase()+'</strong><b>'+(own(n)?'Открыть':cart().includes(n)?'В корзине ✓':goods[n]+' ₽ ＋')+'</b></button></article>').join('')
 $('#checkout').innerHTML=cart().length?'К оформлению · '+total(cart())+' ₽ <span>→</span>':user?'Мои покупки <span>↗</span>':'Регистрация <span>↗</span>'
}
function panel(tag,title,body){
 show('<small>IRIS / '+tag+'</small><h2>'+title+'</h2>'+body)
 dialog.scrollTop=0
}
function preview(n){
 panel('3840 × 2160 · JPG',n.toUpperCase(),'<img class="preview" src="'+n+'.webp" alt="'+n+'">'+(own(n)?'<div class="line">'+link(n)+'</div>':'<button class="solid" data-add="'+n+'">'+(cart().includes(n)?'К корзине':'В корзину · '+goods[n]+' ₽')+' →</button>'))
}
function basket(){
 panel('МАГАЗИН','Корзина',cart().length?cart().map(n=>'<div class="line"><img src="'+n+'.webp" alt=""><strong>'+n.toUpperCase()+'</strong><span>'+goods[n]+' ₽</span><button data-remove="'+n+'">Убрать</button></div>').join('')+'<p>Обои 4K · JPG · Одна копия каждого арта</p><button class="solid" id="pay">Оформить · '+total(cart())+' ₽ →</button>':'<p>Здесь пока пусто. Добавь обои из коллекции.</p><button class="solid" id="browse">В каталог →</button>')
 if($('#pay'))$('#pay').onclick=()=>user?pay():auth(false,true)
 else $('#browse').onclick=()=>dialog.close()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button');if(!button)return
 const {add,view,remove}=button.dataset
 if(view)preview(view)
 if(remove){cart().splice(cart().indexOf(remove),1);render();basket()}
 if(add){
 if(own(add))return preview(add)
 if(cart().includes(add))return basket()
 cart().push(add);render()
 if(dialog.open)basket()
 }
})
async function digest(pin,salt){
 const enc=new TextEncoder(),material=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:210000,hash:'SHA-256'},material,256)
 return Array.from(new Uint8Array(bits)).join('-')
}
function auth(login=false,resume=false){
 show('<div class="orb"></div><small>IRIS ID / ДЕМО</small><h2>'+(login?'С возвращением':'Создать профиль')+'</h2><div class="tabs"><button id="reg">Регистрация</button><button id="login">Вход</button></div><form id="auth"><label>Никнейм<input id="nick" required minlength="3" maxlength="18" autocomplete="off" placeholder="Например, neon_01"></label><label>Тестовый PIN · 4–6 цифр<input required id="pin" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]{4,6}" maxlength="6" placeholder="••••"></label><p>Демопрофиль хранится только в этом браузере. Придумай отдельный PIN для теста.</p><div id="err" role="alert"></div><button class="solid">'+(login?'Войти':'Зарегистрироваться')+' →</button></form>')
 dialog.scrollTop=0
 $(login?'#login':'#reg').className='active'
 $('#reg').onclick=()=>auth(false,resume)
 $('#login').onclick=()=>auth(true,resume)
 $('#auth').onsubmit=async e=>{
 e.preventDefault()
 const form=e.target,nick=$('#nick').value.trim(),name='@'+nick.toLowerCase(),found=db.people[name],error=$('#err')
 if(!/^[а-яёa-z0-9_]{3,18}$/i.test(nick)){error.textContent='Нужно 3–18 букв, цифр или символов _';return}
 if(!login&&found){error.textContent='Ник уже занят. Выбери другой или войди.';return}
 const salt=found?.salt||crypto.randomUUID()
 form.querySelector('.solid').disabled=true
 const hash=await digest($('#pin').value,salt)
 if(!dialog.open||!form.isConnected)return
 if(login&&hash!==found?.hash){error.textContent='Проверь ник и PIN.';form.querySelector('.solid').disabled=false;return}
 id=name;user=db.people[id]=found||{nick,salt,hash,orders:[],cart:[]}
 user.cart=[...new Set([...user.cart,...db.guest])].filter(n=>!own(n))
 db.guest=[];sessionStorage.setItem(key,id);render()
 if(resume&&cart().length)pay()
 else profile()
 }
}
function profile(){
 if(!user)return auth()
 panel('ЛИЧНЫЙ КАБИНЕТ','@'+user.nick,'<p>Мои покупки · '+user.orders.length+'</p>'+(user.orders.map(o=>'<div class="line"><small>'+o.date+'</small><span>'+o.amount+' ₽ · Демо</span></div>'+(o.items.length?o.items.map(n=>'<div class="line"><img src="'+n+'.webp" alt=""><strong>'+n.toUpperCase()+'</strong>'+link(n)+'</div>').join(''):'<p>Поддержка автора</p>')).join('')||'<p>Здесь появятся заказы и ссылки на скачивание.</p>')+'<br><button id="continue" class="solid">'+(cart().length?'К корзине':'В каталог')+' →</button><button class="back" id="exit">Выйти из профиля</button>')
 $('#continue').onclick=()=>cart().length?basket():dialog.close()
 $('#exit').onclick=()=>{user=null;id='';sessionStorage.removeItem(key);render();dialog.close()}
}
function pay(tip=0){
 const items=tip?[]:[...cart()],amount=tip||total(items)
 panel('СБП / СИМУЛЯЦИЯ',amount+' ₽','<p>'+(tip?'Донат для lolkik166':items.join(' + ').toUpperCase()+' · 4K JPG')+'</p><p>Тестовая оплата. Банк не подключён, деньги не списываются.</p><button class="solid" id="confirm">Подтвердить демо →</button><button class="back" id="cancel">Отмена</button>')
 $('#cancel').onclick=()=>tip?dialog.close():basket()
 $('#confirm').onclick=()=>{
 if(user){user.orders.unshift({items,amount,date:new Date().toLocaleDateString('ru-RU')});if(!tip)user.cart=[];render()}
 panel('ДЕМО / УСПЕШНО',tip?'Спасибо!':'Заказ готов','<p>Тестовая сумма '+amount+' ₽. Деньги не переводились.</p>'+items.map(n=>'<div class="line"><strong>'+n.toUpperCase()+'</strong>'+link(n)+'</div>').join('')+'<br><button class="solid" id="done">Готово ✓</button>')
 $('#done').onclick=()=>dialog.close()
 }
}
$('#support').onclick=()=>{
 panel('ДОНАТ','Поддержать автора','<p>Демо СБП · Без списания денег</p>'+$('#tip').innerHTML)
 const sum=$('#sum'),choices=[...document.querySelectorAll('[data-value]')]
 sum.oninput=()=>choices.forEach(b=>b.classList.toggle('active',+sum.value===+b.dataset.value))
 choices.forEach(b=>b.onclick=()=>{sum.value=b.dataset.value;sum.oninput()})
 $('#donate').onsubmit=e=>{e.preventDefault();pay(+sum.value)}
}
$('#bag').onclick=basket
$('#account').onclick=profile
$('#checkout').onclick=()=>cart().length?basket():profile()
render()

