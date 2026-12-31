import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const file=name=>readFileSync('src/'+name,'utf8')
const result=await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',legalComments:'inline'})
let html=file('template.html')
 .replace('/*STYLE*/',()=>file('style.css')+'\n'+file('mobile.css'))
 .replace('/*JS*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
 .replace(/@@([\w.-]+)@@/g,(_,name)=>{
   const type=name.endsWith('woff2')?'font/woff2':name.endsWith('png')?'image/png':'image/webp'
   return 'data:'+type+';base64,'+readFileSync('assets/'+name).toString('base64')
 })
writeFileSync('index.html',html)
console.log('index.html',Buffer.byteLength(html),'bytes')
