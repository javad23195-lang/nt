import base64, json, sys
from pathlib import Path

path = Path(sys.argv[1])
html = path.read_text(encoding="utf-8")
start = html.index("const DOCS = ") + 13
docs, end = json.JSONDecoder().raw_decode(html, start)
def patch(name, old, new):
    doc = next(d for d in docs if d['name'] == name)
    page = base64.b64decode(doc['b64']).decode()
    assert page.count(old) == 1, (name, old)
    doc['b64'] = base64.b64encode(page.replace(old, new).encode()).decode()

patch("امروز", "if(O.length) out.push", r"""for(let i=O.length-1;i>=0;i--) if(O[i].days===0||O[i].rem===0){
 const x=O.splice(i,1)[0];out.push({c:'w',cat:'due',t:x.it.dev+' — موعد سرویس',s:x.it.name,dev:x.it.dev,go:'دفترچه قرائت'});
}
if(O.length) out.push""")

tarad = next(d for d in docs if d['name']=='تردد و اضافه‌کار')
source = base64.b64decode(tarad['b64']).decode()
core = source.split('// ETS core begin',1)[1].split('// ETS core end',1)[0]
assert 'function etsPending' in core
patch("امروز", "return R.filter(r=>!r.go || cs(r.go));", core + r"""
if(cs('تردد و اضافه‌کار')){
 try{
  const people=(LS('nt_staff_v1')||[]).filter(p=>p&&p.id&&p.name);
  const review=etsPending(people,LS('nt_tarad_v1')||{},etsCalendar());
  if(review){
   const digits=v=>String(v).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
   R.push({c:review.late?'r':'w',cat:'ets',go:'تردد و اضافه‌کار',
     t:'پیگیری کارکرد · '+(review.late?'عقب‌افتاده':'مهلت')+' '+digits(review.ym+'/'+review.end),
     s:review.left?digits(review.left)+' نفر باقی مانده':'آماده بستن نوبت'});
  }
 }catch{}
}
if(cs('ثبت مشکلات') && !parent.ntSync?.myDevs?.()){
 for(const p of (LS('nt_moshkel_v1')||{}).rows||[]){
  if(p && ntIn(p.dev)&&p.state!=='بسته'&&['بحرانی','بالا'].includes(p.sev))
   R.push({c:'r',cat:'issue',t:p.dev+' — '+p.sev,s:p.desc,tag:p.state,issue:p,go:'ثبت مشکلات'});
 }
}
const rank=r=>['bad','stop'].includes(r.cat)?0:r.issue||r.cat==='ets'?1:r.cat==='due'||(r.cat==='svc'&&r.dev)?2:r.go==='انبار'?3:4;
return R.filter(r=>!r.go || cs(r.go)).sort((a,b)=>rank(a)-rank(b));""")

patch("امروز", "const r=R[+b.dataset.i]; try{", r"""const r=R[+b.dataset.i]; try{
 if(r.cat==='ets'&&(!parent.ntSync||parent.ntSync.canSee(r.go))){
  parent.ntEtsJump=Date.now();
  parent.postMessage({nt:'go',tab:r.go},'*');
  return;
 }
 if(r.issue){
  const p=r.issue;
  parent.ntIssueJump={dev:p.dev,key:p.caseRef||JSON.stringify([p.dev,p.y,p.m,p.d,p.sys,p.desc]),at:Date.now()};
  parent.postMessage({nt:'go',tab:'ثبت مشکلات'},'*');return;
 }
 if(r.go==='انبار'&&parent.ntWs?.cur!=='wh'&&parent.ntSync?.canWriteTab('انبار')&&!parent.ntSync.myDevs?.()){
 const rows=((LS('nt_anbar_out_v1')||{}).rows||[]).filter(p=>p&&p.id&&ntIn(p.dev)&&!p.back&&!String(p.doc||'').trim()&&!(p.svc&&!p.batch)&&!p.rep);
 if(rows.length){
 const d=document.createElement('dialog');d.style.cssText='max-width:85vw;max-height:75vh;overflow:auto';
 const close=document.createElement('button');close.textContent='بستن';close.onclick=()=>d.close();d.append(close);
 rows.sort((a,b)=>String(a.date).localeCompare(String(b.date))).forEach(p=>{
 const btn=document.createElement('button');btn.style.cssText='display:block;width:100%;padding:10px';btn.textContent=[p.date,p.dev,p.item,p.qty].join(' — ');
 btn.onclick=()=>{sessionStorage.setItem('ntPendingId',p.id);sessionStorage.setItem('ntPendingFocus',String(Date.now()));d.close();parent.postMessage({nt:'go',tab:'انبار'},'*')};d.append(btn);
 });document.body.append(d);d.onclose=()=>d.remove();d.showModal();return;
 }
}""")

