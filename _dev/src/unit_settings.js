(()=>{
'use strict';
const el=id=>document.getElementById(id);
const trigger=document.createElement('button'), panel=document.createElement('dialog'),style=document.createElement('style');
trigger.id='ntUnitSet';trigger.type='button';trigger.textContent='⚙  تنظیم واحد';
el('tabs').appendChild(trigger);
style.textContent=`
#ntUnitSet{display:none}
@media(min-width:900px){body:is(.ws-wh,.ws-nt):not(.ntdriver):not(.ntlocked):not(.ntpin) #ntUnitSet{display:flex;order:9999;align-items:center;justify-content:center;flex:none;min-height:44px;border:1px solid #becbd4;background:#f2f6f8;color:#213948;border-radius:12px;padding:8px 14px;font:inherit;font-weight:bold;cursor:pointer}}
#unitPrefs{box-sizing:border-box;width:min(490px,96vw);max-height:92dvh;border:0;border-radius:20px;padding:0 16px 16px;background:#f3f6f8;color:#163044;font:inherit;overflow:auto;overscroll-behavior:contain}
#unitPrefs::backdrop{background:#10233288}
#unitPrefs header{display:flex;align-items:center;justify-content:space-between;background:#163044;color:white;margin:0 -16px 12px;padding:18px;position:sticky;top:0;z-index:1}
#unitPrefs h2{margin:0;font-size:1.13rem;color:white}
#unitPrefs section{padding:14px;background:white;border-radius:14px;margin-top:10px;border:1px solid #dee6ec}
#unitPrefs small{display:block;color:#475c68;line-height:1.9;margin:6px 0}
#unitPrefs button{border:1px solid #cedae1;border-radius:10px;background:white;color:#163044;min-height:42px;padding:6px 10px;font:inherit;font-size:.92em;cursor:pointer}
#unitPrefs button:is([aria-pressed=true],[aria-checked=true]){background:#10655f;border-color:#10655f;color:white}
#unitPrefs .choices{display:flex;gap:6px;margin:8px 0;flex-wrap:wrap}
#unitPrefs .choices button{flex:1}
#unitPrefs [hidden]{display:none!important}
#unitPrefs [role=status]{color:#814007;font-weight:bold;line-height:1.75}
html.ntdark #unitPrefs{filter:invert(.93) hue-rotate(180deg)}
@media print{#unitPrefs,#ntUnitSet{display:none!important}}`;
document.head.appendChild(style);
panel.id='unitPrefs';panel.dir='rtl';panel.setAttribute('aria-labelledby','upTitle');
panel.innerHTML=`<header><div><h2 id="upTitle"></h2><span id="upName"></span></div><button id="upClose" autofocus>بستن</button></header>
<section><b>ظاهر سامانه</b><small>برای همه واحدها در این مرورگر</small>
<div class="choices"><button data-mode="light">روشن</button><button data-mode="dark">تیره</button><button data-mode="sun">آفتاب</button></div>
<b>اندازه متن این واحد</b><div class="choices"><button data-size="100">عادی</button><button data-size="112">بزرگ</button><button data-size="125">خیلی بزرگ</button></div></section>
<section><b>همگام‌سازی خودکار</b><small>این گزینه برای همه واحدها در این مرورگر مشترک است. خاموش کردن آن دریافت برگه‌ها و اعلان‌ها را به تأخیر می‌اندازد.</small>
<div class="choices"><button role="switch" aria-label="همگام‌سازی خودکار" id="upAuto"></button><button id="upSync">همگام‌سازی الان</button></div><small id="upLast"></small></section>
<section id="upNotifications"><b id="upQueue"></b><small>برای دریافت اعلان، سامانه را باز و از قفل خارج نگه دارید.</small>
<div class="choices"><button id="upAlert"></button><button id="upTest">آزمون اعلان</button></div></section>
<p id="upMessage" role="status"></p><button id="upSwitch">تغییر واحد</button>`;
document.body.appendChild(panel);
let unit='';
const allowed=()=>['nt','wh'].includes(window.ntWs?.cur)&&!window.ntLocked&&!window.ntSync?.pinLocked&&!document.body.matches('.ntdriver,.ntpin,.ntlocked');
function size(w){return ['112','125'].includes(localStorage.getItem('ntui_size_'+w))?localStorage.getItem('ntui_size_'+w):'100'}
function resize(){
 if(!window.ntWs)return;
 frames.forEach((f,i)=>{
  try{
   const d=f.contentDocument;if(!d?.head||!DOCS[i])return;
   const w=ntWs.wsOf(DOCS[i].name),v=w==='kh'?'100':size(w);
   let s=d.getElementById('ntUnitFont');
   if(v==='100'){s?.remove();return}
   if(!s){s=d.createElement('style');s.id='ntUnitFont';d.head.appendChild(s)}
   const css='@media screen{html{font-size:'+v+'%!important}}';
   if(s.textContent!==css)s.textContent=css;
  }catch{}
 });
}
frames.forEach(f=>f.addEventListener('load',resize));
function draw(){
 if(!panel.open)return;
 if(!allowed()||unit!==ntWs.cur){panel.close();return}
 const wh=unit==='wh',s=window.ntSync;
 el('upTitle').textContent=wh?'تنظیم واحد انبار ۳۰۵':'تنظیم واحد نگهداری و تعمیرات';
 el('upName').textContent=s?.myName?.()||'این سیستم';
 panel.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(ntTheme.get()===b.dataset.mode)));
 panel.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(size(unit)===b.dataset.size)));
 const auto=localStorage.getItem('ntui_noauto')!=='1',connected=['w','v'].includes(s?.cfg?.mode);
 el('upAuto').setAttribute('aria-checked',String(auto));el('upAuto').textContent=auto?'روشن':'خاموش';
 el('upSync').disabled=!connected||s.state().busy;
 el('upLast').textContent=connected?(el('ntSyBtn')?.querySelector('.l')?.textContent||s.state().note||''):'این سیستم متصل نیست';
 el('upSwitch').hidden=!ntWs.both();
 const label=window.whAlerts?.label()||'';
 el('upNotifications').hidden=!label;
 el('upQueue').textContent=wh?'اعلان حواله و برگشت برای اصلاح':'اعلان مصرف منتظر سندپرداز';
 el('upAlert').textContent=label;el('upTest').hidden=!window.whAlerts?.enabled();
}
trigger.onclick=()=>{
 if(!allowed())return;
 unit=ntWs.cur;el('upMessage').textContent='';panel.showModal();panel.scrollTop=0;draw();
};
panel.onclick=async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(!allowed()||unit!==ntWs.cur||b.id==='upClose'){panel.close();return}
 const msg=el('upMessage');msg.textContent='';
 try{
  if(b.dataset.mode)ntTheme.set(b.dataset.mode);
  if(b.dataset.size){localStorage.setItem('ntui_size_'+unit,b.dataset.size);resize()}
  if(b.id==='upAuto'){
   const on=localStorage.getItem('ntui_noauto')!=='1';
   if(on&&!confirm('همگام‌سازی خودکار همه واحدها در این مرورگر خاموش شود؟'))return;
   localStorage.setItem('ntui_noauto',on?'1':'');
  }
  if(b.id==='upSync'){b.disabled=true;await ntSync.sync({manual:true})}
  if(b.id==='upSwitch'){panel.close();ntWs.toggle();return}
  if(b.id==='upAlert')msg.textContent=await whAlerts.toggle()||'';
  if(b.id==='upTest')msg.textContent=whAlerts.test();
  draw();
 }catch{msg.textContent='اجرای درخواست ممکن نشد. وضعیت اتصال و مجوز مرورگر را بررسی کنید.'}
};
new MutationObserver(()=>{draw();resize()}).observe(document.body,{attributes:true,attributeFilter:['class']});
window.addEventListener('storage',e=>{if(e.key?.startsWith('ntui_')){resize();draw()}});
window.addEventListener('ntsyncphase',draw);
resize();
})();
