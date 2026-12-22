function dueNow(r,day){
 const last=r.events.at(-1);
 if(!last)return r.when<=day;
 if(last.status==='تأیید')return false;
 const when=r.retry||last.next||last.due||last.at;
 return when<=day
}
function route(home){
 $('home').hidden=!home;$('visits').hidden=home;
 if(home)dashboard();
 window.scrollTo(0,0)
}
$('today').onclick=()=>route(true);$('vis').onclick=()=>route(false);
function dashboard(){
 const day=localDay();
 const box=$('home');box.replaceChildren(el('h2','امروز • '+day));
 function card(name){const c=el('section','');c.append(el('h3',name));box.append(c);return c}
 const mine=card('نوبت شما'),stop=card('توقف‌های مهم'),due=card('سرویس و بازدید');
 const report=el('details','');report.append(el('summary','گزارش پایان شیفت • مشاهده منابع'));box.append(report);
 function link(parent,label,open){
 const b=el('button',label+'  ‹');b.onclick=open;parent.append(b)
 }
 function source(title,lines){
 return ()=>{$('sourceTitle').textContent=title;$('sourceLines').textContent=lines.join('\n');$('source').showModal()}
 }
 const slips=LS('nt_lab_slips');
 for(const a of slips){
 const open=source('برگه '+a.id,[a.dev,...a.parts,a.code?'کد '+a.code:'منتظر ثبت کد']);
 if(!a.code)link(mine,'ثبت کد • برگه '+a.id+' • '+a.dev,open);
 else {const b=el('details','');b.append(el('summary','نوبت نامی • فقط مشاهده'));link(b,'منتظر حواله • '+a.id,open);mine.append(b)}
 }
 for(const x of ntStops.list('1300/01/01',day,{prog:false})){
 const label=x.dev+' • '+(!x.to?'توقف باز • از '+x.from:x.min===null?'مدت نامشخص':x.min+' دقیقه');
 const open=source('توقف شیفت',[x.day,x.dev,x.from,x.to||'پایان ثبت نشده',x.cause]);
 if(!x.to)link(stop,label,open);
 if(x.day===day||!x.to)link(report,label,open)
 }
 for(const x of svRows().filter(x=>x.cat==='due'||x.nm))link(due,x.t+' • '+x.s,source('دفترچه قرائت',[x.dev,x.s,x.m||'موعد امروز']));
 for(const x of LS('nt_prog_v1')[day]?.tasks||[])link(report,x.dev+' • '+(x.done?'انجام شد':'نتیجه ثبت نشده'),source('برنامه روزانه',[day,x.dev,x.prog,x.result||'نتیجه ثبت نشده']));
 for(const r of rows){
 const open=()=>{route(false);openPlan(r.i,r.when);$('visit-'+rows.indexOf(r)).scrollIntoView({block:'center'})};
 if(dueNow(r,day))link(due,units[r.i]+' • '+r.v+' • '+follow(r,day),open);
 const today=r.events.filter(x=>x.at===day);
 if(today.length)link(report,r.v+' • '+today.map(x=>x.status).join('، '),open)
 }
}