patch("امروز", "MAX=AT_F?99:7", r"""MAX=Math.max(AT_F?99:7,R.filter(r=>r.dev||r.issue||r.cat==='ets'||r.go==='انبار').length)""")

patch("انبار", "function pdDraw(){", r"""document.addEventListener('visibilitychange',focusPending);
function focusPending(){
 const card=$('pdCard'), stamp=+sessionStorage.getItem('ntPendingFocus');
 if(!stamp||Date.now()-stamp>8000||!card||card.hidden||!window.frameElement?.getClientRects().length)return;
 sessionStorage.removeItem('ntPendingFocus');
 const id=sessionStorage.getItem('ntPendingId');sessionStorage.removeItem('ntPendingId');
 const row=Array.from(card.querySelectorAll('[data-id]')).find(x=>x.dataset.id===id);
 if(row){row.scrollIntoView({block:'center'});row.animate([{outline:'3px solid orange'},{outline:'3px solid transparent'}],3500)}
 else alert('قلم انتخاب‌شده در فهرست فعلی نیست');
}
setInterval(()=>{if(sessionStorage.getItem('ntPendingFocus'))focusPending()},500);
function pdDraw(){""")

patch("ثبت مشکلات", "function render(){", r"""
function focusIssue(){
 const jump=parent.ntIssueJump;
 if(!jump || !window.frameElement?.classList.contains('on'))return;
 delete parent.ntIssueJump;
 if(Date.now()-jump.at>15000)return;
 if(parent.ntSync && (!parent.ntSync.canSee('ثبت مشکلات')||parent.ntSync.myDevs?.()) ||
    parent.ntDept && !parent.ntDept.mine(jump.dev))return;
 const match=items=>items.filter(p=>p&&p.dev===jump.dev&&
   (p.caseRef||JSON.stringify([p.dev,p.y,p.m,p.d,p.sys,p.desc]))===jump.key);
 const fail=()=>alert('پرونده یکتا پیدا نشد یا تغییر کرده است. فهرست را دوباره بررسی کنید.');
 let fresh;
 try{fresh=match(JSON.parse(localStorage.getItem('nt_moshkel_v1')||'{}').rows||[])}catch(e){return fail()}
 const found=match(rows);
 if(found.length!==1||fresh.length!==1||fresh[0].state==='بسته'||fresh[0].desc!==found[0].desc)return fail();
 bSet('list');
 const card=$('slips').querySelector('[data-e="'+rows.indexOf(found[0])+'"]')?.closest('.slip');
 if(!card)return fail();
 card.tabIndex=-1;card.focus({preventScroll:true});card.scrollIntoView({block:'center'});
 card.animate([{outline:'3px solid #0284c7'},{outline:'3px solid transparent'}],2500);
}
window.addEventListener('message',e=>{if(e.source===parent&&e.data?.nt==='show')focusIssue()});
window.addEventListener('load',focusIssue);
function render(){""")

patch("ثبت مشکلات", "rows[editIdx]=rec;", r"""const prev=rows[editIdx]; rec.caseRef=prev.caseRef||JSON.stringify([prev.dev,prev.y,prev.m,prev.d,prev.sys,prev.desc]); rows[editIdx]=rec;""")

