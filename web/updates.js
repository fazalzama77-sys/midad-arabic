'use strict';
// Each Pages deployment stamps sw.js with the Git revision. Never refresh mid-take.
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 let controlled=!!navigator.serviceWorker.controller,ready=false,reloading=false;
 function refresh(){
  if(!ready||reloading||document.hidden||checking||asking||clip||dialog.open||
     recording?.state==='recording'||audioEl&&!audioEl.paused)return;
  reloading=true;save();
  sessionStorage.setItem('midad-return',JSON.stringify({day:d.day,step,tab,phase,library}));
  location.reload()
 }
 const back=sessionStorage.getItem('midad-return');
 if(back){
  sessionStorage.removeItem('midad-return');
  try{
   const x=JSON.parse(back);d=course[x.day-1]||current();phase=x.phase;library=x.library;
   go(x.tab,true);if(x.step>=0)start(x.step);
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
