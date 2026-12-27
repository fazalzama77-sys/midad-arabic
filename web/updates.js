'use strict';
let clearingCache=false;
function cachePrompt(){
 const info=isAndroidApp?'The built-in sound checker stays installed.':'Your next pronunciation check may download about 85 MB again.';
 modal('<h2>Clear cache?</h2><p>Keep progress, bookmarks, quiz results and reminders. Refresh the offline lessons and remove cached speech files. '+info+'</p><p>Connect to the internet first.</p><div class="between">'+btn('settings()','Cancel','text')+btn('clearStudyCache(this)','Clear cache','primary')+'</div><p role="status" id="cacheStatus"></p>')
}
async function clearStudyCache(button){
 const status=$('#cacheStatus');
 const show=msg=>{if(status?.isConnected&&dialog.open)status.textContent=msg;else toast(msg)};
 if(clearingCache)return show('Cache refresh already in progress.');
 if(!navigator.onLine)return show('You are offline. Reconnect and try again. Your offline lessons are still available.');
 if(checking||asking||recording?.state==='recording')return show('Finish your recording and sound check first.');
 if(!navigator.serviceWorker)return show('Cache management needs HTTPS and a supported browser.');
 clearingCache=true;button.disabled=true;
 let channel,timer;
 try{
  save();
  if(nativeReminders)location.href='midad://cache/clear';
  show('Refreshing offline lessons…');
  const reg=await navigator.serviceWorker.getRegistration();
  if(!reg?.active)return show('The offline app is still preparing. Try again in a moment.');
  channel=new MessageChannel();
  const success=await new Promise(resolve=>{
   timer=setTimeout(()=>resolve(false),60000);
   channel.port1.onmessage=e=>resolve(e.data===true);
   reg.active.postMessage('midad-clear-cache',[channel.port2])
  });
  if(!success)throw Error('Refresh unavailable');
  if(!clip&&!checking){listener?.terminate();listener=null}
  show('Cache cleared. Offline lessons are ready. Your progress is saved.');
  reg.update().catch(()=>{});
 }catch{show('Could not confirm the refresh. Check your connection and try again. Your study progress is safe.')}
 finally{channel?.port1.close();clearTimeout(timer);button.disabled=false;clearingCache=false}
}
// Each Pages deployment stamps sw.js with the Git revision. Never refresh mid-take.
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 let controlled=!!navigator.serviceWorker.controller,ready=false,reloading=false;
 function refresh(){
  if(!ready||reloading||clearingCache||document.hidden||checking||asking||clip||dialog.open||
     recording?.state==='recording'||audioEl&&!audioEl.paused)return;
  reloading=true;save();
  sessionStorage.setItem('midad-return',JSON.stringify({day:d.day,step,tab,phase,library,deck:deck?deckNumber:-1,pos,parentScroll}));
  location.reload()
 }
 const back=sessionStorage.getItem('midad-return');
 if(back){
  sessionStorage.removeItem('midad-return');
  try{
   const x=JSON.parse(back);d=course[x.day-1]||current();phase=x.phase;library=x.library;
   go(x.tab,true);if(x.step>=0)start(x.step);else if(x.deck>=0)openDeck(x.deck,x.pos);parentScroll=x.parentScroll||0;
   toast('Updated · Your place is saved')
  }catch{go(0)}
 }
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(controlled){ready=true;refresh()}
  controlled=true
 });
 let busy=false;
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  const probe=async()=>{
   if(ready)return refresh();
   if(busy||document.hidden||!navigator.onLine)return;
   busy=true;try{await reg.update()}catch{}finally{busy=false}
  };
  window.addEventListener('focus',probe);window.addEventListener('online',probe);
  document.addEventListener('visibilitychange',probe);
  setInterval(probe,30000);
  document.addEventListener('click',()=>{if(ready)setTimeout(refresh,300)});
 }).catch(()=>{})
}
