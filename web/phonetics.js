'use strict';
// Compare consonant spans, retaining word positions and written vowel marks.
// Never rewrite the displayed text. Unmarked sounds and optional pauses stay unscored.
const SpeechCheck=(()=>{
 const vowels='َُِ',letters='ءبتثجحخدذرزسشصضطظعغفقكلمنهوي',sun='تثدذرزسشصضطظلن';
 const names='أَلِف بَاء تَاء ثَاء جِيم حَاء خَاء دَال ذَال رَاء زَاي سِين شِين صَاد ضَاد طَاء ظَاء عَيْن غَيْن فَاء قَاف كَاف لَام مِيم نُون هَاء وَاو يَاء هَمْزَة'.split(' ');
 function base(s){return s.replace(/[أإؤئآٱ]/g,'ء').replace(/گ/g,'ك')}
 function target(c){
  if(c.letter)return names['ابتثجحخدذرزسشصضطظعغفقكلمنهويء'.indexOf(c.ar)];
  if(!c.word&&c.ref==='2:1')return 'أَلِف لَام مِيم';
  return c.ar
 }
 function written(c){
  const words=target(c).split(/\s+/),units=[];
  words.forEach((text,w)=>{
   let a=text.replace(/[،.:!؟؛"ـ]/g,'').replace(/۟/g,'').replace(/ٔ/g,'ء');
   if(a.startsWith('ال')||a.startsWith('ٱل')){
    if(sun.includes(a[2]))a=a.slice(0,1)+a.slice(2);
    a=(w?'':'أَ')+a.slice(1)
   }else a=a.replace(/^ٱ/,w?'':'أ');
   if(a.startsWith('ا'))a=(w?'':'أ')+a.slice(1);
   a=a.replace(/ٱ/g,'').replace(/لْ?لَّه/g,'لَّه');
   const line=[];
   for(const ch of a){
    const prev=line.at(-1);
    if(ch==='ٰ'||ch==='ا'||ch==='ى'||ch==='ۥ'||ch==='ۦ'){
     if(prev&&!prev.tanwin)prev.long=true;
     continue
    }
    if(vowels.includes(ch)||'ًٌٍ'.includes(ch)){
     if(prev){prev.v=vowels.includes(ch)?ch:vowels['ًٌٍ'.indexOf(ch)];prev.tanwin='ًٌٍ'.includes(ch)}
     continue
    }
    if(ch==='ّ'){if(prev)prev.double=true;continue}
    const b=ch==='ة'?'ه':base(ch);
    if(letters.includes(b))line.push({b,w,v:'',long:ch==='آ',round:ch==='ة'})
   }
   for(let i=0;i<line.length;i++){
    const u=line[i],p=line[i-1];
    if(p&&!u.v&&!u.double&&((u.b==='ي'&&p.v==='ِ')||(u.b==='و'&&p.v==='ُ'))){p.long=true;continue}
    u.final=i===line.length-1;
    if(c.ref&&u.b==='ن'&&!u.v&&line[i+1]?.b==='ب')u.b='م'; // iqlab
    if(u.round&&w<words.length-1)u.b='ت';
    if(u.double&&units.at(-1)?.b===u.b&&units.at(-1).w===w&&!units.at(-1).v)units.pop();
    units.push(u)
   }
  });
  return {words,units}
 }
 function heard(tokens){
  const units=[];
  for(const x of tokens){
   const b=[...x.s].find(l=>letters.includes(l)||'ں۾'.includes(l)),v=[...x.s].find(l=>vowels.includes(l));
   if(b)units.push({...x,b:b==='ں'?'ن':b==='۾'?'م':b,v:v||'',long:false});
   else if(units.length){
    const u=units.at(-1);
    if(v)u.v=v;
    if(/[اۥۦ]/.test(x.s))u.long=true
   }
  }
  return units
 }
 // Weighted edit alignment. Exact consonants anchor the surrounding vowels.
 function align(a,b){
  const m=a.length,n=b.length,dp=Array.from({length:m+1},()=>new Float32Array(n+1));
  const trace=Array.from({length:m+1},()=>new Uint8Array(n+1));
  for(let i=1;i<=m;i++){dp[i][0]=i;trace[i][0]=1}
  for(let j=1;j<=n;j++){dp[0][j]=j;trace[0][j]=2}
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
   const u=a[i-1],v=b[j-1];
   const diag=dp[i-1][j-1]+(u.b===v.b?(u.v&&v.v&&u.v!==v.v?.18:0):1.25);
   const drop=dp[i-1][j]+1,insert=dp[i][j-1]+1,min=Math.min(diag,drop,insert);
   dp[i][j]=min;trace[i][j]=min===diag?0:min===drop?1:2
  }
  let i=m,j=n,rows=[];
  while(i||j){const dir=trace[i][j];rows.push([dir===2?null:a[--i],dir===1?null:b[--j]])}
  return rows.reverse()
 }
 function assess(c,tokens){
  const {words,units}=written(c),voice=heard(tokens),rows=align(units,voice);
  const result={words,issues:[],status:'unclear'};
  const matches=rows.filter(([u,v])=>u&&v&&u.b===v.b&&v.p>=.55).length;
  const first=voice[0],expected=units[0];
  if(!first||!expected||voice.length>units.length*1.9+1)return result;
  if(c.letter){
   // Letter names are short and often ambiguous. Only check the opening sound.
   if(first.b==='ع'&&c.ar==='ا'&&voice[1]?.b==='ل')return result;
   if(voice.length===2&&voice[1].b==='ف'&&!['ق','ك'].includes(first.b))return result;
   if(first.b===expected.b&&first.p>.69){
    if(voice.length<units.length-1||voice.length>units.length+1)return result;
    if(units.length>=3&&matches<2)return result;
    result.status='match'
   }else if(first.p>=.71&&first.b!==expected.b&&!['ثس','دت','بف','ءح','هح'].includes(expected.b+first.b)){
    result.status='focus';result.issues.push({kind:'sound',want:expected.b,got:first.b,w:0,t:first.t})
   }
   return result
  }
  if(!c.drill&&matches<Math.max(1,Math.ceil(Math.max(voice.length,units.length)*.52)))return result;
  if(c.drill&&units.length>1&&matches<units.length*.45)return result;
  let uncertain=false;
  const missing=new Set();
  for(let w=0;w<words.length;w++){
   const subset=rows.filter(([u])=>u?.w===w);
   if(subset.length>=2&&subset.every(([,v])=>!v)&&matches>=3){
    missing.add(w);result.issues.push({kind:'miss',w})
   }
  }
  for(const [u,v] of rows){
   if(!u||!v||v.p<.62){uncertain=true;continue}
   if(u.b!==v.b){
    if(v.p>=.83&&!(u.b==='خ'&&v.b==='ق'&&u===expected)&&!u.round&&!(u.b==='ن'&&u.final)&&!['ءع','عء'].includes(u.b+v.b)){
     result.issues.push({kind:'sound',w:u.w,want:u.b,got:v.b,t:v.t})
    }else uncertain=true
   }else if(u.v&&v.v&&u.v!==v.v&&(c.drill||!u.final)&&v.p>=.85&&!u.tanwin){
    result.issues.push({kind:'vowel',w:u.w,want:u.b+u.v,got:v.b+v.v,t:v.t})
   }else if(c.drill&&v.p>=.88&&u.v===v.v&&u.v&&u.long!==v.long&&!u.tanwin){
    result.issues.push({kind:'length',w:u.w,want:u.b+u.v,long:u.long,t:v.t})
   }else if(c.drill&&u.v&&!v.v)uncertain=true
  }
  if(result.issues.length)result.status='focus';
  else if(!uncertain&&matches===units.length&&voice.length===units.length)result.status='match';
  else if(matches>=4&&matches>=.8*units.length&&matches>=.8*voice.length)result.status='partial';
  return result
 }
 return {assess,target,written,heard,align}
})();
