// Read-only structural inspection of wg-quick and AmneziaWG configuration files.
// Never run hooks, resolve endpoints, derive keys or attempt a connection.
const scalar=(v,max=65535)=>{if(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)>max)throw Error('invalid');return Number(v)};
const key=v=>{if(!/^[A-Za-z0-9+/]{43}=$/.test(v)||atob(v).length!==32||btoa(atob(v))!==v)throw Error('invalid');return v};
const ipv4=v=>/^\d{1,3}(?:\.\d{1,3}){3}$/.test(v)&&v.split('.').every(x=>String(Number(x))===x&&Number(x)<=255);
const ipv6=v=>{if(!v.includes(':')||!/^[a-f0-9:.]+$/i.test(v))return false;try{return new URL('http://['+v+']/').hostname.startsWith('[')}catch{return false}};
const ip=v=>ipv4(v)||ipv6(v);
const cidr=v=>{const [addr,bits,...rest]=v.split('/');if(rest.length||!ip(addr)||bits!==undefined&&scalar(bits,ipv4(addr)?32:128)<0)throw Error('invalid');return v};
const list=v=>{const parts=v.split(',').map(s=>s.trim());if(parts.some(x=>!x))throw Error('invalid');return parts};
const endpoint=v=>{const m=v.match(/^(\[[a-f0-9:.]+\]|[a-z0-9.-]+):(\d+)$/i);if(!m)throw Error('invalid');const host=m[1];if(host.startsWith('[')?!ipv6(host.slice(1,-1)):!ipv4(host)&&(!/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)*[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.?$/i.test(host)||/^[\d.]+$/.test(host)))throw Error('invalid');const port=scalar(m[2]);if(!port)throw Error('invalid');return {host,port}};
const awg=/^(?:jc|jmin|jmax|s[1-4]|h[1-4]|i[1-5])$/;
// Validate the common numeric syntax without assuming a specific client/kernel version.
function validateAwg(i){
 for(const name of ['jc','jmin','jmax','s1','s2','s3','s4'])if(Object.hasOwn(i,name))scalar(i[name],4294967295);
 if(i.jmin!==undefined&&i.jmax!==undefined&&Number(i.jmin)>Number(i.jmax))throw Error('invalid');
 const ranges=[];for(const name of ['h1','h2','h3','h4'])if(Object.hasOwn(i,name)){
  const a=i[name].split('-');if(a.length>2)throw Error('invalid');const lo=scalar(a[0],4294967295),hi=a.length===2?scalar(a[1],4294967295):lo;
  if(lo>hi||ranges.some(([a,b])=>lo<=b&&hi>=a))throw Error('invalid');ranges.push([lo,hi]);
 }
}
const hooks=new Set(['preup','postup','predown','postdown']);
const interfaceFields=new Set(['privatekey','address','dns','listenport','mtu','table','fwmark','saveconfig',...hooks]);
const peerFields=new Set(['publickey','presharedkey','allowedips','endpoint','persistentkeepalive']);
export function inspectWireGuard(input){
 if(typeof input!=='string'||input.length>256*1024||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(input))throw Error('invalid');
 const iface=Object.create(null),peers=[];let current=null,amnezia=false,unknownCount=0,hookCount=0;
 for(const source of input.replace(/^\uFEFF/,'').split(/\r?\n/)){
  const line=source.split('#',1)[0].trim();if(!line)continue;
  if(/^\[interface\]$/i.test(line)){if(current)throw Error('invalid');current=iface;continue}
  if(/^\[peer\]$/i.test(line)){if(!current||peers.length>=256)throw Error('invalid');current=Object.create(null);peers.push(current);continue}
  const m=line.match(/^([a-z][a-z0-9]*)\s*=\s*(.+)$/i);if(!current||!m)throw Error('invalid');
  const name=m[1].toLowerCase(),v=m[2].trim(),isInterface=current===iface;if(!v)throw Error('invalid');
  if(!(isInterface?interfaceFields:peerFields).has(name)&&!(isInterface&&awg.test(name))){unknownCount++;continue}
  if(isInterface&&awg.test(name))amnezia=true;
  if(hooks.has(name)){hookCount++;continue}
  if(['address','dns','allowedips'].includes(name)){const parts=list(v);current[name]=[...(current[name]||[]),...parts.map(name==='dns'?x=>x:cidr)];continue}
  if(Object.hasOwn(current,name))throw Error('invalid');
  if(['privatekey','publickey','presharedkey'].includes(name))current[name]=key(v);
  else if(name==='endpoint')current[name]=endpoint(v);
  else if(['listenport','mtu','persistentkeepalive'].includes(name))current[name]=scalar(v);
  else current[name]=v;
 }
 if(!current||!iface.privatekey||peers.some(p=>!p.publickey))throw Error('invalid');
 if(amnezia)validateAwg(iface);
 return {protocol:amnezia?'AmneziaWG':'WireGuard',format:'conf',interface:iface,peers,unknownCount,hookCount};
}
export function redactWireGuard(data){
 const i=data.interface;return {protocol:data.protocol,format:'conf',hasPrivateKey:!!i.privatekey,addressCount:i.address?.length||0,dnsCount:i.dns?.length||0,listenPort:i.listenport,mtu:i.mtu,peerCount:data.peers.length,peers:data.peers.map(p=>({endpoint:p.endpoint,hasPublicKey:!!p.publickey,hasPresharedKey:!!p.presharedkey,allowedIpCount:p.allowedips?.length||0,defaultRouteV4:p.allowedips?.includes('0.0.0.0/0')||false,defaultRouteV6:p.allowedips?.includes('::/0')||false,keepalive:p.persistentkeepalive})),unknownCount:data.unknownCount,hookCount:data.hookCount};
}
