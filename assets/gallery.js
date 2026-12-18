const sequence=['iris','core','ronin','pulse','flux']
const details=['Выбор тарифа и демоподключение','Бронь компьютеров на схеме зала','Запись к мастеру на стрижку','Аренда зала для записи музыки','Индивидуальные уроки Blender']
$('#root').innerHTML=`<header><a class="brand" href="https://github.com/lolkik166"><svg viewBox="0 0 40 28" fill="currentColor"><path d="M0 26 11 2h8L8 26zm12 0L23 2h8L20 26zm12 0 8-17 7 17z"/></svg>LOLKIK166</a><a href="https://github.com/lolkik166/neon-portfolio" class="outline">GitHub ${I('ArrowUpRight',17)}</a></header>
<main class="showroom"><div class="intro"><div><div class="eyebrow"><i></i>Портфолио / 05</div><h1>Выбери проект<span>.</span></h1></div>
<p>Регистрация, покупка и запись <br>в деморежиме без списаний</p></div>
<div class="panels">${sequence.map((n,i)=>`<a class="tile ${n} enter" href="${n}/index.html" style="--delay:${i*.06}s"><img src="media/${n}0.webp" alt=""><div class="tiletop">0${i+1}<span>${I('ArrowUpRight')}</span></div>
<div class="tilebottom"><h2>${sites[n].name}</h2><div>${sites[n].type}</div><p>${details[i]}</p></div></a>`).join('')}</div></main>`
document.querySelectorAll('.tile').forEach(t=>t.addEventListener('pointermove',e=>{
 const r=t.getBoundingClientRect()
 t.style.setProperty('--dx',((e.clientX-r.left)/r.width-.5)*5+'%')
 t.style.setProperty('--dy',((e.clientY-r.top)/r.height-.5)*5+'%')
}))


