from pathlib import Path
import base64,json,re
p=Path('_dev/visits')
html=Path('_dev/out.html').read_text()
docs=json.JSONDecoder().raw_decode(html.split("const DOCS = ",1)[1])[0]
today=base64.b64decode(next(d['b64'] for d in docs if d['name']=='امروز')).decode()
for line in today.splitlines():
 if re.search(r'^function |atList|nt_prog_v1|nt_stop|nt_svc_v1|localStorage|<body',line):print('TOD',line[:145])
