// Local decorative icons: no remote images or SVG markup supplied by users.
const paths={
 encoders:['M8 6 2 12l6 6M16 6l6 6-6 6M14 4l-4 16'],
 json:['M9 3H7a2 2 0 0 0-2 2v4l-3 3 3 3v4a2 2 0 0 0 2 2h2M15 3h2a2 2 0 0 1 2 2v4l3 3-3 3v4a2 2 0 0 1-2 2h-2'],
 date:['M4 5h16v16H4zM8 3v4M16 3v4M4 10h16','M12 12v4l3 1'],
 qr:['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v3M14 21h3M21 21h.1'],
 'base64-image':['M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6M15 8h.1'],
 navigation:['M3 11 21 3l-8 18-2.5-7.5L3 11Z','m10.5 13.5 5-5'],
 vpn:['M12 22c5-2.5 8-6 8-12V5l-8-3-8 3v5c0 6 3 9.5 8 12Z','m9 12 2 2 4-4'],
 nfc:['M7 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z','M9 17h3','M9 8c2-2 4-2 6 0','M18 7c2 2 2 8 0 10','M20 5c3 4 3 10 0 14'],
 display:['M3 4h18v12H3z','M12 16v4','M8 20h8','m7 12 3-3m4 3 3-3'],
 hash:['M9 3 7 21M17 3l-2 18M4 9h16M3 15h16'],
 life:['M4 5h16v16H4z','M8 3v4M16 3v4M4 10h16','M8 14h2m4 0h2m-8 4h2m4 0h2'],
 bookmarks:['M6 3h12v18l-6-4-6 4z','M9 7h6m-6 4h6'],
 open:['M5 12h14m-6-6 6 6-6 6'],
 external:['M13 5h6v6m0-6-9 9','M19 13v6H5V5h6'],
 back:['M19 12H5m7-7-7 7 7 7']
};
const keys={navigation:'navigation',vpn:'vpn',nfc:'nfc',display:'display',hash:'hash',encoders:'encoders',json:'json',date:'date',qr:'qr','base64-image':'base64-image','https://lgg.github.io/days-of-your-life/':'life','https://lgg.github.io/plain-text-to-bookmarks/':'bookmarks'};
const github='M12 .8a11.2 11.2 0 0 0-3.54 21.82c.56.1.76-.24.76-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 2.64 1.22 3.28.93 1.5-2.5-.29-5.13-1.25-5.13-5.57 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.43.11-2.99 0 0 .95-.3 3.1 1.16a10.8 10.8 0 0 1 5.65 0c2.15-1.46 3.1-1.16 3.1-1.16.61 1.56.23 2.7.11 2.99.72.79 1.16 1.8 1.16 3.03 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.04.76 2.1v3.09c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z';
export const toolIconKey=id=>Object.hasOwn(keys,id)?keys[id]:'bookmarks';
export function icon(name,doc=document){
 const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24','aria-hidden':'true',focusable:'false',fill:name==='github'?'currentColor':'none',stroke:name==='github'?'none':'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(k,v);
 for(const d of name==='github'?[github]:(Object.hasOwn(paths,name)?paths[name]:paths.bookmarks)){const p=doc.createElementNS(ns,'path');p.setAttribute('d',d);svg.append(p)}
 return svg;
}
export function toolIcon(id,E){const key=toolIconKey(id);return E('span',{class:'tool-icon tool-icon--'+key,'aria-hidden':'true'},icon(key))}
export function linkButton(E,{href,label,kind='secondary',symbol='external',title,external=false,newTab=false}){
 return E('a',{href,class:'link-button link-button--'+kind,...(title?{title,'aria-label':title}:{}),...(external?{rel:'noopener noreferrer'}:{}),...(newTab?{target:'_blank'}:{})},icon(symbol),E('span',{},label));
}
export function catalogCard(entry,{E,text,base}){
 const [id,en,ru,de,dr,repo]=entry,title=text(en,ru),href=repo?id:new URL(id+'/',base).href;
 return E('article',{class:'tool-card catalog-card'},E('div',{class:'card-heading'},toolIcon(id,E),E('h3',{},title)),E('p',{class:'card-description'},text(de,dr)),E('div',{class:'card-links'},linkButton(E,{href,label:repo?text('Open website','Открыть сайт'):text('Open tool','Открыть'),kind:'primary',symbol:repo?'external':'open',title:repo?text('Open website: '+title,'Открыть сайт: '+title):text('Open tool: '+title,'Открыть: '+title),external:!!repo}),...(repo?[linkButton(E,{href:repo,label:'GitHub',symbol:'github',title:text('GitHub: '+title+' source repository','GitHub: исходный код — '+title),external:true})]:[])));
}
