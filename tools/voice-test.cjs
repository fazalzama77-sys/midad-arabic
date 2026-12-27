const {chromium}=require('playwright'),assert=require('assert');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
try{
 const ctx=await browser.newContext({viewport:{width:390,height:850}});
 const p=await ctx.newPage(),url=process.argv[2]||'http://127.0.0.1:4791/';
 p.on('pageerror',e=>console.log('Page error',e.message));
 p.on('console',m=>{if(m.type()==='error')console.log(m.text())});
 await p.goto(url);await p.evaluate(()=>navigator.serviceWorker.ready);
 if(!await p.locator('dialog[open]').count())await p.click('.orientation button');
 for(let i=1;i<8;i++)await p.click('dialog .primary');
 await p.click('dialog .primary');
 await p.evaluate(()=>{go(2);openDeck(0,20)});
 async function say(index){
  await p.evaluate(async i=>{
    closeMedia();attachClip(await (await fetch('audio/'+i+'.mp3')).blob())
  },index);
  await p.waitForFunction(()=>!checking,null,{timeout:180000});
  const feedback=await p.locator('#feedback').innerText();
  console.log(feedback);return feedback
 }
 assert.match(await say(21),/Try this correction/);
 await p.click('.reveal');
 await p.click('#feedback button:has-text("Letter name")');
 await p.waitForFunction(()=>audioEl?.currentTime>0&&audioEl.src.endsWith('audio/20.mp3'));
 await p.locator('#feedback').scrollIntoViewIfNeeded();await p.screenshot({path:'build/feedback.png'});
 assert.match(await say(20),/Closer on this try/);
 await p.evaluate(()=>go(4));await p.screenshot({path:'build/report.png',fullPage:true});
 assert.equal(await p.evaluate(()=>S.voice.count),2);
 await p.reload();assert.equal(await p.evaluate(()=>S.voice.focus),1);
 await ctx.setOffline(true);await p.reload();await p.evaluate(()=>{go(2);openDeck(0,20)});
 assert.match(await say(21),/Try this correction/);console.log('Offline and live checks passed');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
