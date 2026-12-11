/* ============ گزارش اکسل (چند برگه) ============
   از زبانه «امروز» باز می‌شود (پیام {nt:'report'}). کتابخانه SheetJS فقط هنگام ساخت فایل بارگذاری می‌شود. */
(function(){
'use strict';
const LIB_LOCAL='lib/xlsx.mini.min.js', LIB_CDN='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.mini.min.js';
const MONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
/* گروه علت‌های توقف — همان فهرست فرم «توقف شیفت» */
const $=id=>document.getElementById(id);
const fa=n=>String(n==null?'':n).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);   // رقم فارسی + امن برای HTML
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const latin=s=>String(s==null?'':s).replace(/[۰-۹]/g,d=>'0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]).replace(/[٠-٩]/g,d=>'0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)]);
function LS(k){ try{ return JSON.parse(localStorage.getItem(k)||'null'); }catch(e){ return null; } }
const rowsOf=k=>{ const o=LS(k); return o && Array.isArray(o.rows) ? o.rows : (Array.isArray(o)?o:[]); };
/** تاریخ شمسی به شکل 1405/07/16، یا '' */
function nd(s){
  const m=/^(1[34]\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/.exec(latin(s).trim());
  return m?`${m[1]}/${p2(+m[2])}/${p2(+m[3])}`:'';
}
function rowDate(r){
  if(!r) return '';
  if(r.y && r.m && r.d) return nd(`${r.y}/${r.m}/${r.d}`);
  return nd(r.date||r.reg||r.open||r.done||'');
}
function today(){
  try{ const p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
       const g=t=>p.find(x=>x.type===t).value; return `${g('year')}/${g('month')}/${g('day')}`; }catch(e){ return ''; }
}
const mins=t=>{ const m=/^(\d{1,2}):(\d{2})$/.exec(t||''); return m?(+m[1])*60+(+m[2]):null; };
const dur=(a,b)=>{ const x=mins(a), y=mins(b); return (x===null||y===null)?null:(y-x+1440)%1440; };
const hm=m=>Math.floor(m/60)+':'+p2(m%60);
const hrs=m=>Math.round(m/60*100)/100;
const num=v=>{ const s=latin(v).replace(/,/g,'').trim(); return s!=='' && !isNaN(+s) ? +s : (v==null?'':v); };
const canSee=name=>{ try{ return window.ntSync && ntSync.canSee ? ntSync.canSee(name) : true; }catch(e){ return true; } };

/* ---------- کد کالا: همان ترتیب زبانه «انبار» ----------
   کاتالوگ انبار در فهرست‌های رمزدار است (nt_lists_v1، add_lists.py)؛ اگر نبود، از const DATA فرم انبار در DOCS. */
const norm=s=>latin(s||'').replace(/[ىي]/g,'ی').replace(/ك/g,'ک').replace(/‌/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
let CAT=null;
function catalog(){
  if(CAT) return CAT;
  CAT=new Map();
  try{ const L=JSON.parse(localStorage.getItem('nt_lists_v1')||'null'), it=L&&L.docs&&L.docs['انبار']&&L.docs['انبار'].items;
    if(Array.isArray(it)) it.forEach(o=>{ const k=norm(o&&o.d); if(k && o.c!=null && o.c!=='' && !CAT.has(k)) CAT.set(k,String(o.c)); }); }catch(e){}
  try{
    const doc=(typeof DOCS!=='undefined'?DOCS:[]).find(x=>x && x.name==='انبار');
    if(doc && !CAT.size){
      const bin=atob(doc.b64), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
      const html=new TextDecoder('utf-8').decode(u);
      const m=/const DATA\s*=\s*(\{.*?\});\s*\n/.exec(html);
      if(m) (JSON.parse(m[1]).items||[]).forEach(o=>{ const k=norm(o.d); if(k && o.c!=null && o.c!=='' && !CAT.has(k)) CAT.set(k,String(o.c)); });
    }
  }catch(e){}
  /* کدهای تازه «درخواست خرید» */
  try{ (LS('nt_kharid_cat_v1')||[]).forEach(o=>{ const k=o&&norm(o.d); if(k && o.c!=null && o.c!=='' && !CAT.has(k)) CAT.set(k,String(o.c)); }); }catch(e){}
  return CAT;
}
/* کد قدیمی → کد جدید (همان فهرست زبانه انبار) */
const MOVED={'40240034':'966651','40370067':'967281'};
function codeOf(r){
  const c=catalog().get(norm(r.item)); if(c) return MOVED[c]||c;
  const own=String(r.code||'').trim(); if(own) return own;
  const mem=(LS('nt_anbar_codes_v1')||{})[norm(r.item)];
  return mem && mem.c ? String(mem.c) : '';
}

/* ---------- جمع‌آوری ردیف‌ها در بازه ---------- */
function collect(from,to){
  CAT=null;   // کدهای «درخواست خرید» شاید تازه شده باشند
  const In=d=>d && d>=from && d<=to;
  const R={};
  /* توقف‌ها: قاعده مشترک stops.js (دستگاه‌های تولید از فرم توقف، بقیه از برنامه روزانه) */
  R.stops=window.ntStops.period(from,to,{shift:canSee('توقف شیفت'),prog:canSee('برنامه روزانه')}).rows;
  /* قرائت */
  const daf=(LS('nt_daftar_v1')||[]).filter(x=>x && x.dev).map(x=>Object.assign({},x,{date:nd(x.date)})).filter(x=>x.date);
  R.read=daf.filter(x=>In(x.date)).sort((a,b)=>a.date.localeCompare(b.date)||String(a.dev).localeCompare(String(b.dev),'fa'));
  R.allRead=daf;
  /* بقیه بخش‌ها */
  const pick=(k)=>rowsOf(k).map(r=>({d:rowDate(r),r})).filter(x=>In(x.d)).sort((a,b)=>a.d.localeCompare(b.d));
  R.out=pick('nt_anbar_out_v1'); R.inn=pick('nt_anbar_in_v1'); R.buy=pick('nt_kharid9_v1');
  R.svc=pick('nt_khadamat_v1'); R.prob=pick('nt_moshkel_v1');
  return R;
}
/* هر بخش: کدام زبانه، چه نامی */
const PARTS=[
  {k:'stops',tab:['توقف شیفت','برنامه روزانه'],label:'توقف‌ها (خلاصه و لیست)'},
  {k:'read',tab:'دفترچه قرائت',label:'قرائت و کارکرد دستگاه‌ها'},
  {k:'out',tab:'انبار',label:'خروج انبار'},
  {k:'inn',tab:'انبار',label:'ورود انبار'},
  {k:'buy',tab:'درخواست خرید',label:'درخواست خرید'},
  {k:'svc',tab:'خدمات',label:'خدمات'},
  {k:'prob',tab:'ثبت مشکلات',label:'مشکلات'}
];

/* ---------- ساخت برگه‌ها ---------- */
function sheets(R,from,to,sel){
  const S=[];
  const made='ساخته شده: '+today()+' — بازه: '+from+' تا '+to;
  if(sel.stops){
    const per={}, cause={}, G=window.ntStops.CLS;
    R.stops.forEach(x=>{
      const P=per[x.dev]||(per[x.dev]={n:0,t:0,em:0,pm:0,idle:0,open:0,src:{}}); P.n++; P.src[x.src]=1;
      if(x.periodMin===null){if(!x.to)P.open++} else { P.t+=x.periodMin; P[x.cls]+=x.periodMin; }
      const C=cause[x.cause]||(cause[x.cause]={g:{},n:0,t:0}); C.n++; C.g[G[x.cls]]=1; if(x.periodMin!==null) C.t+=x.periodMin;
    });
    const aoa=[[ 'خلاصه توقف — '+made ],['مدت در بازه گزارش محاسبه شده است. دقایق مشترک یک دستگاه یک بار و به ترتیب شروع در جدول علت‌ها منظور می‌شود. مدت برنامه روزانه از ثبت کاربر است.'],
      ['دستگاه','منبع','تعداد توقف','جمع مدت (ساعت)','جمع مدت (س:د)','خرابی (ساعت)','سرویس و نگهداری (ساعت)','سالم ولی کار نکرد (ساعت)','هنوز متوقف']];
    const devs=Object.keys(per).sort((a,b)=>per[b].t-per[a].t);
    devs.forEach(d=>{ const P=per[d]; aoa.push([d,Object.keys(P.src).join('، '),P.n,hrs(P.t),hm(P.t),hrs(P.em),hrs(P.pm),hrs(P.idle),P.open]); });
    if(devs.length>1){ const T=devs.reduce((a,d)=>{ const P=per[d]; a.n+=P.n; a.t+=P.t; a.em+=P.em; a.pm+=P.pm; a.idle+=P.idle; a.o+=P.open; return a; },{n:0,t:0,em:0,pm:0,idle:0,o:0});
      aoa.push(['جمع','',T.n,hrs(T.t),hm(T.t),hrs(T.em),hrs(T.pm),hrs(T.idle),T.o]); }
    if(!devs.length) aoa.push(['در این بازه توقفی ثبت نشده است']);
    aoa.push([],['علت','گروه','تعداد','جمع مدت (ساعت)','جمع مدت (س:د)']);
    Object.keys(cause).sort((a,b)=>cause[b].t-cause[a].t).forEach(c=>{ const C=cause[c]; aoa.push([c,Object.keys(C.g).join('، '),C.n,hrs(C.t),hm(C.t)]); });
    S.push({name:'خلاصه توقف',aoa,head:2});
    const L=[['تاریخ','شیفت','دستگاه','از ساعت','تا ساعت','مدت (دقیقه)','مدت (س:د)','علت','گروه علت','منبع','توضیح','ثبت‌کننده','دقیقه منظورشده در بازه','تاریخ پایان ثبت‌شده']];
    R.stops.forEach(x=>{ L.push([x.day,x.sh,x.dev,x.from,x.src==='توقف شیفت'?(x.to||'هنوز متوقف'):'',x.min===null?'':x.min,x.min===null?'':hm(x.min),x.cause,G[x.cls],x.src,x.note,x.by,x.periodMin??'',x.toD||'']); });
    S.push({name:'توقف‌ها',aoa:L,head:0});
  }
  if(sel.read){
    const by={};
    R.allRead.forEach(x=>{ (by[x.dev]=by[x.dev]||[]).push(x); });
    const K=[['دستگاه','واحد','تاریخ قرائت شروع','قرائت شروع','تاریخ قرائت پایان','قرائت پایان','کارکرد در بازه']];
    Object.keys(by).sort((a,b)=>a.localeCompare(b,'fa')).forEach(dev=>{
      const L=by[dev].slice().sort((a,b)=>a.date.localeCompare(b.date));
      const inR=L.filter(x=>x.date>=from && x.date<=to); if(!inR.length) return;
      const before=L.filter(x=>x.date<from), start=before.length?before[before.length-1]:inR[0], end=inR[inR.length-1];
      K.push([dev,end.unit||'',start.date,num(start.val),end.date,num(end.val),(typeof num(end.val)==='number'&&typeof num(start.val)==='number')?num(end.val)-num(start.val):'']);
    });
    S.push({name:'کارکرد دستگاه‌ها',aoa:K,head:0});
    const Q=[['تاریخ','دستگاه','واحد','عدد کنتور','منبع']];
    R.read.forEach(x=>Q.push([x.date,x.dev,x.unit||'',num(x.val),x.src||'دفترچه']));
    S.push({name:'قرائت',aoa:Q,head:0});
  }
  const typ=r=>r.svc?(r.svcName||'تعویض روغن'):(r.rep?'نت تعمیرات':'مصرف');
  if(sel.out){ const A=[['تاریخ','دستگاه','کد کالا','شرح کالا','مقدار','مورد نیاز','وضعیت','نوع خروج','شماره درخواست مصرف']];
    R.out.forEach(({d,r})=>A.push([d,r.dev||'',num(codeOf(r)),r.item||'',num(r.qty),r.why||'',r.cond||'',typ(r),r.doc||''])); S.push({name:'خروج انبار',aoa:A,head:0}); }
  if(sel.inn){ const A=[['تاریخ','کد کالا','شرح کالا','مقدار','نوع','وضعیت','منبع']];
    R.inn.forEach(({d,r})=>A.push([d,num(codeOf(r)),r.item||'',num(r.qty),r.type||'',r.cond||'',r.src||''])); S.push({name:'ورود انبار',aoa:A,head:0}); }
  if(sel.buy){ const A=[['تاریخ','دستگاه / واحد','کالا','شرح اقلام','تعداد','خریداری‌شده','اولویت','سند مصرف','سند خرید','درخواست‌کننده','تأیید','وضعیت','یادداشت']];
    R.buy.forEach(({d,r})=>A.push([d,r.unit||'',r.item||'',r.desc||'',num(r.qty),num(r.bought),r.pri||'',r.d1||'',r.d2||'',r.req||'',r.apr||'',r.over||'',r.note||''])); S.push({name:'درخواست خرید',aoa:A,head:0}); }
  if(sel.svc){ const A=[['تاریخ','دستگاه','نوع','شرح فعالیت','قطعه','شروع','انجام','کارکرد','واحد کارکرد','بسته شده','علت']];
    R.svc.forEach(({d,r})=>A.push([d,r.dev||'',r.kind||'',r.act||'',r.part||'',r.open||'',r.done||'',num(r.meter),r.munit||'',r.cdate||'',r.reason||''])); S.push({name:'خدمات',aoa:A,head:0}); }
  if(sel.prob){ const A=[['تاریخ','دستگاه','سیستم','شرح مشکل','شدت','وضعیت دستگاه','نیاز به قطعه','وضعیت پرونده','تاریخ رفع','منبع']];
    R.prob.forEach(({d,r})=>A.push([d,r.dev||'',r.sys||'',r.desc||'',r.sev||'',r.cur||'',r.part||'',r.state||'',r.fix||'',r.src||''])); S.push({name:'مشکلات',aoa:A,head:0}); }
  return S;
}
function workbook(S){
  const X=window.XLSX, wb=X.utils.book_new();
  S.forEach(sh=>{
    const ws=X.utils.aoa_to_sheet(sh.aoa);
    const w=[]; sh.aoa.forEach((row,i)=>{ if(i<sh.head) return; row.forEach((c,j)=>{ const l=String(c==null?'':c).length; w[j]=Math.max(w[j]||6,Math.min(48,l+2)); }); });
    ws['!cols']=w.map(x=>({wch:Math.max(12,Math.min(52,Math.ceil(x*1.15)))}));
    if(sh.head>0 && w.length>1){
      ws['!merges']=sh.aoa.slice(0,sh.head).flatMap((row,r)=>row.length===1?[{s:{r,c:0},e:{r,c:w.length-1}}]:[]);
    }
    const hr=sh.aoa[sh.head]||[]; const nRows=sh.name==='خلاصه توقف'?sh.aoa.findIndex((r,i)=>i>sh.head && !r.length):sh.aoa.length;
    if(hr.length && (nRows<0?sh.aoa.length:nRows)>sh.head+1) ws['!autofilter']={ref:X.utils.encode_range({s:{r:sh.head,c:0},e:{r:(nRows<0?sh.aoa.length:nRows)-1,c:hr.length-1}})};
    X.utils.book_append_sheet(wb,ws,sh.name);
  });
  wb.Workbook={Views:[{RTL:true}]};
  return wb;
}
function loadLib(){
  if(window.XLSX) return Promise.resolve();
  const one=src=>new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=src; s.async=true;
    s.onload=()=>window.XLSX?res():rej(new Error('lib')); s.onerror=()=>{ s.remove(); rej(new Error('lib')); }; document.head.appendChild(s); });
  let local=''; try{ local=new URL(LIB_LOCAL,location.href).href; }catch(e){}
  return (local?one(local):Promise.reject()).catch(()=>one(LIB_CDN));
}

