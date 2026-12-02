const factors={in:1,cm:2.54,mm:25.4};
export function convertLength(value,from,to){const n=Number(value);if(!Object.hasOwn(factors,from)||!Object.hasOwn(factors,to)||!Number.isFinite(n)||n<=0)throw new Error('invalid');const result=n/factors[from]*factors[to];if(!Number.isFinite(result)||result<=0)throw new Error('invalid');return result}
export function calculateDisplay({width,height,diagonal,unit='in',scale=100,dpi=160}) {
  const w=Number(width), h=Number(height), d=Number(diagonal), s=Number(scale), density=Number(dpi);
  const factor=Object.hasOwn(factors,unit)?factors[unit]:0;
  if(![w,h,d,s,density].every(x=>Number.isFinite(x)&&x>0)||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||!factor) throw new Error('invalid');
  const inches=d/factor, pixels=Math.hypot(w,h), ppi=pixels/inches;
  if(!Number.isFinite(ppi)||ppi<=0) throw new Error('invalid');
  const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a}; const g=gcd(w,h);
  const result={ppi,widthIn:w/ppi,heightIn:h/ppi,diagonalIn:inches,aspect:`${w/g}:${h/g}`,logicalWidth:w*100/s,logicalHeight:h*100/s,dpWidth:w*160/density,dpHeight:h*160/density};if(Object.values(result).some(v=>typeof v==='number'&&(!Number.isFinite(v)||v<=0)))throw new Error('invalid');return result;
}
export function resolutionFromPhysical({width,height,unit='in',ppi}){
 const f=Object.hasOwn(factors,unit)?factors[unit]:0;const w=Number(width),h=Number(height),p=Number(ppi);if(!f||![w,h,p].every(x=>Number.isFinite(x)&&x>0))throw new Error('invalid');const x=Math.round(w/f*p),y=Math.round(h/f*p);if(!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||x<1||y<1)throw new Error('invalid');const diagonal=Math.hypot(w,h);if(!Number.isFinite(diagonal))throw new Error('invalid');return {width:x,height:y,diagonal};
}
