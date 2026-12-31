const {chromium,webkit,devices}=require('playwright')
const fs=require('node:fs'),assert=require('node:assert')
process.chdir(__dirname)
const configs=[
 {type:chromium,id:'desktop',settings:{viewport:{width:1440,height:810}}},
 {type:chromium,id:'android',settings:devices['Pixel 7']},
 {type:webkit,id:'iphone',settings:devices['iPhone 14']},
 {type:chromium,id:'compact',settings:{...devices['iPhone SE'],viewport:{width:320,height:568}}},
 {type:chromium,id:'tablet',settings:{...devices['iPad Mini'],viewport:{width:768,height:1024}}},
 {type:chromium,id:'ios-chrome',settings:devices['iPhone 14']},
 {type:chromium,id:'wide',settings:{viewport:{width:1920,height:900}}}
]
let log=[]
const base='http://127.0.0.1:4173/'
async function test({type,id,settings}){
 const browser=await type.launch(type===chromium?{channel:'chrome',headless:true,args:['--disable-background-networking','--disk-cache-size=1','--no-first-run']}:{headless:true})
 const r={id,engine:type.name(),browser:browser.version(),issues:[],passed:[]}
 log.push(r)
 try{
 const p=await browser.newPage({...settings,locale:'ru-RU'})
 p.setDefaultTimeout(5200)
 p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')r.issues.push(m.type()+' '+m.text().slice(0,200))})
 p.on('pageerror',m=>r.issues.push(m.message))
 await p.goto(base)
 const click=async selector=>settings.hasTouch?p.tap(selector):p.click(selector)
 const screen=async name=>p.screenshot({path:'qa/'+id+'_'+name+'.png',scale:'css'})
 const check=async (expr,desc)=>{await p.waitForFunction(expr);r.passed.push(desc)}
 r.size=await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio])
 console.log(id,r.size)
 await check(()=>window.monsterReady,'WebGL / ready')
 await screen('home')
 const caption=async()=>await p.locator('h1').innerText()
 await click('#next')
 await check(()=>document.querySelector('h1').textContent==='Mango Loco','next')
 await click('#prev')
 await check(()=>document.querySelector('h1').textContent==='Ultra White','prev')
 for(let i=0;i<5;i++){
  await click('.sample:nth-child('+(i+1)+')')
  await p.waitForTimeout(100)
  const bounds=await p.evaluate(()=>{
   const box=q=>document.querySelector(q).getBoundingClientRect()
   return {name:document.querySelector('h1').textContent,width:document.documentElement.scrollWidth,
    gap:box('.pick').left-box('h1').right,diff:document.querySelector('h1').scrollWidth-box('h1').width,over:box('#hero-text').right-innerWidth}
  })
  if(bounds.width>r.size[0]+1||(bounds.gap>=0&&bounds.diff>bounds.gap+5))r.issues.push(bounds)
 }
 r.passed.push('5 samples')
 await click('#dew');await click('#light')
 await check(()=>document.querySelector('#dew').getAttribute('aria-checked')==='true'&&document.querySelector('#light').getAttribute('aria-checked')==='false','wet / light')
 await click('#light')
 await p.waitForTimeout(510)
 const b=await p.locator('#orbit').boundingBox()
 const before=await p.locator('#orbit').getAttribute('aria-valuenow')
 if(settings.hasTouch&&type===chromium){
  const cdp=await p.context().newCDPSession(p)
  for(let i=0;i<8;i++)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:b.x+b.width*.5+i*14,y:b.y+b.height*.53}]})
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }else{
 await p.mouse.move(b.x+b.width*.5,b.y+b.height*.51)
 await p.mouse.down();await p.mouse.move(b.x+b.width*1.14,b.y+b.height*.52,{steps:10});await p.mouse.up()
 }
 await p.waitForTimeout(100)
 assert.notEqual(before,await p.locator('#orbit').getAttribute('aria-valuenow'))
 r.passed.push('rotation')
 await click('.view3d')
 await check(()=>document.body.classList.contains('view'),'3D viewer')
 await click('#view-next')
 await screen('3d')
 await click('#close')
 await check(()=>!document.body.classList.contains('view'),'close')
 await click('.pick')
 await p.waitForTimeout(1160)
 await screen('rack')
 await click('.card:nth-child(2)')
 await check(()=>document.querySelector('.card:nth-child(2)').getAttribute('aria-pressed')==='true','product card')
 await click('.picked a')
 await p.waitForTimeout(1200)
 await screen('about')
 await check(()=>document.querySelector('#sugar').textContent==='0'&&document.querySelector('#visit').href.endsWith('zero-sugar-ultra/'),'about / product URL')
 await click('.detail-links button')
 await click('#close')
 await p.evaluate(()=>window.scrollTo(0,0))
 await p.waitForTimeout(130)
 if(await p.locator('#menu').isVisible()){await click('#menu');r.passed.push('mobile menu')}
 await click('nav a[href="#comparison"]')
 await p.waitForTimeout(1200)
 await screen('compare')
 await click('tbody tr:nth-child(3) button')
 await p.waitForTimeout(1100)
 await check(()=>document.querySelector('#sugar').textContent==='56','comparison')
 await p.evaluate(()=>window.scrollTo(0,0))
 await p.waitForTimeout(120)
 await p.keyboard.press('ArrowRight')
 await check(()=>document.querySelector('h1').textContent==='Pipeline Punch','keyboard')
 if(id==='desktop'){
  await p.goto(base+'?demo=1')
  await p.waitForFunction(()=>window.monsterReady)
  const res=await p.evaluate(async()=>{
    let a=[],t0=performance.now(),last=t0
    await new Promise(resolve=>requestAnimationFrame(function f(t){if(t-last>1)a.push(t-last);last=t;if(t>t0+5500)resolve();else requestAnimationFrame(f)}))
    const mean=a.reduce((s,n)=>s+n,0)/a.length
    return {rafPerSecond:1000/mean,p95:a.sort((x,y)=>x-y)[Math.floor(a.length*.95)],frames:a.length}
  })
  r.animation=res
 }
 console.log(id,'ok',r.issues,r.animation||'')
 } catch(e){r.failure=e.message.slice(0,450);console.log(id,r.failure,r.issues)}finally{if(r.issues.length||r.failure)process.exitCode=1;await browser.close()}
}
;(async()=>{fs.mkdirSync('qa',{recursive:true})
for(const x of configs)if(process.argv.length===2||process.argv.includes(x.id)){
 await test(x)
 fs.writeFileSync('qa/'+x.id+'.json',JSON.stringify(log.at(-1),null,2))
}
})().catch(e=>{console.error(e);process.exitCode=1})
