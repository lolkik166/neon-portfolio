import http from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.env.PORT||4173)
http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1')
 if(url.pathname!=='/'&&url.pathname!=='/index.html'){res.writeHead(404);res.end();return}
 try{
 const html=await readFile(new URL('index.html',import.meta.url))
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length,'Cache-Control':'no-store'})
 res.end(html)
 }catch{res.writeHead(503);res.end('Run npm run build.')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