patch("ثبت مشکلات", "else { rows.push(rec); clearForm();", r"""else { rec.caseRef='mk-'+Date.now()+'-'+Math.random().toString(36).slice(2); rows.push(rec); clearForm();""")

patch("برنامه روزانه", "function clearAdd(){", r"""function caseKey(p){return p.caseRef||JSON.stringify([p.dev,p.y,p.m,p.d,p.sys,p.desc]);}
function inScope(dev){return !parent.ntSync?.myDevs?.()&&(!parent.ntDept||parent.ntDept.mine(dev));}
function casesFor(dev){
 if(!dev||!inScope(dev)||(parent.ntSync&&!parent.ntSync.canSee('ثبت مشکلات')))return [];
 return (JSON.parse(localStorage.getItem('nt_moshkel_v1')||'{}').rows||[]).filter(p=>p&&p.dev===dev);
}
function refreshCases(ref){
 const box=$('caseChoice'),dev=cDev.val();
 if(ref===undefined&&box.dataset.dev===dev)return;
 const all=casesFor(dev);
 if(ref===undefined)ref=box.dataset.dev===dev?box.value:'';
 box.dataset.dev=dev;
 box.replaceChildren(new Option('بدون اتصال به خرابی',''));
 for(const p of all){
  const id=caseKey(p);
  if((p.state!=='بسته'||id===ref)&&all.filter(x=>caseKey(x)===id).length===1)
   box.add(new Option([p.y+'/'+p.m+'/'+p.d,p.sys,p.desc,p.state].join(' — '),id));
 }
 if(ref&&!Array.from(box.options).some(o=>o.value===ref))box.add(new Option('پرونده قبلی در دسترس نیست',ref));
 box.value=ref||'';box.hidden=box.options.length===1;
}
window.addEventListener('storage',e=>{if(e.key==='nt_moshkel_v1')refreshCases($('caseChoice').value)});
document.addEventListener('input',()=>queueMicrotask(()=>refreshCases()));
document.addEventListener('click',()=>queueMicrotask(()=>refreshCases()));
function shiftText(){
 const day=key();if(!day)return '';
 const c=cur(), tasks=(c.tasks||[]).filter(t=>inScope(t.dev));
 const faults=allFaults(c).filter(f=>inScope(f.dev));
 const stops=(!parent.ntSync||parent.ntSync.canSee('توقف شیفت'))
  ? (parent.ntStops?.openShiftOn?.(day)||[]).filter(s=>inScope(s.dev)) : [];
 if(!tasks.length&&!faults.length&&!stops.length)return '';
 const n=x=>x.toLocaleString('fa-IR');
 const status=t=>staOf(t)||'بدون وضعیت';
 const counts=new Map();
 for(const t of tasks)counts.set(status(t),(counts.get(status(t))||0)+1);
 const lines=['مهندس گودرزی، سلام','گزارش نت '+day,'تعداد کارها '+n(tasks.length)];
 if(tasks.length)lines.push([...counts].map(([k,v])=>k+' '+n(v)).join(' | '));
 for(const [title,done] of [['کارهای نیازمند پیگیری',false],['کارهای انجام‌شده',true]]){
  const group=tasks.filter(t=>(status(t)==='انجام شده')===done);
  if(!group.length)continue;
  lines.push('',title);
  group.forEach((t,i)=>{
   const matches=t.caseRef?casesFor(t.dev).filter(p=>caseKey(p)===t.caseRef):[];
   const link=!t.caseRef?'':matches.length===1?'پرونده مرتبط '+[matches[0].desc,matches[0].state].filter(Boolean).join('، '):'ارتباط با پرونده نیاز به بررسی دارد';
   lines.push(n(i+1)+'. '+[t.dev,t.prog,status(t),link,t.stop,t.note].filter(Boolean).join(' — '));
  });
 }
 if(faults.length)lines.push('','خرابی‌های ثبت‌شده ('+n(faults.length)+')');
 faults.forEach((f,i)=>lines.push(n(i+1)+'. '+[f.dev,f.sys,f.fdesc,f.pri].filter(Boolean).join(' — ')));
 if(stops.length)lines.push('','توقف‌های باز در تاریخ گزارش ('+n(stops.length)+')');
 stops.forEach((s,i)=>lines.push(n(i+1)+'. '+[s.dev,s.cause,'شروع '+s.day,s.from,s.sh].filter(Boolean).join(' — ')));
 return lines.join('\n');
}
function showShift(){
 const value=shiftText();if(!value)return say('برای این تاریخ گزارشی موجود نیست');
 const d=document.createElement('dialog'),ta=document.createElement('textarea'),copy=document.createElement('button'),close=document.createElement('button');
 ta.value=value;ta.readOnly=true;ta.style.cssText='width:min(75vw,540px);height:45vh;display:block';
 copy.textContent='کپی متن';close.textContent='بستن';close.onclick=()=>d.close();
 copy.onclick=async()=>{
  let latest='';
  try{latest=shiftText()}catch(e){ta.value='';d.close();return say('خواندن گزارش ممکن نیست')}
  if(!latest){ta.value='';d.close();return say('گزارش دیگر در دسترس نیست')}
  if(latest!==ta.value){ta.value=latest;copy.textContent='گزارش تغییر کرد؛ بازبینی و کپی کنید';return}
  ta.select();try{await navigator.clipboard.writeText(latest);copy.textContent='کپی شد'}catch(e){copy.textContent='متن را دستی کپی کنید'}};
 d.append(ta,copy,close);document.body.append(d);d.onclose=()=>d.remove();d.showModal();
}
$('nhDate').insertAdjacentHTML('afterend','<button type="button" id="shiftSummary">خلاصه آخر شیفت</button>');
$('shiftSummary').onclick=showShift;
function clearAdd(){ $('caseChoice').value='';""")

