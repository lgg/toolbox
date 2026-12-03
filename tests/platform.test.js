import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,cp,rm,readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {checkLink} from '../scripts/check-links.mjs';
import {tools} from '../src/i18n.js';

const source=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
async function preferences({dark=false,language='en-US',initial={},blocked=false,legacy=false}={}){
 const store=new Map(Object.entries(initial)),root={dataset:{},lang:''},events={},media={matches:dark},notifications=[];
 const listen=(name,cb)=>{events[name]=cb};if(legacy)media.addListener=cb=>listen('media',cb);else media.addEventListener=(_,cb)=>listen('media',cb);
 const context={document:{documentElement:root},window:{},navigator:{language},matchMedia:()=>media,localStorage:{getItem:k=>{if(blocked)throw Error();return store.get(k)??null},setItem:(k,v)=>{if(blocked)throw Error();store.set(k,v)},removeItem:k=>{if(blocked)throw Error();store.delete(k)}},addEventListener:listen,dispatchEvent:e=>notifications.push(e.type),Event};
 runInNewContext(await source('src/preferences.js'),context);return {root,store,events,media,notifications,...context.window.toolboxPreferences};
}
for(const [dark,language,theme,lang] of [[false,'en-US','light','en'],[true,'ru-RU','dark','ru'],[true,'RU-ru','dark','ru'],[false,'de-DE','light','en']])test(`initial preference ${dark} ${language}`,async()=>{const p=await preferences({dark,language});assert.equal(p.root.dataset.theme,theme);assert.equal(p.root.lang,lang)});
test('system changes until explicit override, reset restores automatic',async()=>{const p=await preferences();p.media.matches=true;p.events.media();assert.equal(p.root.dataset.theme,'dark');p.storage.set('theme','light');p.apply();assert.equal(p.root.dataset.theme,'light');p.events.media();assert.equal(p.root.dataset.theme,'light');p.storage.remove('theme');p.apply();assert.equal(p.root.dataset.theme,'dark')});
test('storage and BFCache restoration are namespaced',async()=>{const p=await preferences({initial:{'other:theme':'dark','toolbox:lang':'ru'}});assert.equal(p.root.lang,'ru');assert.equal(p.root.dataset.theme,'light');const n=p.notifications.length;p.events.storage({key:'other:theme'});assert.equal(p.notifications.length,n);p.store.set('toolbox:theme','dark');p.events.storage({key:'toolbox:theme'});assert.equal(p.root.dataset.theme,'dark');p.store.set('toolbox:lang','en');p.events.pageshow();assert.equal(p.root.lang,'en');p.storage.remove('theme');assert.equal(p.store.get('other:theme'),'dark')});
test('blocked localStorage still permits temporary explicit choices',async()=>{const p=await preferences({dark:true,blocked:true,legacy:true});p.storage.set('theme','light');p.storage.set('lang','ru');p.apply();assert.equal(p.root.dataset.theme,'light');assert.equal(p.root.lang,'ru');p.storage.remove('theme');p.apply();assert.equal(p.root.dataset.theme,'dark');assert.equal(p.store.size,0)});

async function worker(scope='https://example.test/toolbox/'){
 const events={},keys=[],deleted=[],fetched=[],added=[],cached=new Map();let claimed=false;const prefix='toolbox-shell-'+encodeURIComponent(scope)+'-';
 const caches={open:async name=>({addAll:async files=>{keys.push(name);added.push(...files)},match:async request=>cached.get(request.url)}),keys:async()=>keys,delete:async key=>{deleted.push(key);return true}};
 const self={registration:{scope},clients:{claim:async()=>{claimed=true}},addEventListener:(name,fn)=>{events[name]=fn}};
 const body=(await source('src/sw-template.js')).replace('CACHE_VERSION','new').replace('PRECACHE_FILES',JSON.stringify(['./','./navigation/','./src/app.js']));
 runInNewContext(body,{self,caches,URL,fetch:async r=>{fetched.push(r.url);return 'network'}});
 const life=async name=>{let result;events[name]({waitUntil:p=>{result=p}});await result};
 const request=async(url,method='GET')=>{let result;events.fetch({request:{url,method},respondWith:p=>{result=p}});return result===undefined?undefined:await result};
 return {life,request,keys,deleted,fetched,added,cached,prefix,claimed:()=>claimed};
}
test('service worker installs only allowlisted shell',async()=>{const w=await worker();await w.life('install');assert.deepEqual(w.added,['./','./navigation/','./src/app.js']);assert.deepEqual(w.keys,[w.prefix+'new'])});
test('service worker activation does not delete other project caches',async()=>{const w=await worker();w.keys.push(w.prefix+'old',w.prefix+'new','toolbox-shell-'+encodeURIComponent('https://example.test/other/')+'-old','other-app');await w.life('activate');assert.deepEqual(w.deleted,[w.prefix+'old']);assert.ok(w.claimed())});
test('service worker never handles private query, other project, external or POST',async()=>{const w=await worker();for(const url of ['https://example.test/toolbox/navigation/?secret=example','https://example.test/other/','https://external.test/toolbox/','https://example.test/toolbox/user-data'])assert.equal(await w.request(url),undefined);assert.equal(await w.request('https://example.test/toolbox/','POST'),undefined);assert.equal(w.fetched.length,0)});
test('service worker serves cached pages and falls back only for shell URLs',async()=>{const w=await worker();const url='https://example.test/toolbox/navigation/';w.cached.set(url,'cached');assert.equal(await w.request(url),'cached');assert.equal(await w.request('https://example.test/toolbox/src/app.js'),'network');assert.deepEqual(w.fetched,['https://example.test/toolbox/src/app.js'])});

