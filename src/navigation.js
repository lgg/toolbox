export const providers=['google','yandex','navigator','2gis','apple','apple-legacy','waze','osm','osmand','geo','here'];
export function coordinates(value){const m=String(value).trim().match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);if(!m)return null;const lat=Number(m[1]),lon=Number(m[2]);if(Math.abs(lat)>90||Math.abs(lon)>180)throw new Error('invalidCoordinates');return {lat,lon};}
const pin=c=>`${c.lat},${c.lon}`;
const reversed=s=>{const c=coordinates(String(s).split(',').reverse().join(','));return c};
const matches=(host,domain)=>host===domain||host.endsWith('.'+domain);
const routePair=(q,lat,lon,optional=false)=>{const a=q.getAll(lat),b=q.getAll(lon);if(optional&&!a.length&&!b.length)return '';if(a.length!==1||b.length!==1||!a[0].trim()||!b[0].trim())throw new Error('invalidCoordinates');const c=coordinates(a[0]+','+b[0]);if(!c)throw new Error('invalidCoordinates');return pin(c)};
function parseNavigator(u){const q=u.searchParams,base={original:u.href};if(u.pathname&&u.pathname!=='/')return {...base,kind:'opaque',warning:'expand'};if(u.hostname==='build_route_on_map'){const destination=routePair(q,'lat_to','lon_to'),origin=routePair(q,'lat_from','lon_from',true);const indexes=[...new Set([...q.keys()].filter(k=>/^(lat|lon)_via_/.test(k)).map(k=>k.split('_').at(-1)))];if(indexes.some(k=>!/^\d+$/.test(k)||String(Number(k))!==k)||indexes.length>100)throw new Error('invalid');const order=indexes.map(Number).sort((a,b)=>a-b);if(order.some((n,i)=>n!==i))throw new Error('invalid');return {...base,kind:'route',destination,origin,waypoints:order.map(i=>routePair(q,'lat_via_'+i,'lon_via_'+i)),warning:'confirmRoute'}}if(u.hostname==='show_point_on_map'&&q.get('no-balloon')!=='1')return {...base,kind:'pin',destination:routePair(q,'lat','lon'),warning:'confirmPin'};if(u.hostname==='map_search'&&q.get('text')?.trim())return {...base,kind:'search',destination:q.get('text'),warning:'confirmText'};return {...base,kind:'opaque',warning:'expand'}}
export function parseNavigation(input){
 if(typeof input!=='string'||input.length>16384)throw Error('invalid');const text=input.trim();if(!text)throw new Error('invalid');const candidates=text.match(/(?:[a-z][a-z0-9+.-]*:\/\/|\bgeo:)[^\s<>]+/gi)||[];if(candidates.length>1)throw Error('invalid');const geo=text.match(/(?:^|\s)(geo:[^\s<>]+)/i)?.[1];if(geo){const u=new URL(geo),base={original:geo};const c=coordinates(u.pathname);if(!c)return {...base,kind:'opaque',warning:'expand'};const q=u.searchParams.get('q');if(q){if(c.lat===0&&c.lon===0)return {...base,kind:'search',destination:q,warning:'confirmText'};return {...base,kind:'opaque',warning:'confirmText'}}return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'}}const link=text.match(/(?:https?|yandexnavi):\/\/[^\s<>]+/i)?.[0];if(!link){if(/\b[a-z][a-z0-9+.-]*:\/\//i.test(text))throw new Error('unsupported');const c=coordinates(text);return c?{kind:'pin',destination:pin(c),warning:'confirmPin'}:{kind:'search',destination:text,warning:'confirmText'}};
 const u=new URL(link);if(u.username||u.password)throw new Error('invalid');const h=u.hostname.toLowerCase(),q=u.searchParams;const base={original:u.href};const singular=['query','q','destination','daddr','origin','saddr','source','waypoints','rtext','text','coordinate','address','ll','mlat','mlon','pin','start','finish','navigate','travelmode','dirflg','rtt'];if(singular.some(k=>q.getAll(k).length>1))return {...base,kind:'opaque',warning:'expand'};if(u.protocol==='yandexnavi:')return parseNavigator(u);
 if(h==='maps.apple'||h==='maps.app.goo.gl'||h==='goo.gl'||h==='yandex.ru'&&u.pathname.startsWith('/maps/-/')||h==='go.2gis.com'||h==='2gis.onelink.me'||h==='yandex.com'&&u.pathname.startsWith('/maps/-/'))return {...base,kind:'opaque',warning:'expand'};
 if(h==='share.here.com'){
  const parts=u.pathname.split('/').slice(1),kind=parts.shift(),opaque={...base,kind:'opaque',warning:'expand'};
  if(kind==='l'&&parts.length===1){if(q.get('p')==='no'||[...q.keys()].some(k=>!['p','z','t'].includes(k)))return opaque;const c=coordinates(parts[0].split(',').slice(0,2).join(','));if(c)return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'}}
  if(kind==='r'&&parts.length>=2&&parts.length<=22&&[...q.keys()].every(k=>k==='m')&&q.getAll('m').length<=1&&(!q.has('m')||q.get('m')==='d')){const points=parts.map((p,i)=>{if(p==='mylocation'&&i===0)return '';const fields=p.split(',');if(fields.length>2)return null;const c=coordinates(p);return c?pin(c):null});if(points.every(p=>p!==null))return {...base,kind:'route',origin:points[0],destination:points.at(-1),waypoints:points.slice(1,-1),warning:'confirmRoute'}}
  return opaque;
 }
 if(matches(h,'google.com')||matches(h,'google.ru')){if(q.has('query_place_id')||q.has('origin_place_id')||q.has('destination_place_id')||q.has('waypoint_place_ids'))return {...base,kind:'opaque',warning:'expand'};const dest=q.get('destination')||q.get('daddr');if(dest)return {...base,kind:'route',destination:dest,origin:q.get('origin')||q.get('saddr')||'',waypoints:(q.get('waypoints')||'').split('|').filter(Boolean),warning:'confirmRoute'};const search=q.get('query')||q.get('q');if(search)return {...base,kind:coordinates(search)?'pin':'search',destination:search,warning:'confirmText'};const precise=u.pathname.includes('/maps/place/')&&u.href.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);if(precise){const c=coordinates(`${precise[1]},${precise[2]}`);if(c)return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'}};const p=u.pathname.match(/\/maps\/place\/([^/]+)/);if(p)return {...base,kind:'search',destination:decodeURIComponent(p[1]).replace(/\+/g,' '),warning:'confirmText'};return {...base,kind:'opaque',warning:'viewport'};}
 if(matches(h,'yandex.ru')||matches(h,'yandex.com')){const route=q.get('rtext');if(route){const a=route.split('~');if(a.length<2||!a.at(-1)||a.slice(1,-1).some(x=>!x))return {...base,kind:'opaque',warning:'expand'};return {...base,kind:'route',origin:a[0]||'',destination:a.at(-1),waypoints:a.slice(1,-1),warning:'confirmRoute'}}const pt=q.get('pt');if(pt){if(pt.includes('~')||q.getAll('pt').length!==1)return {...base,kind:'opaque',warning:'viewport'};const c=reversed(pt.split(',').slice(0,2).join(','));if(c)return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'}}const t=q.get('text');if(t)return {...base,kind:'search',destination:t,warning:'confirmText'};return {...base,kind:'opaque',warning:'viewport'};}
 if(h==='maps.apple.com'){const path=u.pathname.replace(/\/$/,'');if([...q.keys()].some(k=>['place-id','place_id','source-place-id','destination-place-id','waypoint-place-id'].includes(k)))return {...base,kind:'opaque',warning:'expand'};if(!path||path==='/directions'){const dest=q.get('destination')||q.get('daddr');if(dest)return {...base,kind:'route',destination:dest,origin:q.get('source')||q.get('saddr')||'',waypoints:q.getAll('waypoint'),warning:'confirmRoute'}}if(path==='/place'){const v=q.get('coordinate');if(v){const c=coordinates(v);if(!c)throw new Error('invalidCoordinates');return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'}}if(q.get('address'))return {...base,kind:'search',destination:q.get('address'),warning:'confirmText'}}if(!path||path==='/search'){const v=q.get('q')||q.get('query');if(v)return {...base,kind:coordinates(v)?'pin':'search',destination:v,warning:'confirmText'}}return {...base,kind:'opaque',warning:'viewport'};}
 if(matches(h,'waze.com')){const query=q.get('q'),ll=q.get('ll');if(ll&&!coordinates(ll))throw new Error('invalidCoordinates');if(query&&ll)return {...base,kind:'opaque',warning:'confirmText'};const v=query||ll;if(v){const route=q.get('navigate')==='yes';return {...base,kind:route?'route':coordinates(v)?'pin':'search',destination:v,warning:route?'confirmRoute':'confirmText'}}} 
 if(matches(h,'osmand.net')&&/^\/map\/?$/.test(u.pathname)){const o=q.get('start'),d=q.get('finish');if(o||d){if(!o||!d||!coordinates(o)||!coordinates(d)||[...q.keys()].some(k=>!['start','finish','profile','pin'].includes(k)))return {...base,kind:'opaque',warning:'expand'};return {...base,kind:'route',origin:pin(coordinates(o)),destination:pin(coordinates(d)),warning:'confirmRoute'}}const p=q.get('pin');if(p&&coordinates(p))return {...base,kind:'pin',destination:pin(coordinates(p)),warning:'confirmPin'};return {...base,kind:'opaque',warning:'viewport'};}
 if(matches(h,'openstreetmap.org')){const c=coordinates(`${q.get('mlat')},${q.get('mlon')}`);if(c)return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'};if(q.get('query'))return {...base,kind:'search',destination:q.get('query'),warning:'confirmText'};}
 if(matches(h,'2gis.ru')||matches(h,'2gis.com')){const m=u.pathname.match(/\/routeSearch\/rsType\/[^/]+\/from\/([^/]+)\/to\/([^/]+)/);if(m){const o=reversed(m[1].split(';')[0]),d=reversed(m[2].split(';')[0]);if(o&&d)return {...base,kind:'route',origin:pin(o),destination:pin(d),warning:'confirmRoute'}}const search=u.pathname.match(/\/search\/([^/]+)/);if(search)return {...base,kind:'search',destination:decodeURIComponent(search[1]),warning:'confirmText'}}
 return {...base,kind:'opaque',warning:'expand'};
}
export function navigationLinks({destination,origin='',waypoints=[],kind='search'}){
 if(typeof destination!=='string'||typeof origin!=='string'||destination.length>8192||origin.length>8192)throw Error('invalid');const d=destination.trim(),o=origin.trim();if(!d||!['search','pin','route'].includes(kind)||!Array.isArray(waypoints)||waypoints.length>20||waypoints.some(w=>typeof w!=='string'||!w.trim()||w.length>1024||w.includes('|'))||kind!=='route'&&o)throw new Error('invalid');const dc=coordinates(d),oc=coordinates(o);if(kind!=='route'&&waypoints.length)throw new Error('invalid');const e=encodeURIComponent;const r=kind==='route';const result={};
 result.google=r?`https://www.google.com/maps/dir/?api=1&destination=${e(d)}${o?`&origin=${e(o)}`:''}${waypoints.length?`&waypoints=${e(waypoints.join('|'))}`:''}`:`https://www.google.com/maps/search/?api=1&query=${e(d)}`;
 if(r&&dc&&(!o||oc)&&waypoints.every(w=>coordinates(w)))result.yandex=`https://yandex.ru/maps/?rtext=${e([oc?pin(oc):'',...waypoints.map(w=>pin(coordinates(w))),pin(dc)].join('~'))}&rtt=auto`;else if(!r)result.yandex=dc?`https://yandex.ru/maps/?pt=${dc.lon},${dc.lat}&z=16`:`https://yandex.ru/maps/?text=${e(d)}`;
 if(r&&dc&&(!o||oc)&&(!waypoints.length||oc)&&waypoints.every(w=>coordinates(w))){const q=new URLSearchParams({lat_to:dc.lat,lon_to:dc.lon});if(oc){q.set('lat_from',oc.lat);q.set('lon_from',oc.lon)}waypoints.forEach((w,i)=>{const c=coordinates(w);q.set('lat_via_'+i,c.lat);q.set('lon_via_'+i,c.lon)});result.navigator=`yandexnavi://build_route_on_map?${q}`;}
 else if(!r)result.navigator=kind==='pin'&&dc?`yandexnavi://show_point_on_map?lat=${dc.lat}&lon=${dc.lon}`:`yandexnavi://map_search?text=${e(d)}`;
 if(r&&dc&&oc&&!waypoints.length)result['2gis']=`https://2gis.ru/routeSearch/rsType/car/from/${oc.lon},${oc.lat}/to/${dc.lon},${dc.lat}`;
 if(!r)result['2gis']=`https://2gis.ru/search/${e(d)}`;
 if(kind==='pin'&&!dc)throw new Error('invalidCoordinates');if(r)result.apple=`https://maps.apple.com/directions?destination=${e(d)}${o?`&source=${e(o)}`:''}${waypoints.map(w=>`&waypoint=${e(w)}`).join('')}`;else result.apple=kind==='pin'?`https://maps.apple.com/place?coordinate=${e(pin(dc))}`:`https://maps.apple.com/search?query=${e(d)}`;if(!waypoints.length)result['apple-legacy']=r?`https://maps.apple.com/?daddr=${e(d)}${o?`&saddr=${e(o)}`:''}`:`https://maps.apple.com/?q=${e(d)}`;
 if(!r||(!o&&!waypoints.length))result.waze=`https://www.waze.com/ul?${dc?`ll=${e(pin(dc))}`:`q=${e(d)}`}${r?'&navigate=yes':''}`;
 if(!r)result.osm=dc?`https://www.openstreetmap.org/?mlat=${dc.lat}&mlon=${dc.lon}#map=16/${dc.lat}/${dc.lon}`:`https://www.openstreetmap.org/search?query=${e(d)}`;
 if(kind==='pin'&&dc){result.osmand=`https://osmand.net/map/?pin=${e(pin(dc))}#16/${dc.lat}/${dc.lon}`;result.geo=`geo:${pin(dc)}`;}else if(kind==='search'&&!dc)result.geo=`geo:0,0?q=${e(d)}`;else if(r&&dc&&oc&&!waypoints.length)result.osmand=`https://osmand.net/map/?start=${e(pin(oc))}&finish=${e(pin(dc))}&profile=car`;
 if(kind==='pin'&&dc)result.here=`https://share.here.com/l/${pin(dc)}`;else if(r&&dc&&(!o||oc)&&waypoints.length<=20&&waypoints.every(w=>coordinates(w)))result.here=`https://share.here.com/r/${[oc?pin(oc):'mylocation',...waypoints.map(w=>pin(coordinates(w))),pin(dc)].join('/')}?m=d`;
 if(result.google.length>2048||waypoints.length>3)delete result.google;return result;
}

// A fragment stays out of the HTTP request. Creating/sharing it is always explicit.
const shortcutFields=['kind','destination','origin','waypoints','label'];
function shortcutData(input){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!shortcutFields.includes(k)))throw new Error('invalid');
 const {kind,destination,origin='',waypoints=[],label=''}=input;
 if(!['search','pin','route'].includes(kind)||typeof destination!=='string'||typeof origin!=='string'||typeof label!=='string'||!Array.isArray(waypoints)||waypoints.length>20||waypoints.some(w=>typeof w!=='string'))throw new Error('invalid');
 if([destination,origin,...waypoints].some(v=>v.length>1024)||label.length>160)throw new Error('invalid');
 const data={kind,destination:destination.trim(),origin:origin.trim(),waypoints:waypoints.map(w=>w.trim()),label:label.trim()};
 navigationLinks(data);return data;
}
export function encodeNavigationShortcut(input){const fragment='#nav='+encodeURIComponent(JSON.stringify({v:1,...shortcutData(input)}));if(fragment.length>8192)throw new Error('invalid');return fragment}
export function decodeNavigationShortcut(fragment){if(typeof fragment!=='string'||!fragment.startsWith('#nav=')||fragment.length>8192)throw new Error('invalid');const {v,...data}=JSON.parse(decodeURIComponent(fragment.slice(5)));if(v!==1)throw new Error('unsupported');return shortcutData(data)}

// Source selection never assigns coordinates to an opaque short URL or trusts an
// unrelated host just because the user chose a provider.
export function detectNavigationProvider(input){
 if(typeof input!=='string'||input.length>16384)return null;
 const matchesInput=input.match(/(?:[a-z][a-z0-9+.-]*:\/\/|\bgeo:)[^\s<>]+/gi)||[];
 if(matchesInput.length!==1)return null;
 let u;try{u=new URL(matchesInput[0])}catch{return null}
 if(u.username||u.password)return null;
 if(u.protocol==='geo:')return 'geo';
 if(u.protocol==='yandexnavi:')return 'navigator';
 if(!['https:','http:'].includes(u.protocol))return null;
 const h=u.hostname.toLowerCase();
 if(h==='maps.app.goo.gl'||h==='goo.gl'||matches(h,'google.com')||matches(h,'google.ru'))return 'google';
 if(matches(h,'yandex.ru')||matches(h,'yandex.com'))return 'yandex';
 if(h==='maps.apple.com'||h==='maps.apple')return 'apple';
 if(h==='go.2gis.com'||h==='2gis.onelink.me'||matches(h,'2gis.ru')||matches(h,'2gis.com'))return '2gis';
 if(matches(h,'waze.com'))return 'waze';
 if(matches(h,'openstreetmap.org'))return 'osm';
 if(matches(h,'osmand.net'))return 'osmand';
 if(h==='share.here.com')return 'here';
 return null;
}
export function parseNavigationFrom(input,source='auto'){
 if(!['auto','manual',...providers].includes(source)||typeof input!=='string'||input.length>16384)throw Error('invalid');
 let raw=input.trim();
 if(!raw)throw Error('invalid');
 // Recognize a pasted provider hostname without scheme, but only on the same
 // allowlist as full URLs. Do not treat an arbitrary hostname as an address.
 if(/^[a-z0-9.-]+\.[a-z]{2,}(?:[/?#]|$)/i.test(raw)&&detectNavigationProvider('https://'+raw))raw='https://'+raw;
 const detected=detectNavigationProvider(raw);
 const canonical=source==='apple-legacy'?'apple':source==='navigator'&&detected==='yandex'?'yandex':source;
 if(source==='manual'&&/(?:[a-z][a-z0-9+.-]*:\/\/|\bgeo:)/i.test(raw))throw Error('invalid');
 if(detected&&source!=='auto'&&source!=='manual'&&detected!==canonical)throw Error('sourceMismatch');
 const parsed=parseNavigation(raw);
 return {parsed,detected,source:source==='auto'?(detected||(!parsed.original?'manual':null)):source};
}
export function selectNavigationLinks(input,target='all'){
 if(target!=='all'&&!providers.includes(target))throw Error('invalid');
 const links=navigationLinks(input);
 if(target==='all')return links;
 return Object.hasOwn(links,target)?{[target]:links[target]}:{};
}
