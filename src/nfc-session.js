// A single active Web NFC operation. Dependencies are injectable for local tests.
// This module never starts an operation on its own and never makes a tag read-only.
export function createNfcSession({Reader=()=>globalThis.NDEFReader,onStatus=()=>{},onRead=()=>{},onError=()=>{}}={}){
 let current=null;
 const cancel=()=>{const old=current;current=null;old?.abort();return !!old};
 const makeReader=()=>{const C=Reader();if(typeof C!=='function')throw new DOMException('Web NFC unavailable','NotSupportedError');return new C()};
 return {
  get active(){return current!==null},cancel,
  async scan(){
   cancel();const controller=new AbortController();current=controller;
   try{
    const reader=makeReader();
    reader.addEventListener('reading',event=>{if(current!==controller)return;try{onRead(event.message.records)}catch(error){onError(error)}});
    reader.addEventListener('readingerror',()=>{if(current===controller)onError(new DOMException('NFC reading failed','NetworkError'))});
    await reader.scan({signal:controller.signal});if(current===controller)onStatus('scanning');
   }catch(error){if(current!==controller)return;cancel();throw error}
  },
  async write(records,confirmWrite){
   if(!Array.isArray(records)||!records.length)throw new Error('invalid');
   if(!confirmWrite())return false;
   cancel();const controller=new AbortController();current=controller;
   try{await makeReader().write({records},{signal:controller.signal,overwrite:true});if(current!==controller)return false;current=null;onStatus('written');return true}
   catch(error){if(current!==controller)return false;cancel();throw error}
  }
 };
}