patch("برنامه روزانه", "<button class=\"btn btn-add\" id=\"bAdd\">", r"""<select hidden id="caseChoice" aria-label="خرابی مرتبط" style="max-width:100%;min-width:0"></select><button class="btn btn-add" id="bAdd">""")

patch("برنامه روزانه", "cProg.set(t.prog); cDev.set(t.dev);", r"""cProg.set(t.prog); cDev.set(t.dev);refreshCases(t.caseRef||'');""")

patch("برنامه روزانه", "const rec={prog, dev:cDev.val(), fault:", r"""const ref=$('caseChoice').value;
 if(ref && ($('caseChoice').dataset.dev!==cDev.val()||(!(ref===_old?.caseRef&&_old.dev===cDev.val())&&casesFor(cDev.val()).filter(p=>caseKey(p)===ref&&p.state!=='بسته').length!==1)))return say('پرونده خرابی را دوباره انتخاب کنید');
 const rec={prog,caseRef:ref, dev:cDev.val(), fault:""")
# Carry only unambiguous active links when copying a previous day.
patch("برنامه روزانه", "prog:t.prog, dev:t.dev, fault:false,", """prog:t.prog, dev:t.dev, caseRef:copyCase(t), fault:false,""")
patch("برنامه روزانه", "function refreshCases(ref){", """function copyCase(t){
 if(!t.caseRef)return '';
 const hits=casesFor(t.dev).filter(p=>caseKey(p)===t.caseRef);
 return hits.length===1&&hits[0].state!=='بسته'?t.caseRef:'';
}
function refreshCases(ref){""")
# Reading report readiness must not migrate old records during render.
patch("برنامه روزانه", "if(!t.sta&&t.done) t.sta='انجام شده'; return REQ.every(k=>t[k]);",
      "return REQ.every(k=>k==='sta'?staOf(t):t[k]);")
