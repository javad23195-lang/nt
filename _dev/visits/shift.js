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
 const link=(text,fn)=>{const b=e('button',text+'  ‹');b.onclick=fn;actions.append(b)};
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