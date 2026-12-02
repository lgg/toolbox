import {inspectWireGuard,redactWireGuard} from './wireguard.js';
const decode64=s=>{const t=s.replace(/-/g,'+').replace(/_/g,'/');if(!/^[A-Za-z0-9+/]*={0,2}$/.test(t)||t.length%4===1)throw new Error('invalid');return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)))};
const portOf=p=>{const n=Number(p);if(!/^\d+$/.test(String(p))||!Number.isInteger(n)||n<1||n>65535)throw new Error('invalid');return n};
const hostOf=h=>{if(typeof h!=='string'||!h||/[\s/@?#%\\\u0000-\u001f\u007f]/.test(h))throw new Error('invalid');const candidate=h.includes(':')&&!h.startsWith('[')?'['+h+']':h;const u=new URL('https://'+candidate);if(u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash)throw new Error('invalid');return u.hostname};
export function inspectVpn(input){
 if(/^\s*(?:#.*\r?\n\s*)*\[interface\]/i.test(input))return inspectWireGuard(input);
 const raw=input.trim();if(/[\s\u0000-\u001f\u007f]/.test(raw))throw new Error('invalid');const scheme=raw.match(/^([a-z0-9]+):\/\//i)?.[1]?.toLowerCase();if(!['vless','vmess','ss','trojan','hy2','hysteria2'].includes(scheme))throw new Error('unsupported');
 if(scheme==='hy2'||scheme==='hysteria2'){
  const u=new URL(raw),q=u.searchParams;if(!['','/'].includes(u.pathname)||q.getAll('insecure').length>1||q.has('insecure')&&!['0','1'].includes(q.get('insecure')))throw new Error('invalid');
  return {protocol:'Hysteria2',host:hostOf(u.hostname),port:portOf(u.port||443),credential:decodeURIComponent(u.username)+(u.password?':'+decodeURIComponent(u.password):''),transport:'quic',security:'tls',sni:q.get('sni')||'',label:decodeURIComponent(u.hash.slice(1)),insecure:q.get('insecure')==='1',parameters:Object.fromEntries(q)};
 }
 if(scheme==='vmess'){
  const d=JSON.parse(decode64(raw.slice(raw.indexOf('://')+3)));if(!d||typeof d.id!=='string'||!d.id.trim()||typeof d.add!=='string'||['net','tls','sni','path','ps','scy'].some(k=>d[k]!=null&&typeof d[k]!=='string')||d.aid!=null&&(!/^\d+$/.test(String(d.aid))||Number(d.aid)>65535))throw new Error('invalid');return {protocol:'VMess',host:hostOf(d.add),port:portOf(d.port),transport:d.net||'tcp',security:d.tls||'none',sni:d.sni||'',path:d.path||'',credential:String(d.id),label:d.ps||'',cipher:d.scy||'auto',alterId:d.aid??0};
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
export function redactVpn(data){if(data.format==='conf')return redactWireGuard(data);const {credential,parameters,plugin,path,label,transport,security,cipher,sni,...rest}=data;
 const safe=(v,allowed)=>!v?'':allowed.includes(v)?v:'••••••';
 return {...rest,transport:safe(transport,['tcp','raw','ws','grpc','http','h2','httpupgrade','xhttp','kcp','quic','splithttp']),security:safe(security,['none','tls','reality','xtls']),cipher:safe(cipher,['auto','none','zero','aes-128-gcm','aes-256-gcm','chacha20-poly1305','chacha20-ietf-poly1305','2022-blake3-aes-128-gcm','2022-blake3-aes-256-gcm','2022-blake3-chacha20-poly1305']),sni:sni?'••••••':'',credential:credential?'••••••':'',path:path?'••••••':'',plugin:plugin?'••••••':'',label:label?'••••••':'',parameterCount:parameters?Object.keys(parameters).length:undefined};
}