patch("برنامه روزانه", "REQ.filter(f=>!t[f])", "REQ.filter(f=>!(f==='sta'?staOf(t):t[f]))")
patch("برنامه روزانه", "REQ.filter(k=>!t[k])", "REQ.filter(k=>!(k==='sta'?staOf(t):t[k]))")
patch("برنامه روزانه", "F_AB, t.sta, F_AD", "F_AB, staOf(t), F_AD")
patch("برنامه روزانه", "esc(t.sta)", "esc(staOf(t))")
# The daily screen renders on startup. Never write an empty or stale snapshot back.
patch("برنامه روزانه", "function load(){", """let dailyRaw, dailyReady=false, dailyReading=true;
function dailyRead(raw){
 const value=raw===null?{}:JSON.parse(raw);
 if(!value||typeof value!=='object'||Array.isArray(value)||
    Object.values(value).some(day=>!day||!Array.isArray(day.tasks)||day.tasks.some(t=>!t||typeof t!=='object')))
   throw Error('invalid daily data');
 return value;
}
function load(){""")
patch("برنامه روزانه", "const raw=SS.getItem(SKEY); if(raw){const o=JSON.parse(raw); if(o&&typeof o==='object') db=o;}",
      "dailyRaw=SS.getItem(SKEY); db=dailyRead(dailyRaw); dailyReady=true;")
patch("برنامه روزانه", "SS.setItem(SKEY,JSON.stringify(db));", """if(dailyReading)return;
    if(!dailyReady||dailyRaw!==SS.getItem(SKEY)){
      $('saveTxt').textContent='اطلاعات تغییر کرده یا خوانده نشد؛ صفحه را تازه کنید';return;
    }
    const next=JSON.stringify(db);
    if(next!==dailyRaw){ SS.setItem(SKEY,next); dailyRaw=next; }""")
patch("برنامه روزانه", "try{ render(); }catch(e){}\n</script>",
      "try{ render(); }catch(e){}\ndailyReading=false;\n"+Path(__file__).with_name("daily_quick.js").read_text(encoding="utf-8")+"\n"+Path(__file__).with_name("daily_board.js").read_text(encoding="utf-8")+"\n"+Path(__file__).with_name("daily_add.js").read_text(encoding="utf-8")+"\n</script>")

day_name="برنامه روزانه"
def day_patch(old,new):
    patch(day_name,old,new)

day_patch("const $ = id=>document.getElementById(id);",Path(__file__).with_name('daily_access.js').read_text(encoding='utf-8')+"\nconst $ = id=>document.getElementById(id);")
day_patch("db=dailyRead(dailyRaw)", "db=dayView(dailyRead(dailyRaw))")
day_patch("if(dailyReading)return;", "if(dailyReading||!dayWritable())return;")
day_patch("const next=JSON.stringify(db);", "const next=JSON.stringify(wholeDays());")
day_patch("if(next!==dailyRaw){ SS.setItem", "if(next!==dailyRaw&&dayWritable()&&SS.getItem(SKEY)===dailyRaw){ SS.setItem")
day_patch("function render(){", "function render(){ if(!checkDayScope())return;")
day_patch("try{ reportPreview(); }catch(e){} save();", "try{ reportPreview(); }catch(e){} dayPermissions();save();")
day_patch("function rulesSave(){", "function rulesSave(){ if(!dayWritable()||limitedDay)return;")
day_patch("rulesLoad();", "rulesLoad(); if(limitedDay)RULES=RULES.filter(r=>dayDevice(r.dev));")
for signature,dev in [("const ref=$('caseChoice').value;","cDev.val()"),("const rec={dev:cFDev.val()", "cFDev.val()"),("const rec={dev:cPDev.val()", "cPDev.val()"),("cur().tasks.push({id:'t'+Date.now()", "r.dev")]:
    day_patch(signature,"if(!dayWritable()||!dayDevice("+dev+"))return say('مجوز ثبت برای این دستگاه ندارید',true);\n  "+signature)
