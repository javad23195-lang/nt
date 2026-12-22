from pathlib import Path
import base64,json,re
p=Path('_dev/visits')
html=Path('_dev/out.html').read_text()
docs=json.JSONDecoder().raw_decode(html.split("const DOCS = ",1)[1])[0]
today=base64.b64decode(next(d['b64'] for d in docs if d['name']=='امروز')).decode()

start=html.index("const DOCS = ")+13; end=start+json.JSONDecoder().raw_decode(html,start)[1]-start
print("META",list(docs[0]),len(html),[d['name'] for d in docs])
outer=html[:start]+'[]'+html[end:]
for j,sc in enumerate(re.findall('<script[^>]*>(.*?)</script>',outer,re.S|re.I)):
 print('SC',j,len(sc),re.findall(r'function (\w+)\(',sc)[:4])
for line in outer.split('const DOCS = []')[1].split('</script>')[0].splitlines():
 if re.search(r'frames|show\(|ntBoot|start=|DOCS|b64|srcdoc|seed|^const ',line):print('SH',line[:170])
for d in docs:
 s=base64.b64decode(d['b64']).decode()
 print('IN',d['name'],len(s),len(re.findall(r'[\w.]+@[\w.]+\.\w+',s)),[x[:36] for x in s.splitlines() if len(x)>4000][:8])
