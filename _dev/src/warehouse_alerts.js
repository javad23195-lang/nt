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
  if(stage==='wh'&&r.slipSendFrom&&r.slipSendFrom!==window.ntSync?.cfg?.uid)continue;
  if(!stage||(role==='net')!==(stage==='net')||(stage==='back'&&name&&r.by!==name))continue;
  const key=JSON.stringify([stage,r.batch||r.id,r.dev,r.date,!!r.svc]);
  if(!groups.has(key))groups.set(key,{key,stage,date:String(r.date||''),ids:[],revision:[]});
  const group=groups.get(key);
  // Preserve the main client's notification identity for pre-upgrade rows.
  const revision=[r.id,doc,r.back?.t||'',r.alertRevision||''];
  const send=stage==='net'?r.slipSend:r.codeSend;
  if(send)revision.push(send);
  group.ids.push(r.id);group.revision.push(JSON.stringify(revision));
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
 if(typeof document!=='undefined')document.getElementById?.('unitPrefs')?.close();
 const i=DOCS.findIndex(d=>d.name==='انبار');window.show(i);
 let tries=0;
 const timer=setInterval(()=>{
  if(context()?.key!==c.key||++tries>20){clearInterval(timer);return}
  const frame=document.querySelectorAll('iframe')[i]?.contentWindow;
  if(frame?.whAlertFocus?.(g.stage,g.ids))clearInterval(timer);
 },250);
}
const defaults={sound:true,net:true,wh:true,back:true,minutes:1440};
function prefs(c){
 try{return {...defaults,...JSON.parse(localStorage.getItem('prefs:'+c.key))}}catch{return {...defaults}}
}
function historyFor(c){
 try{const h=JSON.parse(localStorage.getItem('events:'+c.key));return Array.isArray(h)?h:[]}catch{return []}
}
function notify(c,g,title,body,previewOnly=false){
 const at=Date.now(),id=at+'-'+Math.random();
 function record(result){
  try{
   const h=historyFor(c),entry=h.find(x=>x.id===id);
   if(entry)entry.result=result;
   else h.unshift({at,id,title,result});
   localStorage.setItem('events:'+c.key,JSON.stringify(h.slice(0,20)));
  }catch{}
 }
 record('درخواست ارسال شد');
 try{
  const n=new Notification(title,{body,silent:!prefs(c).sound,tag:previewOnly?'wh-preview':c.key+g.key});
  n.onshow=()=>record('گزارش نمایش از مرورگر');
  n.onerror=()=>record('خطای مرورگر');
  n.onclick=()=>{record('کلیک شد');n.close();if(g)openGroup(c,g.key)};
 }catch(e){record('خطای ساخت اعلان');if(previewOnly)throw e}
}
// Each leg has a new immutable dispatch id. Only a confirmed import can acknowledge it.
const receiptKey='nt_wh_receipts_v1';
function sameDelivery(a,b,leg){
 return !!a&&!!b&&a.id===b.id&&a.batch===b.batch&&a[leg]===b[leg]&&
   a[leg+'From']===b[leg+'From']&&a.dev===b.dev&&a.date===b.date&&a.item===b.item&&
   String(a.qty)===String(b.qty)&&
   String(a.code??'')===String(b.code??'')&&String(a.u??'')===String(b.u??'')&&(leg!=='codeSend'||(a.doc&&a.doc===b.doc));
}
function deliveryState(){
 const c=context(),sync=window.ntSync;
 if(!c||!sync.baseGet)return [];
 const uid=sync.cfg.uid,base=sync.baseGet()||{};
 const local=JSON.parse(localStorage.getItem(storeKey)||'{}').rows||[];
 const remote=new Map((JSON.parse(base[storeKey]||'{}').rows||[]).map(x=>[x.id,x]));
 const confirmed=JSON.parse(base[receiptKey]||'{}'),acks=JSON.parse(localStorage.getItem(receiptKey)||'{}');
 const groups=new Map();let changed=false;
 for(const row of local){
  if(!row.batch||row.rep||row.back||row.doc&&row.voucherDoc===row.doc||window.ntDept&&!ntDept.mine(row.dev))continue;
  const leg=row.doc?'codeSend':'slipSend',token=row[leg],from=row[leg+'From'];
  if(!token||!from)continue;
  const imported=sameDelivery(row,remote.get(row.id),leg);
  const key=[leg,token,row.id,from].map(encodeURIComponent).join(':');
  const recipient=leg==='codeSend'?'wh':'net';
  if(c.role===recipient){
   if(imported&&from!==uid&&(!row.doc||!row.slipSendFrom||row.slipSendFrom===uid)&&!acks[key]){
    acks[key]=uid;changed=true;
   }
   continue;
  }
  if(from!==uid)continue;
  const rank=!imported?0:confirmed[key]&&confirmed[key]!==uid&&(!row.doc||!row.slipSendFrom||confirmed[key]===row.slipSendFrom)?2:1;
  const g=groups.get(token)||{label:row.dev+' · '+row.batch,rank:2};
  g.rank=Math.min(g.rank,rank);groups.set(token,g);
 }
 if(changed){
  localStorage.setItem(receiptKey,JSON.stringify(acks));
  sync.touch([receiptKey]);
 }
 return [...groups.values()];
}
function updateDelivery(){
 try{
  const states=deliveryState();
  if(typeof document==='undefined')return;
  const i=DOCS.findIndex(d=>d.name==='انبار');
  const doc=document.querySelectorAll('iframe')[i]?.contentDocument;
  const pane=doc?.getElementById('pOut');
  if(!pane)return;
  let bar=doc.getElementById('whDelivery');
  if(!states.length){bar?.remove();return}
  if(!bar){
   bar=doc.createElement('div');bar.id='whDelivery';bar.setAttribute('role','status');
   bar.style.cssText='white-space:pre-line;padding:10px;margin:6px 0;border-radius:10px;font-size:14px;overflow-wrap:anywhere';
   pane.prepend(bar);
  }
  const pending=states.filter(x=>x.rank<2);
  const visible=pending.length?pending:states.slice(-1);
  const message=visible.map(x=>x.label+' — '+['روی این دستگاه ذخیره شد؛ هنوز به طرف مقابل نرسیده','ارسال شد، در انتظار تأیید دریافت','به دستگاه طرف مقابل رسید'][x.rank]).join('\n');
  if(bar.textContent!==message){
   bar.textContent=message;bar.style.background=pending.length?'#fff1ce':'#dff4ed';bar.style.color=pending.length?'#754500':'#08584d';
  }
 }catch(e){console.warn('warehouse receipt unavailable',e.name)}
}
window.addEventListener('ntsyncphase',()=>{if(window.ntSync?.state?.().phase==='ok')updateDelivery()});
window.addEventListener('storage',e=>{if(e.key===storeKey||e.key===receiptKey)updateDelivery()});
setInterval(updateDelivery,3000);
function check(){
 const c=context();if(!c||window.Notification?.permission!=='granted')return;
 const run=()=>{
  if(context()?.key!==c.key)return;
  const s=state(c);if(!s)return;
  const p=prefs(c),groups=list(c),now=stamps(groups),today=day(),time=Date.now();
  const active=groups.filter(g=>p[g.stage]);
  const fresh=active.filter(g=>now[g.key].some(token=>!s.seen[g.key]?.includes(token)));
  const due=p.minutes===1440?s.day!==today:p.minutes>0&&time-s.last>=p.minutes*60000;
  if(fresh.length){
   for(const g of fresh)notify(c,g,titles[g.stage],'برای مشاهده برگه کلیک کنید');
  }else if(due&&active.length){
   notify(c,active[0],'کارهای باز انبار',active.length.toLocaleString('fa')+' برگه در صف اقدام شما');
  }
  if(!s.last||fresh.length||due||s.day!==today||JSON.stringify(s.seen)!==JSON.stringify(now))
   localStorage.setItem(c.key,JSON.stringify({day:today,seen:now,last:!s.last||fresh.length||due?time:s.last}));
 };
 if(navigator.locks)navigator.locks.request(c.key,{ifAvailable:true},lock=>{if(lock)run()}).catch(()=>{});
 else run();
}
window.addEventListener('ntsyncphase',()=>{if(window.ntSync?.state?.().phase==='ok')check()});
function preview(c,title){
 const groups=list(c);
 try{
  notify(c,groups[0],title,groups.length?'برای باز کردن اولین برگه در نوبت کلیک کنید':'برگه‌ای در نوبت شما نیست.',true);
  return 'درخواست اعلان به مرورگر ارسال شد. اگر نمایان نشد، اعلان مرورگر در ویندوز و حالت «مزاحم نشوید» را بررسی کنید.';
 }catch(e){return 'مرورگر نتوانست اعلان بسازد. مجوز اعلان سایت را بررسی کنید.'}
}
window.whAlerts={
 updateDelivery,
 codeReceived(row,remote,receipts){
  if(!row.codeSend||!row.codeSendFrom||!sameDelivery(row,remote,'codeSend'))return false;
  const key=['codeSend',row.codeSend,row.id,row.codeSendFrom].map(encodeURIComponent).join(':');
  const receiver=receipts[key];
  return !!receiver&&receiver!==row.codeSendFrom&&(!row.slipSendFrom||row.slipSendFrom===receiver);
 },
 settings(role){
  const c=context();if(!c||c.role!==role)return null;
  return {prefs:prefs(c),history:historyFor(c),count:list(c).length,active:!!state(c)};
 },
 change(role,k,v){
  const c=context();if(!c||c.role!==role)return;
  if(k==='minutes'){if(![0,30,60,120,240,1440].includes(v))return}
  else if(typeof v!=='boolean'||!['sound',...(role==='wh'?['wh','back']:['net'])].includes(k))return;
  localStorage.setItem('prefs:'+c.key,JSON.stringify({...prefs(c),[k]:v}));
  const s=state(c);if(s&&k==='minutes')localStorage.setItem(c.key,JSON.stringify({...s,last:Date.now(),day:day()}));
 },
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
  if(state(c)){
   if(confirm('اعلان انبار روی این سیستم خاموش شود؟'))localStorage.removeItem(c.key);
   return;
  }
  if(!window.Notification){alert('این مرورگر از اعلان ویندوز پشتیبانی نمی‌کند.');return}
  if(await Notification.requestPermission()!=='granted'){alert('برای دریافت اعلان، دسترسی اعلان این سایت را در تنظیمات مرورگر فعال کنید.');return}
  if(context()?.key!==c.key)return;
  const groups=list(c);localStorage.setItem(c.key,JSON.stringify({day:day(),last:Date.now(),seen:stamps(groups)}));
  return preview(c,'اعلان انبار فعال شد');
 }
};
setInterval(check,6000);window.addEventListener('storage',check);window.addEventListener('focus',check);
})();