/* ---------- پنجره ---------- */
function monthRange(off){
  const t=today(); if(!t) return ['',''];
  let y=+t.slice(0,4), m=+t.slice(5,7)+off; while(m<1){ m+=12; y--; } while(m>12){ m-=12; y++; }
  return [`${y}/${p2(m)}/01`,`${y}/${p2(m)}/31`];
}
const mName=r=>{ const m=+r[0].slice(5,7); return MONTHS[m-1]+' '+fa(r[0].slice(0,4)); };
function ensureDlg(){
  if($('ntRpDlg')) return;
  const d=document.createElement('div'); d.className='sydlg'; d.id='ntRpDlg'; d.hidden=true; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-labelledby','ntRpH');
  d.innerHTML='<div class="sybox"><h2 id="ntRpH">گزارش اکسل</h2><div id="ntRpBody"></div></div>';
  document.body.appendChild(d);
}
function mask(el){ let g=latin(el.value).replace(/\D/g,'').slice(0,8), o=g.slice(0,4); if(g.length>4) o+='/'+g.slice(4,6); if(g.length>6) o+='/'+g.slice(6,8); if(o!==el.value) el.value=o; }
function fleetView(from,to){
  const host=$('fleetBody');
  host.replaceChildren();
  if(window.ntLocked||window.ntSync?.pinLocked)return;
  const stops=window.ntStops;
  if(!Number.isFinite(stops.reportDay(from))||!Number.isFinite(stops.reportDay(to,true))||from>to){
    host.textContent='بازه تاریخ را بررسی کنید.';return;
  }
  const allowedDevices=window.ntSync?.myDevs?.();
  const opts={shift:canSee('توقف شیفت'),prog:canSee('برنامه روزانه'),
    acceptDevice:name=>!allowedDevices||allowedDevices.includes(name)};
  const {rows}=stops.period(from,to,opts);
  const devices=new Map(),causes=new Map();
  function add(tag,parent,text){
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    parent.append(el);return el;
  }
  const stamp=minutes=>fa(hm(minutes));
  const order=(a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'fa');
  function openAtEnd(row){
    if(row.src!=='توقف شیفت')return false;
    if(!row.to)return true;
    const start=stops.reportDay(row.day);
    const end=row.toD?stops.reportDay(row.toD):start+(stops.mins(row.to)<stops.mins(row.from)?1:0);
    return end*1440+stops.mins(row.to)>(stops.reportDay(to,true)+1)*1440;
  }
  let total=0,openCount=0;
  for(const row of rows){
    if(!devices.has(row.dev))devices.set(row.dev,{rows:[],total:0,em:0,pm:0,idle:0,causes:new Map()});
    const dev=devices.get(row.dev),minutes=row.periodMin??0;
    dev.rows.push(row);dev.total+=minutes;dev[row.cls]+=minutes;total+=minutes;
    if(openAtEnd(row))openCount++;
    if(minutes){
      dev.causes.set(row.cause,(dev.causes.get(row.cause)||0)+minutes);
      causes.set(row.cause,(causes.get(row.cause)||0)+minutes);
    }
  }
  add('h3',host,'گزارش توقف ناوگان');
  add('small',host,fa(from)+' تا '+fa(to)+' · ساعت و دقیقه');
  if(!rows.length){add('p',host,'در این بازه توقفی ثبت نشده است.');return}
  add('p',host,'مجموع مدت ثبت‌شده '+stamp(total)+' · '+fa(devices.size)+' دستگاه · '+fa(openCount)+' توقف باز در پایان بازه');
  add('h4',host,'دستگاه‌ها به ترتیب مدت توقف');
  for(const [name,dev] of [...devices].sort((a,b)=>b[1].total-a[1].total||a[0].localeCompare(b[0],'fa'))){
    const detail=add('details',host);detail.className='sycard';
    add('summary',detail,name+' · '+stamp(dev.total));
    add('p',detail,'خرابی '+stamp(dev.em)+' | سرویس '+stamp(dev.pm)+' | توقف عملیاتی '+stamp(dev.idle));
    const leading=[...dev.causes].sort(order)[0];
    if(leading)add('p',detail,'بیشترین زمان برای '+leading[0]+' · '+stamp(leading[1]));
    const list=add('ul',detail);
    for(const row of dev.rows){
      const when=[fa(row.day),fa(row.from),row.toD?fa(row.toD):'',fa(row.to)].filter(Boolean).join(' ');
      const duration=row.periodMin===null?'مدت نامشخص':stamp(row.periodMin);
      add('li',list,[when,row.cause,duration,openAtEnd(row)?'باز در پایان بازه':''].filter(Boolean).join(' — '));
    }
  }
  if(causes.size){
    add('h4',host,'علت‌ها به ترتیب مدت توقف');
    const ranked=[...causes].sort(order);
    for(const [cause,minutes] of ranked){
      const line=add('div',host);
      add('span',line,cause+' · '+stamp(minutes)+' ');
      const bar=add('meter',line);bar.min=0;bar.max=ranked[0][1];bar.value=minutes;bar.setAttribute('aria-label',cause);
    }
  }
}
function open(){
  ensureDlg();
  const cur=monthRange(0), prev=monthRange(-1), parts=PARTS.filter(p=>[].concat(p.tab).some(canSee));
  $('ntRpH').textContent='گزارش‌ها';
  $('ntRpBody').innerHTML=`
    <p>یک فایل اکسل با چند برگه ساخته و دانلود می‌شود. ستون‌ها راست‌به‌چپ و عددها قابل جمع هستند.</p>
    <div class="sycard"><h3>بازه</h3>
      <label class="chk"><input type="radio" name="rpR" value="cur" checked>این ماه (${esc(mName(cur))})</label>
      <label class="chk"><input type="radio" name="rpR" value="prev">ماه قبل (${esc(mName(prev))})</label>
      <label class="chk"><input type="radio" name="rpR" value="own">بازه دلخواه</label>
      <div id="rpOwn" hidden>
        <label>از تاریخ<input type="text" id="rpFrom" inputmode="numeric" placeholder="1405/07/01" style="direction:ltr" value="${esc(cur[0])}"></label>
        <label>تا تاریخ<input type="text" id="rpTo" inputmode="numeric" placeholder="1405/07/30" style="direction:ltr" value="${esc(today())}"></label>
      </div></div>
    ${parts.some(p=>p.k==='stops')?'<details id="fleetReport" class="sycard"><summary>گزارش ماهانه توقف ناوگان</summary><div id="fleetBody"></div></details>':''}
    <div class="sycard"><h3>برگه‌ها</h3>
      ${parts.map(p=>`<label class="chk"><input type="checkbox" data-k="${p.k}" checked>${esc(p.label)} <small id="rpN_${p.k}" style="display:inline;margin-inline-start:6px"></small></label>`).join('')}
    </div>
    <div class="symsg" id="rpMsg"></div>
    <button type="button" class="go" id="rpGo">ساخت فایل اکسل</button>
    <button type="button" id="rpClose">بستن</button>`;
  $('ntRpDlg').hidden=false;
  const range=()=>{ const v=document.querySelector('input[name="rpR"]:checked').value;
    if(v==='cur') return cur; if(v==='prev') return prev; return [nd($('rpFrom').value),nd($('rpTo').value)]; };
  const msg=(t,bad)=>{ const m=$('rpMsg'); m.textContent=t||''; m.className='symsg'+(bad?' bad':''); };
  const fleet=$('fleetReport');
  const refreshFleet=()=>{
    if(!fleet?.open)return;
    const [from,end]=range();
    const mode=document.querySelector('input[name="rpR"]:checked').value;
    let to=mode==='cur'?today():end;
    if(mode==='prev'){
      const last=window.ntStops.reportDay(end,true);
      for(let d=29;d<=31;d++){
        const candidate=end.slice(0,8)+p2(d);
        if(window.ntStops.reportDay(candidate)===last){to=candidate;break}
      }
    }
    fleetView(from,to);
  };
  if(fleet)fleet.ontoggle=refreshFleet;
  const counts=()=>{
    refreshFleet();
    const [f,t]=range(); if(!f||!t){ parts.forEach(p=>{ const e=$('rpN_'+p.k); if(e) e.textContent=''; }); return; }
    const R=collect(f,t);
    parts.forEach(p=>{ const e=$('rpN_'+p.k); if(e) e.textContent='('+fa(R[p.k].length)+' ردیف)'; });
  };
  document.querySelectorAll('input[name="rpR"]').forEach(r=>r.addEventListener('change',()=>{ $('rpOwn').hidden=document.querySelector('input[name="rpR"]:checked').value!=='own'; counts(); }));
  ['rpFrom','rpTo'].forEach(id=>$(id).addEventListener('input',()=>{ mask($(id)); counts(); }));
  counts();
  $('rpClose').addEventListener('click',close);
  $('rpGo').addEventListener('click',async()=>{
    const [f,t]=range();
    if(!f||!t){ msg('تاریخ درست نیست. قالب درست: 1405/07/01',true); return; }
    if(f>t){ msg('«از تاریخ» بعد از «تا تاریخ» است',true); return; }
    const sel={}; let any=false; document.querySelectorAll('#ntRpBody input[data-k]').forEach(c=>{ sel[c.dataset.k]=c.checked; if(c.checked) any=true; });
    if(!any){ msg('حداقل یک برگه را انتخاب کنید',true); return; }
    const b=$('rpGo'); b.disabled=true; msg('در حال ساخت…');
    try{
      await loadLib();
      const S=sheets(collect(f,t),f,t,sel);
      const name='NT-report-'+f.replace(/\//g,'-')+'_'+t.replace(/\//g,'-')+'.xlsx';   // نام لاتین: در همه مرورگرها و سیستم‌ها درست ذخیره می‌شود
      const buf=window.ntXl.reportFile(workbook(S),S);
      const url=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
      const a=document.createElement('a'); a.href=url; a.download=name; a.rel='noopener'; a.style.display='none';
      document.body.appendChild(a); a.click(); setTimeout(()=>{ try{ a.remove(); URL.revokeObjectURL(url); }catch(e){} },8000);
      msg('فایل «'+name+'» ساخته شد. در پوشه دانلودها است.');
    }catch(e){ msg(e && e.message==='lib'?'کتابخانه اکسل بارگذاری نشد. اینترنت را بررسی کنید و دوباره بزنید.':'فایل ساخته نشد',true); }
    b.disabled=false;
  });
}
function close(){ const d=$('ntRpDlg'); if(d){ d.hidden=true; $('ntRpBody').innerHTML=''; } }
window.addEventListener('message',e=>{ if(e && e.data && e.data.nt==='report') open(); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && $('ntRpDlg') && !$('ntRpDlg').hidden) close(); });
/* شناسنامه → فایل مالی: یک برگه «SHENASNAMEH» با ۲۰ ستون (مثل فایلی که برای مالی فرستاده می‌شد). aoa: ردیف اول سرستون */
async function finance(aoa,name){
  await loadLib();
  const X=window.XLSX, wb=X.utils.book_new(), ws=X.utils.aoa_to_sheet(aoa);
  ws['!cols']=[10,9,8,8,9,22,60,50,18,18,18,14,34,34,17,17,10,11,19,18].map(w=>({wch:w}));
  const n=aoa.length, R=X.utils.decode_range(ws['!ref']||'A1');
  for(let r=1;r<n;r++) for(const c of [18,19]){ const a=X.utils.encode_cell({r,c}); if(ws[a] && ws[a].t==='n') ws[a].z='#,##0'; }
  if(n>1) ws['!autofilter']={ref:X.utils.encode_range({s:{r:0,c:0},e:{r:n-1,c:Math.max(R.e.c,19)}})};
  X.utils.book_append_sheet(wb,ws,'SHENASNAMEH'); wb.Workbook={Views:[{RTL:true}]};
  const buf=window.ntXl.reportFile(wb,[{name:'SHENASNAMEH',aoa,head:0}]);
  const url=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  const el=document.createElement('a'); el.href=url; el.download=String(name||'NT-finance.xlsx').replace(/[^\w.\-]/g,'_'); el.rel='noopener'; el.style.display='none';
  document.body.appendChild(el); el.click(); setTimeout(()=>{ try{ el.remove(); URL.revokeObjectURL(url); }catch(e){} },8000);
  return el.download;
}
/* فایل اکسل از یک طرح (گزارش مالی «فاکتور خرید»): sheets=[{name, cells:{A1:{v}|{f}|{v:عدد,z}}, merges:['A1:C1'], cols:{A:4.6}}].
   روی گوشی اگر ممکن باشد منوی اشتراک (فرستادن در پیام‌رسان)، وگرنه دانلود. نام فایل لاتین. */
