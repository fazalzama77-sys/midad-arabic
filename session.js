let reveal=false,marked=false;
const stepKey=()=>d.day+'-'+step;
function recall(d){
 return [1,3,7,14,30].map(n=>course[d.day-n-1]).filter(Boolean).map(item=>({item,c:item.gloss||item.cards[d.day%item.cards.length]}))
}
function start(i){
 closeMedia();deck='';step=i;marked=stages(d).includes(step);active=d.cards;reveal=false;
 if(i===3){quiz=questions(d);if(marked)delete S.tests[d.day]}
 pos=marked?0:(S.positions[stepKey()]||0);
 render();scrollTo(0,0)
}
function jump(i){
 closeMedia();pos=i;reveal=false;
 if(!deck){S.positions[stepKey()]=i;save()}
 render()
}
function tick(){
 if(step<0||document.hidden||dialog.open)return;
 const key=dateKey();S.times[key]=(S.times[key]||0)+1;
 if(S.times[key]%5===0)save();
 if($('#timer'))$('#timer').textContent=timeLabel();
 if(S.times[key]===1200){
  closeMedia();modal('<h2>20 minutes complete</h2><p>Your place is saved. Take a break and continue on your next study day.</p>'+btn('go(0,true)','Finish for today','primary'))
 }
}
const timeLabel=()=>{let n=Math.max(0,1200-(S.times[dateKey()]||0));return pad(Math.floor(n/60),2)+':'+pad(n%60,2)};
setInterval(tick,1000);
function session(){
 const c=active[pos],test=step===3,number=test?quiz.length:active.length;
 const header='<div class="between sessionbar">'+btn('go(tab,true)',ic('arrow-left',18)+(deck?'Practice':'Day '+d.day),'text')+'<strong>'+(deck||'Activity '+(step+1)+' of 4')+'</strong>'+(deck?'':('<span class="clock">'+ic('timer',16)+'<span id="timer">'+timeLabel()+'</span></span>'))+'</div>';
 const task=deck||activities()[step][1];
 const instructions=[
 d.focus,
 d.phase===1?'Read the drill three times. Compare with the highlighted pattern in the example word below.':d.cards[0].had?'Listen for the excerpt in the full reading, which includes the narrator. Repeat just the excerpt and check its meaning.':'Play at normal speed. Follow the Arabic with your finger, then repeat twice without the audio.',
 d.day%6===0?'Teacher checkpoint · Read this aloud to a qualified teacher. Ask for one correction and repeat the line twice.':'Read aloud, then play back your voice. Check the mouth position, vowel length and pauses.',
 'Choose one answer. You can revisit any question.'
 ];
 let sub=deck?'Read aloud first, then reveal the answer.':instructions[step];
 let body=test?quizView():study(c);
 let previous=pos>0?btn('jump('+(pos-1)+')',ic('chevron-left',18)+' Back','secondary'):'<span></span>';
 let forward=pos+1<number?btn('jump('+(pos+1)+')','Next '+ic('arrow-right',18),'primary'):btn(deck?'go(2,true)':'complete()',deck?'End practice':test?'See results':'Finish activity','primary');
 if(test&&S.tests[d.day]?.[pos]===undefined)forward='<button class="primary" disabled>Choose an answer</button>';
 main.innerHTML='<section class="study">'+header+'<progress value="'+(pos+1)+'" max="'+number+'"></progress><div class="between"><h2>'+task+'</h2><small>'+(pos+1)+' / '+number+'</small></div><p>'+sub+'</p>'+
 (step===0&&pos===0&&d.day>1?revision():'')+body+'<div class="between controls">'+previous+forward+'</div></section>'
}
function revealNotes(){
 const old=document.querySelector('.card audio'),playing=old&&!old.paused;
 reveal=true;render();
 if(old){document.querySelector('.card audio')?.replaceWith(old);if(playing)old.play().catch(()=>{})}
}
function revision(){
 return '<details class="recall" open><summary>Warm up · Recall '+recall(d).length+' past item'+(recall(d).length===1?'':'s')+'</summary><p>Give yourself two minutes. Read each item first, then tap it to check.</p>'+recall(d).map(({item,c})=>'<details><summary>Day '+item.day+' '+ar(c.ar,c.ref?'q':'')+'</summary><p>'+c.label+' · '+c.note+'</p>'+soundButtons(c)+'</details>').join('')+'</details>'
}
function soundButtons(c){
 if(c.had&&c.ar.length>0&&d.cards.includes(c)&&!deck)return '<p>Full Hadith '+c.had+' · Al-Huda Media</p><audio style="width:100%" controls preload="none" onplay="stopSound()" src="https://data.alhudamedia.com/Fh/Forty-Hadith-Audio/nawawi'+pad(c.had,2)+'.mp3"></audio>';
 if(!c.url)return '';
 const i=register(c);
 return '<div class="audio">'+btn('listen('+i+',this)',ic('volume-2')+' Listen','listen')+btn('listen('+i+',this,0.75)','0.75×','secondary','Listen slowly')+'</div>'
}
function source(c){
 return c.ref?external('https://quran.com/'+c.ref.replace(':','/'),'Quran '+c.ref+' · Tanzil'):c.had?external('https://sunnah.com/nawawi40:'+c.had,'Nawawi '+c.had+' · excerpt'):''
}
function study(c){
 const hide=(deck||step===1||step===2)&&!reveal,id=cardKey(c);
 const symbol=c.letter?'big':c.ref?'q':c.ar.length>30?'passage':'';
 const extra=d.gloss&&!deck?'<div class="gloss">'+ar(d.gloss.ar,d.gloss.ref?'q':'')+' · '+d.gloss.label+'</div>':'';
 const details='<div class="answer"><h3>'+c.label+'</h3>'+extra+(c.note!==d.focus||step!==0||deck?'<p>'+c.note+'</p>':'')+
 (c.letter?forms(c):'')+'</div>';
 let model=!deck&&d.model?'<div class="example"><strong>Listen in context</strong>'+ar(d.model.ar,'q')+soundButtons(d.model)+source(d.model)+'<br>'+external('https://arabicquick.com/alphabet-chart','Hear individual vowel sounds')+'</div>':'';
 let block='<div class="panel card">'+iconBtn('bookmark('+id+',this)','bookmark','Save card',S.saved.includes(id)?'saved':'')+ar(c.ar,symbol)+soundButtons(c)+
 (hide?btn('revealNotes()','Show reading notes '+ic('chevron-down',16),'text reveal'):details)+
 '<div class="source">'+source(c)+'</div></div>'+model;
 if(deck==='Review mistakes')block+=btn('mastered('+id+')','I know this now '+ic('check'),'text');
 if(step===2)block+='<div class="panel recorder"><div class="between"><strong>My recording</strong>'+btn('record(this)',ic('mic',17)+' Record','primary')+'</div><div id="playback"><small>Private · up to 45 seconds · discarded when you leave this card</small></div><div class="ratings">How did it sound? '+['Needs work','Comfortable'].map((t,i)=>btn('rate('+i+',this)',t,S.ratings[d.day+"-"+pos]===i?'listen':'secondary')).join('')+'</div></div>';
 if(c.had&&!deck&&step===1)block+='<p>Read as ordinary Arabic prose. Ask a teacher about any missing vowel. Use the source link for context.</p>';
 return block
}
function forms(c){
 const a=c.ar,join=!('ادذرزوء'.includes(a));
 return '<div class="forms">'+[a,join?a+'ـ':a,join?'ـ'+a+'ـ':a==='ء'?a:'ـ'+a,a==='ء'?a:'ـ'+a].map((l,i)=>'<div>'+ar(l)+'<small>'+['Alone','Start','Middle','End'][i]+'</small></div>').join('')+'</div>'
}
function rate(i,b){if(!i){const id=cardKey(active[pos]);if(!S.mistakes.includes(id))S.mistakes.push(id);toast('Added to Practice → Review mistakes')}S.ratings[d.day+'-'+pos]=i;save();b.parentNode.querySelectorAll('button').forEach((e,j)=>e.className=j===i?'listen':'secondary')}
function bookmark(id,b){let i=S.saved.indexOf(id);if(i===-1)S.saved.push(id);else S.saved.splice(i,1);save();b.classList.toggle('saved');toast(i===-1?'Saved to Practice':'Removed from saved cards')}
function mastered(id){S.mistakes=S.mistakes.filter(x=>x!==id);save();if(!S.mistakes.length)go(2);else openDeck(2,Math.min(pos,S.mistakes.length-1))}
function questions(lesson){
 const out=[],items=lesson.gloss?[lesson.gloss]:lesson.cards;
 function make(c,field,k){
  let options=[c],pool=[...items,...(lesson.gloss?course.filter(x=>x.gloss&&!!x.gloss.had===!!c.had).map(x=>x.gloss):[])];
  for(let r of pool)if(!options.some(x=>x.ar===r.ar||x.label.toLowerCase()===r.label.toLowerCase())&&options.length<3)options.push(r);
  let correct=(lesson.day+k*5+Math.floor(k/2))%options.length;
  options.splice(correct,0,options.shift());
  out.push({c,field,options:options.map(x=>x[field]),correct})
 }
 if(lesson.check){
  const options=lesson.day%2?lesson.check:[...lesson.check].reverse();
  out.push({c:items[0],options,correct:options.indexOf(lesson.check[0]),rule:true});
 }else{
  items.slice(0,5).forEach((c,i)=>make(c,'label',i));
  if(items.length<=3)items.forEach((c,i)=>make(c,'ar',items.length+i))
 }
 if(lesson.phase===0||lesson.phase===2){
  const c=items[lesson.day%items.length];make(c,'ar',out.length);
  out.at(-1).ear=true
 }
 if(lesson.phase>=3){
  let c=lesson.cards.at(-1),parts=c.ar.split(' ');
  if(parts.length>=3){
   let correct=lesson.day%3,opts=[...new Set(parts.slice(0,-1))].filter(p=>p!==parts.at(-1)).slice(0,2);
   if(opts.length===2){opts.splice(correct,0,parts.at(-1));out.push({c,options:opts,correct,end:true})}
  }
 }
 return out
}
function quizView(){
 const q=quiz[pos],choice=S.tests[d.day]?.[pos],answered=choice!==undefined;
 const prompt=q.ear?'Listen, then choose what you heard.':q.rule?'Which cue matches “'+d.title+'”?':q.end?'Which word finishes this reading?':q.field==='ar'?'Choose the Arabic for':q.c.letter?'Which letter is this?':q.c.drill?'How do you read this?':'What does this mean here?';
 const value=q.end?q.c.ar.split(' ').slice(0,-1).join(' ')+' …':q.c.ar;
 return '<div class="panel question"><strong>'+prompt+'</strong>'+(q.ear?soundButtons(q.c):q.field==='ar'?'<h2>'+q.c.label+'</h2>':ar(value,q.c.ref?'q':''))+
 (q.ear?'<details><summary>Text alternative</summary>'+q.c.label+'</details>':'')+
 q.options.map((v,i)=>btn('answer('+i+')',q.field==='ar'||q.end?ar(v,q.c.ref?'q':''):v,'option '+(answered?(i===q.correct?'right':i===choice?'wrong':''):''))).join('')+
 (answered?'<p><strong>'+(choice===q.correct?'Correct.':'Review the green answer.')+'</strong> '+q.c.note+'</p>':'')+'</div>'
}
function answer(i){
 const results=S.tests[d.day]??={};if(results[pos]!==undefined)return;
 results[pos]=i;const id=cardKey(quiz[pos].c);
 stopSound();if(i!==quiz[pos].correct&&!S.mistakes.includes(id))S.mistakes.push(id);
 save();render()
}
function complete(){
 if(step===3){
  const missing=quiz.findIndex((q,i)=>S.tests[d.day]?.[i]===undefined);if(missing>=0)return jump(missing)
 }
 closeMedia();(S.steps[d.day]??=[]);if(!marked)S.steps[d.day].push(step);
 delete S.positions[stepKey()];S.history[dateKey()]=true;save();
 let score=step===3?quiz.filter((q,i)=>q.correct===S.tests[d.day][i]).length+' / '+quiz.length+' correct. Missed items are in Practice.':'';
 const next=[0,1,2,3].find(i=>!stages(d).includes(i));
 if(next===undefined||step===3){
 modal('<h2>'+(done(d)?'Day '+d.day+' complete':'Check complete')+'</h2><p>'+score+'</p><p>'+(done(d)?course.every(done)?'You finished the course. Ask your teacher to assess a new Quran passage and Hadith.':'Rest for today. Your next lesson is Day '+current().day+'.':'Your other activities are still available.')+'</p>'+btn('go(0,'+!done(d)+')','Back to Today','primary'));
 dialog.oncancel=()=>{dialog.oncancel=null;go(0,!done(d))};
 dialog.onclose=()=>{dialog.oncancel=null;dialog.onclose=null;if(step>=0)go(0,!done(d))}
 }else start(next)
}
function stopSound(){
 if(audioEl){audioEl.pause();audioEl=null}
 document.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'))
}
function listen(i,b,speed=1){
 let pause=b.classList.contains('playing');stopSound();if(pause)return;
 if(recording?.state==='recording')return toast('Stop recording first.');
 document.querySelectorAll('audio').forEach(a=>a.pause());
 const a=audioEl=new Audio(refs[i].url);a.playbackRate=speed;b.classList.add('playing');
 a.onended=()=>b.classList.remove('playing');
 a.play().catch(()=>{b.classList.remove('playing');if(audioEl===a)toast('Audio unavailable. Check your connection or open the source link.')})
}
function closeMedia(){
 stopSound();clearTimeout(recTimer);recId=Symbol();asking=false;
 if(recording?.state==='recording')recording.stop();
 recording=null;stream?.getTracks().forEach(t=>t.stop());stream=null;
 if(clip)URL.revokeObjectURL(clip);clip=null;
 document.querySelectorAll('audio').forEach(a=>a.pause())
}
async function record(b){
 if(recording?.state==='recording'){recording.stop();return}
 if(asking)return;closeMedia();const id=recId;asking=true;
 try{
 const st=await navigator.mediaDevices.getUserMedia({audio:true});
 if(id!==recId){st.getTracks().forEach(t=>t.stop());return}
 stream=st;const parts=[],rec=recording=new MediaRecorder(st);
 rec.ondataavailable=e=>parts.push(e.data);
 rec.onstop=()=>{
  st.getTracks().forEach(t=>t.stop());if(id!==recId)return;
  clearTimeout(recTimer);clip=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));
  $('#playback').innerHTML='<audio controls src="'+clip+'"></audio>';b.innerHTML=ic('mic',17)+' Retry';
 };
 rec.start();b.innerHTML=ic('square',16)+' Stop';$('#playback').textContent='Recording…';recTimer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},45000)
 }catch(e){closeMedia();toast('Microphone unavailable. Allow microphone access or practise aloud without recording.')}
 finally{asking=false}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSound();if(recording?.state==='recording')recording.stop();save()}});
go(0);
if('serviceWorker' in navigator&&location.hostname!=='appassets.androidplatform.net')navigator.serviceWorker.register('./sw.js').catch(()=>{});
