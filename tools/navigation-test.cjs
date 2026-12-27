const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const url=process.argv[2]||'http://127.0.0.1:4791/';
 const page=await browser.newPage({viewport:{width:320,height:700}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(12000);
 const click=sel=>page.locator(sel).first().click();
 const tabClick=i=>click('nav button:nth-child('+i+')');
 const state=()=>page.evaluate(()=>[tab,d.day,step,pos]);
 await page.goto(url);
 fs.mkdirSync('build',{recursive:true});
 await page.waitForSelector('dialog[open] .tour');
 await page.screenshot({path:'build/tour.png'});
 for(let i=0;i<8;i++){
  assert.match(await page.innerText('.tour small'),new RegExp((i+1)+' of 8'));
  await click('.tour .primary');
 }
 assert.deepEqual(await state(),[0,1,0,0]);
 await click('.controls .primary');
 await tabClick(5);
 await click('.overall button');
 assert.deepEqual(await state(),[4,1,0,1]);
 await page.goBack();
 await page.waitForSelector('.overall');
 await click('.overall button');
 await click('.sessionTitle');
 await click('dialog .row:nth-child(3)');
 assert.deepEqual(await state(),[4,1,2,0]);
 await click('.sessionbar button');
 await click('.overall button');
 assert.deepEqual(await state(),[4,1,2,0]);
 await page.reload();
 assert.equal(await page.locator('dialog[open]').count(),0);
 await tabClick(5);await click('.overall button');
 assert.deepEqual(await state(),[4,1,2,0]);
 await click('.sessionbar button');await click('.phaseSummary:nth-of-type(2)');
 await click('.unit .dayrow');
 assert.deepEqual(await state(),[1,19,0,0]);
 await click('.sessionbar button');
 await tabClick(4);
 await click('.dayrow');
 assert.deepEqual(await state(),[3,85,0,0]);
 await click('.sessionbar button');
 await click('.tabs button:nth-child(2)');await click('summary');await click('details button');
 assert.deepEqual(await state(),[3,61,0,0]);
 await click('.sessionbar button');await click('.tabs button:nth-child(3)');await click('.prose button');
 await click('.tour .text');
 await tabClick(3);await click('.letters button');await click('.sessionbar button');
 assert.equal(await page.locator('.letters').count(),1);
 await click('.actions .round');
 await page.locator('#when').fill('18:15');
 await page.locator('.weekdays input').evaluateAll(xs=>xs.forEach((x,i)=>x.checked=i===6));
 await page.locator('.reminder button').first().scrollIntoViewIfNeeded();
 await page.screenshot({path:'build/reminders.png'});
 assert(await page.evaluate(()=>dialog.scrollWidth<=dialog.clientWidth));
 const [download]=await Promise.all([page.waitForEvent('download'),click('.reminder button')]);
 const event=fs.readFileSync(await download.path(),'utf8');
 assert.match(event,/DTSTART:\d{8}T181500/);assert.match(event,/BYDAY=SU;COUNT=180/);
 await click('dialog .close');
 console.log('Tour, Continue, Back, activity switch, reload, Library, Practice and calendar passed');
 const total=await page.evaluate(()=>{
  go(1);let opened=0;
  for(let x of course){
   if(phase!==x.phase)document.querySelectorAll('.unit>.row')[x.phase].click();
   document.querySelector('.unit [onclick="day('+x.day+')"]').click();
   if(step<0||d.day!==x.day||!document.querySelector('.study'))throw Error('Day '+x.day);
   document.querySelector('.sessionbar button').click();
   if(tab!==1||phase!==x.phase)throw Error('Return '+x.day);
   opened++;
  }
  go(0);start(3);
  for(let i=0;i<quiz.length;i++){jump(i);answer(quiz[i].correct)}
  complete();dialog.close();
  const stats=quizStats(course);
  start(3);answer((quiz[0].correct+1)%quiz[0].options.length);leaveStudy();
  if(stats.total!==5||quizStats(course).label!=='100%')throw Error('Retake erased score');
  return opened
 });
 assert.equal(total,180);assert.deepEqual(errors,[]);
 console.log('All 180 path buttons and return destinations passed. Quiz retake retained the score.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
