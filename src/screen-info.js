// Browser-provided geometry only. CSS pixels and DPR do not reveal physical DPI.
const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0?v:null;
export function screenSnapshot(screen,ratio){
 const width=positive(screen?.width),height=positive(screen?.height),dpr=positive(screen?.devicePixelRatio)??positive(ratio);
 if(!width||!height)throw Error('unsupported');
 const estimate=n=>{const x=Math.round(n*dpr);return dpr&&Number.isSafeInteger(x)&&x>0?x:null};
 return {width,height,dpr,pixelWidth:estimate(width),pixelHeight:estimate(height),availWidth:positive(screen.availWidth),availHeight:positive(screen.availHeight),colorDepth:positive(screen.colorDepth),orientation:typeof screen.orientation?.type==='string'?screen.orientation.type:null,label:typeof screen.label==='string'?screen.label:'',primary:screen.isPrimary===true};
}
export function attachScreenInfo({win=window,select,readout,status,renderText,apply,signal}){
 let details=null,selected=null,screenListeners=[],media=null,mediaListener=null;
 const listen=(target,type,fn)=>{target?.addEventListener?.(type,fn,{signal});};
 const refresh=()=>{
  if(signal.aborted)return;
  const screens=details?Array.from(details.screens):[];
  if(selected&&!screens.includes(selected))selected=null;
  const options=[['current',renderText('Current screen','Текущий экран')],...screens.map((s,i)=>[String(i),s.label||renderText('Screen '+(i+1),'Экран '+(i+1))])];
  select.replaceChildren(...options.map(([v,label])=>{const o=win.document.createElement('option');o.value=v;o.textContent=label;return o}));
  select.value=selected?String(screens.indexOf(selected)):'current';
  try{const current=selected||details?.currentScreen||win.screen;const info=screenSnapshot(current,!selected?win.devicePixelRatio:undefined);
   const pair=(a,b)=>a&&b?a+' × '+b:'—';
   readout.textContent=[
    renderText('CSS screen size','Размер экрана (CSS)')+': '+pair(info.width,info.height),
    renderText('Estimated pixel resolution','Оценка разрешения в пикселях')+': '+pair(info.pixelWidth,info.pixelHeight),
    'DPR: '+(info.dpr??'—'),
    renderText('Available area (CSS)','Доступная область (CSS)')+': '+pair(info.availWidth,info.availHeight),
    renderText('Color depth','Глубина цвета')+': '+(info.colorDepth??'—'),
    ...(info.orientation?[renderText('Orientation','Ориентация')+': '+info.orientation]:[])
   ].join('\n');
  }catch{readout.textContent=renderText('Screen information unavailable.','Информация об экране недоступна.')}
 };
 const bindScreens=()=>{for(const [s,fn] of screenListeners)s.removeEventListener('change',fn);screenListeners=[];for(const s of details?.screens||[]){const fn=()=>refresh();listen(s,'change',fn);screenListeners.push([s,fn])}};
 const watchDpr=()=>{if(media&&mediaListener)media.removeEventListener?.('change',mediaListener);media=win.matchMedia?.('(resolution: '+win.devicePixelRatio+'dppx)');mediaListener=()=>{refresh();watchDpr()};listen(media,'change',mediaListener)};
 listen(select,'change',()=>{selected=details?.screens[Number(select.value)]||null;refresh()});listen(win,'resize',refresh);listen(win.screen?.orientation,'change',refresh);listen(win,'focus',refresh);watchDpr();refresh();
 return {refresh,async enable(){if(typeof win.getScreenDetails!=='function'){status(renderText('Screen selection is not supported by this browser. Move the window to another display and refresh.','Выбор экранов недоступен в этом браузере. Перенесите окно на другой монитор и обновите данные.'));return}
  try{const next=await win.getScreenDetails();if(signal.aborted)return;if(details!==next){details=next;listen(details,'screenschange',()=>{bindScreens();refresh()});listen(details,'currentscreenchange',refresh);bindScreens()}refresh();status(renderText('Displays available. Choose a screen.','Мониторы доступны. Выберите экран.'))}
  catch{if(!signal.aborted)status(renderText('Screen permission denied or unavailable. Current-screen mode remains available.','Разрешение не предоставлено или недоступно. Данные текущего экрана остаются доступны.'))}
 },use(){const info=screenSnapshot(selected||details?.currentScreen||win.screen,!selected?win.devicePixelRatio:undefined);if(!info.pixelWidth||!info.pixelHeight)throw Error('unsupported');apply(info)}};
}
