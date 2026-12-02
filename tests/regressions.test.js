import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {calculateDisplay,resolutionFromPhysical} from '../src/display.js';
import {parseNavigation,navigationLinks} from '../src/navigation.js';
import {inspectVpn,redactVpn} from '../src/vpn.js';
import {hashChunks} from '../src/hash-core.js';

for(const url of [
 'https://www.google.com/maps/search/?api=1&query=Moscow&query_place_id=opaque',
 'https://www.google.com/maps/dir/?api=1&destination=Moscow&destination_place_id=opaque',
 'https://www.google.com/maps/@55,37,12z/data=!3d55!4d37',
 'https://maps.apple.com/?ll=55,37',
 'https://maps.apple.com/frame?coordinate=55,37',
 'https://maps.apple.com/?place-id=opaque&q=Moscow'
])test(`ambiguous map stays opaque: ${url}`,()=>assert.equal(parseNavigation(url).kind,'opaque'));
test('credentials in map URLs are rejected',()=>assert.throws(()=>parseNavigation('https://user:pass@google.com/maps?q=Test')));
test('exact Google place pin is recognized',()=>assert.equal(parseNavigation('https://www.google.com/maps/place/Test/data=!3d55!4d37').destination,'55,37'));
for(const kind of ['unknown','pin','search'])test(`reject inconsistent navigation mode ${kind}`,()=>assert.throws(()=>navigationLinks({kind,destination:'55,37',origin:'55,38'})));
test('waypoint limit never silently truncates Google route',()=>{const r=navigationLinks({kind:'route',destination:'B',waypoints:['1','2','3','4']});assert.equal(r.google,undefined);assert.ok(r.apple);assert.equal(r.yandex,undefined)});
test('invalid waypoints rejected',()=>{for(const waypoints of [null,'ABC',[''],[42]])assert.throws(()=>navigationLinks({kind:'route',destination:'B',waypoints}))});
test('Google URL length limit',()=>assert.equal(navigationLinks({destination:'x'.repeat(2100)}).google,undefined));
test('VPN query names and values are not in redacted output',()=>{const redacted=redactVpn(inspectVpn('vless://synthetic@server.example:443?secretKey=secretValue&path=%2Fprivate#privateLabel'));const text=JSON.stringify(redacted);for(const secret of ['synthetic','secretKey','secretValue','private'])assert.ok(!text.includes(secret));assert.equal(redacted.parameterCount,2)});
for(const scheme of ['vless','trojan'])test(`${scheme} rejects ambiguous password`,()=>assert.throws(()=>inspectVpn(`${scheme}://user:password@server.example:443`)));
test('display rejects numeric underflow and overflow',()=>{for(const input of [{diagonal:Number.MIN_VALUE},{scale:Number.MIN_VALUE},{dpi:Number.MIN_VALUE}])assert.throws(()=>calculateDisplay({width:1920,height:1080,diagonal:24,...input}));assert.throws(()=>resolutionFromPhysical({width:Number.MAX_VALUE,height:1,ppi:100}))});
test('hash validates file and chunk size',async()=>{const create=()=>createHash('sha256');for(const file of [null,{size:-1,slice(){}},{size:1.5,slice(){}},{size:1}])await assert.rejects(hashChunks(file,create));for(const chunkSize of [0,-1,1.5,Infinity])await assert.rejects(hashChunks(new Blob(['abc']),create,{chunkSize}))});
test('hash rejects a truncated chunk',async()=>{const file={size:3,slice:()=>new Blob(['a'])};await assert.rejects(hashChunks(file,()=>createHash('sha256')))});
test('hash cancellation after asynchronous read',async()=>{let cancelled=false;const file={size:3,slice:()=>({arrayBuffer:async()=>{cancelled=true;return new Uint8Array([1,2,3]).buffer}})};await assert.rejects(hashChunks(file,()=>createHash('sha256'),{cancelled:()=>cancelled}),/cancelled/)});

import {decodeWsc,makeRecord,describeRecord,encodeNdef,decodeNdef} from '../src/ndef.js';
for(const [auth,encryption,password] of [['OPEN','NONE',''],['WPA','TKIP','test-password'],['WPA2','AES','test-password']])test(`decode WSC ${auth} without revealing key`,()=>{const r=makeRecord('wifi','Тест',{auth,password});const description=describeRecord(decodeNdef(encodeNdef([r]))[0]);assert.deepEqual(description.value.credentials,[{ssid:'Тест',authentication:[auth],encryption:[encryption],hasNetworkKey:!!password}]);assert.ok(!JSON.stringify(description).includes('test-password'))});
test('WSC decoder rejects truncated and absent credential TLVs',()=>{const p=makeRecord('wifi','Test',{password:'test-password'}).payload;for(const value of [p.slice(0,-1),new Uint8Array([0x10,0x0e,0,1,0]),new Uint8Array()])assert.throws(()=>decodeWsc(value))});