day_patch("if(k) delete db[k];", "if(limitedDay||!dayWritable())return; if(k) delete db[k];")
day_patch("dailyReading=false;", "dailyReading=false; dayPermissions();")

day_patch("show.length ? show.map(trow).join('')", "window.dayGrid ? dayGrid(show) : show.length ? show.map(trow).join('')")
day_patch("dayPermissions();save();","dayPermissions();save();window.dayRefresh?.();")
day_patch("if(filter==='wait')", "if(filter==='missing')return !repComplete(t); if(filter==='wait')")
day_patch("const WD=['ش','ی','د','س','چ','پ','ج']", "const WD=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه']")
day_patch("function pGo(k){", "function pGo(k){ window.dayReset?.();")
day_patch("repOpen=first.t.id; render();", "pOpen=repOpen=first.t.id; render();")

day_patch("</head>\n<body>", "<style>"+Path(__file__).with_name("daily_board.css").read_text(encoding="utf-8")+"</style></head>\n<body>")
# Reuse the daily sheet, its controls and the existing weekly record schema.
page=base64.b64decode(next(d for d in docs if d['name']==day_name)['b64']).decode()
weekly=page[page.index('function wkRender(){'):page.index('/* ---------- معوق از روزهای قبل')]
record=weekly[weekly.index("c.tasks.push("):weekly.index("    n++;")]
day_patch("try{ wkRender(); }catch(e){}", "")
day_patch("dayPermissions();save();window.dayRefresh?.();","dayPermissions();save();window.dayRefresh?.();window.addRefresh?.();")
day_patch(weekly, "function appendRule(c,r){\n"+record+"}\n")
day_patch("let wkPending=[];", "")
day_patch("function todayRules(){", "function todayRules(pattern){")
day_patch("const wd=weekdayOf(k), mp=monthPart(k);","const wd=pattern??weekdayOf(k), mp=monthPart(k);")
day_patch("if(g) g.addEventListener('click',()=>$('bWkAdd').click());","if(g) g.addEventListener('click',()=>$('weekly').click());")
day_patch("pKindSet(kind||'task');", "pKindSet(kind||'task');window.addOpen?.(edit);")
day_patch("pKeep=true; $('bAdd').click();","pKeep=true; try{$('bAdd').click()}finally{pKeep=false}")
for field,initial in [('fPri','متوسط'),('pPri','مهم')]:
    day_patch('<select id="'+field+'">','<select id="'+field+'"><option value="" selected>نامشخص</option>')
    day_patch('<option selected>'+initial+'</option>', '<option>'+initial+'</option>')
day_patch("cSys.clear(); $('fPri').value='متوسط'", "cSys.clear(); $('fPri').value=''")
day_patch("$('fPri').value='متوسط'; $('fStop')", "$('fStop')")
day_patch("$('pPri').value='مهم'", "$('pPri').value=''")
day_patch("$('fPri').value=f.pri||'متوسط'", "$('fPri').value=f.pri||''")
day_patch("$('pPri').value=x.pri||'مهم'", "$('pPri').value=x.pri||''")
day_patch("</head>\n<body>", "<style>"+Path(__file__).with_name("daily_add.css").read_text(encoding="utf-8")+"</style></head>\n<body>")
# Defer the daily document only. The shell still owns PIN, ACL and sync.
day_patch("</head>\n<body>", """</head>\n<body>
<style>html[data-day-wait] body > :not(#dayWait){display:none!important}
#dayWait,#accessChanged{padding:24px;text-align:center}</style>
<p id="dayWait" role="status">در انتظار بررسی دسترسی…</p>
<template id="dayTemplate">""")
day_patch("</script></body>", "</script></template><script>\n"+
          Path(__file__).with_name("daily_startup.js").read_text(encoding="utf-8")+"\n</script></body>")
path.write_text(html[:start]+json.dumps(docs,ensure_ascii=False)+html[end:],encoding='utf-8')
