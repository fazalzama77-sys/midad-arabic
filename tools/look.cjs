const {chromium}=require('playwright');
(async()=>{
let b=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
const p=await b.newPage();
p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error') console.log(m.text())});
await p.goto(process.argv[2]||'http://127.0.0.1:4791/');
if(await p.locator('dialog[open]').count())await p.click('dialog .close');
for(const w of [1360,390]){
 await p.setViewportSize({width:w,height:940});
 await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'build/home'+w+'.png'});
}
await p.click('.hero button',{timeout:3000});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'build/lesson.png'});
await p.evaluate(()=>{day(88);start(0)});await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:'build/q.png'});
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
