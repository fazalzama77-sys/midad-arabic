const prefix='midad-'+new URL(self.registration.scope).pathname+'-';
const cacheName=prefix+'__REVISION__',engineCache='midad-engine-zip2-'+self.registration.scope;
const files=['./','phonetics.js','coach.js','progress.js','updates.js','learn.css','engine/listener.mjs','index.html','style.css','icons.js','verses.js','course.js','words.js','reading.js','hadith.js','app.js','session.js','logo.svg','pattern.svg','dawn.webp','app.webmanifest','icon192.png','icon512.png',...['amiri','amiri-quran','lora','dm-sans'].map(f=>'fonts/'+f+'.woff2'),...Array.from({length:29},(_,i)=>'audio/'+i+'.mp3')];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await Promise.all(files.map(async name=>{
  const url=new URL(name,self.registration.scope);
  url.searchParams.set('build',cacheName);
  const response=await fetch(url,{cache:'reload'});
  if(!response.ok)throw Error('Failed '+name);
  await cache.put(name,response)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const engine=req.url.includes('/engine/')&&!req.url.includes('/listener.mjs');
  const cache=await caches.open(engine?engineCache:cacheName);
  const res=await cache.match(req,{ignoreSearch:true});
  if(!res){
   const remote=await fetch(req);
   if(engine&&remote.status===200)await cache.put(req,remote.clone()).catch(()=>{});
   return remote
  }
  const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/);
  if(!range)return res;
  const data=await res.arrayBuffer(),start=Number(range[1]),end=Math.min(Number(range[2]||data.byteLength-1),data.byteLength-1);
  if(start>end)return new Response(null,{status:416});
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type'),'Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength}})
 })())
});
