export const providers=['google','yandex','navigator','2gis','apple','waze','osm'];
export function coordinates(value){const m=String(value).trim().match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);if(!m)return null;const lat=Number(m[1]),lon=Number(m[2]);if(Math.abs(lat)>90||Math.abs(lon)>180)throw new Error('invalidCoordinates');return {lat,lon};}
const pin=c=>`${c.lat},${c.lon}`;
const reversed=s=>{const c=coordinates(String(s).split(',').reverse().join(','));return c};
const matches=(host,domain)=>host===domain||host.endsWith('.'+domain);
export function parseNavigation(input){
 const text=input.trim();if(!text)throw new Error('invalid');const link=text.match(/https?:\/\/[^\s<>]+/i)?.[0];if(!link){const c=coordinates(text);return c?{kind:'pin',destination:pin(c),warning:'confirmPin'}:{kind:'search',destination:text,warning:'confirmText'}};
 const u=new URL(link);const h=u.hostname.toLowerCase(),q=u.searchParams;const base={original:u.href};
 if(h==='maps.app.goo.gl'||h==='goo.gl'||h==='yandex.ru'&&u.pathname.startsWith('/maps/-/')||h==='go.2gis.com'||h==='2gis.onelink.me'||h==='yandex.com'&&u.pathname.startsWith('/maps/-/'))return {...base,kind:'opaque',warning:'expand'};
 if(matches(h,'google.com')||matches(h,'google.ru')){const dest=q.get('destination')||q.get('daddr');if(dest)return {...base,kind:'route',destination:dest,origin:q.get('origin')||q.get('saddr')||'',waypoints:(q.get('waypoints')||'').split('|').filter(Boolean),warning:'confirmRoute'};const search=q.get('query')||q.get('q');if(search)return {...base,kind:coordinates(search)?'pin':'search',destination:search,warning:'confirmText'};const precise=u.pathname.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/)||u.href.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);if(precise){const c=coordinates(`${precise[1]},${precise[2]}`);if(c)return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'}};const p=u.pathname.match(/\/maps\/place\/([^/]+)/);if(p)return {...base,kind:'search',destination:decodeURIComponent(p[1]).replace(/\+/g,' '),warning:'confirmText'};return {...base,kind:'opaque',warning:'viewport'};}
 if(matches(h,'yandex.ru')||matches(h,'yandex.com')){const route=q.get('rtext');if(route){const a=route.split('~');return {...base,kind:'route',origin:a[0]||'',destination:a.at(-1),waypoints:a.slice(1,-1),warning:'confirmRoute'}}const pt=q.get('pt');if(pt){const c=reversed(pt.split('~')[0].split(',').slice(0,2).join(','));if(c)return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'}}const t=q.get('text');if(t)return {...base,kind:'search',destination:t,warning:'confirmText'};return {...base,kind:'opaque',warning:'viewport'};}
 if(h==='maps.apple.com'||matches(h,'waze.com')){const dest=q.get('destination')||q.get('daddr');if(dest)return {...base,kind:'route',destination:dest,origin:q.get('source')||q.get('saddr')||'',warning:'confirmRoute'};const v=q.get('ll')||q.get('coordinate')||q.get('q')||q.get('query');if(v)return {...base,kind:coordinates(v)?'pin':'search',destination:v,warning:'confirmText'};}
 if(matches(h,'openstreetmap.org')){const c=coordinates(`${q.get('mlat')},${q.get('mlon')}`);if(c)return {...base,kind:'pin',destination:pin(c),warning:'confirmPin'};if(q.get('query'))return {...base,kind:'search',destination:q.get('query'),warning:'confirmText'};}
 if(matches(h,'2gis.ru')||matches(h,'2gis.com')){const m=u.pathname.match(/\/routeSearch\/rsType\/[^/]+\/from\/([^/]+)\/to\/([^/]+)/);if(m){const o=reversed(m[1].split(';')[0]),d=reversed(m[2].split(';')[0]);if(o&&d)return {...base,kind:'route',origin:pin(o),destination:pin(d),warning:'confirmRoute'}}}
 return {...base,kind:'opaque',warning:'expand'};
}
export function navigationLinks({destination,origin='',waypoints=[],kind='search'}){
 const d=destination.trim(),o=origin.trim();if(!d)throw new Error('invalid');const dc=coordinates(d),oc=coordinates(o);if(kind!=='route'&&waypoints.length)throw new Error('invalid');const e=encodeURIComponent;const r=kind==='route';const result={};
 result.google=r?`https://www.google.com/maps/dir/?api=1&destination=${e(d)}${o?`&origin=${e(o)}`:''}${waypoints.length?`&waypoints=${e(waypoints.join('|'))}`:''}`:`https://www.google.com/maps/search/?api=1&query=${e(d)}`;
 result.yandex=r?`https://yandex.ru/maps/?rtext=${e([o,...waypoints,d].join('~'))}&rtt=auto`:dc?`https://yandex.ru/maps/?pt=${dc.lon},${dc.lat}&z=16`:`https://yandex.ru/maps/?text=${e(d)}`;
 if(r&&dc&&(!o||oc)&&waypoints.every(w=>coordinates(w))){const q=new URLSearchParams({lat_to:dc.lat,lon_to:dc.lon});if(oc){q.set('lat_from',oc.lat);q.set('lon_from',oc.lon)}waypoints.forEach((w,i)=>{const c=coordinates(w);q.set('lat_via_'+i,c.lat);q.set('lon_via_'+i,c.lon)});result.navigator=`yandexnavi://build_route_on_map?${q}`;}
 else if(!r)result.navigator=`yandexnavi://map_search?text=${e(d)}`;
 if(r&&dc&&oc&&!waypoints.length)result['2gis']=`https://2gis.ru/routeSearch/rsType/car/from/${oc.lon},${oc.lat}/to/${dc.lon},${dc.lat}`;
 if(!r)result['2gis']=`https://2gis.ru/search/${e(d)}`;
 if(kind==='pin'&&!dc)throw new Error('invalidCoordinates');if(!waypoints.length)result.apple=r?`https://maps.apple.com/?daddr=${e(d)}${o?`&saddr=${e(o)}`:''}`:`https://maps.apple.com/?q=${e(d)}`;
 if(!r||(!o&&!waypoints.length))result.waze=`https://www.waze.com/ul?${dc?`ll=${e(pin(dc))}`:`q=${e(d)}`}${r?'&navigate=yes':''}`;
 if(!r)result.osm=dc?`https://www.openstreetmap.org/?mlat=${dc.lat}&mlon=${dc.lon}#map=16/${dc.lat}/${dc.lon}`:`https://www.openstreetmap.org/search?query=${e(d)}`;
 if(result.google.length>2048)delete result.google;return result;
}
