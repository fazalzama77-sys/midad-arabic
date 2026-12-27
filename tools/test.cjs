const {chromium}=require('playwright'),assert=require('assert');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{
const ctx=await b.newContext({viewport:{width:390,height:844}});let p=await ctx.newPage(),errors=[];
const url=process.argv[2]||'http://127.0.0.1:4791/';
p.on('pageerror',e=>{errors.push(e);console.error(e)});p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
p.setDefaultTimeout(10000);
await p.goto(url);
await p.evaluate(()=>navigator.serviceWorker.ready);console.log('service worker ready');
for(let width of [320,360,390,768,912,1280]){
 await p.setViewportSize({width,height:844});
 const overflow=await p.evaluate(()=>{const bad=[];for(let i=0;i<5;i++){go(i);if(document.body.scrollWidth>innerWidth)bad.push(i)}go(0);return bad});
 assert.deepStrictEqual(overflow,[],'Main page width '+width)
}
await p.setViewportSize({width:390,height:844});
const click=s=>p.locator(s).first().click(),next=()=>click('.controls .primary');
await click('.hero button');await click('.card .round');await click('.card .audio button');
await p.waitForFunction(()=>audioEl&&audioEl.currentTime>0);await next();await next();
await click('.reveal');await next();await next();
await click('.recorder button');await p.waitForSelector('#playback:text("Recording")');await p.waitForTimeout(750);
await click('.recorder button');await p.waitForSelector('#playback audio');await p.evaluate(()=>document.querySelector('#playback audio').play());
await click('.ratings button');await next();await next();
await click('.option');await next();await p.reload();
await click('.hero button');assert.equal(await p.evaluate(()=>pos),1);
await click('.controls .secondary');assert(await p.locator('.option.right').count());await next();
for(let i=1;i<5;i++){await click('.option');await next()}
await click('dialog .primary');await p.reload();
assert.equal(await p.evaluate(()=>d.day),2);
await click('nav button:nth-child(2)');await click('.dayrow');await click('.actions .round');await click('dialog .tabs button');await click('.close');
await click('nav button:nth-child(3)');await click('.stack:nth-child(4)');await click('.reveal');await click('nav button:nth-child(4)');await click('.tabs button:nth-child(2)');await click('details summary');await click('details button');assert.equal(await p.evaluate(()=>d.day),61);
console.log('day completion, fake microphone recording/playback, saved quiz, bookmark, settings, library ok');
for(let day of [61,37,133]){
 await p.evaluate(day=>{window.day(day);start(1)},day);
 if(day===133){assert.match(await p.locator('.card a').first().getAttribute('href'),/farhathashmi/);continue}
 await click('.card .audio button');

 await p.waitForFunction(()=> (audioEl||document.querySelector('.card audio'))?.currentTime>0);
 console.log('audio plays',day)
}
const checks=await p.evaluate(()=>{
 let qcount=0,total=0,overflow=[];
 for(let lesson of course){
  d=lesson;day(d.day);
  if(document.body.scrollWidth>innerWidth)overflow.push(['home',d.day]);
  for(let i=0;i<4;i++){
   start(i);total++;
   if(document.body.scrollWidth>innerWidth)overflow.push([i,d.day]);
   if(document.body.innerText.includes('undefined'))throw Error('undefined '+d.day);
  }
  for(let [index,q] of quiz.entries()){
   jump(index);
   if(document.querySelectorAll('.option').length!==q.options.length)throw Error('Missing option '+d.day);
   if(new Set(q.options).size<2||!q.options[q.correct]||q.options.includes(undefined))throw Error('Bad question '+d.day+JSON.stringify(q));
   qcount++
  }
 }
 return {qcount,total,overflow}
});
console.log(checks);assert.equal(checks.overflow.length,0);
await p.close();await ctx.setOffline(true);p=await ctx.newPage();await p.goto(url);await click('.hero button');await click('.card .audio button');await p.waitForFunction(()=>audioEl&&audioEl.currentTime>0);
assert.equal(await p.evaluate(()=>d.day),2);console.log('offline reopen and sound ok');
assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
