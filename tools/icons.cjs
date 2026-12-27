const fs=require('fs'),{Resvg}=require('@resvg/resvg-js');
let icons={};
for(let name of 'house route audio-lines library-big flame settings arrow-right clock-3 layers-3 book-open headphones mic wind list-checks circle-check-big chevron-right chevron-left chevron-down check calendar-days volume-2 x play pause rotate-ccw bookmark goal timer external-link download circle-help square award star search book-open-check pencil-line arrow-left circle-play list-music repeat-2 ear graduation-cap sparkles calendar-check-2 sun notebook-pen lightbulb speech list-filter history scan-eye'.split(' ')){
 const file='build/node_modules/lucide-static/icons/'+name+'.svg';
 if(!fs.existsSync(file))console.log(name);
 else icons[name]=fs.readFileSync(file,'utf8').split('>\n  <')[1]?fs.readFileSync(file,'utf8').match(/<svg[^>]*>([\s\S]+)<\/svg>/)[1].trim():'';
}
fs.writeFileSync('web/icons.js','const icons='+JSON.stringify(icons));
for(let w of [192,512]){
 let svg=fs.readFileSync('web/logo.svg','utf8').replace('0 0 64 64','-12 -12 88 88').replace('<g','<rect x="-12" y="-12" width="88" height="88" fill="#fffaf0"/><g');
 fs.writeFileSync('web/icon'+w+'.png',new Resvg(svg,{fitTo:{mode:'width',value:w}}).render().asPng())
}
