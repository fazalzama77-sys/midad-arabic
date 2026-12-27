'use strict';
const course=[], phases=['The alphabet','Vowels & joining','Words & grammar','Tajweed essentials','Guided Quran','Reading Hadith','Independent reading'];
const pad=(x,n=3)=>String(x).padStart(n,'0');
const lines=s=>s.trim().split('\n').map(r=>r.trim().split('|'));
const add=(phase,title,goal,cards,focus='')=>course.push({day:course.length+1,phase,title,goal,cards,focus});
function recitation(ref){
 const offsets={1:0,2:7,16:1901,49:4612,53:4784};
 const [s,n]=ref.split(':').map(Number);
 const base=offsets[s]??[5948,5967,5993,6023,6043,6058,6079,6090,6098,6106,6125,6130,6138,6146,6157,6168,6176,6179,6188,6193,6197,6204,6207,6213,6216,6221,6225,6230][s-87];
 return 'https://cdn.islamic.network/quran/audio/128/ar.husary/'+(base+n)+'.mp3'
}
function ayah(ref,note='Follow the line from right to left. Repeat after the reciter, then try alone.'){
 return {ar:verses[ref],label:'Quran '+ref,note,ref,url:recitation(ref)}
}
function word(key,label,note){
 const [s,v,w]=key.split(':'),ref=s+':'+v;
 return {ar:verses[ref].split(' ')[w-1],label,note,ref,word:key,url:recitation(ref)}
}
const letterData=lines(`
ا|Alif|One upright stroke. In بَا it lengthens a to ā. The catch at the start of أَ is hamza, carried on alif.
ب|Bāʾ|One dot below a bowl. Close both lips completely, then open them to release a voiced b.
ت|Tāʾ|Two dots above. Touch the tongue tip to the roots of the upper front teeth. Release a light t.
ث|Thāʾ|Three dots above. Let air pass over the tongue tip at the upper tooth edges, as in thin.
ج|Jīm|One dot in the curve. Bring the middle of the tongue to the roof of the mouth for a firm j as in judge.
ح|Ḥāʾ|An open curve without dots. Breathe through a slight narrowing in the middle of the throat. Keep the voice off.
خ|Khāʾ|One dot above. Create soft friction high in the throat near the back of the mouth, like the end of loch.
د|Dāl|A bent stroke with no dot. Touch the tongue tip to the roots of the upper front teeth and voice a short d.
ذ|Dhāl|Dāl with a dot. Touch the upper tooth edges with your tongue tip and use your voice, like th in this.
ر|Rāʾ|A stroke sweeping below the line. Tap the tongue near the gum ridge. Avoid a prolonged roll.
ز|Zāy|Rāʾ with a dot. Hold the tongue tip near the lower front teeth and buzz through a narrow gap.
س|Sīn|Three little teeth, no dots. Hiss over the tongue tip close to the lower incisors.
ش|Shīn|Three dots over three teeth. Raise the middle of the tongue towards the palate and spread the air for sh.
ص|Ṣād|A loop and bowl. Keep the tongue tip low as for s, with the back raised for a heavier sound.
ض|Ḍād|A dot over ṣād. Press a side of the tongue against the upper molars with the back raised. Ask a teacher to check it.
ط|Ṭāʾ|A tall stem over a loop. Make contact as for t with the back of your tongue raised. Keep it heavy.
ظ|Ẓāʾ|Ṭāʾ with a dot. Voice dh at the upper tooth edges while raising the back of the tongue.
ع|ʿAyn|A small open head without a dot. Narrow the middle of your throat gently and use your voice. Avoid squeezing.
غ|Ghayn|One dot over ʿayn. Use voiced friction high in the throat, close to the place for khāʾ.
ف|Fāʾ|A loop and one dot. Let the inner lower lip touch the upper front teeth lightly as air passes.
ق|Qāf|Two dots and a deep bowl. Lift the very back of your tongue to the soft palate, then release a deep q.
ك|Kāf|A small stroke inside the isolated form. Make a lighter k just forward of the contact for qāf.
ل|Lām|A tall stroke with a curved foot. Touch the front edges of the tongue to the upper gums for l.
م|Mīm|A small round head. Close both lips and let the sound pass through the nose.
ن|Nūn|A bowl with one dot above. Touch the tongue tip to the upper gum ridge and let sound pass through the nose.
ه|Hāʾ|A small loop alone. Breathe a gentle h from deep in the throat. Compare the stronger narrowing of ح.
و|Wāw|A loop with a curved tail. Round your lips for w. After a short u, vowel wāw can lengthen it to ū.
ي|Yāʾ|Two dots below. Raise the middle of the tongue for y. After a short i, vowel yāʾ can lengthen it to ī.
ء|Hamza|A little head with a tail. Briefly close and release the vocal folds, like the catch in uh-oh. Can sit on a carrier.
`);
const alphabet=letterData.map(([ar,label,note],i)=>({ar,label,note,url:'audio/'+i+'.mp3',letter:true}));
const sets=[[0,1],[2,3],[4,5,6],[7,8],[9,10],[1,2,3,5,6,8],[11,12],[13,14],[15,16],[17,18],[19,20],[11,13,2,15,8,16],[21,22],[23,24],[25,26],[27,28],[5,25,17,28,20,21],[0,1,11,14,20,23,27]];
const aims=['Learn to recognise and pronounce your first two Arabic letters.','Count the dots, then compare the two tongue positions.','Use one curved shape to find three different sounds.','Move your tongue from the gum line to the tooth edges.','Separate a tap from a buzz.','Name each shape before listening. Check the dots you missed.','Feel where the air flows as you switch from s to sh.','Compare two heavy sounds with the same outline.','Keep the back of your tongue raised for both letters.','Compare a voiced throat sound with soft friction.','Check the number of dots and where each sound begins.','Compare each light sound with its heavier neighbour.','Follow the tall strokes and compare tongue positions.','Feel the difference between closed lips and a raised tongue.','Compare a gentle breath with rounded lips.','Separate the glide of yāʾ from the catch of hamza.','Switch between close sounds without looking at the names.','Read a mixed set from memory, then try the full alphabet in Practice.'];
sets.forEach((ids,i)=>{
 const cards=ids.map(n=>alphabet[n]);
 const name=({5:'Dots and curves',11:'Light and heavy sounds',16:'Close sound pairs',17:'Alphabet check'})[i]||'Meet '+cards.map(c=>c.label).join(cards.length===2?' and ':', ');
 add(0,name,aims[i],cards,i===0?'Arabic runs from right to left. Start at the right of با. That is bāʾ, joined to alif. Today just say the two names.':'Say each name, then trace its shape with your finger. Compare the dots and the sound cues.')
});