for(const [url,kind,destination] of [
 ['https://maps.apple.com/place?coordinate=55,37','pin','55,37'],
 ['https://maps.apple.com/place?address=Test%20Street','search','Test Street'],
 ['https://maps.apple.com/search?query=Test','search','Test'],
 ['https://maps.apple.com/look-around?coordinate=55,37','opaque',undefined],
 ['https://maps.apple/demolink','opaque',undefined],
 ['https://maps.apple.com/directions?destination=B&destination-place-id=opaque','opaque',undefined],
 ['https://waze.com/ul?ll=55,37&navigate=yes','route','55,37'],
 ['https://waze.com/ul?q=Test&ll=55,37','opaque',undefined],
 ['https://2gis.ru/search/Test%20Street','search','Test Street'],
 ['https://yandex.ru/maps/?pt=37,55~38,56','opaque',undefined],
 ['yandexnavi://show_point_on_map?lat=55&lon=37','pin','55,37'],
 ['yandexnavi://show_point_on_map?lat=55&lon=37&no-balloon=1','opaque',undefined],
 ['yandexnavi://map_search?text=Test','search','Test']
])test(`provider fixture: ${url}`,()=>{const r=parseNavigation(url);assert.equal(r.kind,kind);assert.equal(r.destination,destination)});
test('modern Apple multi-stop route round trips without losing waypoints',()=>{const r=navigationLinks({kind:'route',origin:'A',destination:'B',waypoints:['C','D']});assert.ok(!r['apple-legacy']);const p=parseNavigation(r.apple);assert.equal(p.origin,'A');assert.equal(p.destination,'B');assert.deepEqual(p.waypoints,['C','D'])});
test('native Navigator round trip and strict coordinates',()=>{const r=navigationLinks({kind:'route',origin:'55,37',destination:'56,38',waypoints:['55.5,37.5']});const p=parseNavigation(r.navigator);assert.equal(p.origin,'55,37');assert.deepEqual(p.waypoints,['55.5,37.5']);assert.equal(p.destination,'56,38');for(const url of ['yandexnavi://build_route_on_map?lat_to=55','yandexnavi://build_route_on_map?lat_to=55&lon_to=37&lat_via_1=56&lon_via_1=38','yandexnavi://build_route_on_map?lat_to=55&lat_to=56&lon_to=37'])assert.throws(()=>parseNavigation(url))});
test('Yandex coordinate routing does not silently convert textual addresses',()=>{assert.equal(navigationLinks({kind:'route',destination:'Test'}).yandex,undefined);const r=navigationLinks({kind:'route',origin:'55,37',destination:'56,38',waypoints:['55.5,37.5']});assert.equal(parseNavigation(r.yandex).destination,'56,38');assert.deepEqual(parseNavigation(r.yandex).waypoints,['55.5,37.5'])});
test('unsupported custom URL scheme is not treated as an address',()=>assert.throws(()=>parseNavigation('unknown://secret')));

import {encodeNavigationShortcut,decodeNavigationShortcut} from '../src/navigation.js';
test('navigation shortcut preserves Unicode and ordered route without a query string',()=>{const input={kind:'route',destination:'Москва',origin:'A & B',waypoints:['C','D'],label:'Мой маршрут'};const fragment=encodeNavigationShortcut(input);assert.ok(fragment.startsWith('#nav='));const url=new URL('https://example.test/toolbox/navigation/'+fragment);assert.equal(url.search,'');assert.deepEqual(decodeNavigationShortcut(url.hash),input)});
test('navigation shortcut rejects malformed, unknown-version and unrecognized fields',()=>{for(const fragment of ['#nav=%GG','#nav=null','#nav='+encodeURIComponent(JSON.stringify({v:2,kind:'search',destination:'Test'})),'#nav='+encodeURIComponent(JSON.stringify({v:1,kind:'search',destination:'Test',extra:'x'})),'#nav='+'x'.repeat(8192)])assert.throws(()=>decodeNavigationShortcut(fragment));for(const input of [{kind:'pin',destination:'Text'},{kind:'search',destination:'Test',origin:'A'},{kind:'route',destination:'Test',waypoints:Array(21).fill('X')},{kind:'search',destination:'x'.repeat(1025)}])assert.throws(()=>encodeNavigationShortcut(input))});
test('physical inverse resolution rejects non-finite diagonal',()=>assert.throws(()=>resolutionFromPhysical({width:Number.MAX_VALUE,height:Number.MAX_VALUE,ppi:1e-300})));
for(const raw of ['vless://synthetic@server.example:443\nother','trojan://synthetic@server.example:443?path=a b','vmess://'+Buffer.from(JSON.stringify({id:{secret:'x'},add:'server.example',port:443})).toString('base64url'),'vmess://'+Buffer.from(JSON.stringify({id:'synthetic',add:'server.example',port:443,net:{secret:'x'}})).toString('base64url')])test('malformed VPN input rejected: '+raw.slice(0,20),()=>assert.throws(()=>inspectVpn(raw)));
test('NDEF rejects malformed TNF structures during encode and decode',()=>{for(const raw of ['d001015561','d5010055','d10000','d60000']){const data=Uint8Array.from(Buffer.from(raw,'hex'));assert.throws(()=>decodeNdef(data))}for(const tnf of [0,5,6,1.5])assert.throws(()=>encodeNdef([{tnf,type:new Uint8Array([85]),payload:new Uint8Array([1])}]))});
