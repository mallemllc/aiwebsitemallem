// Local preview serves only the files produced by the build.
import {createServer} from 'node:http'
import {readFileSync, statSync} from 'node:fs'
import {extname,join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const dir=fileURLToPath(new URL('./dist/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.csv':'text/csv; charset=utf-8'}
const port=Number(process.env.PORT||8080)
function redirect(res,status,location){
  res.writeHead(status,{Location:location})
  res.end()
}
createServer((req,res)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
  try{
    const url=new URL(req.url,'http://localhost')
    const path=decodeURIComponent(url.pathname)
    if(['/home','/home/'].includes(path))return redirect(res,301,'/'+url.search)
    let file=resolve(dir,'.'+path)
    if(file!==resolve(dir)&&!file.startsWith(resolve(dir)+sep))throw Error()
    if(statSync(file).isDirectory()){
      if(!url.pathname.endsWith('/'))return redirect(res,308,'/'+url.pathname.replace(/^\/+/,'')+'/'+url.search)
      file=join(file,'index.html')
    }
    const type=types[extname(file)]
    if(!type)throw Error()
    const bytes=readFileSync(file)
    res.setHeader('Content-Type',type)
    res.setHeader('X-Content-Type-Options','nosniff')
    if(type.startsWith('text/csv'))res.setHeader('Content-Disposition','attachment; filename="life-sciences-sample.csv"')
    res.end(bytes)
  }catch{
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'})
    res.end(readFileSync(join(dir,'404.html')))
  }
}).listen(port,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:'+port+'/'))
