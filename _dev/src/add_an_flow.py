# انبار: «ثبت مصرف» سریع (انباردار، گوشی و کامپیوتر)، «منتظر سندپرداز» (شماره سند، برگرداندن با توضیح)، «ثبت‌های من»،
# بارگذاری فایل موجودی سندپرداز در زبانه انبار، و دو ردیف «نیاز به توجه» در «امروز». داده همان nt_anbar_out_v1 (هر ردیف id می‌گیرد).
import json,base64,sys
src,out=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
i=s.find("const DOCS = ")+13; j=s.find("];\nconst $",i)+1
docs=json.loads(s[i:j])
d=next(x for x in docs if x['name']=='انبار')
t=base64.b64decode(d['b64']).decode('utf-8')
def rep(a,b,n=1):
    global t
    assert t.count(a)==n,(a[:70],t.count(a)); t=t.replace(a,b)

CSS=r"""
.ntQueue:not(.ntExpanded) .wrap>.tabs,
.ntQueue:not(.ntExpanded) #pOut>:not(.anfw):not(#whDelivery),
.ntQueue:not(.ntExpanded) #pOut>.anfw>:not(#pdCard),
.ntQueue:not(.ntExpanded) #pdCard>.sub,
.ntQueue:not(.ntExpanded) #pdK,
.ntQueue:not(.ntExpanded) #pdAll{display:none!important}
#ntTools{font:inherit;padding:7px 12px;border:1px solid var(--rule);border-radius:10px;background:var(--bg);color:var(--ink);cursor:pointer}
.ntQueue #pdList details.sheet305,#ntFollow{background:var(--bg);color:var(--ink);border:1px solid var(--rule);border-radius:12px;padding:10px;margin:10px 0}
.ntQueue .ntLine{display:grid;grid-template-columns:minmax(5em,auto) minmax(0,1fr) auto auto;gap:10px;align-items:center;cursor:pointer;list-style:none;overflow-wrap:anywhere}
.ntLine::-webkit-details-marker{display:none}
.ntLine bdi{font:12px monospace}
.ntLine strong{padding:9px 12px;background:#09675e;color:white;border-radius:9px;font-size:14px}
.ntLine small{font-size:13px}
#ntFollow summary{cursor:pointer;padding:9px 2px;font-weight:bold}
#ntFollow details{border-top:1px solid var(--rule);padding:4px}
#ntFollow p{margin:6px;overflow-wrap:anywhere}
@media(max-width:560px){.ntQueue .ntLine{grid-template-columns:minmax(0,1fr) auto;gap:4px}.ntLine strong{grid-column:2;grid-row:1/4;padding:9px 7px;font-size:12px}.ntLine>*:not(strong){grid-column:1}}
/* ===== جریان مصرف: انباردار ← شما (add_an_flow.py) ===== */
.anf{border:1px solid var(--rule);border-radius:14px;background:var(--steel);padding:14px;margin-bottom:12px}
.anf h2{margin:0 0 2px;font-size:1rem;font-weight:900;display:flex;align-items:center;gap:8px}
.anf h2 em{font-style:normal;margin-inline-start:auto;font-size:.76rem;font-weight:900;padding:2px 10px;border-radius:10px;background:#FBE3DF;color:#A32018}
.anf h2 em.ok{background:#E6F4EA;color:#1E5E3A}
.anf p.sub{margin:0 0 8px;font-size:.78rem;color:var(--dim)}
.anf .lb{display:block;font-size:.78rem;font-weight:800;color:var(--dim);margin:10px 0 4px}
.anf input{width:100%;box-sizing:border-box;min-height:46px;border:1px solid #9AA8B5;border-radius:10px;padding:0 10px;font:inherit;font-size:.95rem;background:#fff;color:#17212B}
.anf input:focus-visible,.anf button:focus-visible{outline:2px solid var(--acc);outline-offset:1px}
.qdv{display:flex;flex-wrap:wrap;gap:6px}
.qdv button{min-height:38px;padding:0 12px;border-radius:19px;border:1px solid #C3CDD5;background:#fff;font:inherit;font-size:.84rem;font-weight:700;color:#17212B;cursor:pointer}
.qdv button[aria-pressed="true"]{background:var(--acc);border-color:var(--acc);color:#fff}
.qsug{border:1px solid #D5DCE3;border-radius:10px;margin-top:4px;overflow:hidden;background:#fff}
.qsug:empty{display:none}
.qsug button{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:6px 10px;border:0;border-top:1px solid #EEF1F4;background:#fff;font:inherit;font-size:.86rem;text-align:start;cursor:pointer;color:#17212B}
.qsug button:first-child{border-top:0}.qsug button:hover,.qsug button:focus-visible{background:#EAF3F7}
.qsug button span{flex:1;min-width:0}.qsug small{color:var(--dim);font-size:.74rem}.qsug .st{flex:none;font-size:.74rem;color:#1E5E3A;font-weight:800}.qsug .st.z{color:#A32018}
.qpk{margin-top:6px;font-size:.8rem;color:#1E5E3A;font-weight:800}.qpk:empty{display:none}
.qr2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.qsg{display:flex;gap:6px}.qsg button{flex:1;min-height:44px;border-radius:10px;border:1px solid #C3CDD5;background:#fff;font:inherit;font-weight:800;cursor:pointer;color:#17212B}
.qsg button[aria-pressed="true"]{background:#17212B;border-color:#17212B;color:#fff}
.qgo{display:block;width:100%;min-height:52px;margin-top:12px;border:0;border-radius:12px;background:var(--acc);color:#fff;font:inherit;font-size:1rem;font-weight:900;cursor:pointer}
.qx{display:block;width:100%;min-height:42px;margin-top:6px;border:1px solid #C3CDD5;border-radius:10px;background:#fff;font:inherit;font-weight:700;cursor:pointer}
.qmsg{margin-top:8px;font-size:.84rem;font-weight:800}.qmsg:empty{display:none}.qmsg.bad{color:#A32018}.qmsg.ok{color:#1E5E3A}
.pdk{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:4px 0 10px}
.pdk div{border:1px solid #D5DCE3;border-radius:12px;background:#fff;padding:6px;text-align:center;font-size:.74rem;color:var(--dim)}
.pdk b{display:block;font-size:1.3rem;color:#17212B;font-variant-numeric:tabular-nums}.pdk .r b{color:#A32018}
.pd{border:1px solid #D5DCE3;border-radius:12px;background:#fff;padding:10px 12px;margin-top:8px}
.pd.old{border-inline-start:4px solid #A32018}
.pd .h{display:flex;align-items:flex-start;gap:8px}.pd .h b{flex:1;min-width:0;font-size:.95rem}.pd .h small{display:block;font-weight:500;color:var(--dim);font-size:.74rem}
.pill{flex:none;font-size:.72rem;font-weight:900;padding:2px 9px;border-radius:9px;background:#FFF1CF;color:#7A4D00;white-space:nowrap}
.pill.r{background:#FBE3DF;color:#A32018}.pill.g{background:#E6F4EA;color:#1E5E3A}.pill.n{background:#EEF1F4;color:#51606E}
.kv2{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.kv2 span{background:#EEF1F4;border-radius:8px;padding:1px 8px;font-size:.76rem}
.pda{display:grid;grid-template-columns:auto 1fr auto;gap:6px;align-items:center}
.pda button{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #C3CDD5;background:#fff;font:inherit;font-size:.84rem;font-weight:800;cursor:pointer;color:#17212B}
.pda button.go{background:var(--acc);border-color:var(--acc);color:#fff}
.pda input{min-height:44px;text-align:center;font-variant-numeric:tabular-nums}
.pdb{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.pdb button{min-height:36px;padding:0 10px;border:0;background:none;font:inherit;font-size:.8rem;font-weight:800;color:#A32018;cursor:pointer}
.pdbk{margin-top:6px;display:grid;grid-template-columns:1fr auto;gap:6px}.pdbk[hidden]{display:none}
.pdbk button{min-height:44px;padding:0 12px;border-radius:10px;border:1px solid #A32018;background:#fff;color:#A32018;font:inherit;font-weight:800;cursor:pointer}
.bknote{margin-top:6px;font-size:.8rem;color:#A32018;font-weight:800}
.pdall{display:block;width:100%;min-height:46px;margin-top:10px;border:1.5px solid var(--acc);border-radius:12px;background:#fff;color:var(--acc);font:inherit;font-weight:900;cursor:pointer}
.mn{display:flex;align-items:flex-start;gap:8px;padding:8px 0;border-top:1px solid #EEF1F4;font-size:.88rem}
.mn:first-of-type{border-top:0}.mn .tx{flex:1;min-width:0}.mn .tx small{display:block;color:var(--dim);font-size:.74rem}
.mn .ac{display:flex;gap:4px;margin-top:4px}.mn .ac button{min-height:34px;padding:0 10px;border-radius:8px;border:1px solid #C3CDD5;background:#fff;font:inherit;font-size:.78rem;font-weight:800;cursor:pointer}
.mn .ac button.del{color:#A32018;border-color:#E0A39C}
.stu{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.stu button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--acc);background:#fff;color:var(--acc);font:inherit;font-weight:800;cursor:pointer}
.stu span{font-size:.8rem;color:var(--dim)}
@media (min-width:900px){ .anfw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start} .anfw>.anf{margin-bottom:0} }
"""
CSS+="""
#pdCard{grid-column:1/-1}
.anfw .anf h2,.sheet305 header{color:#095854;font-weight:900}
.sheet305,.line305{border:1px solid #bad6d3;padding:12px;border-radius:12px;margin:10px 0;background:#f4faf9}
.sheet305 header{padding:6px}
.anfw input[type=checkbox]{width:22px;height:22px;min-height:0;accent-color:#09645f;vertical-align:middle}
.send305,.line305{display:flex;align-items:end;gap:10px;flex-wrap:wrap}
.send305 label,.line305 label{flex:1 1 180px}
.send305 input{display:block;width:100%}
.send305 button,.line305 button,#qGo,#voucher .qgo{background:#09645f;color:white;border:0;border-radius:9px;padding:10px 14px;min-height:44px;font:inherit;cursor:pointer}
.sheet305 .pd .h b{flex:1}
"""
k=t.rfind("</style>"); t=t[:k]+CSS+t[k:]

