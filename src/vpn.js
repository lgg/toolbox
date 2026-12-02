const decode64=s=>{const t=s.replace(/-/g,'+').replace(/_/g,'/');if(!/^[A-Za-z0-9+/]*={0,2}$/.test(t)||t.length%4===1)throw new Error('invalid');return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0)))};
const portOf=p=>{const n=Number(p);if(!/^\d+$/.test(String(p))||!Number.isInteger(n)||n<1||n>65535)throw new Error('invalid');return n};
const hostOf=h=>{if(typeof h!=='string'||!h||/[\s/@?#]/.test(h))throw new Error('invalid');return h};
export function inspectVpn(input){
 const raw=input.trim();if(/[\s\u0000-\u001f\u007f]/.test(raw))throw new Error('invalid');const scheme=raw.match(/^([a-z0-9]+):\/\//i)?.[1]?.toLowerCase();if(!['vless','vmess','ss','trojan'].includes(scheme))throw new Error('unsupported');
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
 if(!credential||scheme!=='ss'&&url.password)throw new Error('invalid');const q=new URL(raw).searchParams;
 return {protocol:scheme==='ss'?'Shadowsocks':scheme.toUpperCase(),host:hostOf(url.hostname),port:portOf(url.port),credential,cipher,transport:q.get('type')||'tcp',security:q.get('security')||(scheme==='trojan'?'tls':'none'),sni:q.get('sni')||'',path:q.get('path')||'',plugin:q.get('plugin')||'',label:decodeURIComponent(raw.split('#').slice(1).join('#')),parameters:Object.fromEntries(q)};
}
export function redactVpn(data){const {credential,parameters,plugin,path,label,...rest}=data;return {...rest,credential:'••••••',path:path?'••••••':'',plugin:plugin?'••••••':'',label:label?'••••••':'',parameterCount:parameters?Object.keys(parameters).length:undefined};}
