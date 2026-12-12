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
#upControls label{display:flex;align-items:center;gap:8px;min-height:44px;border-bottom:1px solid #e4ebee;flex-wrap:wrap}
#upControls input{width:19px;height:19px;accent-color:#10655f}
#upControls select{margin-inline-start:auto;border-radius:8px;border:1px solid #becbd4;font:inherit;padding:5px}
#upControls summary{cursor:pointer;color:#10655f;font-weight:bold}
#upLog{padding-inline-start:24px;font-size:.87em;line-height:2}
#unitPrefs button:disabled{opacity:.55;cursor:default}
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
<section id="upNotifications">
<b>مدیریت اعلان‌ها</b>
<small id="upDiag"></small><small id="upAccess"></small>
<div id="upControls">
<div class="choices"><button id="upAlert"></button><button id="upTest">آزمون اعلان</button></div>
<b id="upQueue"></b>
<label><input type="checkbox" data-pref="net"> مصرف جدید منتظر سندپرداز</label>
<label><input type="checkbox" data-pref="wh"> ثبت کد و آماده شدن حواله</label>
<label><input type="checkbox" data-pref="back"> برگشت برای اصلاح</label>
<label><input type="checkbox" data-pref="sound"> صدای اعلان سیستم</label>
<label>یادآوری کارهای باز <select id="upMinutes">
<option value="0">خاموش</option><option value="30">هر ۳۰ دقیقه</option><option value="60">هر ساعت</option><option value="120">هر ۲ ساعت</option><option value="240">هر ۴ ساعت</option><option value="1440">روزانه</option></select></label>
<small>سامانه باید باز و قفل آن باز باشد. پخش صدا به تنظیمات دستگاه بستگی دارد.</small>
<small id="upRecent"></small>
<details><summary>تاریخچه ۲۰ درخواست اخیر این مرورگر</summary><ol id="upLog"></ol></details>
</div></section>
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
 const role=wh?'wh':'net',info=whAlerts.settings(role);
 const permission=window.Notification?.permission;
 const perm={granted:'مجاز',denied:'مسدود',default:'هنوز تأیید نشده'}[permission]||'پشتیبانی نمی‌شود';
 el('upDiag').textContent='مجوز مرورگر: '+perm+' · همگام‌سازی خودکار: '+(!connected?'بدون اتصال':auto?'روشن':'خاموش');
 el('upControls').hidden=!info;
 el('upAccess').textContent=!info?(!s?.cfg?.uid?'برای تنظیم اعلان، با حساب کاربری این واحد وارد شوید.':'این حساب مجوز اعلان این واحد را ندارد.'):permission==='denied'?'در تنظیمات سایت، مجوز اعلان را روی Allow بگذارید.':'تعداد برگه‌های در نوبت: '+info.count.toLocaleString('fa');
 if(!info){el('upLog').replaceChildren();el('upRecent').textContent='';return}
 el('upQueue').textContent=wh?'اعلان حواله و برگشت برای اصلاح':'اعلان مصرف منتظر سندپرداز';
 el('upAlert').textContent=info.active?'خاموش کردن اعلان':'فعال‌سازی اعلان';
 el('upAlert').disabled=!info.active&&(!permission||permission==='denied');
 el('upTest').disabled=!whAlerts.enabled();
 panel.querySelectorAll('[data-pref]').forEach(x=>{
  const k=x.dataset.pref;
  x.parentElement.hidden=k!=='sound'&&(wh?k==='net':k!=='net');
  x.checked=info.prefs[k];
 });
 el('upMinutes').value=String(info.prefs.minutes);
 const rows=info.history.map(x=>new Date(x.at).toLocaleString('fa-IR',{timeZone:'Asia/Tehran'})+' · '+x.title+' · '+x.result);
 el('upRecent').textContent=rows.length?'آخرین درخواست: '+rows[0]:'هنوز در این مرورگر درخواستی ثبت نشده است.';
 el('upLog').replaceChildren(...rows.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));

}
panel.onchange=e=>{
 if(!allowed()||unit!==ntWs.cur||!panel.open)return;
 const x=e.target;
 try{
  if(x.id==='upMinutes')whAlerts.change(unit==='wh'?'wh':'net','minutes',Number(x.value));
  else if(x.dataset.pref)whAlerts.change(unit==='wh'?'wh':'net',x.dataset.pref,x.checked);
 }catch{el('upMessage').textContent='ذخیره تنظیمات ممکن نشد.'}
 draw();
};
let refresh;
panel.addEventListener('close',()=>clearInterval(refresh));
trigger.onclick=()=>{
 if(!allowed())return;
 unit=ntWs.cur;el('upMessage').textContent='';panel.showModal();panel.scrollTop=0;draw();clearInterval(refresh);refresh=setInterval(draw,3000);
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
