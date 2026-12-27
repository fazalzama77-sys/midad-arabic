'use strict';
let listener,runNo=0,checking=false,latestBlob,killTimer;
S.voice??={count:0,clear:0,retry:0,focus:0,partial:0,days:{},sounds:{},cards:{}};
function resetCoach(){
 runNo++;latestBlob=null;
 if(checking){listener?.terminate();listener=null}
 clearTimeout(killTimer);checking=false
}
function coachPanel(c){
 const lesson=step===2;
 return '<section class="panel recorder"><div class="between"><h3>Pronunciation coach</h3>'+btn('record(this)',ic('mic',17)+' Record','primary record')+'</div>'+
 '<p>'+(c.letter?'Say the name <strong>'+c.label+'</strong> once. I’ll check its opening sound.':c.drill?'Read the marked sounds once, including short vowels.':'Read only the Arabic on this card, slowly and clearly.')+'</p>'+
 '<div id="playback"><small>Private · 45 seconds max · no voice uploads</small></div>'+
 '<div id="feedback" aria-live="polite"></div><small class="modelNote">On-device estimates · '+(isAndroidApp?'included with the app':'about 85 MB on first check')+' · review with a teacher</small>'+
 (lesson?'<div class="ratings">My own rating '+['Needs work','Comfortable'].map((t,i)=>btn('rate('+i+',this)',t,S.ratings[d.day+'-'+pos]===i?'listen':'secondary')).join('')+'</div>':'')+'</section>'
}
function guideSound(b){
 const letter=alphabet.find(c=>c.ar===b)||alphabet[b==='ء'?28:0];
 return letter.label+' · '+letter.note
}
function hint(problem){
 if(problem.kind==='miss')return 'I could not place this word in your reading. Try it with the words immediately before and after it.';
 if(problem.kind==='sound')return guideSound(problem.want);
 const v=problem.want.at(-1);
 const cue=({'َ':'Fatḥa · Relax your jaw and open for a.','ِ':'Kasra · Raise the front of your tongue for i.','ُ':'Ḍamma · Round your lips for u.'})[v];
 return cue+(problem.kind==='length'?(problem.long?' Sustain it for two even beats.':' Keep this to one short beat.'):' Practise just this syllable three times, then read it in the word.')
}
function hearPart(seconds){
 if(!latestBlob)return;
 const a=$('#playback audio');stopSound();document.querySelectorAll('audio').forEach(x=>x.pause());
 a.currentTime=Math.max(0,seconds-.55);
 a.ontimeupdate=()=>{if(a.currentTime>seconds+.85){a.pause();a.ontimeupdate=null}};
 a.play().catch(()=>toast('Use the recording controls to play it back.'))
}
function saveProblem(id,b){
 if(!S.mistakes.includes(id))S.mistakes.push(id);
 save();b.textContent='Saved for review'
}
function feedback(c,result){
 const {status,issues,words}=result;
 const id=cardKey(c),v=S.voice;
 v.count++;v.days[dateKey()]=(v.days[dateKey()]||0)+1;
 v[({unclear:'retry',match:'clear',partial:'partial',focus:'focus'})[status]]++;
 const previous=v.cards[id];v.cards[id]=status;
 let html='';
 if(status==='unclear'){
  html='<h3>Try a clearer take</h3><p>I couldn’t identify enough sounds reliably. Pause the example, move closer to the microphone and say the card once. Very short sounds can be hard to detect.</p>'
 }else if(status==='match'||status==='partial'){
  html='<h3>'+((status==='partial')?'Partial match':previous==='focus'?'Closer on this try':'Sounds aligned')+'</h3><p>'+(c.letter?'The opening sound resembles '+c.label+'. Check the rest of the name against the example.':status==='partial'?'I recognised most of the line. Some sounds were unclear. Read each word slowly and try once more.':'The sounds checked matched this prompt. Check length, articulation and stops with your teacher.')+'</p>'
 }else{
  html='<h3>Try this correction</h3>';
  for(const issue of issues.slice(0,3)){
   const {w,want,got,kind,t}=issue;
   if(want){v.sounds[want]=(v.sounds[want]||0)+1}
   html+='<div class="correction">'+(c.letter?'Opening sound':'Word '+(w+1)+' · '+ar(words[w]))+
   (got?'<div class="compare"><div>Expected'+ar(want)+'</div><div>Sounded like'+ar(got)+'</div></div>':kind==='length'?'<p>Check the length of '+ar(want)+'</p>':'')+
   '<p>'+hint(issue)+'</p>'+
   (t!=null?btn('hearPart('+Number(t.toFixed(2))+')',ic('ear',16)+' My voice near '+Math.max(0,t).toFixed(1)+'s','text'):'')+
   (kind==='sound'?btn('listen(register(alphabet['+alphabet.indexOf(alphabet.find(x=>x.ar===want)||alphabet[28])+']),this)',ic('volume-2',16)+' Letter name','text'):'')+'</div>'
  }
  html+=btn('saveProblem('+id+',this)','Save for review','secondary')
 }
 save();$('#feedback').innerHTML='<div class="result '+status+'">'+html+'</div>';
}
async function checkClip(){
 const c=active[pos],blob=latestBlob;
 if(!blob||checking)return;
 const id=++runNo;checking=true;
 const message=t=>{if(id===runNo&&$('#feedback'))$('#feedback').innerHTML=t};
 function fail(){
  if(id!==runNo)return;
  listener?.terminate();listener=null;checking=false;clearTimeout(killTimer);
  message('<p>Couldn’t load the sound checker. Check your connection and use a recent Chrome or Android System WebView. Your recording can still be played.</p>'+btn('checkClip()','Try check again','secondary'))
 }
 message('<p>Checking your recording…</p>');
 try{
  const ctx=new OfflineAudioContext(1,16000,16000);
  const pcm=(await ctx.decodeAudioData(await blob.arrayBuffer())).getChannelData(0);
  if(runNo!==id)return;
  let peak=0,activeFrames=0,clipCount=0;
  for(let i=0;i<pcm.length;i+=320){
   let sum=0;
   for(let j=i;j<Math.min(i+320,pcm.length);j++){
    const a=Math.abs(pcm[j]);sum+=a*a;peak=Math.max(peak,a);if(a>.99)clipCount++
   }
   if(sum/320>.00004)activeFrames++
  }
  if(peak<.02||activeFrames<5||clipCount>pcm.length*.04){
   checking=false;
   message('<p>'+(clipCount>pcm.length*.04?'Sound is distorted. Move a little farther away.':'Too little clear audio. Move closer, then record the whole sound.')+'</p>');return
  }
  message('<p class="analyzing">'+(listener?'Listening for sound differences…':'Preparing the sound checker. The first check takes longer…')+'</p>');
  listener??=new Worker('./engine/listener.mjs',{type:'module'});
  listener.onmessage=({data})=>{
   if(id!==runNo||data.id!==id)return;
   if(data.error)return fail();
   clearTimeout(killTimer);checking=false;
   feedback(c,SpeechCheck.assess(c,data.tokens))
  };
  listener.onerror=fail;killTimer=setTimeout(fail,180000);
  listener.postMessage({id,pcm,short:!!(c.letter||c.drill)},[pcm.buffer])
 }catch(e){fail()}
}
function attachClip(blob){
 latestBlob=blob;clip=URL.createObjectURL(blob);
 $('#playback').innerHTML='<audio controls onplay="stopSound()" src="'+clip+'"></audio>';
 checkClip()
}
