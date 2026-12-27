const fs=require('fs'),assert=require('assert');
eval(['verses','course','words','reading','hadith'].map(f=>fs.readFileSync('web/'+f+'.js','utf8')).join('\n')+`global.data=course;`);
assert.equal(data.length,180);
let urls=new Set(),refs=[];
for (let d of data){
 for(let c of [...d.cards,d.model,d.gloss].filter(Boolean)){
  assert(c.label&&c.ar&&c.note,JSON.stringify(c));
  if(c.url?.startsWith('http'))urls.add(c.url);
  if(c.url?.startsWith('audio'))assert(fs.statSync('web/'+c.url).size>1000);
  if(c.had&&fs.existsSync('build/h.json')&&!require('../build/h.json').hadiths[c.had-1].text.includes(c.ar))console.log('Check excerpt',d.day,c.ar);
 }
 if(d.day>156&&d.gloss.word)console.log(d.gloss.ar,d.gloss.label)
}
console.log(data.length,urls.size);
fs.mkdirSync('build',{recursive:true});fs.writeFileSync('build/urls.txt',[...urls].join('\n'));
