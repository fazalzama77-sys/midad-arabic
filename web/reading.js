const rules=lines(`
Natural length|1:4|Hold the first ā in Mālik for two even counts. Compare the shorter vowel that follows.|Two counts|Six counts
Doubled nūn|114:2|In an-nās sustain the nasal sound of the doubled n for two counts. This is ghunnah.|Nasal resonance|A bouncing release
Doubled mīm|104:9|Find the doubled m near the end. Keep the lips together for two counts of ghunnah.|Closed lips|Teeth against lip
Qalqalah inside a word|108:3|In al-abtar release the resting b lightly. The five letters ق ط ب ج د have a small bounce when resting.|A brief release|An extra ba
Qalqalah at a stop|112:1|Stop on the last d of aḥad. Hear the release and avoid an extra vowel.|Resting dāl|A full du
Clear nūn|106:4|In min khawf, pronounce n clearly before kh. The throat letters ء ه ع ح غ خ trigger iẓhār.|Clear n|Merged n
Clear tanwīn|113:5|When ḥāsidin links to idhā, the hamza keeps the n sound clear.|Hamza follows|Mīm follows
Merge with ghunnah|99:7|Join man to yaʿmal. Across words, n before ي ن م و normally merges with two counts of nasal sound.|Merge into y|Stop after n
Merge without ghunnah|112:4|Link yakun to lahu. Before l or r across words the n merges without held nasal sound.|Merge into l|Hold the n
Concealed nūn|113:2|In min sharri prepare the sh while keeping two nasal counts. This is ikhfāʾ. Avoid striking the gums with a clear n.|Prepare shīn|Prepare hāʾ
Changing n to m|98:4|Find min baʿdi. Before b, resting n or tanwīn changes to a concealed m sound with ghunnah. Look for a tiny m.|Iqlāb before b|Iqlāb before l
Mīm before bāʾ|105:4|In tarmīhim bi- soften the resting m before b with two nasal counts. Ask a teacher to check lip contact.|Concealed m|A full ma
Two mīms meet|106:4|Link aṭʿamahum to min as one doubled m with two nasal counts.|One doubled m|Two separate syllables
A clear mīm|1:7|In ʿalayhim ghayri close the lips on m, then release into gh. A resting m stays clear before letters other than m or b.|Clear m|Merge into gh
Sun letters|1:3|The article before ر loses its l sound and doubles r. Sun letters are ت ث د ذ ر ز س ش ص ض ط ظ ل ن.|Double the r|Sound the l
Moon letters|1:2|In al-ḥamdu the l remains audible before ḥ. Contrast the doubled r of ar-raḥmān.|Keep the l|Double the ḥ
Light lām|1:1|Listen to the divine name after the i in bismi. After kasra its lām is light.|Light after i|Heavy after i
Heavy lām|112:1|After the a of huwa the lām of the divine name is heavy. This also happens after u.|Heavy after a|Light after a
Two kinds of rāʾ|113:2|Listen to the light r with kasra in sharri. Compare the heavy r in rabbi in the previous verse (113:1). Ask about resting rāʾ separately.|Light in sharri|Heavy in sharri
A necessary stretch|1:7|In aḍ-ḍāllīn a long ā precedes a doubled l. Count six beats on that ā. Keep them even.|Six counts|One count
Before a hamza|110:1|In jāʾa the long vowel and hamza share a word. Follow the reciter’s extended madd, longer than two counts.|Same word|Separate words
Across a word boundary|108:1|In innā aʿṭaynāka the stretch comes before a hamza in the next word. Match the model when linking.|Separate words|Same word
Stopping on a long sound|1:3|Stop on the m of ar-raḥīm. The ī before this temporary sukūn may be held for 2, 4 or 6 counts. Follow one model.|Rest the last m|Add mi after stopping
Stopping on tanwīn|94:6|At the end of yusrā the written -an becomes a two-count ā at a stop. Round tāʾ is an exception.|Long ā|Final an
`);
rules.forEach(([title,ref,tip,right,wrong])=>{
 add(3,title,tip,[ayah(ref,tip)],tip);course.at(-1).check=[right,wrong]
});
const passages=lines(`
Al-Fātiḥah|1:1-2|Start with bismi. Listen to the short i before the divine name and the clear ḥ in praise.|1:2:1 all praise
Al-Fātiḥah|1:3-4|Compare the vowels in Mālik and yawm. Count the first long ā.|1:4:2 day
Al-Fātiḥah|1:5-6|Find the two doubled y sounds in verse 5. Begin verse 6 with a short i.|1:6:1 guide us
Al-Fātiḥah|1:7|Plan your breath with a teacher. Find both occurrences of ʿalayhim and the six-count ā near the end.|1:7:2 those who
Al-Ikhlāṣ|112:1-2|Keep qāf deep in qul. Compare both final d releases.|112:1:4 one
Al-Ikhlāṣ|112:3-4|Compare the vowels in yalid and yūlad. Hear the merge in yakun lahu.|112:3:1 did not
Al-Falaq|113:1-2|Use a clear ʿayn in aʿūdhu and finish on a firm qāf.|113:2:4 He created
Al-Falaq|113:3-5|Locate the recurring wa-min sharri. Change only the phrase that follows.|113:3:4 when
An-Nās|114:1-3|Hold the doubled n in the repeated word. Compare malik here with Mālik in 1:4.|114:2:1 King
An-Nās|114:4-6|Alternate the rounded w with the fine s in the longer words.|114:5:2 whispers
Al-Kawthar|108:1-3|Listen for the longer ā in the first verse. Keep the ṣ heavy in the second.|108:1:2 granted you
Al-ʿAṣr|103:1-2|Start ʿaṣr with the voiced throat sound. Listen for the resting ṣ.|103:2:2 the human being
Al-ʿAṣr|103:3|Find the repeated verb wa-tawāṣaw. Compare the final two nouns it introduces.|103:3:3 believed
An-Naṣr|110:1-2|Hold the vowel before hamza in jāʾa. Listen to the final ā when stopping on afwājā.|110:1:3 help
An-Naṣr|110:3|Break the line into praise and seeking forgiveness. Follow the reciter at the join.|110:3:3 your Lord
Al-Kāfirūn|109:1-3|Read the endings carefully. Compare the speaker in verse 2 with the audience in verse 3.|109:2:2 I worship
Al-Kāfirūn|109:4-6|Do a slow pass on the pronouns before reading the three verses together.|109:6:2 your religion
Al-Masad|111:1-2|Hear the doubled b at the end of the first verse. Keep the h in lahab gentle.|111:2:4 his wealth
Al-Masad|111:3-5|Compare ḥ in ḥammālata and h in lahab. Check the nasal m in verse 5.|111:5:3 rope
Al-Māʿūn|107:1-3|Find the doubled dh in yukadhdhibu and keep the final m clear in yatīm.|107:2:4 the orphan
Al-Māʿūn|107:4-7|Compare the plural endings and mark where the long vowels change.|107:5:2 they
Quraysh|106:1-2|Move smoothly through the glides in Quraysh and ṣayf.|106:2:2 journey
Quraysh|106:3-4|Find two places where one m merges into another. Contrast min khawf.|106:3:4 the House
Al-Fīl|105:1-2|Read the opening of each question. Find alam in both verses, then listen for the k in kayfa and kaydahum.|105:1:3 how
Al-Fīl|105:3-5|Listen to m before b in verse 4. Give the nasal sound time before releasing b.|105:3:3 birds
Al-Humazah|104:1-3|At each verse end listen for how the final sound changes. Watch the repeated wealth word.|104:2:2 collected
Al-Humazah|104:4-6|Find the tiny m in verse 4. Listen for the h when stopping on round tāʾ.|104:6:1 fire
Al-Humazah|104:7-9|Do a slow pass over each doubled m. Keep the lips closed during the hold.|104:9:1 in
At-Takāthur|102:1-4|Compare verses 3 and 4. Check the extra word before the repeated phrase.|102:4:1 then
At-Takāthur|102:5-8|Notice the two phrases ending in certainty. Distinguish ʿilm from ʿayn.|102:5:4 knowledge
Al-Qāriʿah|101:1-5|Track the repeated title. Keep the q deep and ʿayn voiced.|101:5:2 the mountains
Al-Qāriʿah|101:6-11|Contrast the two verbs for heavy and light. Repeat the short final verse slowly.|101:11:1 fire
Al-ʿĀdiyāt|100:1-5|Listen for the similar endings. Compare the heavy ḍ and the lighter d.|100:3:2 at dawn
Al-ʿĀdiyāt|100:6-8|Hold the nasal sound in inna. Identify the pronoun following the next two occurrences.|100:7:3 that
Al-ʿĀdiyāt|100:9-11|Contrast the q in graves with the ṣ in chests. Finish the long vowels smoothly.|100:9:7 the graves
Az-Zalzalah|99:1-3|Let the z buzz without adding a vowel in the repeated root of verse 1.|99:1:3 the earth
Az-Zalzalah|99:4-6|Find the two long words beginning with yawm. Use the reciter’s pauses.|99:4:1 on that day
Az-Zalzalah|99:7-8|Read both lines directly from the script. Compare the first word of each line, then find the contrast between good and evil.|99:7:5 good
Al-Qadr|97:1-2|Read the repeated night phrase. Keep q deep and release the resting d gently.|97:1:4 night
Al-Qadr|97:3-5|Check the merge before min and the clear n before hamza in verse 3.|97:3:6 month
At-Tīn|95:1-4|Read the short openings in sequence. Compare the long vowels in tīn and zaytūn.|95:3:2 the city
At-Tīn|95:5-8|Find the exception in verse 6. Link the two plural verbs carefully.|95:6:1 except
Ash-Sharḥ|94:1-4|Listen for the repeated ending -ka. Keep the resting ḥ clear in the first verse.|94:1:4 your chest
Ash-Sharḥ|94:5-8|Read verses 5 and 6 side by side. Identify the added prefix.|94:6:4 ease
Aḍ-Ḍuḥā|93:1-5|Keep ḍ heavy and ḥ breathy. Listen for the recurring long ā at the stops.|93:2:2 when
Aḍ-Ḍuḥā|93:6-11|Track each change after wa. Keep the two similar commands in verses 9 and 10 distinct.|93:9:2 the orphan
Al-ʿAlaq|96:1-3|Release the final hamza in the command to read. Keep kh and ḥ distinct.|96:1:1 read
Al-ʿAlaq|96:4-5|Listen for the repeated verb. Record both verses, then compare each doubled l.|96:4:3 by the pen
`);
function passage([name,range,tip,gloss],phase=4){
 const [s,start,end]=range.split(/[:-]/).map(Number),cards=[];
 for(let i=start;i<=(end||start);i++)cards.push(ayah(s+':'+i,tip));
 add(phase,name+' · '+range,tip,cards,tip);
 course.at(-1).gloss=word(gloss.split(' ')[0],gloss.slice(gloss.indexOf(' ')+1),tip)
}
passages.forEach(p=>passage(p));

