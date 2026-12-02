import {inspectWireGuard,redactWireGuard} from './wireguard.js';
const decode64=s=>{const t=s.replace(/-/g,'+').replace(/_/g,'/');if(!/^[A-Za-z0-9+/]*={0,2}$/.test(t)||t.length%4===1)throw new Error('invalid');return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)))};
const portOf=p=>{const n=Number(p);if(!/^\d+$/.test(String(p))||!Number.isInteger(n)||n<1||n>65535)throw new Error('invalid');return n};
const hostOf=h=>{if(typeof h!=='string'||!h||/[\s/@?#%\\\u0000-\u001f\u007f]/.test(h))throw new Error('invalid');const candidate=h.includes(':')&&!h.startsWith('[')?'['+h+']':h;const u=new URL('https://'+candidate);if(u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)throw new Error('invalid');return u.hostname};
// Parse the authority before URL normalization: native URL rejects comma/range ports.
// This is an offline inspector, not a connection or rendezvous client.
function inspectHysteria(raw,scheme){
 const realm=scheme.startsWith('hysteria2+realm'),http=scheme.endsWith('+http');
 const match=raw.match(/^[a-z0-9+]+:\/\/([^/?#]+)([\s\S]*)$/i);if(!match)throw Error('invalid');
 const authority=match[1],at=authority.lastIndexOf('@'),auth=at<0?'':authority.slice(0,at),endpoint=authority.slice(at+1);
 if(auth.includes('@')||at>=0&&!auth)throw Error('invalid');
 const parts=endpoint.match(/^(\[[^\]]+\]|[^:]+)(?::([^:]+))?$/);if(!parts)throw Error('invalid');
 const host=hostOf(parts[1]),ports=parts[2]||String(http?80:443);
 const ranges=ports.split(',').map(p=>{const a=p.split('-');if(a.length>2||realm&&a.length>1)throw Error('invalid');const from=portOf(a[0]),to=a.length===2?portOf(a[1]):from;if(to<from)throw Error('invalid');return {from,to}});
 if(realm&&ranges.length!==1||ranges.length>128)throw Error('invalid');
 const u=new URL('https://'+host+match[2]),q=u.searchParams,credential=decodeURIComponent(auth);
 if(/[\u0000-\u001f\u007f]/.test(credential)||q.getAll('insecure').length>1||q.has('insecure')&&!['0','1'].includes(q.get('insecure')))throw Error('invalid');
 const metadata={protocol:realm?'Hysteria2 Realm':'Hysteria2',host,transport:'quic',security:'tls',sni:q.get('sni')||'',label:decodeURIComponent(u.hash.slice(1)),insecure:q.get('insecure')==='1',parameters:Object.fromEntries(q)};
 if(realm){const name=decodeURIComponent(u.pathname.slice(1)),password=q.get('auth')||'';if(!credential||!name||name.includes('/')||/[\u0000-\u001f\u007f]/.test(name+password)||q.getAll('auth').length>1||q.getAll('lport').length>1)throw Error('invalid');return {...metadata,port:ranges[0].from,rendezvousScheme:http?'http':'https',realmName:name,rendezvousToken:credential,credential:password,stun:q.getAll('stun'),localPort:q.has('lport')?portOf(q.get('lport')):undefined};}
 if(!['','/'].includes(u.pathname))throw Error('invalid');return {...metadata,credential,...(ranges.length===1&&ranges[0].from===ranges[0].to?{port:ranges[0].from}:{portRanges:ranges})};
}
// TUIC v5 client share URI (UUID:password), not a universal protocol URI standard.
function inspectTuic(raw){
 const u=new URL(raw),q=u.searchParams,uuid=decodeURIComponent(u.username),password=decodeURIComponent(u.password);
 if(!['','/'].includes(u.pathname)||!/^\w{8}-\w{4}-\w{4}-\w{4}-\w{12}$/.test(uuid)||!/^[a-f0-9-]+$/i.test(uuid)||!password||/[\u0000-\u001f\u007f]/.test(password))throw Error('invalid');
 const one=(name,allowed)=>{const a=q.getAll(name);if(a.length>1||a.length&& !allowed.includes(a[0]))throw Error('invalid');return a[0]};
 const a=one('allow_insecure',['0','1','true','false']),b=one('insecure',['0','1','true','false']);
 const truth=v=>v==='1'||v==='true';if(a!==undefined&&b!==undefined&&truth(a)!==truth(b))throw Error('invalid');
 return {protocol:'TUIC v5',host:hostOf(u.hostname),port:portOf(u.port),credential:uuid+':'+password,transport:'quic',security:'tls',sni:q.get('sni')||'',label:decodeURIComponent(u.hash.slice(1)),congestionControl:one('congestion_control',['bbr','cubic','new_reno']),udpRelayMode:one('udp_relay_mode',['native','quic']),insecure:truth(a??b),parameters:Object.fromEntries(q)};
}
export function inspectVpn(input){
 if(typeof input!=='string'||input.length>256*1024)throw Error('invalid');
 if(/^\s*(?:#.*\r?\n\s*)*\[interface\]/i.test(input))return inspectWireGuard(input);
 const raw=input.trim();if(/[\s\u0000-\u001f\u007f]/.test(raw))throw new Error('invalid');const scheme=raw.match(/^([a-z0-9+]+):\/\//i)?.[1]?.toLowerCase();if(!['vless','vmess','ss','trojan','hy2','hysteria2','hysteria2+realm','hysteria2+realm+http','tuic','tuic5'].includes(scheme))throw new Error('unsupported');
 if(['hy2','hysteria2','hysteria2+realm','hysteria2+realm+http'].includes(scheme))return inspectHysteria(raw,scheme);
 if(scheme==='tuic'||scheme==='tuic5')return inspectTuic(raw);
 if(scheme==='vmess'){
  const d=JSON.parse(decode64(raw.slice(raw.indexOf('://')+3)));if(!d||typeof d.id!=='string'||!d.id.trim()||/[\u0000-\u001f\u007f]/.test(d.id)||typeof d.add!=='string'||['net','tls','sni','path','ps','scy'].some(k=>d[k]!=null&&typeof d[k]!=='string')||d.aid!=null&&(!/^\d+$/.test(String(d.aid))||Number(d.aid)>65535))throw new Error('invalid');return {protocol:'VMess',host:hostOf(d.add),port:portOf(d.port),transport:d.net||'tcp',security:d.tls||'none',sni:d.sni||'',path:d.path||'',credential:String(d.id),label:d.ps||'',cipher:d.scy||'auto',alterId:d.aid??0};
 }
 let url=new URL(raw);let credential=decodeURIComponent(url.username),cipher='';
 if(scheme==='ss'){
  const content=raw.slice(5).split('#')[0].split('?')[0];
  if(!content.includes('@')){const decoded=decode64(content);const sep=decoded.lastIndexOf('@');if(sep<0)throw new Error('invalid');url=new URL('ss://'+encodeURIComponent(decoded.slice(0,sep))+'@'+decoded.slice(sep+1));credential=decodeURIComponent(url.username)}
  if(!credential.includes(':')&&!url.password)credential=decode64(credential);
  if(url.password)credential+=':'+decodeURIComponent(url.password);
  const idx=credential.indexOf(':');if(idx<1||idx===credential.length-1)throw new Error('invalid');cipher=credential.slice(0,idx);credential=credential.slice(idx+1);
 }
 if(!['','/'].includes(url.pathname)||!credential||/[\u0000-\u001f\u007f]/.test(credential)||scheme!=='ss'&&url.password)throw new Error('invalid');const q=new URL(raw).searchParams;
 return {protocol:scheme==='ss'?'Shadowsocks':scheme.toUpperCase(),host:hostOf(url.hostname),port:portOf(url.port),credential,cipher,transport:q.get('type')||'tcp',security:q.get('security')||(scheme==='trojan'?'tls':'none'),sni:q.get('sni')||'',path:q.get('path')||'',plugin:q.get('plugin')||'',label:decodeURIComponent(raw.split('#').slice(1).join('#')),parameters:Object.fromEntries(q)};
}
// Only display recognized non-secret protocol enums. Arbitrary user-supplied values
// in fields such as type, security and cipher may themselves contain credentials.
export function redactVpn(data){if(data.format==='conf')return redactWireGuard(data);const {credential,parameters,plugin,path,label,transport,security,cipher,sni,realmName,rendezvousToken,stun,...rest}=data;
 const safe=(v,allowed)=>!v?'':allowed.includes(v)?v:'••••••';
 return {...rest,transport:safe(transport,['tcp','raw','ws','grpc','http','h2','httpupgrade','xhttp','kcp','quic','splithttp']),security:safe(security,['none','tls','reality','xtls']),cipher:safe(cipher,['auto','none','zero','aes-128-gcm','aes-256-gcm','chacha20-poly1305','chacha20-ietf-poly1305','2022-blake3-aes-128-gcm','2022-blake3-aes-256-gcm','2022-blake3-chacha20-poly1305']),sni:sni?'••••••':'',credential:credential?'••••••':'',path:path?'••••••':'',plugin:plugin?'••••••':'',label:label?'••••••':'',realmName:realmName?'••••••':undefined,rendezvousToken:rendezvousToken?'••••••':undefined,stunCount:stun?.length,parameterCount:parameters?Object.keys(parameters).length:undefined};
}
