const cacheName='midad-'+new URL(self.registration.scope).pathname+'-v2';
const files=['./','index.html','style.css','icons.js','verses.js','course.js','words.js','reading.js','hadith.js','app.js','session.js','logo.svg','pattern.svg','dawn.webp','app.webmanifest','icon192.png','icon512.png',...['amiri','amiri-quran','lora','dm-sans'].map(f=>'fonts/'+f+'.woff2'),...Array.from({length:29},(_,i)=>'audio/'+i+'.mp3')];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await caches.delete('midad-'+new URL(self.registration.scope).pathname+'-v1');
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const res=await cache.match(req,{ignoreSearch:true});
  if(!res)return fetch(req);
  const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/);
  if(!range)return res;
  const data=await res.arrayBuffer(),start=Number(range[1]),end=Math.min(Number(range[2]||data.byteLength-1),data.byteLength-1);
  if(start>end)return new Response(null,{status:416});
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type'),'Content-Length':String(end-start+1),'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength}})
 })())
});
