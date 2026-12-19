import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const arg=k=>process.argv.includes(k)?process.argv[process.argv.indexOf(k)+1]:null
const port=Number(arg('--port')||process.env.PORT||4173)
const host=arg('--host')||'127.0.0.1'
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff':'font/woff','.pdf':'application/pdf','.png':'image/png','.svg':'image/svg+xml','.xml':'application/xml','.txt':'text/plain'}
http.createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname.replace(/^\/decode-lab\//,'/').slice(1)||'index.html'
    if(!/^[a-zA-Z0-9_./-]+$/.test(path)||path.includes('..')||!mime[extname(path)])throw Error()
    const body=await readFile('dist/'+path)
    res.writeHead(200,{'Content-Type':mime[extname(path)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(body)
  }catch{res.writeHead(404);res.end('File not found')}
}).listen(port,host,()=>console.log('Decode Lab at http://'+host+':'+port+'/'))