rep('<div class="pane on" id="pOut">\n    <div id="sOut"></div>',
'''<div class="pane on" id="pOut">
    <div class="anfw">
    <section class="anf" id="qkCard" aria-labelledby="qkT"><h2 id="qkT">میز انباردار · اعلام خروج</h2><p class="sub">دستگاه، کالا از موجودی سندپرداز، مقدار — بعد «ثبت مصرف».</p>
      <span class="lb">دستگاه یا محل مصرف</span><div class="qdv" id="qDevs" role="group" aria-label="دستگاه"></div>
      <input id="qDev" autocomplete="off" placeholder="یا بنویسید (مثلاً خط والس، تانکر ۱۲۰۰۰ لیتری)" aria-label="دستگاه یا محل مصرف" style="margin-top:6px">
      <label class="lb" for="qItem">کالا</label><input id="qItem" autocomplete="off" placeholder="نام یا کد کالا (مثلاً روغن هیدرولیک ۶۸)">
      <div class="qsug" id="qSug" role="listbox" aria-label="کالاهای پیشنهادی"></div><div class="qpk" id="qPk"></div>
      <div class="qr2"><div><label class="lb" for="qQty">مقدار <span id="qU"></span></label><input id="qQty" inputmode="decimal" autocomplete="off" placeholder="۱"></div>
        <div><label class="lb" for="qDate">تاریخ</label><input id="qDate" inputmode="numeric" autocomplete="off"></div></div>
      <span class="lb">نوع</span><div class="qsg" id="qTyp" role="group" aria-label="نوع خروج"><button type="button" data-t="msr" aria-pressed="true">مصرف</button><button type="button" data-t="svc" aria-pressed="false">تعویض روغن (سرویس)</button></div>
      <div id="staged"></div><button class="qx" id="addLine" type="button">＋ قلم بعدی</button><button type="button" class="qgo" id="qGo">ثبت و اعلام به نت</button><button type="button" class="qx" id="qCancel" hidden>لغو اصلاح</button>
      <div class="qmsg" id="qMsg" role="status"></div></section>
    <button type="button" class="qgo" id="whAlertOpt" hidden></button><button type="button" class="qx" id="whAlertTest" hidden>آزمون اعلان</button><div id="whAlertStatus" role="status"></div><section class="anf" id="voucher" hidden></section><section class="anf" id="pdCard" aria-labelledby="pdT" hidden><h2 id="pdT">مصارف انبار ۳۰۵ · منتظر سندپرداز <em id="pdN"></em></h2><p class="sub">اقلام با شماره یا کد مشترک را انتخاب کنید. انباردار بعد از همگام‌سازی کد را می‌بیند.</p>
      <div class="pdk" id="pdK"></div><div id="pdList"></div></section>
    <section class="anf" id="mnCard" aria-labelledby="mnT" hidden><h2 id="mnT">ثبت‌های من</h2><p class="sub">وضعیت مصرف‌هایی که ثبت کرده‌اید.</p><div id="mnList"></div></section>
    </div>
    <div id="sOut"></div>''')

rep('''      <h2>موجودی انبار</h2>''','''      <h2>موجودی انبار</h2>
      <div class="stu"><button type="button" id="stUp">بارگذاری فایل موجودی سندپرداز</button><span id="stAt"></span><input type="file" id="stFile" accept=".xlsx,.xls,.csv" hidden></div>''')

# خروجی اکسل فقط ردیف‌های آماده؛ «پاک کردن لیست» ردیف‌های منتظر سندپرداز را نگه می‌دارد
rep("  return outRows.map(window.__oTSV).join('\\n');","  return outRows.filter(anReady).map(window.__oTSV).join('\\n');")
rep("say(ok?`${fa(outRows.length)} ردیف کپی شد — در شیت «خروج انبار» ستون A بچسبانید`:'کپی نشد',!ok);});",
    "const nr=outRows.filter(anReady).length, np=outRows.length-nr; say(ok?`${fa(nr)} ردیف کپی شد — در شیت «خروج انبار» ستون A بچسبانید`+(np?`؛ ${fa(np)} ردیف منتظر سندپرداز در خروجی نیست`:''):'کپی نشد',!ok);});")
rep("armButton($('oClear'),'پاک کردن لیست','⚠ دوباره بزنید',()=>{outRows=[];oEdit=null;render();say('پاک شد');},6000);",
    "armButton($('oClear'),'پاک کردن لیست','⚠ دوباره بزنید',()=>{const k=outRows.filter(r=>!anReady(r)||(r.batch&&r.doc!==r.voucherDoc)); outRows=k; oEdit=null; render(); say(k.length?'پاک شد؛ '+fa(k.length)+' ردیف منتظر سندپرداز ماند':'پاک شد');},6000);")
