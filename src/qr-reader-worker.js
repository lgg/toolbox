import jsQR from './vendor/jsqr.js';
self.onmessage=({data:{pixels,width,height}})=>{
 try{if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>4194304||!(pixels instanceof Uint8ClampedArray)||pixels.length!==width*height*4)throw Error('invalid');const result=jsQR(pixels,width,height,{inversionAttempts:'attemptBoth'});postMessage({found:!!result,text:result?.data??''})}catch{postMessage({error:'invalid'})}
};
