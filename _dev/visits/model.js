const units=['اداری','استخراج','تولید','ایمنی','استخراج'];
const types=['مینی‌بوس و سواری','کامیون','کامیون','جرثقیل','لودر'];
const headers=['تاریخ بازدید اول','روز','ماه','نام پیمانکار','نوع دستگاه','شرح خرابی','تاریخ بازدید دوم(تایید واحد نت)','تاییدیه واحد نت','تاریخ تعیین شده برای تعمیر'];
const title=i=>'بازدید ماهانه ماشین آلات پیمانکار واحد '+units[i];
function ensure(ok,msg){if(!ok)throw Error(msg)}
function date(s){
 s=s.replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
 ensure(/^14\d\d\/\d\d\/\d\d$/.test(s),'تاریخ شمسی مانند 1405/09/13 وارد شود');
 const [y,m,d]=s.split('/').map(Number);
 const fmt=new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'});
 for(let k=19;k<=22;k++){
 const t=new Date(Date.UTC(y+621,2,k+30*(m-1)+Math.min(6,m-1)+d-1));
 if(fmt.format(t)===s)return {s,day:t.toLocaleDateString('fa-IR',{weekday:'long',timeZone:'UTC'}),month:t.toLocaleDateString('fa-IR',{month:'long',timeZone:'UTC'})}
 }
 throw Error('تاریخ نامعتبر است')
}
function plan(rows,i,s,v,p){
 const when=date(s).s;
 ensure(units[i]&&v&&p,'شناسه دستگاه و پیمانکار لازم است');
 ensure(!rows.some(r=>r.i===i&&r.when===when&&r.v===v&&r.p===p),'این دستگاه قبلاً در برنامه است');
 return [...rows,{i,when,v,p,events:[]}]
}
function record(r,s,status,note,due,next=''){
 const last=r.events.at(-1),at=date(s).s;
 ensure(!last||last.status!=='تأیید','بازدید بسته شده است');
 ensure(!last||at>=last.at,'تاریخ پیش از بازدید قبلی است');
 ensure(['نقص','تأیید','عدم حضور','عدم همکاری','خارج از سرویس'].includes(status),'نتیجه نامعتبر');
 if(status==='نقص')ensure(note&&date(due).s>=at,'شرح نقص و موعد معتبر لازم است');
 if(next&&status!=='تأیید')ensure(date(next).s>=at,'موعد بازدید مجدد پیش از ثبت جاری است');
 const item={at,status,note,next:next&&status!=='تأیید'?date(next).s:'',due:status==='نقص'?date(due).s:''};
 return {...r,retry:'',events:[...r.events,item]}
}
function line(r){
 const a=r.events,last=a.at(-1),first=a[0],t=first?date(first.at):{s:'',day:'',month:''};
 return [t.s,t.day,t.month,r.p,r.v,(first?'':'نتیجه ثبت نشده')+a.map((e,k)=>(k?e.at+' • ':'')+e.status+(e.next?' • بازدید بعدی '+e.next:'')+(e.note?' — '+e.note:'')).join('\n')+(r.retry?'\nموعد جدید '+r.retry:''),last?.status==='تأیید'?last.at:'',!last?'':last.status==='تأیید'?'مورد تأیید':last.status==='نقص'?'مورد تأیید نمی‌باشد':'بررسی نشده',a.filter(e=>e.due).at(-1)?.due||'']
}
function mail(i,s,list,result){
 const intro='همکار محترم واحد '+units[i]+'\nبا سلام\n';
 return intro+(result?'نتیجه بازدید '+types[i]+' در برنامه '+s+'\n'+list.map(r=>r.v+' — '+(follow(r,localDay())||r.events.at(-1)?.status||'نتیجه ثبت نشده')).join('\n'):'لطفاً برای بازدید '+types[i]+' پیمانکار در تاریخ '+s+' با واحد نت همکاری فرمایید.')+'\nبا تشکر، واحد نگهداری و تعمیرات'
}
function follow(r,today){
 const e=r.events.at(-1);
 if(!e)return r.when<=today?'بدون نتیجه • ثبت نتیجه '+r.when:'';
 if(e.status==='تأیید')return '';
 const action={'نقص':'پیگیری تعمیر','عدم حضور':'هماهنگی حضور','عدم همکاری':'پیگیری با مسئول واحد','خارج از سرویس':'استعلام بازگشت به سرویس'}[e.status];
 const repair=r.events.filter(x=>x.due).at(-1)?.due;
 return [e.status,action,repair?'مهلت تعمیر '+repair:'',(r.retry||e.next)?'بازدید مجدد '+(r.retry||e.next):'تعیین بازدید بعدی'].filter(Boolean).join(' • ')
}
function localDay(){return new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
