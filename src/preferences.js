(()=>{
 const root=document.documentElement, prefix='toolbox:', volatile=new Map();
 const storage={
  get(k){if(volatile.has(k))return volatile.get(k);try{return localStorage.getItem(prefix+k)}catch{return null}},
  set(k,v){try{localStorage.setItem(prefix+k,v);volatile.delete(k)}catch{volatile.set(k,v)}},
  remove(k){try{localStorage.removeItem(prefix+k);volatile.delete(k)}catch{volatile.set(k,null)}}
 };
 const mq=matchMedia('(prefers-color-scheme: dark)');
 const apply=()=>{const theme=storage.get('theme'),lang=storage.get('lang');root.dataset.theme=theme==='dark'||theme!=='light'&&mq.matches?'dark':'light';root.lang=lang==='ru'||lang!=='en'&&String(navigator.language||'').toLowerCase().startsWith('ru')?'ru':'en';dispatchEvent(new Event('toolbox:preferences'))};
 window.toolboxPreferences={apply,storage};
 if(mq.addEventListener)mq.addEventListener('change',apply);else mq.addListener?.(apply);
 addEventListener('storage',e=>{if(!e.key||e.key.startsWith(prefix)){if(e.key)volatile.delete(e.key.slice(prefix.length));else volatile.clear();apply()}});
 addEventListener('pageshow',apply);apply();
})();
