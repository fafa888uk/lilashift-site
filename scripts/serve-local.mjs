import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { relative,resolve,sep,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const defaultRoot=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.webm':'video/webm','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8'};
export async function serve({root=defaultRoot,port=0,host='127.0.0.1'}={}){
 const server=createServer(async(req,res)=>{
  try{
   const path=decodeURIComponent(new URL(req.url,'http://loopback').pathname);
   if(!['HEAD','GET'].includes(req.method)||path.includes('\\')||path.split('/').some(x=>x.startsWith('.')))throw Error('excluded');
   let name=resolve(root,'.'+path), rel=relative(root,name).split(sep).join('/');
   if(rel==='..'||rel.startsWith('..'+sep)||!(rel.match(/^(assets|data|features|manual|index\.html|about|changelog|community|compatibility|tutorial|downloads|experience|guide|help|legal|ota|status|manifest\.webmanifest|robots\.txt|sitemap\.xml|404\.html|features\.json)([\\/]|$)/)||rel===''))throw Error('excluded');
   let info=await stat(name);
   if(info.isDirectory()){
    if(!path.endsWith('/')){res.writeHead(308,{Location:path+'/'});res.end();return;}
    name=resolve(name,'index.html');info=await stat(name);
   }
   if(!info.isFile())throw Error('excluded');
   const type=types[extname(name)]||'text/plain; charset=utf-8';
   const range=String(req.headers.range??'').match(/^bytes=(\d+)-(\d*)$/);
   if(range&&/^video\//.test(type)){
     const start=+range[1],end=Math.min(info.size-1,range[2]?+range[2]:info.size-1);
     if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+info.size});res.end();return;}
     res.writeHead(206,{'Content-Type':type,'Content-Range':'bytes '+start+'-'+end+'/'+info.size,'Content-Length':end-start+1,'Accept-Ranges':'bytes'});
     if(req.method==='HEAD'){res.end();return;}
     createReadStream(name,{start,end}).pipe(res);return;
   }
   res.writeHead(200,{'Content-Type':type,'Content-Length':info.size,'X-Content-Type-Options':'nosniff'});
   if(req.method==='HEAD'){res.end();return;}
   createReadStream(name).pipe(res);
  }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
 });
 await new Promise((ok,no)=>{server.once('error',no);server.listen(port,host,ok);});
 return {url:'http://'+host+':'+server.address().port+'/',close:()=>new Promise(ok=>server.close(ok))};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [, ,port,root,host]=process.argv;
 console.log((await serve({port:Number(port)||8080,root,host})).url);
}
