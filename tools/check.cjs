const fs=require('fs'),assert=require('assert');
eval(['verses','course','words','reading','hadith'].map(f=>fs.readFileSync('web/'+f+'.js','utf8')).join('\n')+`global.data=course;global.ayat=verses;`);
assert.equal(data.length,180);
const html=fs.readFileSync('web/index.html','utf8'),sw=fs.readFileSync('web/sw.js','utf8');
for(const [,asset] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
 assert(fs.statSync('web/'+asset).size,asset);
 assert(sw.includes("'"+asset+"'"),asset+' missing from offline cache');
}
for(const name of ['model.int8.onnx','ort-wasm-simd-threaded.wasm','ort.wasm.bundle.min.mjs','tokens.txt','model-io.json','listener.mjs']){
 assert(fs.statSync('web/engine/'+name).size,name);
}
let urls=new Set(),excerpts=0;
const hadith=fs.existsSync('build/h.json')?JSON.parse(fs.readFileSync('build/h.json','utf8')).hadiths:null;
const numbers=new Map();
if(fs.existsSync('build/tanzil.txt')){
 for(const line of fs.readFileSync('build/tanzil.txt','utf8').split(/\r?\n/)){
  if(!/^\d+\|/.test(line))continue;
  const [s,v,text]=line.split('|'),ref=s+':'+v;
  numbers.set(ref,numbers.size+1);
  if(ref in ayat)assert.strictEqual(ayat[ref],v==='1'&&s!=='1'?text.split(' ').slice(4).join(' '):text,ref);
 }
 assert.equal(numbers.size,6236);
 for(const ref in ayat)assert(numbers.has(ref),ref);
 console.log('Compared '+Object.keys(ayat).length+' verses with local Tanzil text');
}
for (let d of data){
 for(let c of [...d.cards,d.model,d.gloss].filter(Boolean)){
  assert(c.label&&c.ar&&c.note,JSON.stringify(c));
  if(c.url?.startsWith('http'))urls.add(c.url);
  if(c.url?.startsWith('audio'))assert(fs.statSync('web/'+c.url).size>1000);
  if(c.had&&hadith){
   assert(hadith[c.had-1].text.includes(c.ar),'Hadith '+c.had+' day '+d.day);
   if(c!==d.gloss)excerpts++;
  }
  if(c.ref){
   assert(c.ref in ayat && c.url,'Day '+d.day);
   if(numbers.size)assert(c.url.endsWith('/'+numbers.get(c.ref)+'.mp3'),'Audio ID '+c.ref);
   if(c.word)assert.equal(c.ar,ayat[c.ref].split(' ')[Number(c.word.split(':')[2])-1]);
   else assert.equal(c.ar,ayat[c.ref]);
  }
 }
 assert(d.title&&d.goal&&d.cards.length&&d.focus,'Day '+d.day);
}
if(hadith){assert.equal(excerpts,36);console.log('Compared '+excerpts+' excerpts and glosses with local Hadith source')}
console.log(data.length+' lessons, '+urls.size+' unique verse audio links');
fs.mkdirSync('build',{recursive:true});fs.writeFileSync('build/urls.txt',[...urls].join('\n'));
