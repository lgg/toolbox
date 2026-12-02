import qrcode from './qrcode.mjs';

// QR byte mode uses UTF-8 rather than the upstream default low-byte conversion.
qrcode.stringToBytes=value=>Array.from(new TextEncoder().encode(value));
export function create(value,{errorCorrectionLevel='M'}={}){
 if(typeof value!=='string'||!value||!['L','M','Q','H'].includes(errorCorrectionLevel))throw new Error('invalid');
 const bytes=new TextEncoder().encode(value);
 if(bytes.length>{L:2953,M:2331,Q:1663,H:1273}[errorCorrectionLevel])throw new Error('invalid');
 const code=qrcode(0,errorCorrectionLevel);code.addData(value,'Byte');code.make();
 return {modules:{size:code.getModuleCount(),get:(row,col)=>code.isDark(row,col)}};
}
export function toDataURL(value,{errorCorrectionLevel='M',margin=4,width=320}={}){
 if(!Number.isInteger(margin)||margin<4||margin>32||!Number.isInteger(width)||width<64||width>2048)throw new Error('invalid');
 const {modules}=create(value,{errorCorrectionLevel}),side=modules.size+2*margin,scale=Math.max(1,Math.ceil(width/side));
 const canvas=document.createElement('canvas');canvas.width=canvas.height=side*scale;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('unsupported');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#000';
 for(let row=0;row<modules.size;row++)for(let col=0;col<modules.size;col++)if(modules.get(row,col))ctx.fillRect((col+margin)*scale,(row+margin)*scale,scale,scale);
 return canvas.toDataURL('image/png');
}
export default {create,toDataURL};
