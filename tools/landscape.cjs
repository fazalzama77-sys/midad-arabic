const fs=require('fs');
let seed=377;
const R=()=> (seed=seed*16807%2147483647)/2147483647;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const g=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const arch=(x,y,s,c)=>g(x,y,s,path('M-5 0V-11Q-5 -15 0 -18Q5 -15 5 -11V0Z',c));
const finial=path('M-1 0L0 -19L1 0M3 -23A4 4 0 1 1 -3 -23A3.5 3.5 0 1 0 3 -23','#a06e31')+'<circle cy="-6" r="2" fill="#bc8537"/>';
const dome=(x,y,s)=>g(x,y,s,`${rect(-47,-6,94,29,'url(#wall)')}${repeat(11,i=>arch(i*8-40,14,.64,i<6?'#ae8660':'#725b42'))}
${path('M-50 0C-57 -36 -17 -48 0 -63C17 -48 57 -36 50 0Z','url(#jade)')}
${repeat(11,i=>`<path d="M0 -63 Q${(i-5)*12} -27 ${(i-5)*9} 0" fill="none" stroke="#f4d18b" opacity=".23"/>`)}
${g(0,-62,1,finial)}${rect(-51,-3,102,4,'#d4a960')}${rect(-50,1,100,2,'#715d38')}`);
const tower=(x,y,s)=>g(x,y,s,`
${rect(-10,-168,20,170,'url(#wall)')}${rect(-8,-221,16,64,'url(#wall)')}${rect(-6,-252,12,35,'url(#wall)')}
${path('M-8 -249Q-6 -262 0 -283Q6 -262 8 -249Z','url(#jade)')}${g(0,-282,.63,finial)}
${[-159,-218,-247].map((h,i)=>g(0,h,1-i*.21,path('M-15 -6H15L9 6H-9Z','#b88853')+rect(-16,-7,32,3,'#755c40')+rect(-16,-11,32,4,'#ffebb8')+repeat(8,j=>rect(-15+4*j,-11,2,4,'#a98755'))+arch(0,-14,.55,'#86634b'))).join('')}
${repeat(3,i=>arch(-2,-55-i*31,.48,'#86634b'))}`);
const tree=(x,y,h,c)=>g(x,y,h/100,path('M-1 0L-2 -9 Q-17 -10 -5 -72 L0 -100 Q18 -16 2 -9 L2 0Z',c)+path('M0 -92Q14 -15 1 -9Z','#06393238'));
function town(x,y,n,c,shade){
 return repeat(n,i=>{
 let w=12+R()*27,h=8+R()*26;
 return g(x+i*19,y-R()*10,1,rect(0,-h,w,80,c)+rect(w*.6,-h,w*.4,80,shade)+rect(-1,-h-2,w+2,3,c)+repeat(3,j=>arch(3+j*w*.18,-h+9,.26,shade))+(R()<.2?path('M2 -'+h+'a9 9 0 0 1 18 0Z',c):''))})
}
function hill(y,offset,c){
 let v=0;return path('M0 340 '+repeat(201,i=>{v=v*.88+(R()-.5)*7; return 'L'+i*4+' '+(y+22*Math.sin(i/13+offset)+10*Math.sin(i/5+offset)+v)})+'V370H0Z',c)
}
function palm(x,y,s,c){return g(x,y,s,path('M-4 0Q8 -60 -12 -105Q13 -64 5 0Z',c)+repeat(12,i=>{
 let a=i*26-150;
 return `<g transform="translate(-11 -101) rotate(${a}) scale(${.8+R()*.45})">${path('M0 0Q10 -44 40 -42Q16 -35 0 0',c)}${repeat(17,j=>{let t=j/18,X=20*t+20*t*t,Y=-88*t+46*t*t;return path(`M${X} ${Y}l${-3+t*18} ${12-t*5}l${6-t*18} ${-13+t*5}Z`,c)})}</g>`
}))}
let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 340" width="1600" height="680">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#ece6ce"/><stop offset=".58" stop-color="#ffe7b5"/><stop offset="1" stop-color="#ffcf90"/></linearGradient>
<linearGradient id="wall"><stop stop-color="#fff1c9"/><stop offset=".52" stop-color="#edcc95"/><stop offset=".53" stop-color="#c8a071"/><stop offset="1" stop-color="#997e59"/></linearGradient>
<linearGradient id="jade"><stop stop-color="#9bad89"/><stop offset=".32" stop-color="#498076"/><stop offset=".65" stop-color="#28675e"/><stop offset="1" stop-color="#194b47"/></linearGradient>
<linearGradient id="veil"><stop stop-color="#f8f3e6"/><stop offset=".12" stop-color="#f8f3e6" stop-opacity=".94"/><stop offset=".45" stop-color="#f8f3e6" stop-opacity=".03"/></linearGradient>
</defs>
${rect(0,0,800,340,'url(#sky)')}
<circle cx="378" cy="133" r="76" fill="#f6bf6c"/><circle cx="378" cy="133" r="84" fill="none" stroke="#fff6da" opacity=".8"/>
${repeat(14,i=>g(R()*800,50+R()*118,.3+R(),path('M-94 1Q-72 -4 -47 -4Q-19 -21 6 -6Q12 -9 28 -4L91 0Z','#fff7d968')))}
${hill(183,3,'#ecc591')}${hill(203,1,'#d7ad79')}${hill(224,5,'#b4a475')}
${town(100,257,37,'#f3d39e','#bc9467')}
${g(296,253,.52,tower(0,0,.61)+dome(68,-30,.84)+rect(14,-22,103,44,'#d6af74'))}
${hill(275,2,'#809274')}${town(205,286,32,'#eed1a1','#bd9869')}
${repeat(24,i=>tree(324+i*21,280+R()*15,35+R()*72,'#537366'))}
${tower(687,279,.89)}${tower(470,272,.73)}
${dome(635,201,.67)}${dome(502,211,.73)}
${rect(470,217,200,67,'url(#wall)')}${dome(565,165,1.24)}
${rect(503,190,126,87,'url(#wall)')}${rect(500,185,132,5,'#bd9556')}
${repeat(8,i=>arch(511+15*i,220,.86,'#816545'))}
${rect(425,243,274,50,'#f3d8ad')}${rect(427,238,270,5,'#b48c54')}
${repeat(13,i=>arch(438+i*20,279,1.54,'#645e46')+arch(440+i*20,279,1.29,'#3f5348'))}
${g(568,279,1,rect(-34,-76,68,76,'#ad875b')+rect(-34,-76,59,76,'#ffe4b0')+rect(-31,-73,53,73,'#d7ae72')+rect(-29,-71,49,71,'#ffe2ae')+arch(-5,0,3.6,'#99784e')+arch(-3,0,3.2,'#305850'))}
${repeat(19,i=>tree(333+i*24,307+R()*11,51+R()*68,'#2c584c'))}
${path('M0 299Q262 268 393 302T800 240V340H0Z','#608876')}
${town(215,329,13,'#efd09c','#ab855d')}
${path('M154 346Q272 312 341 326T585 304T800 277V340Z','#285949')}
${repeat(140,i=>`<circle cx="${282+i*4}" cy="${351-(i/140)**2*92-R()*16}" r="${4+R()*11}" fill="#194a41"/>`)}
${palm(735,310,1.18,'#17463b')}${palm(795,270,1.68,'#113d35')}${palm(406,338,.75,'#245143')}
${repeat(9,i=>g(225+R()*190,48+R()*65,.34+R()*.62,path('M-12 -4Q-4 -5 0 0Q6 -7 13 -5Q6 -4 0 3Q-4 -2 -12 -4','#674d34')))}
${rect(0,0,800,340,'url(#veil)')}</svg>`;
const {Resvg}=require('@resvg/resvg-js');
let pic=new Resvg(svg).render(),pixels=pic.pixels;
for(let i=0;i<pixels.length;i+=4){
 let n=(R()+R()-1)*25*Math.min(1,(i/4%1600)/500);
 for(let j=0;j<3;j++)pixels[i+j]=Math.max(0,Math.min(255,pixels[i+j]+n))
}
fs.writeFileSync('build/scene.raw',pixels)
