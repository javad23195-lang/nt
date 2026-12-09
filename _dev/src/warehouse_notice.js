/* Desktop opt-in. Reuses existing warehouse sync and the pending-row navigation. */
(()=>{
'use strict';
const PREF='ntui_wh_desktop:',ROWS='nt_anbar_out_v1',TAB='انبار';
const desktop=()=>!(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent||''))&&typeof Notification==='function';
const locked=()=>window.ntLocked||window.ntSync?.pinLocked;
function profile(){
 const s=window.ntSync,c=s?.cfg;
 if(!desktop()||!c||s.state()?.mode!=='w'||!s.canSee(TAB)||!s.canWriteTab(TAB)||s.myDevs?.()||
    (s.mySec?.()==='anbar'&&!s.mySecs?.()?.includes('pm'))||!window.ntWs?.has('nt'))return '';
 return PREF+JSON.stringify([c.o||'',c.r||'',c.d||'',c.uid||'manager']);
}
function read(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
function pending(){
 const map=new Map(),rows=read(ROWS)?.rows, me=window.ntSync?.myName?.();
 if(!Array.isArray(rows))return map;
 for(const r of rows){
  if(!r||typeof r.id!=='string'||!r.id||r.src!=='q'||(me&&r.by===me)||r.back||r.rep||String(r.doc||'').trim()||
     (r.svc&&!r.batch)||!r.dev||(window.ntDept&&!window.ntDept.mine(r.dev)))continue;
  const key=typeof r.batch==='string'&&r.batch?r.batch:r.id;
  if(!map.has(key))map.set(key,r.id);
 }
 return map;
}
let jump=null;
function openSlip(){
 if(!jump||locked()||document.hidden)return;
 const key=profile(), j=jump; jump=null;
 if(key!==j.profile)return;
 const id=pending().get(j.batch), index=DOCS.findIndex(d=>d.name===TAB);
 if(!id||index<0)return;
 sessionStorage.setItem('ntPendingId',id);
 sessionStorage.setItem('ntPendingFocus',String(Date.now()));
 window.show(index);
}
function badge(n){
 try{ const fn=n?navigator.setAppBadge?.(n):navigator.clearAppBadge?.(); fn?.catch(()=>{}); }catch{}
}
function viewState(){
 const key=profile(), v=key&&read(key);
 return {can:!!key&&!locked(),enabled:!!v?.on,unread:Array.isArray(v?.unread)?v.unread.length:0};
}
function scanInner(){
 const key=profile(), old=key&&read(key);
 if(!old?.on){badge(0);return}
 const map=pending(), known=new Set(old.known||[]);
 const fresh=[...map.keys()].filter(k=>!known.has(k));
 const unread=[...new Set([...(old.unread||[]).filter(k=>map.has(k)),...fresh])];
 const v={on:true,known:[...map.keys()],unread};
 if(JSON.stringify(old)!==JSON.stringify(v)&&!put(key,v))return;
 badge(unread.length);
 for(const batch of fresh){
  if(Notification.permission!=='granted')break;
  try{
   const n=new Notification('سامانه نت: ثبت تازه از انبار',{
    body:'برای دیدن برگه، اعلان را باز کنید.',
    tag:'nt-wh:'+batch, icon:'lib/icon-192.png',dir:'rtl',lang:'fa'
   });
   n.onclick=()=>{n.close();window.focus();jump={batch,profile:key};openSlip();};
  }catch{}
 }
}
function scan(){
 if(navigator.locks){navigator.locks.request('nt-warehouse-notices',scanInner).catch(()=>{});}
 else scanInner();
}
async function toggle(){
 const key=profile(); if(!key||locked())return 'در این حساب قابل فعال‌سازی نیست.';
 if(read(key)?.on){if(!put(key,{on:false}))return 'تنظیم اعلان ذخیره نشد.';badge(0);return 'اعلان خاموش شد.';}
 try{if(await Notification.requestPermission()!=='granted')return 'اجازهٔ اعلان در تنظیمات مرورگر داده نشده است.';}
 catch{return 'اعلان در این مرورگر در دسترس نیست.';}
 if(key!==profile()||locked())return 'دسترسی تغییر کرده؛ دوباره امتحان کنید.';
 if(!put(key,{on:true,known:[...pending().keys()],unread:[]}))return 'تنظیم اعلان ذخیره نشد.';
 return 'اعلان برگه‌های تازه فعال شد.';
}
function openLatest(){
 const key=profile(), last=(key&&read(key)?.unread||[]).at(-1);
 if(last){jump={batch:last,profile:key};openSlip();}
}
function markRead(id){
 const key=profile(), v=key&&read(key);
 if(!v?.on||locked())return;
 const found=[...pending()].find(([,row])=>row===id);
 if(!found)return;
 const unread=(v.unread||[]).filter(x=>x!==found[0]); if(put(key,{...v,unread}))badge(unread.length);
}
window.ntWarehouseNotice={toggle,viewState,openLatest,markRead};
window.addEventListener('ntsyncphase',()=>{if(window.ntSync?.state()?.phase==='ok')scan();});
window.addEventListener('storage',e=>{if(e.key===ROWS)scan();});
let hiddenAt=0;
function editing(){
 try{
  let el=document.activeElement;
  if(el?.tagName==='IFRAME')el=el.contentDocument?.activeElement;
  return !!el?.matches('input,textarea,select,[contenteditable=true]');
 }catch{return true}
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){hiddenAt=Date.now();return;}
 const resumed=hiddenAt&&Date.now()-hiddenAt>2000; hiddenAt=0;
 scan();
 if(jump){openSlip();return;}
 // Returning via the taskbar: only in the installed app and never interrupt a focused form field.
 if(resumed&&window.ntPwa?.standalone?.()&&!editing())openLatest();
});
setInterval(openSlip,650); // resume a clicked notice after local PIN unlock
})();
