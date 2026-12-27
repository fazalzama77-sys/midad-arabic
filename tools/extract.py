from pathlib import Path
import json,re
raw=Path("build/tanzil.txt").read_text(encoding="utf8")
verses={}
for line in raw.splitlines():
 if not line[:1].isdigit(): continue
 s,v,a=line.split('|')
 if int(s) not in [1,*range(87,115),2,16,49,53]: continue
 if int(s)<87 and int(s)!=1 and (int(s),int(v)) not in [(2,1),(2,2),(2,3),(2,4),(2,5),(2,18),(2,27),(16,10),(49,13),(53,39)]:continue
 if v=='1' and s!='1':
  assert a.split()[1:4]==verses['1:1'].split()[1:4]
  a=a.split(' ',4)[4] # select verse following the prefixed basmala
 verses[s+':'+v]=a
notice=raw[raw.index('# PLEASE'):]
Path('web/verses.js').write_text('/*\n'+notice+'*/\nconst verses='+json.dumps(verses,ensure_ascii=False,indent=1)+';\n',encoding='utf8')