# شناسه ردیف‌ها (ادغام دو سیستم بدون تکرار) و خلاصه برای «امروز»
rep("function typOf(r){ return r.svc?'svc':(r.rep?'rep':'msr'); }",
r"""function typOf(r){ return r.svc?'svc':(r.rep?'rep':'msr'); }
/** ردیف آماده خروجی اکسل: شماره سند دارد، یا سرویس / نت تعمیرات است (سند لازم ندارد) */
function anReady(r){ return !!(r && (String(r.doc||'').trim() || (r.svc&&!r.batch) || r.rep)); }
function anPend(r){ return !!r && !anReady(r); }
/** هر ردیف یک شناسه: از متن خودش (دو سیستم برای یک ردیف قدیمی یک شناسه می‌سازند)؛ ردیف تازه = تصادفی */
function anIds(){ const seen={}; outRows.forEach(r=>{ if(!r || r.id) return; const b=JSON.stringify(r); let h=0x811c9dc5; for(let k=0;k<b.length;k++){ h^=b.charCodeAt(k); h=Math.imul(h,16777619); }
  const x='a'+(h>>>0).toString(36)+b.length.toString(36); seen[x]=(seen[x]||0)+1; r.id=seen[x]>1?x+'-'+seen[x]:x; }); }""")
rep("  try{ localStorage.setItem('nt_anbar_sum_v1',JSON.stringify({noDoc:outRows.filter(missDoc).length, noCode:outRows.filter(missCode).length})); }catch(e){}",
    "  try{ anIds(); }catch(e){}\n  try{ const P=outRows.filter(anPend), T0=todayKey(); localStorage.setItem('nt_anbar_sum_v1',JSON.stringify({noDoc:outRows.filter(missDoc).length, noCode:outRows.filter(missCode).length, oldest:P.filter(r=>!r.back).map(r=>r.date).sort()[0], pend:new Set(P.filter(r=>!r.back).map(r=>r.batch||r.id)).size, old:P.filter(r=>!r.back && String(r.date||'')<T0).length, back:P.filter(r=>r.back).length, first:(P.filter(r=>!r.back)[0]||{}).item||''})); }catch(e){}")

