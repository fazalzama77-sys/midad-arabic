'use strict';
const walkthrough=[
 ['Today','house','Welcome to Midad','Start from zero and work towards Quran and Hadith reading in 180 study days. Tap Start lesson on Today. Complete the four activities in order, or tap a row to open it directly. Back saves your place. Resume lesson reopens the activity you left on that day. The clock is a reminder to stop after 20 minutes.'],
 ['Learning path','route','See where you’re going','Open a phase, then choose any day to enter its lesson. Tap the lesson title to switch activities. The top arrow returns you to the list. The seven phases run from the alphabet and vowels through grammar and tajweed to guided Quran, Hadith and independent reading. Today always returns to your first unfinished day.'],
 ['Read & listen','headphones','Learn from right to left','Try the warm-up before opening the answers. Look for the dots, read the card and tap Listen. Use 0.75× for a slower example. For a word, count from the right in its verse. The Hadith link opens the publisher’s listening page. Return here to continue.'],
 ['Speaking','mic','Check one sound at a time','In Pronunciation practice, tap Record and allow the microphone. Say the letter name or read the card once. Tap Stop. Compare Expected with Sounded like, replay that moment, follow the tip and Retry. Unclear means try again. Ask a teacher to check articulation and tajweed.'],
 ['Quick check','list-checks','Remember what you learned','Choose one answer. Green marks the correct option. Use Back and Next to revisit your answers and See results to finish. Mark all four activities complete to advance. Come back on your next study day, even if you missed yesterday.'],
 ['Practice','audio-lines','Build your own review list','Tap the bookmark on a card to save it. In Practice, open Saved cards or Review mistakes. Missed quiz items, Needs work and Save for review go there. Tap I know this now to remove a review item. You can record in any practice deck.'],
 ['Library','library-big','Find a passage or a rule','Reading room opens a Quran or Hadith lesson. Tajweed gives examples and links to practice. Study guide includes this tour, the reading key and sources. For a teacher check, use the speaking activity every sixth day.'],
 ['Progress & settings','goal','Plan your next session','Continue opens your last unfinished activity. Progress shows finished lessons, remaining time, quiz results and sound checks. A streak counts consecutive dates with a finished activity. Use the gear to choose 5–7 days a week, schedule optional reminders or enlarge Arabic. Study records stay on this device.']
];
function tour(n){
 if(!n)localStorage.setItem('midad-tour','seen');
 const [section,icon,title,body]=walkthrough[n];
 modal('<section class="tour"><span class="tile t'+n%4+'">'+ic(icon,26)+'</span><small>'+section+' · '+(n+1)+' of '+walkthrough.length+'</small><h2>'+title+'</h2><p>'+body+'</p><progress value="'+(n+1)+'" max="'+walkthrough.length+'"></progress><div class="between">'+
 (n?btn('tour('+(n-1)+')','Back','secondary'):btn('dialog.close()','Skip tour','text'))+
 (n+1===walkthrough.length?btn('go(0);day(resumeLesson().day)','Start learning','primary'):btn('tour('+(n+1)+')','Next '+ic('arrow-right',17),'primary'))+'</div></section>')
}
function manual(){
 return '<p>On a phone, use the tabs along the bottom. Path opens your learning plan. On a computer, use the top bar. Tap the Midad logo to return to Today.</p>'+walkthrough.map(([name,icon,title,body])=>'<details><summary>'+name+'</summary><p>'+body+'</p></details>').join('')+
 '<details><summary>Weekly goal, audio and privacy</summary><p>Tap the weekly count or gear to change your plan. The arrows in Letter spotlight change the example. Green dates show activity. Each lesson card has its own bookmark. Optional audio checks are computed here. The first web check downloads about 85 MB, best on Wi-Fi. Chrome or an up-to-date Android System WebView works best. Allow microphone access in site or device settings. If a check fails, listen to your own recording and try in a quieter place.</p><p>Recordings disappear on leaving a card. Quiz answers, time, ratings and practice counts stay in this app or browser. They do not sync between devices. Settings → Clear cache refreshes lesson files while preserving progress. Clearing all app data or browser storage in device settings removes progress.</p></details>'
}
function quizStats(items){
 let correct=0,total=0;
 for(const lesson of items){
  const answers=S.tests[lesson.day];if(!answers)continue;
  questions(lesson).forEach((q,i)=>{if(answers[i]!==undefined){total++;if(q.correct===answers[i])correct++}})
 }
 return {correct,total,label:total?Math.round(100*correct/total)+'%':'—'}
}
function duration(s){
 const m=Math.floor(s/60);
 return s>0&&s<60?'<1 min':m>=60?Math.floor(m/60)+'h '+m%60+'m':m+' min'
}
function showPhase(i){
 phase=i;go(1,true);document.querySelectorAll('.unit')[i].scrollIntoView()
}
function dashboard(){
 const resume=resumeLesson(),finished=course.filter(done).length,left=course.length-finished;
 const activitiesDone=course.reduce((t,c)=>t+stages(c).length,0);
 const est=course.reduce((t,c)=>t+[5,5,6,4].reduce((a,m,i)=>a+(stages(c).includes(i)?0:m),0),0);
 const scores=quizStats(course),voice=S.voice;
 const recent=Array.from({length:7},(_,i)=>dateOffset(i-6));
 const secs=recent.map(date=>S.times[dateKey(date)]||0);
 const peak=Math.max(1200,...secs);
 const metric=(value,name,sub)=>'<div class="panel metric"><small>'+name+'</small><h2>'+value+'</h2><small>'+sub+'</small></div>';
 const worst=Object.entries(voice.sounds).sort((a,b)=>b[1]-a[1]).slice(0,4);
 return heading('My progress',left?'Continue · Day '+resume.day+' · '+resume.title+' · Activity '+(nextActivity(resume)+1):'All lessons complete. Keep practising with fresh passages.')+
 '<section class="panel overall"><div class="between"><h2>'+finished+' of 180 lessons</h2><strong>'+Math.floor(100*finished/course.length)+'%</strong></div><progress max="180" value="'+finished+'"></progress><div class="between"><span>'+left+' left · '+activitiesDone+' of 720 activities done</span>'+btn(left?'day(resumeLesson().day)':'go(1)',left?'Continue':'Review','primary')+'</div></section>'+
 '<section class="grid metrics">'+metric(duration(est*60),'Study time left','About '+Math.ceil(left/S.goal)+' weeks at '+S.goal+' days/week')+metric(duration(Object.values(S.times).reduce((x,y)=>x+y,0)),'Lesson time',Object.keys(S.history).length+' active days · '+streak()+' day streak')+metric(scores.label,'Quiz accuracy',scores.correct+' correct / '+scores.total+' answered')+metric(S.mistakes.length,'To review',S.saved.length+' bookmarked cards')+'</section>'+
 '<div class="columns stats"><div><section class="panel report"><h3>Last seven days</h3><p>Lesson time · '+duration(secs.reduce((x,y)=>x+y,0))+'</p><div class="graph">'+recent.map((date,i)=>'<div><small>'+Math.floor(secs[i]/60)+'m</small><div><span style="height:'+secs[i]/peak*100+'%"></span></div><small>'+date.toLocaleDateString('en',{weekday:'short'})+'</small></div>').join('')+'</div></section>'+
 '<section class="panel report"><h3>Pronunciation checks</h3><p>'+voice.count+' checks · '+voice.clear+' aligned · '+voice.focus+' for practice · '+voice.partial+' partial · '+voice.retry+' unclear</p><small>Estimates from your recordings, including retries. A match covers only the sounds checked.</small>'+
 (worst.length?'<h3>Sounds to revisit</h3>'+worst.map(([sound,n])=>{const letter=alphabet.findIndex(x=>x.ar===sound[0]);return btn('openDeck(0,'+Math.max(0,letter)+')',ar(sound)+'<span>'+n+' suggestion'+(n===1?'':'s')+'</span>'+ic('chevron-right'),'dayrow')}).join(''):'<p>After a check, any suggested sounds will appear here.</p>')+
 btn('day(resumeLesson().day,2)','Practise speaking '+ic('mic',17),'text')+'</section></div>'+
 '<aside><section class="panel report"><h3>By phase</h3><p>Open a phase to pick a lesson.</p>'+
 phases.map((name,i)=>{const items=course.filter(c=>c.phase===i),n=items.filter(done).length,q=quizStats(items);return btn('showPhase('+i+')','<span>'+name+'</span><small>'+n+' / '+items.length+' · Quiz '+q.label+'</small><progress max="'+items.length+'" value="'+n+'"></progress>','phaseSummary')}).join('')+
 '<small>Quiz accuracy counts the answers currently saved, including partial quizzes.</small></section>'+
 '<section class="panel report"><h3>Review</h3><p>'+S.mistakes.length+' practice items · '+S.saved.length+' saved cards</p>'+btn('go(2)'+(S.mistakes.length?';openDeck(2)':''),'Open practice '+ic('arrow-right',16),'text')+'</section></aside></div>'
}
