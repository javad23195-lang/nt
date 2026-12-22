from pathlib import Path
import base64,json,re
p=Path('_dev/visits')
html=Path('_dev/out.html').read_text()
docs=json.JSONDecoder().raw_decode(html.split("const DOCS = ",1)[1])[0]
today=base64.b64decode(next(d['b64'] for d in docs if d['name']=='امروز')).decode()

def read(f):return (p/f).read_text()
def js(t):return '<script>'+t.replace('</script>',r'<\/script>')+'</script>'
def fn(name):
 start=today.index('function '+name+'(')
 return today[start:today.index('return out;',start)+11]+'}'
# Compile only allowlisted parts of Today. Do not initialize live sync, PWA, login or backups.
source=read('index.html')
source=source.replace('<title>نت | بازدید پیمانکاران','<title>نت | امروز و بازدید')
source=source.replace('<h2>بازدید',"""<header><strong>نت | آزمایشگاه</strong> <button id="today">امروز</button> <button id="vis">بازدید پیمانکاران</button> <button id="refresh">دریافت و ارسال</button>
<div id="net">در حال بررسی مجوز</div><div hidden id="conflict"></div></header>
<dialog id="source"><h3 id="sourceTitle"></h3><div id="sourceLines" style="white-space:pre-line"></div><form method="dialog"><button>بستن</button></form></dialog>
<div id="home"></div><main id="visits" hidden><h2>بازدید""").replace('<div class="paper"','</main><div class="paper"')
source=source.replace(' • ذخیره در همین مرورگر','').replace("),key='nt-pilot-visits-v1';",");")
source=source[:source.index('let raw=')]+"let i=0,s=localDay(),group=[];"+source[source.index("$('when').value=s;"):]
source=source[:source.index('function save(next)')]+read('transport.js')+source[source.index('units.forEach'):]
source=source.replace('drafts.get(r)','drafts.get(r.id)').replace('drafts.set(r,','drafts.set(r.id,').replace('save(rows.map(x=>x===r?record','save(rows.map(x=>x===r?record').replace('a.next):x))','a.next):x));drafts.delete(r.id);render()')
source=source.replace("buildPaper();for", """dashboard();$('add').disabled=role!=='editor';buildPaper();for""").replace("if(r.events.at(-1)?.status!=='تأیید')","if(role==='editor'&&r.events.at(-1)?.status!=='تأیید')")
source=source.replace('<style>',"""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; form-action 'none'"><style>
#home button{display:block;width:100%;text-align:right;background:#f3f8fa;color:#164356;border:0;padding:12px}
#home details{padding:10px;background:white;border-radius:12px}
#home summary{font-weight:bold;color:#17675d}#net{color:#8e520e}#conflict{overflow-wrap:anywhere}
header{margin-bottom:20px}dialog{border:none;border-radius:16px;max-width:90%}
""")
svc=Path('_dev/src/svc.js').read_text()
stops=Path('_dev/src/stops.js').read_text().replace('localStorage.getItem(k)','JSON.stringify(samples[k])')
live="""const K=localDay(),fa=String,ntIn=()=>true;
const samples={
 nt_lab_slips:[{id:'D01',dev:'تست الف',parts:['قطعه ۱','قطعه ۲']},{id:'D02',dev:'تست ب',parts:['قطعه ۳'],code:'TEST'}],
 nt_tavaqof_v1:{[K+'|روز']:{stops:[{dev:'نمونه A',from:'07:10',cause:'تست باز'},{dev:'نمونه B',from:'07:10',to:'07:40',cause:'تست بسته'}]}},
 nt_prog_v1:{[K]:{tasks:[{dev:'نمونه A',prog:'بررسی صدا',done:false}]}},
 nt_svc_v1:[{dev:'نمونه C',name:'فیلتر آزمایشی',last:10,ld:'1400/01/01',months:1,every:100}],nt_daftar_v1:[]
};
function LS(k){return samples[k]}
"""
past=today.split('function svPast(x)',1)[1].split('const TI_I',1)[0]
past='function svPast(x)'+past
for f in ['exceljs.min.js','model.js','export.js']:
 code=read(f)
 if f=='export.js':code=code.rsplit('render()',1)[0]+live+svc+'\n'+stops+'\n'+past+'\n'+fn('svRows')+'\n'+read('dashboard.js')+'\nstartLab();'
 source=source.replace('<script src="'+f+'"></script>',js(code))
source=source.replace('</html>',js(read('audit.js'))+'</html>')
assert not re.search(r'(?<![a-zA-Z])nt-data\b',source), re.findall(r'.{0,30}nt-data.{0,30}',source)[:2]
# Mount the lab in the built app's tab row, stage and Today attention list.
# No production script, default records, service worker or sync bootstrap is copied.
def tag(doc,name):
 return re.search(r'<div [^>]*id="'+name+r'"[^>]*>',doc)[0]
tabs=tag(html,'tabs')
stage=tag(html,'stage')
attention=tag(today,'atList')
styles=''.join(rule for rule in re.findall(r'[^{}]+\\{[^{}]+\\}',html.split('<body',1)[0]) if rule.strip().startswith(('.tabs{','.tabs button{','.tabrow{')) and 'url(' not in rule and '<' not in rule)
source=source.replace('<header>', '<style>'+styles+' #tabs{display:flex;flex-wrap:wrap;gap:6px;overflow:visible;height:auto} #tabs button{width:auto;flex:1;background:#12675d;color:white} #tabs button.active{background:#12354a} #stage{height:auto;overflow:visible} #tabs button[hidden]{display:none}</style><header>').replace('</strong> ', '</strong><div class="tabrow">'+tabs).replace('<div id="net">','</div></div><div id="net">')
source=source.replace('<div id="home"></div>',stage+'<div id="home">'+attention+'</div></div>').replace('</main><div class="paper"', '</main></div><div class="paper"')
source=source.replace("const box=$('home');box.replaceChildren", "const box=$('atList');box.replaceChildren")
source=source.replace("function route(home){","function route(home){$('today').classList.toggle('active',home);$('vis').classList.toggle('active',!home);")
source=source.replace('id="today"', 'id="today" class="active"')
import subprocess
for n,script in enumerate(re.findall('<script>(.*?)</script>',source,re.S)):
 print('checking',n,len(script),flush=True)
 subprocess.run(['node','--check'],input=script,text=True,check=True)
(p/'preview.html').write_text(source)
