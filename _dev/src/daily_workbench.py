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

patch("امروز", "return R.filter(r=>!r.go || cs(r.go));", r"""if(cs('ثبت مشکلات') && !parent.ntSync?.myDevs?.()){
 for(const p of (LS('nt_moshkel_v1')||{}).rows||[]){
  if(p && ntIn(p.dev)&&p.state!=='بسته'&&['بحرانی','بالا'].includes(p.sev))
   R.push({c:'r',cat:'issue',t:p.dev+' — '+p.sev,s:p.desc,tag:p.state,issue:p,go:'ثبت مشکلات'});
 }
}
const rank=r=>['bad','stop'].includes(r.cat)?0:r.issue?1:r.cat==='due'||(r.cat==='svc'&&r.dev)?2:r.go==='انبار'?3:4;
return R.filter(r=>!r.go || cs(r.go)).sort((a,b)=>rank(a)-rank(b));""")

patch("امروز", "const r=R[+b.dataset.i]; try{", r"""const r=R[+b.dataset.i]; try{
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

patch("امروز", "MAX=AT_F?99:7", r"""MAX=Math.max(AT_F?99:7,R.filter(r=>r.dev||r.issue||r.go==='انبار').length)""")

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
 const c=cur(), lines=[];
 for(const t of c.tasks||[]){
  if(!inScope(t.dev))continue;
  const found=t.caseRef?casesFor(t.dev).filter(p=>caseKey(p)===t.caseRef):[];
  lines.push([t.dev,t.prog,staOf(t),found.length===1?found[0].desc:'',t.stop,t.note].filter(Boolean).join(' — '));
 }
 for(const f of c.faults||[])if(inScope(f.dev))lines.push(['خرابی',f.dev,f.fdesc].join(' — '));
 return lines.length?['مهندس گودرزی، سلام','گزارش نت '+day,...lines].join('\n'):'';
}
function showShift(){
 const value=shiftText();if(!value)return say('برای این تاریخ گزارشی موجود نیست');
 const d=document.createElement('dialog'),ta=document.createElement('textarea'),copy=document.createElement('button'),close=document.createElement('button');
 ta.value=value;ta.readOnly=true;ta.style.cssText='width:min(75vw,540px);height:45vh;display:block';
 copy.textContent='کپی متن';close.textContent='بستن';close.onclick=()=>d.close();
 copy.onclick=async()=>{ta.select();try{await navigator.clipboard.writeText(value);copy.textContent='کپی شد'}catch(e){copy.textContent='متن را دستی کپی کنید'}};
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
path.write_text(html[:start]+json.dumps(docs,ensure_ascii=False)+html[end:],encoding='utf-8')
