import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {catalogCard,toolIconKey,linkButton} from '../src/catalog-ui.js';
import {tools,directoryGroups} from '../src/i18n.js';
const base=new URL('https://example.test/toolbox/');
const node=(tag,attrs={},...children)=>({tag,attrs,children,setAttribute(k,v){this.attrs[k]=v},append(...nodes){this.children.push(...nodes)}});
const find=(root,predicate)=>[...(typeof root==='object'&&predicate(root)?[root]:[]),...(root?.children||[]).flatMap(c=>find(c,predicate))];
const cls=(n,name)=>n.attrs?.class?.split(' ').includes(name);
function mock(fn){const original=globalThis.document;globalThis.document={createElementNS:(ns,tag)=>{assert.equal(ns,'http://www.w3.org/2000/svg');return node(tag)}};try{return fn()}finally{if(original===undefined)delete globalThis.document;else globalThis.document=original}}
test('all tools have unique local icons with nonempty SVG paths',()=>mock(()=>{assert.equal(new Set(tools.map(t=>toolIconKey(t[0]))).size,tools.length);for(const tool of tools){const card=catalogCard(tool,{E:node,text:(en)=>en,base});const icons=find(card,n=>cls(n,'tool-icon'));assert.equal(icons.length,1);assert.equal(icons[0].attrs['aria-hidden'],'true');assert.ok(find(icons[0],n=>n.tag==='path').every(p=>p.attrs.d.length>0))}}));
for(const lang of ['en','ru'])test('catalog action buttons and safe links '+lang,()=>mock(()=>{const text=(en,ru)=>lang==='en'?en:ru;for(const tool of tools){const [id,en,ru,,,repo]=tool,card=catalogCard(tool,{E:node,text,base});assert.equal(find(card,n=>n.tag==='h3')[0].children[0],text(en,ru));const buttons=find(card,n=>n.tag==='a');assert.equal(buttons.length,repo?2:1);assert.ok(cls(buttons[0],'link-button--primary'));assert.equal(buttons[0].attrs.href,repo?id:new URL(id+'/',base).href);assert.ok(buttons[0].attrs['aria-label'].includes(text(en,ru)));if(repo){assert.equal(buttons[1].attrs.href,repo);assert.ok(cls(buttons[1],'link-button--secondary'));assert.equal(buttons[1].attrs.rel,'noopener noreferrer');assert.ok(buttons[1].attrs['aria-label'].includes('GitHub'))}}}));
test('native and web navigation action links retain intentional new-tab behavior',()=>mock(()=>{const a=linkButton(node,{href:'geo:55,37',label:'Open',external:true,newTab:true});assert.equal(a.attrs.href,'geo:55,37');assert.equal(a.attrs.target,'_blank');assert.equal(a.attrs.rel,'noopener noreferrer')}));
test('singleton filtered results use the same explicit tracks and narrow-screen width cap',async()=>{const css=await readFile(new URL('../assets/style.css',import.meta.url),'utf8');assert.match(css,/\.catalog-grid\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);assert.match(css,/\.catalog-grid\{grid-template-columns:minmax\(0,380px\);justify-content:start\}/);assert.equal(directoryGroups('NFC').flatMap(g=>g.items).length,1)});
test('header has an actual link to catalog and a local brand icon',async()=>{const html=await readFile(new URL('../index.html',import.meta.url),'utf8');assert.match(html,/<a id="catalog-back" class="catalog-back" href="\.\/"/);assert.match(html,/<span id="catalog-back-label">Catalog<\/span>/);assert.match(html,/<img src="\.\/assets\/icon.svg"/);const css=await readFile(new URL('../assets/style.css',import.meta.url),'utf8');assert.match(css,/body\[data-page=home\] #catalog-back\{display:none\}/)});

test('card actions are centered and dark primary buttons retain readable contrast',async()=>{
 const css=await readFile(new URL('../assets/style.css',import.meta.url),'utf8');
 assert.match(css,/\.card-links\{[^}]*justify-content:center/);
 assert.match(css,/:root\{--hover:#edf0f5;--button-primary:#2459c4;--button-primary-text:#fff\}/);
 const dark=css.match(/:root\[data-theme=dark\]\{--hover:[^}]+\}/)[0];
 const get=key=>dark.match(new RegExp('--'+key+':#([a-f0-9]{6})'))[1];
 const lum=hex=>hex.match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
 const contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 const bg=lum(get('button-primary')),fg=lum(get('button-primary-text')),hover=lum(get('button-primary-hover'));
 assert.ok(bg<.1&&hover<.15,'dark controls must not use a bright fill');
 assert.ok(contrast(bg,fg)>=4.5&&contrast(hover,fg)>=4.5);
});

test('catalog content is centered at every viewport and theme',async()=>{
 const css=await readFile(new URL('../assets/style.css',import.meta.url),'utf8');
 assert.match(css,/\.catalog-card\{[^}]*align-items:center;[^}]*text-align:center/);
 assert.match(css,/\.card-heading\{[^}]*justify-content:center/);
 assert.match(css,/\.catalog-card \.card-description\{[^}]*text-align:center/);
 assert.match(css,/\.card-links\{[^}]*width:100%;[^}]*justify-content:center/);
});