JS=r"""
/* ===== جریان مصرف: انباردار ← شما (add_an_flow.py) ===== */
(function(){
const P=()=>{ try{ return parent; }catch(e){ return null; } };
const S=()=>{ const p=P(); return p&&p.ntSync; };
const canW=()=>{ try{ return !S() || S().canWriteTab('انبار'); }catch(e){ return true; } };
const me=()=>{ try{ return (S()&&S().myName&&S().myName())||''; }catch(e){ return ''; } };
const sec=()=>{ try{ return (S()&&S().mySec&&S().mySec())||''; }catch(e){ return ''; } };
const keeper=()=>P()?.ntWs?.cur==='wh'||(sec()==='anbar'&&!S()?.mySecs?.().includes('pm'));
const slip=r=>JSON.stringify([r.batch||r.id,r.dev,r.date,!!r.svc]);
let staged=[], pausedDraft=null;
let draftKey='', saved=null, ready=false;
const note=document.createElement('div'), discard=document.createElement('button');
note.setAttribute('role','status'); discard.type='button'; discard.hidden=true;
discard.textContent='پاک کردن پیش‌نویس';
$('qMsg').before(note,discard);
function ownerKey(){
  const cfg=JSON.parse(localStorage.getItem('ntsync_cfg_v1')||'{}');
  return 'wh305-draft:'+JSON.stringify([cfg.d||'',cfg.uid||'']);
}
function restoreDraft(){
  if(!keeper()||!canW()) return;
  try{
    const key=ownerKey();
    if(key===draftKey) return;
    if(draftKey){pausedDraft=null;staged=[];qReset();setDev('');qTyp='msr';typSync();drawStaged();qMsg('');}
    ready=false;draftKey=key;note.textContent='';discard.hidden=true;
    saved=localStorage.getItem(key);
    if(saved){
      const d=JSON.parse(saved);
      if(!Array.isArray(d.lines)||d.lines.some(x=>!x||!x.id)) throw Error();
      if(d.lines.some(line=>outRows.some(row=>row.id===line.id))){
        discard.hidden=false;ready=true;
        note.textContent='این برگه در ثبت‌های قبلی دیده شد. پیش از پاک کردن پیش‌نویس، ثبت‌های من را بررسی کنید.';
        return;
      }
      staged=d.lines;setDev(d.dev);qTyp=d.typ;typSync();
      $('qDate').value=d.date;$('qItem').value=d.item;$('qQty').value=d.qty;
      if(d.pick) pickItem({...d.pick,q:null});
      drawStaged();discard.hidden=false;
      note.textContent='پیش‌نویس برگشت. تاریخ و اقلام را بررسی کنید. هنوز به نت ارسال نشده است.';
    }
    ready=true;
  }catch(e){note.textContent='پیش‌نویس خوانده نشد. صفحه را دوباره باز کنید.';}
}
function currentDraft(){
  try{if(ready&&ownerKey()===draftKey&&localStorage.getItem(draftKey)===saved)return true;}catch(e){}
  note.textContent='پیش‌نویس تغییر کرده یا در دسترس نیست. قبل از باز کردن دوباره، اطلاعات فرم را یادداشت کنید.';
  return false;
}
function persistDraft(clear=false){
  if(qEdit||!keeper()||!canW()||!currentDraft())return;
  try{
    const d={dev:$('qDev').value,date:$('qDate').value,typ:qTyp,item:$('qItem').value,qty:$('qQty').value,pick:qPick,lines:staged};
    const value=clear?null:JSON.stringify(d);
    if(value) localStorage.setItem(draftKey,value);else localStorage.removeItem(draftKey);
    saved=value;discard.hidden=!value;
    note.textContent=value?'پیش‌نویس روی این دستگاه ذخیره شد. هنوز به نت ارسال نشده است.':'';
  }catch(e){note.textContent='ذخیره پیش‌نویس روی دستگاه ناموفق بود. صفحه را نبندید.';}
}
discard.onclick=()=>{
  if(!currentDraft()||!confirm('فقط پیش‌نویس این برگه پاک شود؟'))return;
  persistDraft(true);if(saved)return;
  staged=[];qReset();setDev('');qTyp='msr';typSync();drawStaged();qMsg('');
};
$('qkCard').addEventListener('input',()=>persistDraft());
$('qkCard').addEventListener('click',e=>{if(e.target.closest('[data-dv],[data-t],[data-i],[data-drop]'))persistDraft();});
$('qkCard').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='qItem')persistDraft();});

const lat=s=>String(s==null?'':s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const nk=s=>norm(lat(s)).replace(/\s+/g,'');
const uid=()=>'q'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const hm=()=>{ const d=new Date(); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
const DEVS=()=>{ try{ const p=P(); return (p&&p.ntQr&&p.ntQr.DEVS)||[]; }catch(e){ return []; } };
const TRK=()=>{ try{ const p=P(); return (p&&p.ntStops&&p.ntStops.TRACKED)||[]; }catch(e){ return []; } };
const SHORT=n=>String(n).replace(/^(لودر|بیل مکانیکی|کامیون|دیزل ژنراتور|ژنراتور)\s+(کوماتسو\s+)?/,'').replace(/^مینی بوس\s+/,'').trim()||n;
/* ---- فهرست کالا: موجودی سندپرداز (nt_stock_v1) + کاتالوگ انبار ---- */
function stockObj(){ try{ const o=JSON.parse(localStorage.getItem('nt_stock_v1')||'null'); return o&&o.items&&typeof o.items==='object'?o:null; }catch(e){ return null; } }
let CAT=null, CATK='';
function cat(){ const so=stockObj(), k=(so&&so.at||'')+'|'+Object.keys((so&&so.items)||{}).length; if(CAT&&CATK===k) return CAT;
  const m=new Map(); if(so) Object.keys(so.items).forEach(c=>{ const x=so.items[c]; if(!x||!x.n) return; m.set(String(c),{n:String(x.n),c:String(c),u:x.u||'',q:+x.q||0,src:'sp'}); });
  const spN=new Set([...m.values()].map(x=>nk(x.n)));
  try{ DATA.items.forEach(o=>{ const c=o.c==null?'':String(o.c); if((c && m.has(c)) || spN.has(nk(o.d))) return; m.set(c||('n:'+norm(o.d)),{n:o.d,c,u:o.u||'',q:o.m==null?null:+o.m,src:'cat'}); }); }catch(e){}
  CAT=[...m.values()].map(x=>Object.assign(x,{k:nk(x.n+' '+x.c)})); CATK=k; return CAT; }
function search(q){ q=nk(q); if(!q) return []; const W=norm(lat($('qItem').value)).split(' ').filter(Boolean).map(nk);
  return cat().filter(x=>W.every(w=>x.k.indexOf(w)>-1)).sort((a,b)=>(b.src==='sp')-(a.src==='sp')||(a.n.length-b.n.length)).slice(0,8); }
/* ---- فرم ثبت مصرف ---- */
let qDev='', qPick=null, qTyp='msr', qEdit=null;
function devChips(){ const box=$('qDevs'); if(!box) return; const all=DEVS().map(d=>d.name), trk=TRK(), more=box.dataset.more==='1';
  const L=more?all:all.filter(n=>trk.indexOf(n)>-1);
  box.innerHTML=L.map(n=>`<button type="button" data-dv="${esc(n)}" aria-pressed="${nk(n)===nk(qDev)}">${esc(SHORT(n))}</button>`).join('')+(all.length>L.length||more?`<button type="button" data-more>${more?'کمتر':'+ بیشتر'}</button>`:''); }
function setDev(n){ qDev=n; $('qDev').value=n; devChips(); }
function pickItem(x){ qPick=x; $('qItem').value=x.n; $('qSug').innerHTML=''; $('qU').textContent=x.u?'('+x.u+')':'';
  $('qPk').textContent=(x.c&&x.c.indexOf('n:')!==0?'کد '+fa(x.c):'بدون کد')+(x.q!=null?' — موجودی فایل '+fa(stockObj()?.at||'')+' · '+fa(x.q)+(x.u?' '+x.u:''):''); }
function sugDraw(){ const L=search($('qItem').value); qPick=null; $('qPk').textContent=''; $('qU').textContent='';
  $('qSug').innerHTML=L.map((x,i)=>`<button type="button" role="option" data-i="${i}"><span>${esc(x.n)}<br><small>${x.c&&x.c.indexOf('n:')!==0?'کد '+esc(fa(x.c)):'بدون کد'}</small></span>${x.q!=null?`<span class="st${x.q<=0?' z':''}">${esc(fa(x.q))} ${esc(x.u||'')}</span>`:''}</button>`).join('');
  $('qSug')._L=L; }
function qMsg(t,c){ const m=$('qMsg'); m.textContent=t||''; m.className='qmsg'+(c?' '+c:''); }
function qReset(){ qPick=null; qEdit=null; $('qItem').value=''; $('qQty').value=''; $('qSug').innerHTML=''; $('qPk').textContent=''; $('qU').textContent=''; $('qCancel').hidden=true; $('addLine').hidden=false; $('qGo').textContent='ثبت و اعلام به نت'; $('qDate').value=todayKey(); }
function drawStaged(){
  $('staged').innerHTML=staged.map((r,i)=>`<div class="line305">${esc(r.item)} · ${fa(r.qty)} ${esc(r.u||'')} <button data-drop="${i}" aria-label="حذف قلم">×</button></div>`).join('');
}
$('staged').onclick=e=>{if(e.target.dataset.drop!=null){staged.splice(+e.target.dataset.drop,1);drawStaged();}};
$('addLine').onclick=()=>qSave(true);
function qSave(more){ if(!currentDraft())return; if(!canW()||!keeper()){ qMsg('اجازه ثبت در انبار را ندارید','bad'); return; }
  const dev=String($('qDev').value||'').trim(), name=String($('qItem').value||'').trim(), qty=Number(lat($('qQty').value).replace(/٫/g,'.').replace(/٬/g,''));
  if(!dev){ qMsg('دستگاه یا محل مصرف را انتخاب کنید','bad'); return; }
  const finish=more!==true&&staged.length&&!name&&!$('qQty').value;
  if(!finish&&!name){ qMsg('کالا را بنویسید','bad'); $('qItem').focus(); return; }
  if(!finish&&!(qty>0&&Number.isFinite(qty))){ qMsg('مقدار را بنویسید','bad'); $('qQty').focus(); return; }
  const dt=okDate(lat($('qDate').value).trim()); if(!dt){ qMsg('تاریخ درست نیست (مثل ۱۴۰۵/۰۸/۰۹)','bad'); return; }
  const x=qPick&&nk(qPick.n)===nk(name)?qPick:null;
  const r=qEdit?outRows.find(y=>y&&y.id===qEdit):null;
  if(qEdit&&(!r||r.doc)) return qMsg('وضعیت ردیف تغییر کرده است','bad');
  if(r&&r.item!==name){delete r.code;delete r.u;}
  const rec=r||{id:uid(),by:me(),at:hm(),src:'q'};
  Object.assign(rec,{date:dt.s,y:dt.y,m:dt.m,d:dt.d,dev,item:x?x.n:name,qty,why:'مورد نیاز '+dev,cond:rec.cond||''});
  if(x&&x.c&&x.c.indexOf('n:')!==0) rec.code=x.c; if(x&&x.u) rec.u=x.u;
  setTyp(rec,qTyp); if(rec.back){rec.alertRevision=uid();rec.returnLog=[...(rec.returnLog||[]),{...rec.back,correctedAt:new Date().toISOString()}]} delete rec.back; if(r) rec.ed=hm();
  if(!r){
    if(!finish) staged.push(rec);
    if(more===true){
      qReset(); qMsg(''); $('qDate').value=dt.s; drawStaged(); persistDraft(); $('qItem').focus(); return;
    }
    const batch=uid();
    for(const row of staged){
      Object.assign(row,{slipSend:batch,slipSendFrom:S()?.cfg?.uid,batch,dev,why:'مورد نیاز '+dev,date:dt.s,y:dt.y,m:dt.m,d:dt.d});
      setTyp(row,qTyp);
      outRows.push(row);
    }
    try{
      render();
      const ids=new Set(JSON.parse(localStorage.getItem('nt_anbar_out_v1')).rows.map(x=>x.id));
      if(!staged.every(x=>ids.has(x.id)))throw Error();
    }catch(e){
      ready=false;
      return qMsg('ثبت نهایی تأیید نشد. پیش از تلاش دوباره، ثبت‌های من را بررسی کنید.','bad');
    }
    staged=[];drawStaged();persistDraft(true);
  }else{r.slipSend=uid();r.slipSendFrom=S()?.cfg?.uid;render()}
  P()?.whAlerts?.updateDelivery?.();
  qMsg((r?'اصلاح شد: ':'ثبت شد: ')+dev+' · اعلام به نت پس از همگام‌سازی','ok'); finishEdit(); try{ $('qItem').focus(); }catch(e){} }
function finishEdit(){
  qReset();
  if(!pausedDraft)return;
  const d=pausedDraft;pausedDraft=null;
  staged=d.lines;drawStaged();setDev(d.dev);qTyp=d.typ;typSync();
  $('qDate').value=d.date;$('qItem').value=d.item;$('qQty').value=d.qty;
  if(d.pick)pickItem(d.pick);
  discard.hidden=d.hidden;note.textContent=d.note;
  currentDraft();
}
function qLoad(r){
  if(!keeper()||!canW()||r.doc)return;
  $('qkCard').scrollIntoView({block:'start'});
  if(!currentDraft())return;
  if(qEdit)return qMsg('ابتدا اصلاح جاری را ذخیره یا لغو کنید','bad');
  // Keep the new slip separate from the existing row, including unsaved input.
  pausedDraft={lines:staged,dev:$('qDev').value,typ:qTyp,date:$('qDate').value,
    item:$('qItem').value,qty:$('qQty').value,pick:qPick,hidden:discard.hidden,note:note.textContent};
  staged=[];drawStaged();qReset();discard.hidden=true;
  note.textContent='در حال اصلاح ثبت قبلی'+(saved?'؛ پیش‌نویس پس از ذخیره یا انصراف برمی‌گردد.':'');
  $('addLine').hidden=true; qEdit=r.id; setDev(r.dev||''); $('qItem').value=r.item||''; const L=cat().filter(x=>nk(x.n)===nk(r.item)); qPick=(r.code?L.find(x=>x.c===r.code):L[0])||null; if(qPick) pickItem(qPick);
  $('qQty').value=r.qty||''; $('qDate').value=r.date||todayKey(); qTyp=typOf(r)==='svc'?'svc':'msr'; typSync(); $('qGo').textContent='ذخیره اصلاح'; $('qCancel').hidden=false; qMsg('');
  $('qQty').focus({preventScroll:true}); }
function typSync(){ document.querySelectorAll('#qTyp button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===qTyp))); }
/* ---- منتظر سندپرداز ---- */
const uOf=r=>{ try{ return unitOf(r)||''; }catch(e){ return r.u||''; } };
const cOf=r=>{ try{ return codeOfItem(r.item)||rowCode(r)||''; }catch(e){ return r.code||''; } };
const line=r=>[r.item, r.dev, 'مقدار '+(r.qty||'')+(uOf(r)?' '+uOf(r):''), cOf(r)?'کد '+cOf(r):''].filter(Boolean).join(' — ');
let bkOpen='';
// NT presentation only. Reuse the existing sheet, data attributes and delegated handlers.
function queueMode(on){
 const root=document.body;
 if(on===root.classList.contains('ntQueue')) return;
 root.classList.toggle('ntQueue',on);
 root.classList.remove('ntExpanded');
 if(!on){$('ntTools')?.remove();$('ntFollow')?.remove();return}
 const btn=document.createElement('button');
 btn.id='ntTools';btn.type='button';btn.textContent='منوی انبار';
 btn.setAttribute('aria-expanded','false');
 btn.onclick=()=>{
  const full=root.classList.toggle('ntExpanded');
  btn.textContent=full?'بازگشت به مصرف‌ها':'منوی انبار';
  btn.setAttribute('aria-expanded',String(full));
  if(!full)document.querySelector('.tab[data-p="out"]')?.click();
 };
 document.querySelector('.wrap>.nh').append(btn);
}
function queueSummary(groups){
 const card=$('pdCard'), list=$('pdList');
 $('pdT').firstChild.textContent='مصرف‌های منتظر ثبت کد ';
 $('pdN').textContent=fa(groups.size);
 const rowsByGroup=Array.from(groups.values());
 list.querySelectorAll('.sheet305').forEach((sheet,i)=>{
  const rows=rowsByGroup[i], r=rows[0], detail=document.createElement('details');
  detail.className=sheet.className;
  detail.innerHTML=`<summary class="ntLine"><bdi dir="ltr">${esc(String(r.batch||r.id))}</bdi><b>${esc(r.dev||'—')}</b><small>${fa(rows.length)} قلم</small><strong>باز کردن برگه</strong></summary>`;
  while(sheet.firstChild)detail.append(sheet.firstChild);
  sheet.replaceWith(detail);
  if(rows.some(x=>x.id===bkOpen))detail.open=true;
 });
 if(!groups.size&&list.firstElementChild)list.firstElementChild.textContent='برگه‌ای در صف ثبت کد نیست.';
 let follow=$('ntFollow');
 if(!follow){
  follow=document.createElement('details');follow.id='ntFollow';
  follow.innerHTML='<summary>پیگیری و سوابق</summary><div></div>';
  card.append(follow);
  follow.ontoggle=()=>{if(follow.open)queueTracking(follow)};
 }
 queueTracking(follow);
}
window.addEventListener('storage',e=>{
 if(e.key!=='ntsync_base_v1')return;
 const follow=$('ntFollow');
 if(follow?.open)queueTracking(follow);
});
function queueTracking(follow){
 const wait=new Map(),past=new Map(),unconfirmed=new Map();
 let synced=new Map(),receipts={};
 try{const base=S()?.baseGet?.();receipts=JSON.parse(base?.nt_wh_receipts_v1||'{}')||{};synced=new Map(JSON.parse(base?.nt_anbar_out_v1||'{}').rows.map(x=>[x.id,x]))}catch(e){}
 for(const r of outRows){
  if(!r.doc||r.back)continue;
  const remote=synced.get(r.id);
  const target=(!r.batch||r.voucherDoc===r.doc)?past:
   (remote?.doc===r.doc&&remote.batch===r.batch?wait:unconfirmed);
  const key=JSON.stringify([slip(r),r.doc]);
  if(!target.has(key))target.set(key,[]);
  target.get(key).push(r);
 }
 const block=(items,label,cls)=>[...items.entries()].map(([key,rows])=>{
  const r=rows[0];
  const state=items!==wait||rows.every(x=>P()?.whAlerts?.codeReceived?.(x,synced.get(x.id),receipts))?label:
   rows.every(x=>x.codeSend&&x.codeSendFrom)?'ارسال شد، در انتظار تأیید دریافت':'برگه قدیمی، دریافت کد تأیید نشده است';
  return `<details class="${cls}" data-slip="${esc(key)}"><summary>${esc(r.dev||'—')} · ${fa(rows.length)} قلم · ${state} · <bdi>${esc(fa(r.doc))}</bdi></summary><p>${esc(fa(r.date||''))} · <bdi>${esc(String(r.batch||r.id))}</bdi></p>${rows.map(x=>`<p>${esc(x.item||'')} · ${esc(fa(x.qty||''))} ${esc(uOf(x))}</p>`).join('')}</details>`;
 }).join('');
 const panel=follow.lastElementChild;
 const opened=new Set([...panel.querySelectorAll('details[open]')].map(d=>d.dataset.slip));
 panel.innerHTML=block(unconfirmed,'ارسال تأیید نشده','ntUnknown')+block(wait,'منتظر حوالهٔ نامی','ntWait')+block(past,'سوابق','ntPast')||'<p>سابقه‌ای نیست.</p>';
 for(const d of panel.querySelectorAll('details'))if(opened.has(d.dataset.slip))d.open=true;
}
function pdDraw(){ const card=$('pdCard'); if(!card) return; const show=canW() && !keeper(); const compact=show && parent.ntWs?.cur==='nt'; queueMode(compact); card.hidden=!show; if(!show) return;
  const T0=todayKey(), P=outRows.filter(r=>anPend(r)&&!r.back).sort((a,b)=>String(a.date).localeCompare(String(b.date))), B=outRows.filter(r=>anPend(r)&&r.back);
  const wf=wkFrom(), wk=outRows.filter(r=>r.doc&&r.docAt&&String(r.docAt)>=wf).length;
  const n=$('pdN'); n.textContent=P.length?fa(P.length):'✓'; n.className=P.length?'':'ok';
  const old=P.filter(r=>String(r.date||'')<T0).length;
  $('pdK').innerHTML=`<div class="r"><b>${fa(P.length)}</b>قلم منتظر ثبت</div><div class="${old?'r':''}"><b>${fa(old)}</b>از روزهای قبل</div><div><b>${fa(wk)}</b>این هفته ثبت شد</div>`;
  const card1=r=>{ const o=String(r.date||'')<T0, ds=daysAgo(r.date);
    return `<div class="pd${o?' old':''}" data-id="${esc(r.id)}"><div class="h"><input type="checkbox" data-include checked aria-label="انتخاب قلم"><b>${esc(r.item||'')}<small>${esc(fa(r.date||''))}${r.by?' — '+esc(r.by):''}${r.at?'، '+esc(fa(r.at)):''}</small></b><span class="pill ${o?'r':''}">${o?esc(fa(ds))+' روز':'تازه'}</span></div>
      <div class="kv2">${cOf(r)?`<span>کد ${esc(fa(cOf(r)))}</span>`:'<span>بدون کد</span>'}<span>${esc(fa(r.qty||''))} ${esc(uOf(r))}</span><span>${esc(r.dev||'')}</span></div>
      <div class="pdb"><button data-cp>کپی</button> <button type="button" data-bk>↩ برگرداندن به انباردار</button></div>
      <div class="pdbk" ${bkOpen===r.id?'':'hidden'}><input data-bkt maxlength="120" placeholder="چه چیزی را درست کند؟ (مثلاً کد را بنویس)" aria-label="توضیح برگرداندن"><button type="button" data-bks>برگرداندن</button></div></div>`; };
  const groups=new Map();
  for(const r of P){
    const key=slip(r);
    if(!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(r);
  }
  const sheets=[...groups.values()].map(rows=>{
    const r=rows[0], label=r.svc?'کد تعویض روغن':'شماره درخواست مصرف';
    return `<section class="sheet305"><header>${esc(r.dev)} · ${fa(r.date)} · ${r.svc?'تعویض روغن':'مصرف عادی'}</header>
      ${rows.map(card1).join('')}
      <div class="send305"><label>${label}<input data-doc maxlength="48" autocomplete="off" dir="ltr"></label>
      <button data-ok>ذخیره و اعلام به انبار</button></div></section>`;
  }).join('');
  $('pdList').innerHTML=(P.length?sheets:'<p class="sub" style="margin:8px 0 0">همه مصرف‌ها شماره سند دارند ✓</p>')
    +(B.length?`<span class="lb">برگشت خورده — منتظر انباردار (${fa(B.length)})</span>`+B.map(r=>`<div class="pd" data-id="${esc(r.id)}"><div class="h"><b>${esc(r.item||'')}<small>${esc(r.dev||'')} — ${esc(fa(r.qty||''))} ${esc(uOf(r))}</small></b><span class="pill n">برگشت</span></div><div class="bknote">${esc(r.back.t||'')}</div><div class="pdb"><button type="button" data-unbk>پس گرفتن برگشت</button></div></div>`).join(''):'')
    +(P.length>1?`<button type="button" class="pdall" id="pdAll">کپی همه برای سندپرداز (${fa(P.length)} قلم)</button>`:'');
  if(compact)queueSummary(groups);
}
function wkFrom(){ try{ const d=new Date(Date.now()-6*864e5), p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d), g=t=>p.find(x=>x.type===t).value; return g('year')+'/'+g('month')+'/'+g('day'); }catch(e){ return ''; } }
function daysAgo(s){ try{ const a=okDate(s); if(!a) return ''; const p=x=>(x.y-1)*365+Math.floor((x.y-1)*8/33)+(x.m<=6?(x.m-1)*31:186+(x.m-7)*30)+x.d; return Math.max(0,p(okDate(todayKey()))-p(a)); }catch(e){ return ''; } }
/* ---- ثبت‌های من ---- */
function mnDraw(){ const card=$('mnCard'); if(!card) return; const who=me(); const show=canW() && (keeper() || (who && outRows.some(r=>r.by===who && r.src==='q'))); card.hidden=!show; if(!show) return;
  const L=outRows.filter(r=>r.src==='q' && (!who || r.by===who)).slice().sort((a,b)=>(String(b.date)+(b.at||'')).localeCompare(String(a.date)+(a.at||''))).filter((r,i)=>i<20||r.id===alertTarget);
  $('mnList').innerHTML=L.length?L.map(r=>{ const st=r.back?`<span class="pill r">برگشت: ${esc(r.back.t||'')}</span>`:(String(r.doc||'').trim()?`<span class="pill g">${r.voucherDoc===r.doc?"حواله صادر شد · ":""}سند ${esc(fa(r.doc))}</span>`:(r.svc&&!r.batch?'<span class="pill n">سرویس</span>':(r.rep?'<span class="pill n">نت</span>':'<span class="pill">منتظر سندپرداز</span>')));
    const ed=!String(r.doc||'').trim(); return `<div class="mn" data-id="${esc(r.id)}"><div class="tx">${esc(r.item||'')} — ${esc(fa(r.qty||''))} ${esc(uOf(r))}<small>${esc(r.dev||'')}، ${esc(fa(r.date||''))}</small>${ed?`<div class="ac"><button type="button" data-ed>${r.back?'اصلاح و فرستادن دوباره':'اصلاح'}</button><button type="button" class="del" data-del>حذف</button></div>`:''}</div>${st}</div>`; }).join(''):'<p class="sub">هنوز مصرفی ثبت نکرده‌اید.</p>';
  $('mnList').querySelectorAll('[data-del]').forEach(b=>armButton(b,'حذف','دوباره بزنید',()=>{ const id=b.closest('[data-id]').dataset.id; const k=outRows.findIndex(r=>r.id===id); if(k>-1&&canW()&&keeper()&&!outRows[k].doc) outRows.splice(k,1); render(); say('حذف شد'); },5000)); }
let alertTarget='';
function updateAlertButton(){
 const button=$('whAlertOpt');if(!button)return;
 const label=parent.whAlerts?.label()||'';
 $('whAlertTest').hidden=!parent.whAlerts?.enabled();
 if(!label)$('whAlertStatus').textContent='';
 button.hidden=!label;if(label&&label!==button.textContent)button.textContent=label;
}
$('whAlertOpt').onclick=async()=>{$('whAlertStatus').textContent=await parent.whAlerts?.toggle()||'';updateAlertButton()};
$('whAlertTest').onclick=()=>{$('whAlertStatus').textContent=parent.whAlerts.test()};
setInterval(updateAlertButton,6000);
window.whAlertFocus=(stage,ids)=>{
 if(!canW()||(stage==='net')===keeper())return false;
 document.querySelector('.tab[data-p="out"]')?.click();
 const scope=stage==='net'?$('pdCard'):stage==='wh'?$('voucher'):$('mnCard');
 if(!scope||scope.hidden)return false;
 if(stage==='back'){alertTarget=ids[0];mnDraw()}
 const target=[...scope.querySelectorAll('[data-id],[data-issue]')].find(el=>ids.includes(el.dataset.id||el.dataset.issue));
 if(target&&stage==='net'){
  const detail=target.closest('details.sheet305');
  if(detail)detail.open=true;
 }
 if(!target||!target.getClientRects().length)return false;
 const row=target.closest('.line305')||target;
 row.scrollIntoView({block:'center'});row.tabIndex=-1;row.focus({preventScroll:true});
 row.animate([{outline:'3px solid orange'},{outline:'3px solid transparent'}],4000);return true;
};
function flowDraw(){ updateAlertButton(); restoreDraft(); try{ devChips(); }catch(e){} try{ pdDraw(); }catch(e){} try{ mnDraw(); }catch(e){} try{ stAtDraw(); }catch(e){}
  const q=$('qkCard'); if(q) q.hidden=!canW()||!keeper();
  if(!keeper()) $('mnCard').hidden=true;
  voucherDraw();
}
// NT replaces the warehouse iframe on sync. Keep selections only in this tab.
const partialVouchers=(P()||window).ntVoucherSelections??=new Map();
const voucherSnapshot=list=>JSON.stringify(list.map(r=>JSON.stringify([
  r.id,r.batch,r.doc,r.dev,r.date,r.item,r.qty,r.code??'',r.u??'',uOf(r),cOf(r),
  r.svc,r.rep,r.slipSend,r.slipSendFrom,r.codeSend,r.codeSendFrom,r.voucherDoc
])).sort());
function voucherDraw(){
  const box=$('voucher');
  box.hidden=!canW()||!keeper();
  if(box.hidden) return;
  const groups=new Map();
  for(const r of outRows){
    if(!r.batch||!r.doc||r.back||r.doc===r.voucherDoc)continue;
    const k=JSON.stringify([r.batch,r.doc]);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(r);
  }
  box.innerHTML='<h2>آماده صدور حواله</h2>';
  if(!groups.size)box.insertAdjacentText('beforeend','برگه‌ای منتظر صدور حواله نیست.');
  for(const [group,rows] of groups){
    const key=JSON.stringify([S()?.cfg?.d,S()?.cfg?.uid,group]);
    const snapshot=voucherSnapshot(rows);
    const section=document.createElement('section');
    section.dataset.voucherGroup='';
    const batch=rows[0].batch,doc=rows[0].doc;
    section.innerHTML=rows.map(r=>`<div class="line305">
    <label><input type="checkbox" data-issue="${esc(r.id)}" value="${esc(r.doc)}"> ${esc(r.dev)} · ${fa(r.date)}<br>
    ${esc(r.item)} · ${fa(r.qty)} ${esc(uOf(r))}</label>
    <button data-code="${esc(r.doc)}">${r.svc?'کد تعویض روغن':'شماره درخواست'} ${esc(fa(r.doc))} · کپی</button></div>`).join('')+
      '<small>برای حواله بخشی از برگه، فقط همان اقلام را انتخاب کنید.</small>'+
      '<button class="qgo" data-issued>حواله را کشیدم</button>';
    const button=section.querySelector('[data-issued]');
    const inputs=[...section.querySelectorAll('[data-issue]')];
    const previous=partialVouchers.get(key);
    if(previous&&previous.snapshot!==snapshot){
      button.textContent='برگه تغییر کرده است؛ بررسی دوباره '+fa(rows.length)+' قلم';
      inputs.forEach(el=>el.disabled=true);
      button.onclick=()=>{
        if(!section.isConnected)return;
        partialVouchers.delete(key);voucherDraw();
      };
      box.appendChild(section);
      continue;
    }
    inputs.forEach(el=>el.checked=!!previous?.ids.has(el.dataset.issue));
    const picked=()=>inputs.filter(el=>el.checked);
    section.onchange=()=>{
      const n=picked().length;
      if(n)partialVouchers.set(key,{snapshot,ids:new Set(picked().map(el=>el.dataset.issue))});
      else partialVouchers.delete(key);
      button.textContent=n?'تأیید حواله '+fa(n)+' قلم انتخاب‌شده':'حواله را کشیدم · '+fa(rows.length)+' قلم';
    };
    section.onchange();
    button.onclick=()=>{
      if(!section.isConnected||!canW()||!keeper()||button.disabled)return;
      const selected=picked();
      const targets=selected.length?selected:inputs;
      const current=outRows.filter(r=>r.batch===batch&&r.doc===doc&&!r.back&&r.voucherDoc!==doc);
      const matches=targets.map(el=>current.find(r=>String(r.id)===el.dataset.issue));
      let stored;
      try{stored=JSON.parse(localStorage.getItem(OKEY)).rows}catch{}
      if(!Array.isArray(stored)||JSON.stringify(stored)!==JSON.stringify(outRows)){
        return say('اطلاعات تغییر کرده است. قبل از تأیید برگه را دوباره باز کنید.',true);
      }
      if(voucherSnapshot(current)!==snapshot||current.length!==inputs.length||
         new Set(current.map(r=>String(r.id))).size!==inputs.length||
         matches.some(r=>!r)||new Set(matches).size!==targets.length||
         (!selected.length&&partialVouchers.has(key))){
        voucherDraw();return say('برگه تغییر کرده است. دوباره بررسی کنید.',true);
      }
      button.disabled=true;partialVouchers.delete(key);
      for(const r of matches)Object.assign(r,{voucherDoc:r.doc,voucherAt:todayKey(),voucherBy:me()});
      render();
    };
    box.appendChild(section);
  }
}
$('voucher').onclick=async e=>{
  const b=e.target.closest('button[data-code]');
  if(b&&canW()&&keeper())say(await copyAll(b.dataset.code)?'کپی شد':'کپی نشد');
};
let lastMode;
window.warehouseView=open=>{
  if(lastMode!==keeper()){lastMode=keeper();flowDraw();}
  if(open&&!keeper()) document.querySelector('[data-t="out"],[data-p="out"]')?.click();
};
window.anFlowDraw=flowDraw;
/* ---- رویدادها ---- */
$('qDate').value=todayKey(); $('qDate').addEventListener('input',()=>{ try{ maskDate($('qDate')); }catch(e){} });
$('qDevs').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; if(b.hasAttribute('data-more')){ $('qDevs').dataset.more=$('qDevs').dataset.more==='1'?'':'1'; devChips(); return; } setDev(b.dataset.dv); });
$('qDev').addEventListener('input',()=>{ qDev=$('qDev').value; devChips(); });
$('qItem').addEventListener('input',sugDraw);
$('qItem').addEventListener('keydown',e=>{ if(e.key==='Enter'){ const L=$('qSug')._L||[]; if(L.length){ e.preventDefault(); pickItem(L[0]); try{ $('qQty').focus(); }catch(x){} } } });
$('qSug').addEventListener('click',e=>{ const b=e.target.closest('button[data-i]'); if(!b) return; const L=$('qSug')._L||[]; const x=L[+b.dataset.i]; if(x){ pickItem(x); try{ $('qQty').focus(); }catch(z){} } });
$('qQty').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); qSave(); } });
$('qTyp').addEventListener('click',e=>{ const b=e.target.closest('button[data-t]'); if(!b) return; qTyp=b.dataset.t; typSync(); });
$('qGo').addEventListener('click',qSave);
$('qCancel').addEventListener('click',()=>{ finishEdit(); qMsg(''); });
$('mnList').addEventListener('click',e=>{ const b=e.target.closest('[data-ed]'); if(!b) return; const r=outRows.find(x=>x.id===b.closest('[data-id]').dataset.id); if(r) qLoad(r); });
$('pdList').addEventListener('click',async e=>{ const b=e.target.closest('button'); if(!b) return;
  if(!canW()||keeper()) return;
  if(b.hasAttribute('data-ok')){
    const sheet=b.closest('.sheet305'), v=lat(sheet.querySelector('[data-doc]').value.trim());
    const rows=[...sheet.querySelectorAll('[data-include]:checked')].map(el=>outRows.find(r=>r.id===el.closest('[data-id]').dataset.id));
    if(!rows.length||!v||!/^[-a-zA-Z0-9/.]+$/.test(v)) return say('قلم و شماره یا کد معتبر را مشخص کنید',true);
    if(rows.some(r=>!r||r.back||!anPend(r)||slip(r)!==slip(rows[0]))) return pdDraw();
    const codeSend=uid();
    for(const r of rows) Object.assign(r,{codeSend,codeSendFrom:S()?.cfg?.uid,batch:r.batch||r.id,doc:v,docAt:todayKey(),docBy:me()});
    render();P()?.whAlerts?.updateDelivery?.();say('ذخیره شد · اعلام به انبار پس از همگام‌سازی');return;
  }
  if(b.id==='pdAll'){ const P=outRows.filter(r=>anPend(r)&&!r.back); const ok=await copyAll(P.map(line).join('\n')); say(ok?fa(P.length)+' قلم کپی شد — در سندپرداز ثبت کنید':'کپی نشد',!ok); return; }
  const c=b.closest('[data-id]'); if(!c) return; const r=outRows.find(x=>x.id===c.dataset.id); if(!r) return;
  if(b.hasAttribute('data-cp')){ const ok=await copyAll(line(r)); say(ok?'کپی شد — در سندپرداز بچسبانید':'کپی نشد',!ok); return; }
  if(b.hasAttribute('data-bk')){ bkOpen=bkOpen===r.id?'':r.id; pdDraw(); const i=document.querySelector(`.pd[data-id="${CSS.escape(r.id)}"] [data-bkt]`); if(i) try{ i.focus(); }catch(x){} return; }
  if(b.hasAttribute('data-bks')){ const tx=String(c.querySelector('[data-bkt]').value||'').trim().slice(0,120); if(!tx){ say('بنویسید چه چیزی را درست کند',true); return; } r.back={t:tx,d:todayKey(),by:me()}; bkOpen=''; render(); say('به انباردار برگشت'); return; }
  if(b.hasAttribute('data-unbk')){ if(r.back)r.returnLog=[...(r.returnLog||[]),{...r.back,cancelledAt:new Date().toISOString()}];delete r.back;render();return; } });
$('pdList').addEventListener('keydown',e=>{ const i=e.target.closest('[data-doc]'); if(i && e.key==='Enter'){ e.preventDefault(); const ok=i.closest('.sheet305').querySelector('[data-ok]'); if(ok) ok.click(); } });
/* ---- بارگذاری فایل موجودی سندپرداز (همان قاعده برنامه هفتگی انبار) ---- */
const MOVED={'40240034':'966651','40370067':'967281'};
const cKey=c=>{ const k=lat(String(c||'')).replace(/\D/g,'').replace(/^0+/,''); return MOVED[k]||k; };
const hk=h=>norm(lat(h)).replace(/[\s‌()]/g,'');
function stAtDraw(){ const so=stockObj(), el=$('stAt'); if(!el) return; el.textContent=so?'موجودی سندپرداز: '+fa(so.at||'')+'، '+fa(Object.keys(so.items).length)+' کالا':'هنوز فایلی بارگذاری نشده'; $('stUp').hidden=!canW(); }
$('stUp').addEventListener('click',()=>$('stFile').click());
$('stFile').addEventListener('change',async()=>{ const f=$('stFile').files&&$('stFile').files[0]; $('stFile').value=''; if(!f||!canW()) return; say('در حال خواندن…');
  try{ const A=await parent.ntReport.readAoa(await f.arrayBuffer()); let hi=-1, ix={};
    for(let r=0;r<Math.min(A.length,20)&&hi<0;r++){ const H=(A[r]||[]).map(hk); const c=H.findIndex(h=>/کد?کالا/.test(h)&&/^کد/.test(h)), q=H.findIndex(h=>/موجودی/.test(h)&&/اصلی/.test(h)); if(c>-1&&q>-1){ hi=r; ix={c,q,n:H.findIndex(h=>/^نامکالا/.test(h)),u:H.findIndex(h=>/^واحداصلی/.test(h))}; } }
    if(hi<0) throw new Error('head');
    const items={}, cl=(v,n)=>String(v==null?'':v).replace(/[<>"]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
    A.slice(hi+1).forEach(r=>{ if(!r) return; const c=cKey(r[ix.c]); if(!c) return; const q=parseFloat(lat(String(r[ix.q]==null?'0':r[ix.q])).replace(/٫/g,'.').replace(/[^\d.\-]/g,''))||0;
      const o=items[c]||{n:cl(ix.n>-1?r[ix.n]:'',80),q:0,u:cl(ix.u>-1?r[ix.u]:'',15)}; o.q=Number((o.q+q).toPrecision(15)); items[c]=o; });
    if(!Object.keys(items).length) throw new Error('empty');
    localStorage.setItem('nt_stock_v1',JSON.stringify({at:todayKey(),items}));
    CAT=null; stAtDraw(); say(fa(Object.keys(items).length)+' کالا خوانده شد؛ فهرست کالای «ثبت مصرف» به‌روز شد'); }
  catch(e){ say(e&&e.message==='head'?'ستون «کد کالا» و «موجودی واحد اصلی» پیدا نشد؛ خروجی «موجودی کالا» سندپرداز را بدهید':'فایل خوانده نشد (برای بار اول اینترنت لازم است)',true); } });
window.addEventListener('storage',e=>{ if(e.key==='nt_stock_v1'){ CAT=null; stAtDraw(); } });
flowDraw();
P()?.whAlerts?.updateDelivery?.();
})();
"""
k=t.rfind("</script></body></html>"); assert k>0
t=t[:k]+JS+t[k:]
# بعد از هر رسم لیست
rep("  stockRender();\n  save();\n}","  stockRender();\n  save();\n  try{ if(window.anFlowDraw) window.anFlowDraw(); }catch(e){}\n}")
d['b64']=base64.b64encode(t.encode('utf-8')).decode('ascii')

