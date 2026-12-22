from pathlib import Path
import base64,json,re
p=Path('_dev/visits')
html=Path('_dev/out.html').read_text()
docs=json.JSONDecoder().raw_decode(html.split("const DOCS = ",1)[1])[0]
today=base64.b64decode(next(d['b64'] for d in docs if d['name']=='امروز')).decode()

for d in docs+[dict(name="shell",b64=base64.b64encode(html[html.index("const DOCS = ")+13+json.JSONDecoder().raw_decode(html,html.index("const DOCS = ")+13)[1]-(html.index("const DOCS = ")+13):].encode()))]:
 s=base64.b64decode(d['b64']).decode()
 print("NAMES",d["name"],re.findall(r'(?:const|let|var)\s+(\w+)\s*=\s*(?=[\[\{][^;\n]{125})',s)[:35])
 if d['name'] in ['توقف شیفت','برنامه روزانه','انبار','تردد و اضافه‌کار','دفترچه قرائت']:
  print('FUN',d['name'],[x for x in re.findall(r'function (\w+)\(',s) if re.search('show|open|edit|draw|render|^go|^load|ets',x,re.I)][:45])
