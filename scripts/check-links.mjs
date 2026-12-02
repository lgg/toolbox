import {tools} from '../src/i18n.js';
import {pathToFileURL} from 'node:url';
// Only fixed public directory metadata is checked. No user-supplied data is read.
export async function checkLink(input,{fetcher=fetch,maxRedirects=5}={}){
 let url=new URL(input);const allowed=new Set(['lgg.github.io','github.com']);
 for(let i=0;i<=maxRedirects;i++){
  if(url.protocol!=='https:'||!allowed.has(url.hostname)||url.username||url.password||url.port)throw new Error('Unapproved redirect: '+url.href);
  const response=await fetcher(url.href,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'User-Agent':'Toolbox link verification'}});
  await response.body?.cancel();
  if(response.status>=300&&response.status<400){const location=response.headers.get('location');if(!location)throw new Error('Redirect missing Location');url=new URL(location,url);continue}
  if(!response.ok)throw new Error(`HTTP ${response.status}: ${url.href}`);
  return url.href;
 }
 throw new Error('Too many redirects: '+input);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const links=[...tools.filter(x=>x[5]).flatMap(x=>[x[0],x[5]]),'https://lgg.github.io/plain-text-to-bookmarks/docs/'];let failed=false;
 for(const link of links){try{console.log('OK',link,'→',await checkLink(link))}catch(error){failed=true;console.error('FAIL',link,error.message)}}
 if(failed)process.exitCode=1;
}
