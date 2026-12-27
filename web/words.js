const drills=lines(`
Fatḥa · short a|A small stroke above gives one short a beat. Read the sound instead of the letter name.|بَ ba,تَ ta,جَ ja,دَ da|96:2:1
Kasra · short i|The stroke below gives one short i beat. Keep the lips relaxed.|بِ bi,تِ ti,مِ mi,لِ li|1:1:1
Ḍamma · short u|The little curl above gives one short u beat. Round the lips briefly.|بُ bu,تُ tu,قُ qu,هُ hu|112:1:1
Switch the vowel|Hold the consonant steady as your lips and jaw change position. Mix the order on the second pass.|كَ ka,كِ ki,كُ ku,مُ mu,مَ ma,مِ mi|109:6:1
Joining letters|Follow the baseline from the right. Dots stay with their letters as the shapes change. Read one beat per vowel.|كَتَبَ ka-ta-ba,جَلَسَ ja-la-sa,سَمِعَ sa-mi-ʿa|96:2:1
Six joining breaks|These letters ا د ذ ر ز و can join to the right but never extend a join to the left. A gap can occur inside a word.|دَرَسَ da-ra-sa,وَجَدَ wa-ja-da,رَزَقَ ra-za-qa|110:2:1
Sukūn · a resting letter|A little circle closes a syllable. Attach the resting consonant to the beat before it without adding a vowel.|مِنْ min,قُلْ qul,هَلْ hal,لَمْ lam|112:1:1
Long ā|Stretch fatḥa followed by vowel alif for two counts. A small vertical alif in Quran script can do this too.|بَا bā,قَالَ qā-la,كَانَ kā-na,هَٰذَا hā-dhā|106:3:3
Long ī|Kasra before vowel yāʾ gives two counts of ī. Keep the jaw steady.|بِي bī,فِي fī,دِين dīn,قِيلَ qī-la|114:5:3
Long ū|Ḍamma before vowel wāw gives two counts of ū. Keep your lips rounded.|بُو bū,نُور nūr,يَقُولُ ya-qū-lu,رُوح rūḥ|112:3:4
Two glides|After fatḥa, a resting yāʾ or wāw makes a glide. Move smoothly through the two sounds.|بَيْت bayt,يَوْم yawm,خَوْف khawf,خَيْر khayr|1:4:2
Shadda · two consonants|A little w doubles the consonant. Close on the first half and release it with the written vowel.|رَبِّ rab-bi,إِنَّ in-na,عَلَّمَ ʿal-la-ma,ثُمَّ thum-ma|1:2:3
Tanwīn · final n|Double vowel marks add n in connected reading. Stops have different rules. In recitation this n can merge with the next sound.|بَابٌ bā-bun,بَابًا bā-ban,بَابٍ bā-bin|97:3:3
Lām and alif|A joined lām and alif can look like a single shape. Read them as lā. Find both in the longer forms.|لَا lā,بِلَا bi-lā,سَلَام sa-lām,كَلَام ka-lām|2:2:3
Two kinds of hamza|أ and إ have a pronounced catch. Connecting hamza ٱ sounds at a fresh start and drops in a link. Listen after wa.|أَنَا a-nā,إِلَى i-lā,وَٱلْبَيْت wa-l-bayt|114:6:3
The definite article|With a moon letter, pronounce the l in al-. With a sun letter the next consonant doubles. Compare moon and sun.|الْقَمَر al-qa-mar,الشَّمْس ash-shams,النَّاس an-nās,الْبَيْت al-bayt|114:2:2
Round tāʾ and final ā|At a stop ة usually sounds like a gentle h. In a link its t returns. Final ى with a preceding fatḥa can mark ā.|رَحْمَة raḥ-mah,رَحْمَةٌ raḥ-ma-tun,هُدَى hu-dā,عَلَى ʿa-lā|2:5:2
Blend a phrase|Read each word, then repeat smoothly with the indicated endings. Compare the last vowel at a stop.|كَتَبَ_وَلَدٌ ka-ta-ba_wa-la-dun,فِي_بَيْتٍ fī_bay-tin,هَٰذَا_قَلَمٌ hā-dhā_qa-la-mun|1:2:1
`);
drills.forEach(([title,tip,raw,key])=>{
 const cards=raw.split(',').map(x=>{let [ar,label]=x.split(' ').map(part=>part.replaceAll('_',' '));return {ar,label,note:tip,drill:true}});

 add(1,title,tip,cards,tip);course.at(-1).model=word(key,'Listen in a word','Listen for the pattern in a Quran word. The clip may include an ending vowel.')
});
const vocabulary=lines(`
Opening words|The small bi- joins the next word. Notice how the name after it ends in i.|1:1:1 In the name,1:1:2 Allah,1:1:3 the Most Compassionate
Praise and possession|The short prefix li- can mean “for” or “to”. Find it attached to the divine name.|1:2:1 all praise,1:2:2 belongs to Allah,1:2:3 Lord
A chain of nouns|Arabic places the owner second. Read these together as Master of the Day of Judgment.|1:4:1 Master,1:4:2 day,1:4:3 judgment
We do the action|An initial n on these verbs means we. The object comes first here for emphasis.|1:5:1 You alone,1:5:2 we worship,1:5:4 we seek help
A request|The ending -nā in the first word means us. The describing word follows the noun.|1:6:1 guide us,1:6:2 the path,1:6:3 the straight
He and one|A complete Arabic statement can have no spoken “is”. Find the pronoun and the description.|112:1:1 say,112:1:2 he,112:1:4 one
A negative in the past|Lam negates the following verb. Compare the vowels of the active and passive forms.|112:3:1 did not,112:3:2 beget,112:3:4 be begotten
Seeking refuge|The first verb starts with a hamza for I. The prefix bi- links it to the next noun.|113:1:2 I seek refuge,113:1:3 in the Lord,113:1:4 the daybreak
A short preposition|Min points to a source. The next noun has a short i ending in this phrase.|113:2:1 from,113:2:2 evil,113:2:4 He created
Repeated endings|Find bi-rabbi in 114:1, then malik and ilāh in 114:2–3. Each title is followed by “the people”.|114:2:1 King,114:3:1 God,114:3:2 the people
Who does what|The first word introduces a description. Look for the y at the start of the verb.|114:5:1 the one who,114:5:2 whispers,114:5:4 chests
Inside a phrase|Fī stands on its own. The following noun often ends in a short i sound.|114:5:3 in,111:5:2 her neck,111:5:3 a rope
Your and our|The suffix -ka addresses one male. Find it in a verb and a noun.|108:1:1 indeed We,108:1:2 granted you,108:2:2 to your Lord
A time clause|Idhā introduces a time. The verb comes before its subject here.|110:1:1 when,110:1:2 came,110:1:3 help
Who is acting|An ending like -ūna often signals several people doing an action. Find it on the verb.|110:2:1 and you saw,110:2:3 entering,110:2:7 in crowds
His and them|Watch for -hu and -hum at the ends of words. They can tell us whose thing it is.|104:3:3 his wealth,105:2:3 their plan,105:3:2 against them
A pointing word|Hādhā points to a nearby masculine noun. The next noun has the definite article.|106:3:2 Lord,106:3:3 this,106:3:4 the House
Food and safety|Find -hum attached to each verb. Here it tells us who receives the action.|106:4:2 fed them,106:4:4 hunger,106:4:5 and secured them
For you and for me|Compare the endings -kum and -ī. They identify a group addressed and the speaker.|109:6:1 for you all,109:6:2 your religion,109:6:3 and for me
An exception|Illā introduces an exception. Find a past action with the plural ending -ū.|103:3:1 except,103:3:2 those who,103:3:3 believed
Together with|Maʿa means with. Compare a definite noun with the indefinite one beside it.|94:6:2 with,94:6:3 hardship,94:6:4 ease
Read and learn|Compare a command with a past action. Look for the doubled l in the verb taught.|96:1:1 read,96:4:2 taught,96:4:3 by the pen
Making a comparison|Khayrun with min can mean better than. Listen to the join in the full verse.|97:3:1 night,97:3:3 better,97:3:5 a thousand
Actions and results|Man introduces whoever. Look for the matching y at the start of the next verb.|99:7:1 so whoever,99:7:2 does,99:7:4 a tiny particle
`);
vocabulary.forEach(([title,tip,raw])=>add(2,title,tip,raw.split(',').map(x=>word(x.split(' ')[0],x.slice(x.indexOf(' ')+1),tip)),tip));
