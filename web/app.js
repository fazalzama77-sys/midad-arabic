'use strict';
const isAndroidApp=location.hostname==='appassets.androidplatform.net'||navigator.userAgent.includes('MidadAndroid');
const $=s=>document.querySelector(s), main=$('main'),dialog=$('dialog');
const ic=(name,size=20)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
const ar=(value,cls='')=>'<bdi dir="rtl" lang="ar" class="arabic '+cls+'">'+value+'</bdi>';
const btn=(fn,body,cls='',title='')=>'<button class="'+cls+'" onclick="'+fn+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+'>'+body+'</button>';
const iconBtn=(fn,icon,title,cls='')=>btn(fn,ic(icon),'round '+cls,title);
const external=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+ic('external-link',15)+'</a>';
const stateKey='midad-1',S=Object.assign({steps:{},history:{},saved:[],goal:6,tests:{},times:{},positions:{},mistakes:[],ratings:{},large:false},JSON.parse(localStorage.getItem(stateKey)||'{}'));
const save=()=>localStorage.setItem(stateKey,JSON.stringify(S));
const stages=d=>S.steps[d.day]||[],done=d=>stages(d).length===4, current=()=>course.find(d=>!done(d))||course[179];
const dateKey=(dt=new Date())=>[dt.getFullYear(),dt.getMonth()+1,dt.getDate()].join('-');
const dateOffset=n=>{const dt=new Date();dt.setDate(dt.getDate()+n);return dt};
const navs=['Today','Learning path','Practice','Library','Progress'],navicons=['house','route','audio-lines','library-big','goal'];
let d=current(),tab=0,step=-1,pos=0,active=[],quiz=[],library=0,phase=d.phase,spot=0,toastId,deck='',audioEl,recording,stream,clip,recId,recTimer,asking=false;
const refs=[],register=c=>refs.push(c)-1;
function toast(t){$('#toast').textContent=t;$('#toast').className='show';clearTimeout(toastId);toastId=setTimeout(()=>$('#toast').className='',4300)}
function streak(){let i=S.history[dateKey()]?0:1,count=0;while(S.history[dateKey(dateOffset(-i++))])count++;return count}
function topbar(){
 document.body.classList.toggle('large',S.large);
 document.body.classList.toggle('android',isAndroidApp);
 $('header').innerHTML='<div class="wrap bar">'+btn('go(0)','<img alt="" src="logo.svg">Midad','logo')+
 '<nav aria-label="Main navigation">'+navs.map((n,i)=>btn('go('+i+')','<span class="navIcon">'+ic(navicons[i],21)+'</span><span>'+n+'</span>',i===tab?'active':'',n)).join('')+'</nav><div class="actions">'+btn('settings()',ic('flame')+streak()+' day streak','streak')+iconBtn('settings()','settings','Settings')+'</div></div>';
 document.querySelector('nav .active')?.setAttribute('aria-current','page')
}
function midadBack(){
 if(dialog.open){dialog.close();return true}
 if(step>=0||deck){leaveStudy();return true}
 if(tab===3&&library!==0){library=0;render();scrollTo(0,0);return true}
 if(tab||d!==current()){go(0);return true}
 return false
}
let parentScroll=0,deckNumber=-1;
function leaveStudy(){
 const y=parentScroll;
 go(tab,true);window.scrollTo(0,y)
}
function go(n,keep=false){
 if(history.state?.midadStudy)history.replaceState(null,'');
 closeMedia();dialog.close();tab=n;step=-1;deck='';spot=0;
 if(!keep){d=current();phase=d.phase;library=0}
 topbar();render();window.scrollTo(0,0)
}
function render(){
 refs.length=0;
 if(step>=0||deck){session();return}
 main.innerHTML=[home,pathPage,practice,libraryPage,dashboard][tab]();
}
function nextActivity(lesson){
 if(S.resume?.day===lesson.day&&[0,1,2,3].includes(S.resume.step)&&!stages(lesson).includes(S.resume.step))return S.resume.step;
 return [0,1,2,3].find(i=>!stages(lesson).includes(i))??0
}
function resumeLesson(){
 const last=course[S.resume?.day-1];
 return last&&!done(last)?last:current()
}
function day(n,activity){
 d=course[n-1];start(activity??nextActivity(d))
}
function enterStudy(){
 if(step>=0||deck)return;
 parentScroll=scrollY;
 if(!isAndroidApp&&!history.state?.midadStudy)history.pushState({midadStudy:true},'')
}
window.addEventListener('popstate',()=>{if(step>=0||deck)leaveStudy()});
function activities(){
 let first=d.day===1,had=d.cards[0].had;
 return [
 ['book-open',first?'Meet the letters':'Recall & learn',first?'Recognise Alif and Bāʾ':d.day+' · '+d.title,5],
 ['headphones',had?'Listen & read':'Listen & repeat',had?'Find the excerpt in the full narration':d.phase===1?'Hear the pattern in a Quran word':'Hear each sound and say it aloud',5],
 ['mic','Pronunciation practice','Get feedback on your Arabic sounds',6],
 ['list-checks','Quick check','Test what you remember',4]
 ]
}
function home(){
 const next=nextActivity(d);
 return `<section class="hero"><div class="copy"><div class="eyebrow"><span>Day ${d.day} of 180</span><i></i>${phases[d.phase]}</div>
 <h1>${d.title}</h1><p>${d.goal}</p><div class="heroactions">${btn('start('+next+')',(done(d)?'Review lesson':stages(d).length||S.resume?.day===d.day?'Resume lesson':'Start lesson')+ic('arrow-right'),'primary')}${ic('clock-3',17)} 20 min</div></div></section>
 <div class="orientation">${btn('tour(0)',ic('circle-help',18)+' New here? Take the tour','text')}${btn('go(4)',ic('goal',18)+' My progress','text')}</div><div class="columns"><section><div class="between heading"><h2>Today’s activities</h2><span>${stages(d).length} of 4 complete</span></div>
 <div class="activities">${activities().map(([icon,name,sub,m],i)=>btn('start('+i+')',
 '<span class="tile t'+i+'">'+ic(stages(d).includes(i)?'circle-check-big':icon,24)+'</span><span class="rowtext"><strong>'+name+'</strong><small>'+sub+'</small></span><span class="mins">'+m+' min</span>'+ic('chevron-right',19),'row'+(stages(d).includes(i)?' finished':''))).join('')}</div></section>
 <aside>${weekly()}${spotlight()}</aside></div>
 ${d!==current()?btn('day(current().day)','Return to my current lesson '+ic('arrow-right'),'text'):''}
 <footer>${btn('about()',ic('circle-help',16)+' How to study','text')}${btn('go(1)','View learning path '+ic('arrow-right',16),'text')}</footer>`
}
function weekly(){
 const dates=Array.from({length:7},(_,i)=>dateOffset(i-(new Date().getDay()+6)%7)),count=dates.filter(x=>S.history[dateKey(x)]).length;
 return '<div class="panel week"><div class="between"><h3>This week</h3>'+btn('settings()',count+' / '+S.goal+' days '+ic('chevron-right',15),'text')+'</div><div class="dates">'+dates.map((dt,i)=>'<div class="'+(S.history[dateKey(dt)]?'studied':dateKey(dt)===dateKey()?'now':'')+'"><small>'+['M','T','W','T','F','S','S'][i]+'</small><span>'+(S.history[dateKey(dt)]?ic('check',16):dt.getDate())+'</span></div>').join('')+'</div></div>'
}
function spotlight(){
 const c=alphabet[spot];
 return '<div class="panel spotlight"><div class="between"><h3>Letter spotlight</h3><div>'+iconBtn('slide(-1)','chevron-left','Previous letter','tiny')+iconBtn('slide(1)','chevron-right','Next letter','tiny')+'</div></div><div class="sound">'+ar(c.ar)+'<div><strong>'+c.label+'</strong>'+btn('listen('+register(c)+',this)',ic('volume-2',18)+' Listen','text')+'</div></div></div>'
}
function slide(n){stopSound();spot=(spot+n+alphabet.length)%alphabet.length;render()}
const heading=(title,desc)=>'<div class="intro"><h1>'+title+'</h1><p>'+desc+'</p></div>';
function pathPage(){
 const count=course.filter(done).length;
 return heading('Learning path',count+' of 180 lessons complete · About '+Math.ceil((180-count)/S.goal)+' weeks left at your pace.')+
 '<progress max="180" value="'+count+'"></progress>'+phases.map((p,i)=>{
 const items=course.filter(x=>x.phase===i);
 return '<section class="panel unit">'+btn('phase=phase==='+i+'?-1:'+i+';render()','<span class="tile t'+i%4+'">'+pad(i+1,2)+'</span><span class="rowtext"><strong>'+p+'</strong><small>Days '+items[0].day+'–'+items.at(-1).day+' · '+items.filter(done).length+' / '+items.length+'</small></span>'+ic(phase===i?'chevron-down':'chevron-right'),'row')+
 (phase===i?items.map(x=>btn('day('+x.day+')','<span>Day '+x.day+'</span><strong>'+x.title+'</strong>'+ic(done(x)?'circle-check-big':'chevron-right',17),'dayrow '+(x===current()?'here':''))).join(''):'')+'</section>'
 }).join('')
}
const words=course.filter(x=>x.phase===2).flatMap(x=>x.cards);
const uniqueCards=Array.from(new Set(course.flatMap(x=>[...x.cards,x.gloss,x.model].filter(Boolean))));
function cardKey(c){return uniqueCards.indexOf(c)}
function practice(){
 return heading('Practice','Pick a drill. Use Record on a card for pronunciation feedback.')+
 '<div class="grid">'+[['ear','Letter sounds','28 letters and hamza',alphabet],['book-open','Word cards','Quran vocabulary',words],['history','Review mistakes','Items to practise',S.mistakes],['bookmark','Saved cards','Your personal collection',S.saved]].map(([icon,title,desc,items],i)=>btn('openDeck('+i+')','<span class="tile t'+i+'">'+ic(icon,25)+'</span><strong>'+title+'</strong><small>'+desc+' · '+items.length+'</small>','panel stack')).join('')+
 '</div><h2>Alphabet</h2><p>Tap a letter for its sound, shape and articulation.</p><div class="letters" dir="rtl">'+alphabet.map((c,i)=>btn('openDeck(0,'+i+')',ar(c.ar)+'<small>'+c.label+'</small>','panel')).join('')+'</div>'
}
function openDeck(n,i=0){
 active=[alphabet,words,S.mistakes.map(id=>uniqueCards[id]),S.saved.map(id=>uniqueCards[id])][n].filter(Boolean);
 if(!active.length)return toast(n===2?'Missed quiz cards will appear here.':'Tap the bookmark on a lesson card to save it.');
 enterStudy();closeMedia();deckNumber=n;reveal=false;deck=['Letter sounds','Word cards','Review mistakes','Saved cards'][n];pos=Math.min(i,active.length-1);step=-1;render();scrollTo(0,0)
}
function libraryPage(){
 const pages=['Reading room','Tajweed','Study guide'];
 return heading('Library','Revisit a passage, look up a rule or find a teacher checkpoint.')+
 '<div class="tabs">'+pages.map((t,i)=>btn('library='+i+';render()',t,library===i?'primary':'')).join('')+'</div>'+
 (library===0?'<h2>Quran & Hadith</h2><p>Open a passage to read it in its lesson.</p>'+course.filter(x=>x.phase>=4).map(x=>btn('day('+x.day+',0)','<span>Day '+x.day+'</span><strong>'+x.title+(x.cards[0].had?' · Nawawi '+x.cards[0].had:'')+'</strong>'+ic('chevron-right',17),'dayrow')).join(''):
 library===1?rules.map(([name,ref,tip],i)=>'<details><summary>'+name+'</summary><p>'+tip+'</p>'+btn('day('+(61+i)+',0)','Practise '+ref+' '+ic('arrow-right'),'text')+'</details>').join(''):guide())
}
function guide(){return `<article class="panel prose"><h2>How to study</h2>${btn('tour(0)',ic('circle-play')+' Take the tour','text')}${manual()}<p>Begin on Day 1. Study once on each available day. At 5, 6 or 7 days per week, 180 lessons take about 36, 30 or 26 weeks. Skip a busy day and resume where you stopped. No catch-up session is needed.</p>
<h3>Keep it to 20 minutes</h3><p>Spend 5 minutes recalling and learning, 5 listening or reading, 6 speaking and 4 checking. The timer counts active lesson time. When time is up, stop and resume tomorrow. During recall, revisit material from 1, 3, 7, 14 and 30 lessons ago.</p>
<h3>Read from the right</h3><p>Follow the dots even when the shape changes. A line under a letter often means a short i. A bar over a Latin vowel means stretch it. The marks ʾ and ʿ stand for hamza and ʿayn. Latin cues are approximate. Use the audio as your model.</p>
<h3>Check with a teacher</h3><p>Every sixth study day, use speaking time with a qualified teacher. Read unfamiliar lines aloud. Ask them to correct the mouth position, vowel length, nasal sounds and pauses. Repeat one correction at a time. Recording helps you compare but cannot certify accuracy or fluency.</p>
<h3>Reading sources</h3><p>Quran text from ${external('https://tanzil.net/','Tanzil Project')} · Uthmani v1.1, Ḥafṣ. Maḥmūd Khalīl al-Ḥuṣarī recitations stream for education under ${external('https://alquran.cloud/terms-and-conditions','Al Quran Cloud’s terms')}. Read the basmala separately at the start of a surah where appropriate.</p>
<p>Hadith excerpts from ${external('https://sunnah.com/nawawi40','Al-Nawawi’s Forty')} via ${external('https://github.com/fawazahmed0/hadith-api','Hadith API')}. External listening page at ${external('https://www.farhathashmi.com/hadith-section/arbain-nawawi/hadith-audios/','Al-Huda Media via Farhat Hashmi')}. English cues summarise the selected words. Some Arabic endings are unmarked. Use a teacher for oral reading.</p>
<p>${external('https://arabicquick.com/alphabet-chart','Letter and vowel audio chart')}<br>${external('https://corpus.quran.com/','Quranic Arabic Corpus')}<br>${external('https://d1.islamhouse.com/data/en/ih_books/single2/en-tajweed-sahih-international.pdf','An Introduction to Tajweed')}</p>
<p>Letter recordings by ${external('https://github.com/razunatmohammed88-cyber/arabic-alphabet-audio','razunatmohammed88-cyber')}. Icons by Lucide. Fonts are Amiri, Amiri Quran, Lora and DM Sans. Pronunciation uses ${external('https://huggingface.co/swaraadam/quran-phoneme-zipformer','Quran-Lab Zipformer')} under its no-profit licence. This app is free and ad-free. See ${external('https://github.com/fazalzama77-sys/midad-arabic/blob/main/CREDITS.md','permissions and credits')}.</p></article>`}
function modal(html){dialog.innerHTML=iconBtn('dialog.close()','x','Close','close')+html;dialog.showModal();dialog.scrollTop=0}
function about(){modal(guide())}
function settings(){
 modal('<h2>Study settings</h2><h3>Days per week</h3><div class="tabs">'+[5,6,7].map(n=>btn('S.goal='+n+';updateSettings()',n+' days',S.goal===n?'primary':'')).join('')+'</div><p>Finish in about '+Math.ceil((180-course.filter(done).length)/S.goal)+' weeks at this pace. Each day takes up to 20 minutes.</p><h3>Arabic text size</h3><div class="tabs">'+[false,true].map(x=>btn('S.large='+x+';updateSettings()',x?'Large':'Standard',S.large===x?'primary':'')).join('')+'</div><h3>On this device</h3><p>Your progress stays in this browser or app. Website and APK progress are separate. Recordings are temporary and stay on this device. Streaming and the first web sound check need internet.</p>'+reminderControls()+'<section class="reminder"><h3>Storage</h3><p>Refresh offline lessons and remove downloaded sound checker files. Your study records stay here.</p>'+btn('cachePrompt()','Clear cache','secondary')+'</section><br>'+'<div class="between">'+btn('about()',ic('circle-help')+' Study guide & sources','text')+btn('dialog.close()','Done','primary')+'</div>')
}
function updateSettings(){save();topbar();if(step<0&&!deck)render();settings()}
