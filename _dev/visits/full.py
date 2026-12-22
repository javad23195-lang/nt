from pathlib import Path
import base64,json,re
p=Path('_dev/visits')
html=Path('_dev/out.html').read_text()
docs=json.JSONDecoder().raw_decode(html.split("const DOCS = ",1)[1])[0]
today=base64.b64decode(next(d['b64'] for d in docs if d['name']=='امروز')).decode()

for d in docs:
 s=base64.b64decode(d['b64']).decode()
 for k in re.finditer(r'(?:const|let|var)\s+(DATA|OILS|RULES_DEF|METERS|TPL|CBSRC|STAFF)\s*=\s*',s):
  try:
   obj,n=json.JSONDecoder().raw_decode(s,k.end())
   print('STAT',d['name'],k[1],n-k.end(),type(obj).__name__,list(obj)[:16] if isinstance(obj,dict) and k[1]=='DATA' else '')
  except:print('STAT',d['name'],k[1],'manual')
 if d['name'] in ['توقف شیفت','برنامه روزانه','انبار','تردد و اضافه‌کار','دفترچه قرائت']:
  print('HOOK',d['name'],re.findall(r'function (?:formOpen|beginEdit|showShift|showPane|etsStatus|etsPending|drawList|rShow)\(.*?\)[^{]*\{.{0,80}',s)[:10])
  print('IDS',d['name'],[x for x in re.findall(r'id="([a-zA-Z0-9]+)"',s) if re.search('list|task|serv|svc|card|day|stop|staff|agen|part|date|tbl',x,re.I)][:40])
