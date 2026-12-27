const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const ctx=await browser.newContext({viewport:{width:360,height:790}}),page=await ctx.newPage();
  const url=process.argv[2]||'http://127.0.0.1:4791/';
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await page.click('dialog .close');
  await page.click('.hero button');
  await page.click('.card .round');
  await page.click('.controls .primary');
  const before=await page.evaluate(async()=>{
   const scope=(await navigator.serviceWorker.ready).scope;
   const name=(await caches.keys()).find(n=>n.startsWith('midad-'+new URL(scope).pathname+'-'));
   window.engine='midad-engine-zip2-'+scope;
   const shell=await caches.open(name);
   await shell.put('app.js',new Response('stale'));
   await shell.put('obsolete.js',new Response('old'));
   await (await caches.open(window.engine)).put('engine/test',new Response('data'));
   await (await caches.open('other-app')).put('keep',new Response('other'));
   S.tests[1]={0:1};S.reminder={time:'17:30',mask:31};save();
   return [S.saved,S.tests,S.positions,S.reminder,S.resume]
  });
  await page.click('.actions .round');
  await page.getByRole('button',{name:'Clear cache'}).click();
  await page.click('button:text-is("Cancel")');
  assert(await page.evaluate(()=>caches.has(window.engine)));
  await page.getByRole('button',{name:'Clear cache'}).click();
  await ctx.setOffline(true);
  await page.click('dialog .primary');
  await page.waitForSelector('#cacheStatus:text("offline")');
  assert(await page.evaluate(()=>caches.has(window.engine)));
  await ctx.setOffline(false);
  await page.waitForFunction(()=>navigator.onLine);
  await page.click('dialog .primary');
  await page.waitForFunction(()=>!clearingCache,null,{timeout:65000});
  assert.match(await page.innerText('#cacheStatus'),/Cache cleared/);
  assert(await page.evaluate(async()=>!(await caches.has(window.engine))&&await caches.has('other-app')&&!(await caches.match('obsolete.js'))&&(await (await caches.match('app.js')).text()).includes('resumeLesson')));
  await ctx.setOffline(true);
  await page.reload();
  await page.click('.hero button');
  assert.deepEqual(await page.evaluate(()=>[S.saved,S.tests,S.positions,S.reminder,S.resume]),before);
  assert.equal(await page.evaluate(()=>pos),1);
  assert.deepEqual(errors,[]);
  console.log('Cache cancel, offline guard, stale file replacement, speech cache removal, unrelated cache, lesson, saved data and offline restart passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
