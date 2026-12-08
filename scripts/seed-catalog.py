import json,re,pathlib,sys
s=pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')
gear_section=s.split('### Electricitate și autonomie')[1].split('Consideră aplicațiile gratuite')[0]
gear=[];cat='Electricitate și autonomie'
for line in gear_section.splitlines():
 if line.startswith('### '):cat=line[4:]
 if line.startswith('- '):
  m=re.match(r'- (.+?) – ([\d.]+) RON',line)
  gear.append({'title':m[1] if m else line[2:],'estimated':float(m[2].replace('.','')) if m else 0,'category':cat})
selected=['UGREEN Nexode','Adaptor universal','Suport laptop','Carcasă subacvatică','Suport de piept','Încălțăminte apă','Sandale trekking','Lampă ambientală','Mască dormit','Sfoară uscat','Sac spălat','Tacâmuri reutilizabile','Portofel subțire','Borsetă ascunsă']
for g in gear:g['selected']=any(g['title'].startswith(x) for x in selected)
days=[m[1] for m in re.finditer(r'Ziua \d+: (.+)',s)]
places={}
section=s.split('## 8. Destinations')[1].split('Fiecare destinație')[0]
for part in section.split('### ')[1:]:
 lines=part.splitlines();places[lines[0]]=[l[2:] for l in lines if l.startswith('- ')]
bucket=[l[2:] for l in s.split('## 26. Bucket List')[1].split('Adaugă posibilitatea')[0].splitlines() if l.startswith('- ')]
pathlib.Path('src/data').mkdir(parents=True,exist_ok=True)
pathlib.Path('src/data/catalog.json').write_text(json.dumps({'gear':gear,'days':days,'places':places,'bucket':bucket},ensure_ascii=False,indent=2),encoding='utf-8')
print('Gear',len(gear),'selected total',sum(g['estimated'] for g in gear if g['selected']),'days',len(days))
