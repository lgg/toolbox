import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

export const pages=['navigation','vpn','nfc','display','hash','encoders','json','date','qr','base64-image'];
export const publicFiles=[
 'index.html','manifest.webmanifest','assets/style.css','assets/icon.svg',
 'assets/flag-ru.svg','assets/flag-en.svg','assets/icon-192.png','assets/icon-512.png',
 'src/app.js','src/utility-ui.js','src/utility-core.js','src/qr-reader-worker.js','src/catalog-ui.js','src/messages.js','src/preferences.js','src/i18n.js','src/display.js','src/screen-info.js',
 'src/navigation.js','src/vpn.js','src/wireguard.js','src/ndef.js','src/nfc-session.js',
 'src/hash-core.js','src/hash-worker.js','src/vendor/sha256.js','src/vendor/sha512.js','src/vendor/md5.js',
 'src/vendor/sha2.js','src/vendor/qr.js','src/vendor/qrcode.mjs','src/vendor/yaml.mjs','src/vendor/jsqr.js',
 ...pages.map(p=>p+'/index.html')
];
export const precacheFiles=['./',...publicFiles.map(p=>'./'+p),...pages.map(p=>'./'+p+'/')];
export const renderPage=(template,page)=>template.replace('data-page="home"','data-page="'+page+'"').replaceAll('./assets/','../assets/').replaceAll('./src/','../src/').replace('./manifest.webmanifest','../manifest.webmanifest').replace('id="home" class="brand" href="./"','id="home" class="brand" href="../"').replace('id="catalog-back" class="catalog-back" href="./"','id="catalog-back" class="catalog-back" href="../"');
const blobSha=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
const rootDefault=fileURLToPath(new URL('../',import.meta.url));
export async function syncStatic({root=rootDefault,check=false}={}){
 const stale=[];
 const output=async(path,data)=>{
  let old;try{old=await readFile(join(root,path))}catch(e){if(e.code!=='ENOENT')throw e}
  if(old?.equals(data))return;
  if(check){stale.push(path);return}
  await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),data);
 };
 const template=await readFile(join(root,'index.html'),'utf8'),generated=new Map();
 for(const page of pages){const path=page+'/index.html';const data=Buffer.from(renderPage(template,page));generated.set(path,data);await output(path,data)}
 await output('.nojekyll',Buffer.alloc(0));
 const inventory=[];
 for(const path of publicFiles)inventory.push([path,blobSha(generated.get(path)??await readFile(join(root,path)))]);
 const swTemplate=await readFile(join(root,'src/sw-template.js'));
 inventory.push(['src/sw-template.js',blobSha(swTemplate)]);
 const version=createHash('sha256').update(JSON.stringify(inventory)).digest('hex').slice(0,16);
 const sw=swTemplate.toString('utf8').replace('CACHE_VERSION',version).replace('PRECACHE_FILES',JSON.stringify(precacheFiles));
 await output('sw.js',Buffer.from(sw));
 if(stale.length)throw Error('Stale checked-in static files: '+stale.join(', ')+'; run npm run sync:static');
 return version;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const check=process.argv.includes('--check');
 console.log((check?'Verified':'Updated')+' checked-in static site; cache '+await syncStatic({check}));
}
