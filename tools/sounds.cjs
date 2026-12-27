const fs=require('fs'),assert=require('assert');
eval(['verses','course','words','reading','hadith','phonetics'].map(f=>fs.readFileSync('web/'+f+'.js','utf8')).join('\n')+';global.data=course;global.check=SpeechCheck;global.letters=alphabet;');
function test(c,raw,kind){
 const r=check.assess(c,raw.split(' ').filter(Boolean).map((s,i)=>({s,p:.95,t:i*.17})));
 assert.equal(r.issues[0]?.kind||r.status,kind,JSON.stringify([c.ar,raw,r]));
}
test(letters[20],'كَ اا ف','sound');
test(letters[20],'قَ اا ف','match');
test(letters[1],'','unclear');
test({ar:'بَ',drill:true},'بِ','vowel');
test({ar:'بَا',drill:true},'بَ','length');
test({ar:'قُلْ هُوَ أَحَدٌ'},'قُ ل ءَ حَ دڇ','miss');
test({ar:'قُلْ هُوَ أَحَدٌ'},'قُ ل هُ وَ ءَ هَ دڇ','sound');
test({ar:'لَا تَغْضَبْ',had:16},'لَ اا تَ غ ضَ ب','match');
for(let d of data){
 for(let c of d.cards){
  assert(check.written(c).units.length,c.ar);
  assert.equal(check.assess(c,[]).status,'unclear')
 }
}
console.log('Sound comparisons and all course prompts passed');