async function book(sheets,name,opt){
  opt=opt||{}; await loadLib();
  const X=window.XLSX, wb=X.utils.book_new();
  (sheets||[]).forEach(sh=>{ const ws={}; let mr=0, mc=0;
    Object.keys(sh.cells||{}).forEach(a=>{ const c=sh.cells[a], d=X.utils.decode_cell(a); if(d.r>mr) mr=d.r; if(d.c>mc) mc=d.c;
      if(c.f) ws[a]={t:'n',f:String(c.f).replace(/^=/,'')}; else if(typeof c.v==='number') ws[a]={t:'n',v:c.v,z:c.z||'#,##0'}; else ws[a]={t:'s',v:String(c.v==null?'':c.v)}; });
    ws['!ref']=X.utils.encode_range({s:{r:0,c:0},e:{r:Math.max(mr,0),c:Math.max(mc,0)}});
    ws['!merges']=(sh.merges||[]).map(m=>X.utils.decode_range(m));
    const cols=[]; Object.keys(sh.cols||{}).forEach(k=>{ cols[X.utils.decode_col(k)]={wch:+sh.cols[k]||10}; }); for(let i=0;i<cols.length;i++) if(!cols[i]) cols[i]={wch:10}; ws['!cols']=cols;
    X.utils.book_append_sheet(wb,ws,String(sh.name||'Sheet').replace(/[\\\/?*\[\]:]/g,' ').slice(0,31)); });
  wb.Workbook={Views:[{RTL:true}]};
  const buf=X.write(wb,{bookType:'xlsx',type:'array',compression:true});
  const fname=String(name||'NT-report.xlsx').replace(/[^\w.\-]/g,'_'), type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if(opt.share){ try{ const f=new File([buf],fname,{type}); if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:opt.title||fname}); return 'share'; } }catch(e){ if(e && e.name==='AbortError') return 'cancel'; } }
  const url=URL.createObjectURL(new Blob([buf],{type}));
  const el=document.createElement('a'); el.href=url; el.download=fname; el.rel='noopener'; el.style.display='none';
  document.body.appendChild(el); el.click(); setTimeout(()=>{ try{ el.remove(); URL.revokeObjectURL(url); }catch(e){} },8000);
  return fname;
}
/* خواندن اکسل (فقط برای «بررسی تردد»): برگه اول → آرایه ردیف‌ها (متن نمایش‌داده‌شده، مثل 09:13). چیزی ذخیره نمی‌شود. */
async function readAoa(buf,opt){ await loadLib(); const X=window.XLSX, wb=X.read(new Uint8Array(buf),{type:'array'}); const aoa=n=>X.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:null});
  /* opt.find(aoa): برگه‌ای که این تابع برایش true بدهد (مثلاً «جدول روغن» در فایل چندبرگه‌ای) */
  if(opt && typeof opt.find==='function'){ for(const n of wb.SheetNames){ try{ const a=aoa(n); if(opt.find(a)) return a; }catch(e){} } return null; }
  return aoa(wb.SheetNames[0]); }
window.ntReport={open,collect,sheets,workbook,finance,readAoa,book};
})();
