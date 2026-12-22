(()=>{
const panel=document.createElement('section');
panel.id='shiftLab';
panel.style.cssText='max-width:980px;margin:10px auto;padding:10px;direction:rtl;color:#13354c;background:#f4f8fa;border-radius:16px';
document.body.prepend(panel);
const css=document.createElement('style');css.textContent='#shiftLab article,#shiftLab details{padding:10px;background:white;margin:8px 0;border-radius:14px}#shiftLab h3{margin:0 0 5px}#shiftLab button{display:block;width:100%;text-align:right;padding:10px;border:none;border-top:1px solid #e0eaef;background:white;color:#116460;font:inherit;white-space:normal;cursor:pointer}';panel.append(css);
const draw=()=>{
 const root=parent,go=root.labGo,day=root.labDay;
 const read=(k,f)=>JSON.parse(localStorage.getItem(k)||'null')||f;
 const e=(tag,t)=>{const a=document.createElement(tag);a.textContent=t;return a};
 const keep=panel.querySelector('#shiftReport')?.open;
 panel.replaceChildren(css,e('b','نت • شیفت آزمایشی '+day));
 function card(t){const c=e('article','');c.append(e('h3',t));panel.append(c);return c}
 const mine=card('نوبت شما'),stops=card('توقف‌های مهم'),due=card('سرویس و بازدید');
 const report=e('details','');report.id='shiftReport';report.open=keep;report.append(e('summary','گزارش پایان شیفت • مشاهده ثبت‌ها'));panel.append(report);
 const link=(p,t,fn)=>{const b=e('button',t+'  ‹');b.onclick=fn;p.append(b)};
 const list=read('nt_anbar_out_v1',{}).rows||[];
 const other=e('details','');other.append(e('summary','نوبت نامی • فقط مشاهده'));
 for(const stage of ['net','wh']){
 const groups=root.labQueue(list,stage,()=>true,'');
 for(const g of groups.filter(x=>x.stage===stage)){
 const a=list.find(r=>r.id===g.ids[0]);
 if(stage==='wh'){other.append(e('div',a.dev+' • منتظر حواله • '+a.doc));continue}
 link(mine,'ثبت کد • '+a.dev+' • '+g.ids.length+' قلم',()=>go('انبار',w=>w.whAlertFocus?.('net',g.ids)))
 }}
 if(other.childElementCount>1)mine.append(other);
 for(const [key,r] of Object.entries(read('nt_tavaqof_v1',{})))for(const x of r.stops||[]){
 const open=()=>go('توقف شیفت',w=>w.labStop?.(key,x.id));
 const label=x.dev+' • '+(!x.to?'توقف باز از '+x.from:x.from+' تا '+x.to);
 if(!x.to)link(stops,label,open);
 if(key.startsWith(day+'|'))link(report,label,open)
 }
 for(const v of root.ntSvc.all(read('nt_svc_v1',[]),read('nt_daftar_v1',[]),day)){
 if(v.st==='r'||v.days===0||v.rem===0)link(due,v.it.dev+' • '+v.it.name,()=>go('دفترچه قرائت',w=>{const c=[...w.document.querySelectorAll('#list .dev')].find(x=>x.textContent.includes(v.it.dev));if(!c)return false;c.scrollIntoView({block:'center'});c.style.outline='2px solid teal';return true}))
 }
 for(const r of root.labVisits){
 const open=()=>go('بازدید پیمانکاران',w=>w.labOpen?.(r.id));
 if(r.due)link(due,r.v+' • '+r.action,open);
 if(r.today)link(report,r.v+' • '+r.today,open)
 }
 for(const t of read('nt_prog_v1',{})[day]?.tasks||[]){
 link(report,t.dev+' • '+t.prog+' • '+(t.done?'انجام شد':'نتیجه ثبت نشده'),()=>go('برنامه روزانه',w=>{if(!w.beginEdit)return false;w.beginEdit(t.id);return true}))
 }
};
window.refreshLab=draw;draw();
})();