test('checked-in site is complete and maintenance is deterministic',async()=>{const {syncStatic,publicFiles,pages}=await import('../scripts/prepare-static.mjs');const root=fileURLToPath(new URL('..',import.meta.url));const dir=await mkdtemp(join(tmpdir(),'toolbox-static-'));try{
 const version=await syncStatic({root,check:true});assert.match(version,/^[a-f0-9]{16}$/);
 for(const file of [...publicFiles,'sw.js','.nojekyll','src/sw-template.js']){const path=join(dir,file);await (await import('node:fs/promises')).mkdir((await import('node:path')).dirname(path),{recursive:true});await cp(join(root,file),path)}
 for(const page of pages){const html=await readFile(join(dir,page,'index.html'),'utf8');assert.ok(html.includes('data-page="'+page+'"'));for(const ref of ['../src/preferences.js','../src/app.js','../assets/style.css','../manifest.webmanifest','href="../"'])assert.ok(html.includes(ref));assert.ok(html.includes("object-src 'none'"))}
 const manifest=JSON.parse(await readFile(join(dir,'manifest.webmanifest'),'utf8'));assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./');for(const icon of manifest.icons){const data=await readFile(join(dir,icon.src));assert.equal(data.readUInt32BE(16),Number(icon.sizes.split('x')[0]));assert.equal(data.readUInt32BE(20),Number(icon.sizes.split('x')[1]))}
 assert.equal(await syncStatic({root:dir,check:true}),version);
 await rm(join(dir,'hash','index.html'));await assert.rejects(syncStatic({root:dir,check:true}),/Stale checked-in static files/);assert.equal(await syncStatic({root:dir}),version);assert.equal(await syncStatic({root:dir,check:true}),version);
 await (await import('node:fs/promises')).appendFile(join(dir,'assets/style.css'),'\n/* fixture */\n');await assert.rejects(syncStatic({root:dir,check:true}),/sw.js/);assert.notEqual(await syncStatic({root:dir}),version);
 }finally{await rm(dir,{recursive:true,force:true})}});
test('directory metadata has bilingual unique entries and canonical fixed links',()=>{assert.equal(new Set(tools.map(x=>x[0])).size,tools.length);assert.ok(tools.every(x=>x.slice(1,5).every(v=>typeof v==='string'&&v.trim())));const external=tools.filter(x=>x[5]);assert.deepEqual(external.map(x=>x[0]),['https://lgg.github.io/days-of-your-life/','https://lgg.github.io/plain-text-to-bookmarks/']);for(const x of external)assert.ok(x[5].startsWith('https://github.com/lgg/'))});
test('manual link verification accepts only approved HTTPS redirects',async()=>{let calls=[];const fake=async url=>{calls.push(url);return new Response(null,calls.length===1?{status:302,headers:{location:'./docs/'}}:{status:200})};assert.equal(await checkLink('https://lgg.github.io/plain-text-to-bookmarks/',{fetcher:fake}),'https://lgg.github.io/plain-text-to-bookmarks/docs/');assert.equal(calls.length,2);await assert.rejects(checkLink('https://lgg.github.io/toolbox/',{fetcher:async()=>new Response(null,{status:302,headers:{location:'https://example.test/'}})}),/Unapproved/);await assert.rejects(checkLink('https://lgg.github.io/toolbox/',{fetcher:async()=>new Response(null,{status:404})}),/HTTP 404/)});
