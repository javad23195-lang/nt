(()=>{
// Keep the native notes, reminders and tools. Only the lab Today tab is scoped.
const wrap=document.querySelector('body > .wrap');
const e=(tag,t)=>{const a=document.createElement(tag);a.textContent=t;return a};
const panel=e('section','');panel.id='shiftLab';
const style=e('style',`
#shiftLab{max-width:900px;margin:auto;padding:16px;direction:rtl;color:#13354c}
#shiftLab article,#shiftLab details{padding:14px;background:white;margin:10px 0;border-radius:14px}
#shiftLab button{display:block;width:100%;text-align:right;padding:14px;border:0;border-top:1px solid #e0eaef;background:white;color:#116460;font:inherit;white-space:normal;cursor:pointer}
#shiftLab h3{margin:0 0 8px}#shiftLab summary{cursor:pointer}
body>.wrap{display:none!important}
`);
document.head.append(style);
const actions=e('article','');
panel.append(e('b','امروز • '+parent.labDay),actions);
document.body.prepend(panel);
function keep(label,items){
 const d=e('details','');d.append(e('summary',label));
 for(const item of items)if(item)d.append(item);
 panel.append(d);return d
}
const personal=keep('برنامه شخصی و یادآورها',[document.getElementById('fixed')?.closest('.card'),wrap.querySelector('.cal'),wrap.querySelector('.day')]);
keep('ابزارهای موجود',[...'rpCard qrCard bkCard'.split(' ').map(id=>document.getElementById(id))]);
function draw(){
 const root=parent,go=root.labGo,day=root.labDay;
 const read=(k,f)=>JSON.parse(localStorage.getItem(k)||'null')||f;
 actions.replaceChildren(e('h3','نوبت شما'));
 const link=(text,fn,target=actions)=>{const b=e('button',text+'  ‹');b.onclick=fn;target.append(b);return b};
 let review=panel.querySelector('#checkStatus');
 if(review)review.remove();
 // Only synthetic fixtures label an owner. Never infer ownership from the author.
 const route=(record,kind,id,label,open)=>{
  const owner=record.labOwner;
  if(owner&&owner!=='net')return;
  if(!owner&&!review?.isConnected){
   review=e('article','');review.id='checkStatus';
   review.append(e('h3','بررسی وضعیت • مسئول نامشخص'));actions.after(review)
  }
  const b=link(label,open,owner?actions:review);
  b.dataset.source=kind;b.dataset.ref=id
 };
 const allowed=dev=>dev&&(!root.ntDept||root.ntDept.mine(dev));
 const inScope=tab=>!root.ntSync||root.ntSync.canSee(tab);
 if(inScope('توقف شیفت'))for(const [key,r] of Object.entries(read('nt_tavaqof_v1',{}))){
  const [date,shift]=key.split('|');
  if(date>day||!['صبح','عصر','شب'].includes(shift))continue;
  for(const x of r.stops||[]){
   if(!x.id||!allowed(x.dev)||x.to||x.done||root.ntStops.clsOf(x.cause)!=='em')continue;
   route(x,'stop',x.id,'پیگیری توقف باز • '+x.dev+' • '+x.cause+' • '+date+' '+(x.from||''),()=>go('توقف شیفت',w=>w.labStop?.(key,x.id)))
  }
 }
 if(inScope('ثبت مشکلات'))for(const x of read('nt_moshkel_v1',{}).rows||[]){
  if(!allowed(x.dev)||x.state==='بسته'||!['بحرانی','بالا'].includes(x.sev))continue;
  if(x.y&&x.m&&x.d&&[x.y,String(x.m).padStart(2,'0'),String(x.d).padStart(2,'0')].join('/')>day)continue;
  const key=x.caseRef||JSON.stringify([x.dev,x.y,x.m,x.d,x.sys,x.desc]);
  route(x,'issue',key,'بررسی خرابی • '+x.dev+' • '+x.sev+' • '+x.desc,()=>{
   root.ntIssueJump={dev:x.dev,key,at:Date.now()};go('ثبت مشکلات')
  })
 }
 if(inScope('دفترچه قرائت')){
  const readings=read('nt_daftar_v1',[]).filter(r=>r.date<=day);
  for(const v of root.ntSvc.all(read('nt_svc_v1',[]),readings,day)){
   const x=v.it;
   if(!x.id||!allowed(x.dev)||x.done||x.ld>day||x.ti>day)continue;
   const late=v.st==='r';
   if(!late&&v.days!==0&&v.rem!==0)continue;
   const action=v.tonly?'بازرسی':'پیگیری';
   route(x,'service',x.id,action+(late?' سرویس عقب‌افتاده':' سرویس سررسید')+' • '+x.dev+' • '+x.name,()=>go('دفترچه قرائت',w=>{
    const d=w.document,q=d.getElementById('q');
    if(!q)return false;
    if(q.value){q.value='';q.dispatchEvent(new w.Event('input',{bubbles:true}))}
    const node=[...d.querySelectorAll('#list .sr[data-id]')].find(a=>a.dataset.id===String(x.id));
    if(!node)return false;
    if(node.closest('.dzh'))d.querySelector('.dzc[data-f="all"]')?.click();
    const more=node.closest('details');if(more)more.open=true;
    if(!node.getClientRects().length)return false;
    node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:'center'});
    node.animate([{outline:'3px solid orange'},{outline:'3px solid transparent'}],2000);return true
   }))
  }
 }
 const list=read('nt_anbar_out_v1',{}).rows||[];
 for(const g of root.labQueue(list,'net',()=>true,'').filter(x=>x.stage==='net')){
  const a=list.find(r=>r.id===g.ids[0]);
  link('ثبت کد • '+a.dev+' • '+g.ids.length+' قلم',()=>go('انبار',w=>w.whAlertFocus?.('net',g.ids)))
 }
 for(const r of root.labVisits)if(r.due)link(r.v+' • '+r.action,()=>go('بازدید پیمانکاران',w=>w.labOpen?.(r.id)));
 for(const t of read('nt_prog_v1',{})[day]?.tasks||[]){
  if(t.id!=null&&!t.done&&!String(t.sta||'').trim())link('بررسی نتیجه • '+t.dev+' • '+t.prog,()=>go('برنامه روزانه',w=>{
   if(!w.beginEdit)return false;
   const field=w.document.getElementById('fDate');
   if(field&&field.value.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c))===day)w.beginEdit(t.id);
   else if(field){field.focus();field.scrollIntoView()}
   return true
  }))
 }
 if(typeof atRows==='function')for(const x of atRows().filter(x=>x.cat==='ets')){
  link(x.t,()=>go(x.go,w=>{const b=w.document.querySelector('.seg [data-p="review"]');if(!b)return false;b.click();return true}))
 }
 const pending=read('nt_today_todo_v1',[]).filter(t=>!t.done&&t.date&&t.date<=day);
 if(pending.length)link('یادداشت‌های سررسیدشده • '+pending.length,()=>{personal.open=true;document.getElementById('tList').scrollIntoView()});
 if(actions.children.length===1)actions.append(e('p','در ثبت‌های قابل مشاهده موردی برای اقدام پیدا نشد.'));
}
window.refreshLab=draw;
new MutationObserver(draw).observe(document.getElementById('tList'),{childList:true});
draw();
})();