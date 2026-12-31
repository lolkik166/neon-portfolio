const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const outputRoot=path.join(__dirname,'run')
fs.mkdirSync(outputRoot,{recursive:true})
process.chdir(outputRoot)
const dir=process.argv[2]||'render'
fs.mkdirSync(dir,{recursive:true})
const ids=process.argv.slice(3).map(Number)
const frames=ids.length?ids:Array.from({length:1015},(_,i)=>i)
const out=path.resolve(__dirname,'../index.html')
const template='<!doctype html><meta charset="UTF-8"><style>*{margin:0;border:0}body{background:black;overflow:hidden}iframe{position:absolute;left:0;top:332px;width:512px;height:253px}</style><iframe src="'+pathToFileURL(out)+'?frame=0"></iframe>'
fs.writeFileSync('screen.html',template)
async function run(){
 const br=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--disk-cache-size=1','--no-first-run','--disable-lcd-text']})
 try{
 const errors=[]
 const p=await br.newPage({viewport:{width:512,height:908},deviceScaleFactor:2})
 p.on('console',m=>{if(['warning','error'].includes(m.type())) {errors.push(m.text());console.log(m.text().slice(0,250))}})
 p.on('pageerror',m=>{errors.push(m.message);console.error(m.message)})
 await p.goto(pathToFileURL(path.resolve('screen.html')).href)
 const app=p.frames()[1]
 await app.waitForFunction(()=>window.monsterReady,null,{timeout:10000})
 console.log(await app.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio]))
 const first=Date.now()
 for(const i of frames){
   await app.evaluate(f=>window.monsterFrame(f),i)
   await p.screenshot({path:dir+'/'+String(i).padStart(4,'0')+'.png',clip:{x:0,y:332,width:512,height:253},scale:'device'})
   if(i%100===0)console.log(i,(Date.now()-first)/1000)
 }
 console.log('captured',frames.length,'time',(Date.now()-first)/1000,'errors',errors.length)
 }finally{await br.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