# امروز: نیاز به توجه
d2=next(x for x in docs if x['name']=='امروز')
t2=base64.b64decode(d2['b64']).decode('utf-8')
a="  try{ svRows().forEach(r=>R.push(r)); }catch(e){}"
assert t2.count(a)==1
t2=t2.replace(a,a+r"""
  try{ const cs=n=>{ try{ return !parent.ntSync || parent.ntSync.canSee(n); }catch(e){ return true; } }; const A=LS('nt_anbar_sum_v1')||{};
    if(cs('انبار') && A.pend) R.push({c:A.old?'r':'w',t:fa(A.pend)+' برگه مصرف انبار منتظر سندپرداز',s:(A.oldest?'قدیمی‌ترین '+fa(A.oldest)+' · ':'')+String(A.first||'').slice(0,40),go:'انبار'});
    if(cs('انبار') && A.back) R.push({c:'w',t:fa(A.back)+' مصرف برگشت‌خورده',s:'منتظر اصلاح انباردار',go:'انبار'}); }catch(e){}""")
d2['b64']=base64.b64encode(t2.encode('utf-8')).decode('ascii')
s=s[:i]+json.dumps(docs,ensure_ascii=False)+s[j:]
open(out,'w',encoding='utf-8').write(s); print('anbar flow')
