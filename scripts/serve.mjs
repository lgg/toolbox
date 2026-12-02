import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {publicFiles,pages} from './prepare-static.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const allowed=new Set([...publicFiles,'sw.js','.nojekyll']);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webmanifest':'application/manifest+json'};
createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
  const url=new URL(req.url,'http://localhost'),path=decodeURIComponent(url.pathname);
  if(path==='/toolbox'||pages.some(p=>path==='/toolbox/'+p)){res.writeHead(301,{Location:path+'/'+url.search});res.end();return}
  const relative=path.replace(/^\/toolbox(?=\/|$)/,'').replace(/^\//,'');
  const file=relative===''?'index.html':relative.endsWith('/')?relative+'index.html':relative;
  if(!allowed.has(file))throw Error('not found');
  const b=await readFile(join(root,file));res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:b);
 }catch{res.writeHead(404);res.end('Not found')}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/toolbox/'));
