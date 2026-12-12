/* Desktop notifications while the NT window is open. */
(()=>{
'use strict';
const storeKey='nt_anbar_out_v1';
const titles={net:'منتظر ثبت در سندپرداز',wh:'آماده صدور حواله',back:'برگشت برای اصلاح'};
function queue(rows,role,mine,name){
 const groups=new Map();
 for(const r of rows){
  if(!r?.id||!mine(r.dev)||r.rep)continue;
  const doc=String(r.doc||'').trim();
  const stage=r.back?'back':doc&&r.batch&&doc!==String(r.voucherDoc||'')?'wh':!doc&&!(r.svc&&!r.batch)?'net':'';
  if(!stage||(role==='net')!==(stage==='net')||(stage==='back'&&name&&r.by!==name))continue;
  const key=JSON.stringify([stage,r.batch||r.id,r.dev,r.date,!!r.svc]);
  if(!groups.has(key))groups.set(key,{key,stage,date:String(r.date||''),ids:[],revision:[]});
  const group=groups.get(key);
  group.ids.push(r.id);group.revision.push(JSON.stringify([r.id,doc,r.back?.t||'',r.alertRevision||'']));
 }
 return [...groups.values()].sort((a,b)=>a.date.localeCompare(b.date));
}
function context(){
 const sync=window.ntSync;
 if(!sync||window.ntLocked||sync.pinLocked||!sync.canWriteTab('انبار')||sync.myDevs()||!sync.cfg?.uid)return null;
 const secs=sync.mySecs();if(secs.length&&!secs.includes('anbar')&&!secs.includes('pm'))return null;
 const role=secs.includes('anbar')&&!secs.includes('pm')?'wh':secs.includes('pm')&&!secs.includes('anbar')?'net':window.ntWs?.cur==='wh'?'wh':window.ntWs?.cur==='nt'?'net':null;
 if(!role)return null;
 return {role,key:'whAlert2:'+JSON.stringify([sync.cfg.d,sync.cfg.uid,role]),name:sync.myName()};
}
function list(c){
 const raw=JSON.parse(localStorage.getItem(storeKey)||'{"rows":[]}');
 return queue(raw.rows,c.role,d=>!window.ntDept||ntDept.mine(d),c.name);
}
function state(c){return JSON.parse(localStorage.getItem(c.key)||'null')}
function stamps(groups){return Object.fromEntries(groups.map(g=>[g.key,g.revision.sort()]))}
const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran'}).format(new Date());
function openGroup(c,key){
 if(context()?.key!==c.key)return;
 const g=list(c).find(x=>x.key===key);
 if(!g){alert('این برگه دیگر در صف اقدام شما نیست.');return}
 window.focus();
 const i=DOCS.findIndex(d=>d.name==='انبار');window.show(i);
 let tries=0;
 const timer=setInterval(()=>{
  if(context()?.key!==c.key||++tries>20){clearInterval(timer);return}
  const frame=document.querySelectorAll('iframe')[i]?.contentWindow;
  if(frame?.whAlertFocus?.(g.stage,g.ids))clearInterval(timer);
 },250);
}
const reports=new Map();
function report(c,title,message){
 reports.set(c.key,new Date().toLocaleTimeString('fa-IR')+' · '+title+' · '+message);
}
function notify(c,g,title,body,previewOnly=false){
 const failed='مرورگر خطای اعلان داد. مجوز سایت و تنظیمات اعلان سیستم را بررسی کنید.';
 let n;
 try{n=new Notification(title,{body,tag:previewOnly?'wh-preview':c.key+g.key})}
 catch(e){report(c,title,failed);throw e}
 report(c,title,'درخواست ارسال شد. هنوز پاسخی از مرورگر نرسیده است.');
 n.onshow=()=>report(c,title,'مرورگر نمایش را گزارش کرد. اگر اعلان را ندیدید، بنرهای مرورگر و حالت مزاحم نشوید را در ویندوز بررسی کنید.');
 n.onerror=()=>report(c,title,failed);
 if(g)n.onclick=()=>{n.close();openGroup(c,g.key)};
}
function check(){
 const c=context();if(!c||window.Notification?.permission!=='granted')return;
 const run=()=>{
  if(context()?.key!==c.key)return;
  const s=state(c);if(!s)return;
  const groups=list(c),now=stamps(groups),today=day();
  const fresh=groups.filter(g=>now[g.key].some(token=>!s.seen[g.key]?.includes(token)));
  if(fresh.length){
   for(const g of fresh)notify(c,g,titles[g.stage],'برای مشاهده برگه کلیک کنید');
  }else if(s.day!==today&&groups.length){
   notify(c,groups[0],'کارهای باز انبار',groups.length.toLocaleString('fa')+' برگه در صف اقدام شما');
  }
  if(s.day!==today||JSON.stringify(s.seen)!==JSON.stringify(now))localStorage.setItem(c.key,JSON.stringify({day:today,seen:now}));
 };
 if(navigator.locks)navigator.locks.request(c.key,{ifAvailable:true},lock=>{if(lock)run()}).catch(()=>{});
 else run();
}
function preview(c,title){
 const groups=list(c);
 try{
  notify(c,groups[0],title,groups.length?'برای باز کردن اولین برگه در نوبت کلیک کنید':'برگه‌ای در نوبت شما نیست.',true);
  return reports.get(c.key);
 }catch(e){return 'مرورگر نتوانست اعلان بسازد. مجوز اعلان سایت را بررسی کنید.'}
}
window.addEventListener('ntsyncphase',()=>{
 if(window.ntSync?.state?.().phase==='ok')check();
});
window.whAlerts={
 status(){const c=context();return c&&this.enabled()?reports.get(c.key)||'':''},
 enabled(){const c=context();return !!(c&&state(c)&&window.Notification?.permission==='granted')},
 test(){
  const c=context();
  if(!c||!this.enabled())return 'ابتدا اعلان را روی همین سیستم فعال کنید.';
  return preview(c,'آزمون اعلان انبار');
 },
 label(){
  const c=context();if(!c)return '';
  const groups=list(c);return (this.enabled()?'اعلان فعال':window.Notification?.permission==='denied'?'اعلان در مرورگر مسدود است':'فعال‌سازی اعلان')+' · '+groups.length.toLocaleString('fa')+' برگه در نوبت من';
 },
 async toggle(){
  const c=context();if(!c)return;
  if(state(c)&&window.Notification?.permission==='granted'){
   if(confirm('اعلان انبار روی این سیستم خاموش شود؟')){localStorage.removeItem(c.key);reports.delete(c.key)};
   return;
  }
  if(!window.Notification){alert('این مرورگر از اعلان ویندوز پشتیبانی نمی‌کند.');return}
  if(await Notification.requestPermission()!=='granted'){alert('برای دریافت اعلان، دسترسی اعلان این سایت را در تنظیمات مرورگر فعال کنید.');return}
  if(context()?.key!==c.key)return;
  const groups=list(c);localStorage.setItem(c.key,JSON.stringify({day:day(),seen:stamps(groups)}));
  return preview(c,'اعلان انبار فعال شد');
 }
};
setInterval(check,6000);window.addEventListener('storage',check);window.addEventListener('focus',check);
})();