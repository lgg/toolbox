import md5Impl from './md5.js';
import sha256Impl from './sha256.js';
import sha512Impl from './sha512.js';

// Preserve the worker's incremental interface without collecting the entire file.
function adapter(impl){
 return {create(){
  const state=impl.create();let finished=false;
  return {update(bytes){if(finished||!(bytes instanceof Uint8Array))throw new Error('invalid');state.update(bytes);},digest(){if(finished)throw new Error('invalid');finished=true;return Uint8Array.from(state.array());}};
 }};
}
export const sha256=adapter(sha256Impl);
export const sha512=adapter(sha512Impl);
export const md5=adapter(md5Impl);
