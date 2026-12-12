/* ============ اطلاعات مشترک: همگام‌سازی با GitHub ============
   - هر سیستمی که «کلید دسترسی» دارد ثبت می‌کند؛ نوشته همه سیستم‌ها خودکار ادغام می‌شود.
   - سیستم بدون کلید فقط مشاهده می‌کند.
   - دسترسی هر سیستم می‌تواند محدود باشد: برای هر زبانه «ثبت»، «فقط مشاهده» یا «پنهان».
   اطلاعات، قفل‌شده (رمزگذاری‌شده)، در برچسب nt-data مخزن و پرونده nt-data.json نگه داشته می‌شود. */
(function(){
'use strict';
const CFG='ntsync_cfg_v1', STK='ntsync_state_v1', BASE='ntsync_base_v1', PREV='ntsync_prev_v1';
const UKEY='nt_users_v1', SKEY='nt_seen_v1', LKEY='nt_log_v1', LMAX=1500, LISTK='nt_lists_v1';   // LISTK: فهرست‌های پایه (فقط مدیر می‌نویسد؛ add_lists.py)      // لیست کاربران (فقط مدیر می‌نویسد) و آخرین اتصال هر کاربر
const TEST=window.NTSYNC_TEST||{};
const API=TEST.api||'https://api.github.com', RAW=TEST.raw||'https://raw.githubusercontent.com';
const TAG='nt-data', FILE='nt-data.json';
/* true بعد از اینکه مدیر اطلاعات را به مخزن خصوصی برد: سیستم وصل‌نشده همیشه قفل است و «مشاهده با رمز» نیست */
/* اطلاعات از ۱۴۰۵/۰۷/۲۱ در مخزن خصوصی است. آزمایش‌ها با NTSYNC_TEST حالت قبلی را دارند مگر private بدهند */
const DATA_PRIVATE=('private' in TEST)?!!TEST.private:!window.NTSYNC_TEST;
let OWNER='javad23195-lang', REPO='nt';
try{
  const m=/^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname);
  if(m){ OWNER=m[1]; const p=decodeURIComponent(location.pathname).split('/').filter(Boolean)[0]; if(p && !/\.html?$/i.test(p)) REPO=p; }
}catch(e){}
/* محل اطلاعات: پیش‌فرض همان مخزن کد. بعد از «انتقال به مخزن خصوصی»، cfg.d = 'مالک/نام' (مثلاً javad23195-lang/nt-data) */
let DOWNER=OWNER, DREPO=REPO;
function setData(d){ DOWNER=OWNER; DREPO=REPO; const m=/^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/.exec(String(d||'')); if(m){ DOWNER=m[1]; DREPO=m[2]; } }
/* کلیدهایی که مخصوص همین سیستم است و فرستاده نمی‌شود */
const SKIP={nt_lasttab:1,nt_al_seen_v1:1,nt_backup_at:1,nt_alerts_v1:1,nt_ws_nt_v1:1,nt_bridge_sh_v1:1,nt_tavaqof_name:1,nt_tavaqof_dev:1};
/* کلیدهای محاسبه‌ای: ادغام نمی‌شوند؛ هر سیستم خودش دوباره می‌سازد */
const CALC={nt_anbar_sum_v1:1,nt_fixed_done_v1:1};
/* کلیدهایی که اختلافشان به کاربر گزارش نمی‌شود */
const QUIET={nt_users_v1:1,nt_seen_v1:1};
/* هر زبانه کدام اطلاعات را می‌نویسد (برای دسترسی محدود) */
const TABKEYS={
  'امروز':['nt_today_todo_v1','nt_fixed_done_v1'],
  'برنامه روزانه':['nt_prog_v1','nt_prog_rules_v1'],
  'دفترچه قرائت':['nt_daftar_v1','nt_svc_v1','nt_svc_log_v1','nt_fluid_v1','nt_fluid_cfg_v1','nt_dchk_v1','nt_belts_v1'],
  'ثبت مشکلات':['nt_moshkel_v1','nt_mk_desc_v1','nt_mk_sys_v1'],
  'شناسنامه':['nt_sh8_v1','nt_sh8_reps_v1','nt_sh8_sups_v1','nt_sh_desc_v1','nt_sh_part_v1','nt_sh_from_v1','nt_khadamat_v1'],
  'خدمات':['nt_khadamat_v1','nt_kh_act_v1','nt_kh_part_v1','nt_daftar_v1'],
  'انبار':['nt_stock_v1','nt_belts_v1','nt_anbar_out_v1','nt_anbar_in_v1','nt_anbar_sent_v1','nt_anbar_codes_v1','nt_anbar_sum_v1'],
  'درخواست خرید':['nt_kharid9_v1','nt_kharid9_hist_v1','nt_kharid_cat_v1','nt_kr_unit_v1','nt_anbar_in_v1'],
  'توقف شیفت':['nt_tavaqof_v1'],
  'برون‌سپاری':['nt_outsrc_v1'],
  'مدیریت':[],
  'تردد و اضافه‌کار':['nt_staff_v1','nt_ezafe_v1','nt_tarad_v1'],
  'فاکتور خرید':['nt_factor_v1','nt_factor_th_v1','nt_factor_rep_th_v1','nt_factor_lex_v1','nt_factor_learn_v1','nt_factor_cfg_v1','nt_factor_rep_v1'],
  'میز خرید':[],
  'لیست خرید':[],
  'باکس سندپرداز':['nt_kbox_v1','nt_kbox_th_v1','nt_kbox_ph_v1','nt_kunits_v1'],
  'خرید هفتگی':['nt_kweek_v1'],
  'آب شیرین':['nt_kwater_v1'],
  'خدمات تدارکات':['nt_ksvc_v1','nt_ksvc_th_v1'],
  'پیش‌فاکتور':['nt_kpre_v1','nt_kpre_files_v1','nt_kpre_th_v1','nt_kpre_files_th_v1'],
  'برنامه هفتگی انبار':['nt_oil_v1','nt_stock_v1','nt_wplan_v1']
};
/* «لیست خرید» یک زبانه است با چهار فرم که هر کدام دسترسی جدا دارد. کاربر قدیمی (فقط «لیست خرید» تنظیم شده): همان دسترسی برای هر چهار فرم */
const SUBF={'لیست خرید':['باکس سندپرداز','خرید هفتگی','آب شیرین','خدمات تدارکات']};
const PARENT={}; Object.keys(SUBF).forEach(p=>SUBF[p].forEach(s=>{ PARENT[s]=p; }));
/* فرم‌های بخش خرید (برای دسترسی و «فقط یک فرم») */
const KHFORMS=['باکس سندپرداز','خرید هفتگی','آب شیرین','خدمات تدارکات','پیش‌فاکتور','فاکتور خرید'];
const FLABEL={'خدمات تدارکات':'خدمات (تدارکات)'};
/* پیش‌فرض دسترسی محدود: واحد استخراج */
const PRESET={'توقف شیفت':'w','دفترچه قرائت':'w'};
/* راننده (کاربر یک دستگاه): هیچ زبانه‌ای نمی‌بیند؛ فقط صفحه دستگاه خودش (qr.js) — قرائت، توقف، مشکل */
const DRIVER={'توقف شیفت':'w','دفترچه قرائت':'w','ثبت مشکلات':'w'};
const devList=()=>{ try{ return (window.ntQr && ntQr.DEVS || []).map(d=>d.name); }catch(e){ return []; } };
/* نام بخش‌ها برای پیام‌ها */
const LABEL={nt_lists_v1:'فهرست‌های پایه',nt_kbox_ph_v1:'عکس قطعه‌های باکس',nt_belts_v1:'تسمه‌های دستگاه‌ها',nt_dchk_v1:'چک روزانه راننده',nt_kbox_th_v1:'باکس خرید سندپرداز (تهران)',nt_ksvc_th_v1:'خدمات تدارکات (تهران)',nt_kpre_th_v1:'پیش‌فاکتور (تهران)',nt_kpre_files_th_v1:'پیوست پیش‌فاکتور (تهران)',nt_factor_th_v1:'فاکتور خرید (تهران)',nt_factor_rep_th_v1:'گزارش مالی فاکتور (تهران)',nt_oil_v1:'جدول روغن دستگاه‌ها',nt_stock_v1:'موجودی انبار (سندپرداز)',nt_wplan_v1:'برنامه هفتگی انبار',nt_kbox_v1:'باکس خرید سندپرداز',nt_kunits_v1:'واحد درخواست‌کننده‌ها',nt_kweek_v1:'لیست خرید هفتگی',nt_kwater_v1:'آب شیرین',nt_ksvc_v1:'خدمات (خرید)',nt_kpre_v1:'پیش‌فاکتور',nt_kpre_files_v1:'پیوست پیش‌فاکتور',nt_factor_v1:'فاکتور خرید',nt_factor_lex_v1:'فهرست پیشنهاد فاکتور',nt_factor_learn_v1:'اتصال فاکتور و درخواست',nt_factor_cfg_v1:'تنظیم فاکتور',nt_factor_rep_v1:'گزارش مالی خرید',nt_tarad_v1:'بررسی تردد',nt_staff_v1:'افراد (تردد)',nt_ezafe_v1:'اضافه‌کار و مأموریت',nt_anbar_out_v1:'خروج انبار',nt_anbar_in_v1:'ورود انبار',nt_kharid9_v1:'درخواست خرید',nt_moshkel_v1:'مشکلات',nt_sh8_v1:'شناسنامه',
  nt_khadamat_v1:'خدمات',nt_daftar_v1:'قرائت',nt_prog_v1:'برنامه روزانه',nt_today_todo_v1:'یادداشت',nt_tavaqof_v1:'توقف شیفت',nt_outsrc_v1:'برون‌سپاری'};
/* شناسه ردیف در لیست‌هایی که هر ردیف باید یکتا باشد */
const IDF={nt_daftar_v1:e=>(e && typeof e==='object' && e.dev && e.date)?e.dev+'|'+e.date:null};
/* درخواست خرید: شناسه ردیف = id، یا برای ردیف قدیمی بدون id، اثر متن آن (مثل kHash در درخواست خرید). ردیف یکسان: #۲، #۳ … */
function ntRowHash(x){ let h=0x811c9dc5; for(let i=0;i<x.length;i++){ h^=x.charCodeAt(i); h=Math.imul(h,16777619); } return 'h'+(h>>>0).toString(36)+x.length.toString(36); }
// Match the daily workbench's legacy key on the first edit.
// idsOf falls back to the existing list merge for ambiguous keys.
IDF.nt_moshkel_v1=e=>{
  if(!e || typeof e!=='object' || Array.isArray(e))return null;
  if(typeof e.caseRef==='string' && e.caseRef)return e.caseRef;
  if(e.dev && e.desc)return JSON.stringify([e.dev,e.y,e.m,e.d,e.sys,e.desc]);
  return null;
};
IDF.nt_kharid9_v1=e=>(e && typeof e==='object' && !Array.isArray(e))?((typeof e.id==='string'&&e.id)?e.id:{h:ntRowHash(JSON.stringify(e))}):null;
/* زمان‌ها (میلی‌ثانیه) — gap: کم‌ترین فاصله دو ارسال (محدودیت GitHub) */
const T={pinIdle:1800000,deb:3000,gap:40000,maxWait:60000,tick:3000,poll:180000,pollW:20000,busy:20000,maxDefer:180000,refocus:30000,retry:60000,squash:30,seen:900000,seenMin:60000};
if(TEST.T) Object.assign(T,TEST.T);

const $=id=>document.getElementById(id);
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function lsGet(k){ try{ const o=JSON.parse(localStorage.getItem(k)||'null'); return (o && typeof o==='object')?o:{}; }catch(e){ return {}; } }
function lsSet(k,o){ try{ localStorage.setItem(k,JSON.stringify(o)); return true; }catch(e){ return false; } }

let cfg=lsGet(CFG);
const st=()=>lsGet(STK);
function stSet(p){ lsSet(STK,Object.assign(st(),p)); }
const mode=()=>cfg.mode||'';
const acl=()=>(cfg.acl && typeof cfg.acl==='object')?cfg.acl:null;
/* «مدیریت» اگر جدا تنظیم نشده، همان دسترسی «امروز» را دارد */
const RANK={h:0,r:1,w:2};
const tabAcc=name=>{ const a=acl(); if(!a) return 'w'; if(name==='مدیریت' && !(name in a)) return a['امروز']||'h';
  if(SUBF[name] && SUBF[name].some(x=>x in a)) return SUBF[name].map(tabAcc).reduce((x,y)=>RANK[y]>RANK[x]?y:x,'h');
  if(PARENT[name] && !(name in a)) return SUBF[PARENT[name]].some(x=>x in a)?'h':(a[PARENT[name]]||'h');
  return a[name]||'h'; };
/** این سیستم اجازه دارد این کلید را بنویسد؟ */
function canWrite(k){
  if(mode()!=='w') return false;
  if(k===UKEY || k===LISTK) return isAdmin();
  if(k===SKEY || k===LKEY) return true;
  const a=acl(); if(!a) return true;
  return Object.keys(TABKEYS).some(t=>tabAcc(t)==='w' && TABKEYS[t].indexOf(k)>-1);
}
const fullWriter=()=>mode()==='w' && !acl();
/** سیستم مدیر: با کلید GitHub تنظیم شده، نه با کد اتصال */
const isAdmin=()=>mode()==='w' && !cfg.uid && !acl();
window.ntViewer = mode()==='v' || !!acl() || !!cfg.uid;      // یادآورهای شخصی فقط در سیستم اصلی باز می‌شود

/* ---------- داده ---------- */
const isSync=k=>k && k.indexOf('nt_')===0 && !SKIP[k];
function collect(){
  const keys={};
  try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(isSync(k)) keys[k]=localStorage.getItem(k); } }catch(e){}
  return keys;
}
/* امنیت: اطلاعاتی که از سیستم‌های دیگر می‌رسد نباید بتواند در صفحه کد اجرا کند (XSS).
   در همه متن‌ها «<» «>» «"» با نشانه‌های بی‌خطر هم‌شکل (‹ › ″) عوض می‌شود؛ برای اطلاعات نت این سه نشانه لازم نیست. */
const SAFE_RE=/[<>"]/g, SAFE_MAP={'<':'‹','>':'›','"':'″'};
const safeStr=t=>String(t).replace(SAFE_RE,c=>SAFE_MAP[c]);
function safeVal(v){
  if(typeof v==='string') return safeStr(v);
  if(Array.isArray(v)) return v.map(safeVal);
  if(v && typeof v==='object'){ const o={}; Object.keys(v).forEach(k=>{ o[safeStr(k)]=safeVal(v[k]); }); return o; }
  return v;
}
function safeJson(t){
  if(!/[<>]|\\"/.test(t)) return t;                       // بیشتر وقت‌ها: بدون تغییر
  try{ return JSON.stringify(safeVal(JSON.parse(t))); }catch(e){ return safeStr(t); }
}
function pick(keys){ const o={}; Object.keys(keys||{}).forEach(k=>{ if(isSync(k) && typeof keys[k]==='string') o[k]=safeJson(keys[k]); }); return o; }
function hashOf(keys){
  let a=5381, b=52711, n=0;
  Object.keys(keys).sort().forEach(k=>{
    const s=k+'\u0001'+keys[k]+'\u0002'; n+=s.length;
    for(let i=0;i<s.length;i++){ const c=s.charCodeAt(i); a=((a<<5)+a+c)|0; b=((b<<5)+b^c)|0; }
  });
  return (a>>>0).toString(16)+'-'+(b>>>0).toString(16)+'-'+n;
}
function baseGet(){ try{ const o=JSON.parse(localStorage.getItem(BASE)||'null'); return (o && typeof o==='object')?o:null; }catch(e){ return null; } }
function baseSet(keys){ try{ localStorage.setItem(BASE,JSON.stringify(keys)); return true; }catch(e){ try{ localStorage.removeItem(BASE); }catch(e2){} return false; } }
/** آنچه این سیستم باید بفرستد: کلیدهای مجاز از همین سیستم، بقیه همان که در اطلاعات مشترک است */
function outgoing(local,base){
  if(isAdmin()) return local;
  const o={};
  Object.keys(base||{}).forEach(k=>{ if(!canWrite(k)) o[k]=base[k]; });
  Object.keys(local).forEach(k=>{ if(canWrite(k)) o[k]=local[k]; });
  return o;
}
function counts(keys){
  const P=k=>{ try{ return JSON.parse(keys[k]||'null'); }catch(e){ return null; } };
  const n=k=>{ const o=P(k); return o && Array.isArray(o.rows) ? o.rows.length : (Array.isArray(o)?o.length:0); };
  const pr=P('nt_prog_v1'), tv=P('nt_tavaqof_v1');
  const stops=tv&&typeof tv==='object'?Object.keys(tv).reduce((s,k)=>s+((tv[k]&&tv[k].stops)||[]).length,0):0;
  return [['خروج انبار',n('nt_anbar_out_v1')],['ورود انبار',n('nt_anbar_in_v1')],['درخواست خرید',n('nt_kharid9_v1')],
          ['مشکلات',n('nt_moshkel_v1')],['شناسنامه',n('nt_sh8_v1')],['خدمات',n('nt_khadamat_v1')],
          ['قرائت',n('nt_daftar_v1')],['روز برنامه',pr&&typeof pr==='object'&&!Array.isArray(pr)?Object.keys(pr).length:0],
          ['یادداشت',n('nt_today_todo_v1')],['توقف',stops],['برون‌سپاری',n('nt_outsrc_v1')]];
}
const total=keys=>counts(keys).reduce((s,x)=>s+x[1],0);
const countText=keys=>counts(keys).filter(x=>x[1]>0).map(x=>`${x[0]} ${fa(x[1])}`).join(' · ') || 'بدون ردیف';
function hms(ms){ try{ return new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date(ms)); }catch(e){ return ''; } }
function fmtAt(iso){
  if(!iso) return '—';
  try{
    const d=new Date(iso), n=new Date();
    const hm=new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit',hour12:false}).format(d);
    if(d.toDateString()===n.toDateString()) return 'امروز '+hm;
    return new Intl.DateTimeFormat('fa-IR',{day:'numeric',month:'long'}).format(d)+' '+hm;
  }catch(e){ return String(iso).slice(0,16).replace('T',' '); }
}

/* ---------- ادغام سه‌طرفه ----------
   base: آخرین نسخه مشترکی که این سیستم دیده است · local: این سیستم · remote: اطلاعات مشترک فعلی */
let mergeNote={};          // کلید → تعداد ردیف‌هایی که هر دو نسخه‌شان نگه داشته شد
let mKey='';
const J=x=>JSON.stringify(x);
const isArr=Array.isArray, isObj=x=>x && typeof x==='object' && !isArr(x);
const clash=()=>{ if(!QUIET[mKey]) mergeNote[mKey]=(mergeNote[mKey]||0)+1; };
let reviewIssues=false;
function chooseIssueField(a,b,k){
 if(!reviewIssues)throw new Error('ISSUE_CONFLICT');
 if(myDevs() || !canWrite('nt_moshkel_v1') || ![a,b].every(x=>x.dev &&
     (window.ntDept?window.ntDept.mine(x.dev):!cfg.uid)))throw new Error('ISSUE_SCOPE');
 const label=({desc:'شرح',state:'وضعیت',sev:'اولویت',dev:'دستگاه',sys:'سیستم',cur:'اقدام'})[k]||k;
 const answer=window.prompt(['دو تغییر متفاوت در یک پرونده',a.dev,[a.y,a.m,a.d].join('/'),a.desc,
  label,'۱ ـ این دستگاه '+J(a[k]),'۲ ـ نسخه مشترک '+J(b[k]),
  'عدد ۱ یا ۲ را وارد کنید. لغو، همگام‌سازی را به تعویق می‌اندازد.']);
 if(['1','۱','١'].includes(answer))return a[k];
 if(['2','۲','٢'].includes(answer))return b[k];
 throw new Error('ISSUE_CONFLICT');
}
function merge3(b,l,r){
  const sl=J(l), sr=J(r);
  if(sl===sr) return l;
  const sb=J(b);
  if(sl===sb) return r;
  if(sr===sb) return l;
  if(isArr(l) && isArr(r)) return mergeArr(isArr(b)?b:[],l,r);
  if(isObj(l) && isObj(r)){
    const bo=isObj(b)?b:{}, out={};
    Object.keys(l).forEach(k=>{
      if(k in r){
        const issue=mKey==='nt_moshkel_v1' && (l.caseRef||r.caseRef||l.dev&&l.desc);
        const scalar=x=>x===null||typeof x!=='object';
        if(issue && scalar(l[k]) && scalar(r[k]) && J(l[k])!==J(r[k]) &&
           J(bo[k])!==J(l[k]) && J(bo[k])!==J(r[k]))out[k]=chooseIssueField(l,r,k);
        else out[k]=merge3(bo[k],l[k],r[k]);
      }
      else if(!(k in bo) || J(l[k])!==J(bo[k])) out[k]=l[k];      // تازه در این سیستم، یا این سیستم تغییرش داده
    });
    Object.keys(r).forEach(k=>{
      if(k in l) return;
      if(!(k in bo) || J(r[k])!==J(bo[k])) out[k]=r[k];           // تازه در اطلاعات مشترک، یا آنجا تغییر کرده
    });
    return out;
  }
  if(typeof l==='number' && typeof r==='number') return Math.max(l,r);
  if(typeof l==='boolean' && typeof r==='boolean') return l;
  clash(); return l;
}
function idsOf(arr,f){
  const m=new Map(), seen={};
  for(const e of arr){ let id=f(e);
    if(id && typeof id==='object'){ const h=id.h; seen[h]=(seen[h]||0)+1; id=seen[h]>1?h+'#'+seen[h]:h; }   // ردیف بدون id: اثر متن
    if(id===null || id===undefined || m.has(id)) return null; m.set(id,e); }
  return m;
}
function mergeArr(b,l,r){
  /* ۱) لیست‌هایی که هر ردیف شناسه دارد */
  const f=IDF[mKey] || (e=>(isObj(e) && (typeof e.id==='string' || typeof e.id==='number'))?e.id:null);
  const L=idsOf(l,f), R=idsOf(r,f), B=idsOf(b,f);
  if(L && R && B && (l.length || r.length)){
    const out=[], li=new Map(), ri=new Map(); L.forEach((e,id)=>li.set(e,id)); R.forEach((e,id)=>ri.set(e,id));
    l.forEach(e=>{ const id=li.get(e);
      if(R.has(id)) out.push(merge3(B.get(id),e,R.get(id)));
      else if(!B.has(id) || J(e)!==J(B.get(id))) out.push(e); });
    r.forEach(e=>{ const id=ri.get(e);
      if(L.has(id)) return;
      if(!B.has(id) || J(e)!==J(B.get(id))) out.push(e); });
    return out;
  }
  /* ۲) لیست‌های بدون شناسه: هر ردیف با متن کاملش شناخته می‌شود */
  const bs=b.map(J), ls=l.map(J), rs=r.map(J);
  const cnt=a=>{ const m=new Map(); a.forEach(s=>m.set(s,(m.get(s)||0)+1)); return m; };
  const bc=cnt(bs), lc=cnt(ls), rc=cnt(rs);
  const rem=new Map();                                  // ردیف‌هایی که از اطلاعات مشترک حذف شده‌اند
  bc.forEach((n,s)=>{ const d=n-(rc.get(s)||0); if(d>0) rem.set(s,d); });
  const seen=new Map(), added=[];                       // جای ردیف‌هایی که در اطلاعات مشترک تازه‌اند
  rs.forEach((s,j)=>{ const n=(seen.get(s)||0)+1; seen.set(s,n); if(n>(bc.get(s)||0)) added.push(j); });
  const addSet=new Set(added);
  const out=l.map((v,i)=>({s:ls[i],v}));
  /* اصلاح ردیف در همان جای خودش */
  for(let k=0;k<Math.min(bs.length,rs.length);k++){
    if(bs[k]===rs[k] || !addSet.has(k) || !(rem.get(bs[k])>0)) continue;
    const i=out.findIndex(x=>x.s===bs[k] && !x.fromR);
    rem.set(bs[k],rem.get(bs[k])-1);
    if(i>-1){ out[i]={s:rs[k],v:r[k],fromR:1}; addSet.delete(k); }
    else clash();                                       // این سیستم هم همان ردیف را تغییر داده: هر دو نسخه می‌ماند
  }
  rem.forEach((d,s)=>{ for(;d>0;d--){ let i=-1; for(let q=out.length-1;q>=0;q--){ if(out[q].s===s && !out[q].fromR){ i=q; break; } } if(i<0) break; out.splice(i,1); } });
  const extra=new Map();                                // ردیف‌های تازه همین سیستم (برای یکی کردن ردیف‌های یکسان)
  lc.forEach((n,s)=>{ const d=n-(bc.get(s)||0); if(d>0) extra.set(s,d); });
  added.forEach(j=>{ if(!addSet.has(j)) return; const s=rs[j];
    if(extra.get(s)>0){ extra.set(s,extra.get(s)-1); return; }
    out.push({s,v:r[j]}); });
  return out.map(x=>x.v);
}
/** __i (شماره ترتیب که بعضی زبانه‌ها در ردیف می‌نوشتند) از ردیف‌ها برداشته می‌شود */
function stripI(v){ if(Array.isArray(v)) v.forEach(stripI); else if(v && typeof v==='object'){ if('__i' in v) delete v.__i; for(const k in v){ const x=v[k]; if(x && typeof x==='object') stripI(x); } } return v; }
function mergeKey(k,b,l,r){
  if(l===r) return l;
  if(l===b) return r;
  if(r===b) return l;
  if(k===LKEY) return logMerge(l,r);
  if(CALC[k]) return l===undefined?r:l;
  if(l===undefined || r===undefined){ return l===undefined?r:l; }   // یک طرف کل بخش را پاک کرده و طرف دیگر تغییر داده: تغییر می‌ماند
  let bv,lv,rv;
  try{ lv=JSON.parse(l); rv=JSON.parse(r); bv=b===undefined?undefined:JSON.parse(b); }catch(e){ return l; }
  stripI(lv); stripI(rv); stripI(bv);                 // __i = شماره ترتیب مرتب‌سازی صفحه؛ تغییرش «اصلاح» نیست (وگرنه ردیف تکراری می‌شد)
  mKey=k;
  return J(merge3(bv,lv,rv));
}
/** نتیجه ادغام برای همه کلیدها — کلیدهایی که این سیستم اجازه نوشتن ندارد، همان اطلاعات مشترک می‌شود */
function mergeAll(base,local,remote){
  const out={}, ks={};
  [base,local,remote].forEach(o=>Object.keys(o||{}).forEach(k=>ks[k]=1));
  Object.keys(ks).forEach(k=>{
    const v = canWrite(k) ? mergeKey(k,(base||{})[k],local[k],remote[k]) : remote[k];
    if(typeof v==='string') out[k]=v;
  });
  return out;
}


/* ---------- تاریخچه تغییرات: چه کسی، کی، در کدام بخش، چه چیزی ----------
   هنگام هر ارسال، تفاوت این سیستم با آخرین اطلاعات مشترک (ردیف تازه / اصلاح / حذف) در nt_log_v1 ثبت می‌شود.
   فقط اضافه می‌شود (ادغام = اجتماع با شناسه؛ هیچ ردیفی پاک نمی‌شود)، ۱۵۰۰ ردیف آخر می‌ماند. زمان = زمان ارسال.
   محدودیت: هر سیستم وصل‌شده کلید را دارد؛ پس این تاریخچه برای کار روزانه است، نه سند حقوقی. */
function logArr(v){ try{ const o=JSON.parse(v||'[]'); return Array.isArray(o)?o.filter(x=>isObj(x)&&typeof x.id==='string'):[]; }catch(e){ return []; } }
function logMerge(l,r){ const m=new Map(); logArr(r).concat(logArr(l)).forEach(e=>{ if(!m.has(e.id)) m.set(e.id,e); });
  const a=[...m.values()].sort((x,y)=>String(x.t).localeCompare(String(y.t))); return J(a.slice(-LMAX)); }
function hs(str){ let a=5381,b=52711; for(let i=0;i<str.length;i++){ const c=str.charCodeAt(i); a=((a<<5)+a+c)|0; b=((b<<5)+b^c)|0; } return (a>>>0).toString(36)+(b>>>0).toString(36); }
/** ردیف‌های یک کلید (لیست، {rows}، یا نقشه روز → stops/tasks/rows) به صورت متن */
function logRows(v){ let o; try{ o=JSON.parse(v||'null'); }catch(e){ return []; } const out=[];
  const add=x=>{ if(isArr(x)) x.forEach(y=>out.push(y)); };
  if(isArr(o)) add(o); else if(isObj(o)){ if(isArr(o.rows)) add(o.rows); else Object.keys(o).forEach(k=>{ const x=o[k]; if(isArr(x)) add(x); else if(isObj(x)) ['rows','stops','tasks','work','items'].forEach(f=>add(x[f])); }); }
  return out; }
function logTxt(x){ if(typeof x==='string'||typeof x==='number') return String(x).slice(0,60);
  if(!isObj(x)) return ''; const f=['item','dev','unit','desc','name','t','cause','sys','act','val','note'].map(k=>x[k]).filter(v=>v!==undefined&&v!==null&&String(v).trim()!=='');
  return f.slice(0,2).map(String).join(' — ').replace(/\s+/g,' ').slice(0,60); }
function logMake(base,local){
  const out=[], now=new Date().toISOString(), u=cfg.uid||'';
  Object.keys(local).forEach(k=>{
    if(k===UKEY||k===SKEY||k===LKEY||QUIET[k]||CALC[k]||!canWrite(k)||local[k]===base[k]) return;
    const B=logRows(base[k]).map(J), L=logRows(local[k]).map(J), cnt=new Map();
    B.forEach(x=>cnt.set(x,(cnt.get(x)||0)+1));
    const added=[]; L.forEach(x=>{ const n=cnt.get(x)||0; if(n>0) cnt.set(x,n-1); else added.push(x); });
    const removed=[]; cnt.forEach((n,x)=>{ for(;n>0;n--) removed.push(x); });
    if(!added.length && !removed.length) return;
    const c=Math.min(added.length,removed.length);
    const sm=added.slice(-3).map(x=>{ try{ return logTxt(JSON.parse(x)); }catch(e){ return ''; } }).filter(Boolean);
    if(!sm.length) removed.slice(-2).forEach(x=>{ try{ const t=logTxt(JSON.parse(x)); if(t) sm.push(t); }catch(e){} });
    out.push({id:hs(u+'|'+k+'|'+added.slice().sort().join('\u0001')+'|'+removed.slice().sort().join('\u0001')),u,t:now,k,a:added.length-c,c,d:removed.length-c,s:sm});
  });
  return out;
}
function logAppend(list){ if(!list.length) return false; try{ localStorage.setItem(LKEY,logMerge(J(list),localStorage.getItem(LKEY))); return true; }catch(e){ return false; } }
function logLabel(k){ if(LABEL[k]) return LABEL[k]; const t=Object.keys(TABKEYS).find(n=>TABKEYS[n].indexOf(k)>-1); return t||k; }
function viewLog(){
  const L=logArr(localStorage.getItem(LKEY)).slice().reverse(), U=usersGet()||{};
  const who=u=>u?((U[u]&&U[u].name)||'کاربر حذف‌شده'):'مدیر';
  const us=[...new Set(L.map(e=>e.u||''))];
  let f='', n=150;
  const draw=()=>{ const A=L.filter(e=>f==='*'||!f||(e.u||'')===f), V=A.slice(0,n);
    $('syLogL').innerHTML=V.length?V.map(e=>`<div class="sylog"><span class="sylt">${esc(fmtAt(e.t))}</span><b>${esc(who(e.u))}</b> · ${esc(logLabel(e.k))}:
      ${[e.a?fa(e.a)+' تازه':'',e.c?fa(e.c)+' اصلاح':'',e.d?fa(e.d)+' حذف':''].filter(Boolean).join('، ')}${Array.isArray(e.s)&&e.s.length?`<small>${e.s.map(x=>esc(x)).join(' · ')}</small>`:''}</div>`).join('')
      +(A.length>n?'<button type="button" id="syLogMore">بیشتر</button>':''):'<small>هنوز تغییری ثبت نشده است.</small>';
    on('syLogMore',()=>{ n+=150; draw(); }); };
  dlg('تاریخچه تغییرات',`<small>هر بار که یک سیستم اطلاعاتش را می‌فرستد، اینجا ثبت می‌شود: چه کسی، کی (زمان ارسال)، کدام بخش، چند ردیف تازه/اصلاح/حذف.</small>
    <label>کاربر<select id="syLogU"><option value="*">همه</option>${us.map(u=>`<option value="${esc(u)}">${esc(who(u))}</option>`).join('')}</select></label>
    <div id="syLogL"></div><button type="button" id="syBack">بازگشت</button>`);
  $('syLogU').addEventListener('change',e=>{ f=e.target.value; n=150; draw(); });
  on('syBack',()=>viewMain()); draw();
}
/* ---------- رمزگذاری ---------- */
const enc=new TextEncoder(), dec=new TextDecoder();
const hasCrypto=()=>!!(window.crypto && crypto.subtle);
function b64e(u8){ let s=''; for(let i=0;i<u8.length;i+=0x8000) s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000)); return btoa(s); }
function b64d(s){ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u; }
async function pipe(u8,ts){ return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(ts)).arrayBuffer()); }
function normPass(p){ return String(p||'').trim().replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-0x06F0)).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x0660)); }
async function derive(pass,saltB64){
  const km=await crypto.subtle.importKey('raw',enc.encode(normPass(pass)),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:b64d(saltB64),iterations:150000,hash:'SHA-256'},km,256);
  return b64e(new Uint8Array(bits));
}
const newSalt=()=>b64e(crypto.getRandomValues(new Uint8Array(16)));
const aesKey=raw=>crypto.subtle.importKey('raw',b64d(raw),'AES-GCM',false,['encrypt','decrypt']);
async function seal(keys,n){
  const at=new Date().toISOString();
  let body=enc.encode(JSON.stringify({keys,at})), g=0;
  try{ if(window.CompressionStream){ body=await pipe(body,new CompressionStream('gzip')); g=1; } }catch(e){ g=0; body=enc.encode(JSON.stringify({keys,at})); }
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aesKey(cfg.key),body));
  const ivs=b64e(iv);
  return {text:JSON.stringify({app:'nt-sync',v:2,at,n:n||0,salt:cfg.salt,iv:ivs,gz:g,data:b64e(ct)}), iv:ivs, at};
}
async function unseal(w,rawKey){
  let pt;
  try{ pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(w.iv)},await aesKey(rawKey),b64d(w.data))); }
  catch(e){ throw new Error('PASS'); }
  if(w.gz) pt=await pipe(pt,new DecompressionStream('gzip'));
  const o=JSON.parse(dec.decode(pt));
  if(!o || !o.keys || typeof o.keys!=='object') throw new Error('BAD');
  return o;
}

/* ---------- ارتباط با GitHub ---------- */
async function gh(path,opt){
  opt=opt||{};
  const h=Object.assign({'Accept':'application/vnd.github+json'},opt.headers||{});
  if(opt.auth && cfg.token) h['Authorization']='Bearer '+cfg.token;
  if(opt.body) h['Content-Type']='application/json';
  try{ return await fetch(API+path,{method:opt.method||'GET',headers:h,body:opt.body?JSON.stringify(opt.body):undefined,cache:'no-store'}); }
  catch(e){ throw new Error('NET'); }
}
async function bad(res){
  let msg=''; try{ msg=(await res.json()).message||''; }catch(e){}
  const rate = res.status===429 || (res.status===403 && (res.headers.get('x-ratelimit-remaining')==='0' || /rate limit/i.test(msg)));
  const e=new Error(res.status===401?'AUTH':rate?'RATE':(res.status===403||res.status===404)?'PERM':'HTTP');
  e.status=res.status; e.detail=msg; return e;
}
const repoPath=()=>`/repos/${DOWNER}/${DREPO}`;
async function getRef(){
  const r=await gh(`${repoPath()}/git/ref/tags/${TAG}`,{auth:true});
  if(r.status===404) return null;
  if(!r.ok) throw await bad(r);
  const j=await r.json();
  return (j && j.object && j.object.sha) || null;
}
function parseFile(t){ let w=null; try{ w=JSON.parse(t); }catch(e){} if(!w || w.app!=='nt-sync' || !w.data || !w.iv || !w.salt) throw new Error('BAD'); return w; }
/** at: شناسه دقیق نسخه. با شناسه، GitHub همیشه همان نسخه را می‌دهد؛ با نام برچسب ممکن است چند دقیقه نسخه قبلی را بدهد. */
async function getFile(auth,etag,at){
  const h={'Accept':'application/vnd.github.raw+json'}; if(etag) h['If-None-Match']=etag;
  const r=await gh(`${repoPath()}/contents/${FILE}?ref=${at||TAG}`,{auth,headers:h});
  if(r.status===304) return {same:true};
  if(r.status===404) return {none:true};
  if(!r.ok) throw await bad(r);
  return {w:parseFile(await r.text()), etag:r.headers.get('ETag')||''};
}
async function getRaw(){
  let r; try{ r=await fetch(`${RAW}/${DOWNER}/${DREPO}/${TAG}/${FILE}?t=${Date.now()}`,{cache:'no-store'}); }catch(e){ throw new Error('NET'); }
  if(r.status===404) return {none:true};
  if(!r.ok) throw new Error('HTTP');
  return {w:parseFile(await r.text()), etag:''};
}
async function getAny(etag){
  try{ return await getFile(!!cfg.token,etag); }
  catch(e){ if(e && e.message==='RATE') return await getRaw(); throw e; }
}
/** پرونده را روی نسخه parent می‌گذارد. اگر در همین فاصله سیستم دیگری ارسال کرده باشد، خطای MOVED می‌دهد
    (چیزی روی نوشته دیگران نوشته نمی‌شود). با force تاریخچه دور ریخته می‌شود تا مخزن بزرگ نشود. */
async function putFile(text,parent,force){
  const P=repoPath()+'/git';
  let r=await gh(P+'/blobs',{method:'POST',auth:true,body:{content:text,encoding:'utf-8'}}); if(!r.ok) throw await bad(r);
  const blob=(await r.json()).sha;
  r=await gh(P+'/trees',{method:'POST',auth:true,body:{tree:[{path:FILE,mode:'100644',type:'blob',sha:blob}]}}); if(!r.ok) throw await bad(r);
  const tree=(await r.json()).sha;
  r=await gh(P+'/commits',{method:'POST',auth:true,body:{message:'nt-data',tree,parents:(parent && !force)?[parent]:[]}}); if(!r.ok) throw await bad(r);
  const commit=(await r.json()).sha;
  if(parent){
    r=await gh(P+'/refs/tags/'+TAG,{method:'PATCH',auth:true,body:{sha:commit,force:!!force}});
    if(r.status===422){ let m=''; try{ m=(await r.clone().json()).message||''; }catch(e){}
      if(/fast.?forward/i.test(m)) throw new Error('MOVED');
      if(/does not exist/i.test(m)) r=await gh(P+'/refs',{method:'POST',auth:true,body:{ref:'refs/tags/'+TAG,sha:commit}}); }
  }else{
    r=await gh(P+'/refs',{method:'POST',auth:true,body:{ref:'refs/tags/'+TAG,sha:commit}});
    if(r.status===422){ let m=''; try{ m=(await r.clone().json()).message||''; }catch(e){} if(/already exists/i.test(m)) throw new Error('MOVED'); }
  }
  if(!r.ok) throw await bad(r);
  return commit;
}
function errText(e){
  const c=e && e.message;
  if(c==='ISSUE_CONFLICT')return 'یک فیلد خرابی دو مقدار متفاوت دارد. ارسال متوقف شد. برای انتخاب مقدار، تلاش دوباره را بزنید';
  if(c==='ISSUE_SCOPE')return 'تداخل پرونده خارج از دسترسی شماست. با مدیر سامانه هماهنگ کنید';
  if(c==='NET')  return 'اینترنت قطع است یا GitHub باز نمی‌شود';
  if(c==='AUTH') return 'کلید دسترسی اشتباه است یا تاریخ آن تمام شده است';
  if(c==='PERM') return 'کلید دسترسی اجازه نوشتن در مخزن ندارد';
  if(c==='RATE') return 'GitHub موقتاً اجازه نمی‌دهد — چند دقیقه بعد دوباره امتحان می‌شود';
  if(c==='PASS') return 'رمز اطلاعات درست نیست';
  if(c==='BAD')  return 'پرونده اطلاعات مشترک خراب است';
  if(c==='RESTORE_FAILED')return 'بازگردانی کامل نشد. ثبت جدید انجام ندهید و با مدیر سامانه تماس بگیرید';
  if(c==='FULL') return 'حافظه مرورگر پر است';
  return 'خطا در ارتباط با GitHub'+(e && e.status?' ('+e.status+')':'');
}

/* ---------- نوشتن در این سیستم و تازه کردن زبانه‌ها ---------- */
let frameKeys=null;
function keysOfFrame(i){
  if(!frameKeys) frameKeys=[];
  if(!frameKeys[i]){ const m={}; try{ (srcFor(i).match(/nt_[A-Za-z0-9_]+/g)||[]).forEach(k=>m[k]=1); }catch(e){} frameKeys[i]=m; }
  return frameKeys[i];
}
/* آخرین لحظه‌ای که کاربر در زبانه باز کاری کرده است */
let lastAct=0;
function watchFrame(){
  try{
    const fr=frames[active], w=fr && fr.contentWindow; if(!w || w.__ntW) return;
    const d=w.document; if(!d || d.readyState==='loading') return;
    w.__ntW=1; const hit=()=>{ lastAct=Date.now(); };
    ['input','keydown','pointerdown'].forEach(ev=>d.addEventListener(ev,hit,true));
  }catch(e){}
}
function reloadFrame(i,keepScroll){
  const old=frames[i]; if(!old) return;
  const on=old.classList.contains('on'); let y=0;
  if(keepScroll){ try{ y=old.contentWindow.scrollY||0; }catch(e){} }
  const fr=document.createElement('iframe');
  fr.setAttribute('title',DOCS[i].name); fr.setAttribute('allow','microphone; clipboard-write');
  if(on) fr.classList.add('on');
  old.replaceWith(fr); frames[i]=fr;                 // قاب تازه: بدون پرسش «خارج می‌شوید؟»
  if(on || (i===0 && tabAcc(DOCS[0].name)!=='h')){
    fr.srcdoc=srcFor(i); fr.dataset.loaded='1';
    if(on && y) fr.addEventListener('load',()=>setTimeout(()=>{ try{ fr.contentWindow.scrollTo(0,y); }catch(e){} },120),{once:true});
  }
}
let deferSince=0;
/** کاربر در زبانه باز، در یک کادر چیزی نوشته و هنوز همان‌جا است؟ */
function typing(){
  try{ const a=frames[active].contentDocument.activeElement;
       return !!(a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(checkbox|radio|button|submit)$/i.test(a.type||'') && a.value); }catch(e){ return false; }
}
/** اطلاعات این سیستم را با keys یکی می‌کند. اگر کاربر همین حالا در زبانه‌ای که باید تازه شود کار می‌کند، false برمی‌گرداند (کمی بعد). */
function applyKeys(keys,opt){
  opt=opt||{};
  const cur=collect(), changed={};
  Object.keys(cur).forEach(k=>{ if(!(k in keys)) changed[k]=1; });
  Object.keys(keys).forEach(k=>{ if(cur[k]!==keys[k]) changed[k]=1; });
  if(!Object.keys(changed).length){ deferSince=0; return true; }
  const hit=[]; let isBooted=true; try{ isBooted=!!ntBooted; }catch(e){}
  /* زبانه «امروز» بیشتر اطلاعات را فقط می‌خواند و خودش تازه می‌شود؛ فقط وقتی یادداشت‌های خودش عوض شده دوباره باز می‌شود */
  /* «امروز» و «مدیریت» اطلاعات را فقط می‌خوانند و خودشان تازه می‌شوند؛ فقط برای کلیدهای خودشان دوباره باز می‌شوند */
  const ownOf=i=>{ const n=DOCS[i]&&DOCS[i].name; return i===0?(TABKEYS[n]||null):((n==='مدیریت'||n==='میز خرید')?[]:null); };
  try{ frames.forEach((f,i)=>{ if(!f.dataset.loaded) return;
    const ks=ownOf(i)||Object.keys(keysOfFrame(i));
    if(ks.some(k=>changed[k])) hit.push(i); }); }catch(e){}
  if(!opt.now && isBooted && !document.hidden && hit.indexOf(active)>-1){
    const now=Date.now(); if(!deferSince) deferSince=now;
    if((now-lastAct<T.busy || typing()) && now-deferSince<T.maxDefer) return false;
  }
  deferSince=0;
  if(opt.keepPrev && total(cur)>0 && !lsSet(PREV,{at:Date.now(),keys:cur}))throw new Error('FULL');
  const written=[];
  try{ localStorage.setItem('ntbak_lock',String(Date.now())); }catch(e){}
  try{
    // Undo only successful writes, in reverse order. Never clear unrelated records.
    for(const k of Object.keys(changed)){
      if(k in keys)localStorage.setItem(k,keys[k]);
      else localStorage.removeItem(k);
      written.push(k);
    }
  }catch(e){
    let restored=true;
    for(const k of written.reverse()){
      try{
        if(k in cur)localStorage.setItem(k,cur[k]);
        else localStorage.removeItem(k);
      }catch(err){restored=false;}
    }
    throw new Error(restored?'FULL':'RESTORE_FAILED');
  }finally{try{localStorage.removeItem('ntbak_lock')}catch(e){}}
  try{ hit.forEach(i=>reloadFrame(i,true)); badges();
       if(hit.indexOf(0)<0 && frames[0].dataset.loaded) frames[0].contentWindow.postMessage({nt:'show'},'*');
       const mi=DOCS.findIndex(d=>d.name==='مدیریت'); if(mi>-1 && frames[mi] && frames[mi].dataset.loaded) frames[mi].contentWindow.postMessage({nt:'show'},'*'); }catch(e){}
  return true;
}

/* ---------- وضعیت روی صفحه ---------- */
let lastErr=null;      // آخرین خطا (برای نمایش در پنجره وضعیت)
let needCode=false;   // کلید یا رمز عوض شده: این کاربر کد اتصال جدید لازم دارد
let phase='', note='', busy=false, conflict=null, incoming=null, waiting=false, lastPush=0, lastChk=0, changedAt=0, dirtyAt=0, mayDirty=true, tip='';
/* ---------- حافظه مرورگر: localStorage سقف حدود ۵ میلیون حرف دارد (کلید + مقدار) ---------- */
const MEMCAP=5000000;
function memUse(){ let t=0; const K=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i), v=localStorage.getItem(k)||''; const n=k.length+v.length; t+=n; K.push([k,n]); } }catch(e){}
  K.sort((a,b)=>b[1]-a[1]); return {t,pct:Math.min(100,Math.round(t*100/MEMCAP)),top:K.slice(0,5)}; }
const mb=n=>fa((n*2/1048576).toFixed(1));
function memHTML(){ const u=memUse(), c=u.pct>=85?'bad':u.pct>=70?'warn':'';
  return `<div class="symem ${c}" id="syMem"><div class="symembar"><i style="width:${u.pct}%"></i></div><b>حافظه این سیستم: ${fa(u.pct)}٪</b> (${mb(u.t)} از حدود ${mb(MEMCAP)} مگابایت)
    ${u.pct>=70?'<br>حافظه نزدیک پر شدن است. عکس قطعه‌های خریده‌شده و پیوست پیش‌فاکتورهای بسته را پاک کنید.':''}
    <details><summary>بیشترین حجم</summary>${(u.top.filter(([k,n])=>n>20000).map(([k,n])=>`<div>${esc(LABEL[k]||LABEL[k.replace(/_th_v1$/,'_v1')]||k)}: ${mb(n)} مگابایت</div>`).join(''))||'<div>همه بخش‌ها کوچک هستند.</div>'}</details></div>`; }
/** نسخه سامانه روی همین دستگاه + «بررسی نسخه تازه» (کارش در pwa.js: ntPwa.forceUpdate) */
function verHTML(){ const g=n=>{ try{ return (document.querySelector('meta[name="'+n+'"]')||{}).content||''; }catch(e){ return ''; } };
  const v=g('nt-ver'), b=g('nt-build').slice(0,6);
  return `<div class="syver" id="syVer"><span>نسخه این دستگاه: <b>${esc(fa(v.replace(/\./g,'/')))}</b> <span dir="ltr">${esc(b)}</span></span><button type="button" id="syUpd">بررسی نسخه تازه</button></div>`; }
/** هشدار روزی یک بار، اگر حافظه از ۸۵٪ بیشتر شد */
function memWarn(){ try{ const u=memUse(), d=new Date().toDateString(); if(u.pct<85 || localStorage.getItem('ntk_memw')===d) return; localStorage.setItem('ntk_memw',d);
  toast('حافظه این سیستم '+fa(u.pct)+'٪ پر است. در «تنظیم» ببینید چه چیزی جا گرفته است.',true); }catch(e){} }
function toast(t,isBad){
  const el=$('ntSyToast'); if(!el) return;
  el.textContent=t; el.className='sytoast'+(isBad?' bad':''); el.hidden=false;
  clearTimeout(toast._t); toast._t=setTimeout(()=>{ el.hidden=true; },isBad?6000:3500);
}
const CLOUD=NTI.svg('sync',18);
function paint(){
  const b=$('ntSyBtn'), bar=$('ntSyBar'), s=st(), m=mode();
  if(!b) return;
  let cls='', txt='اطلاعات مشترک';
  if(m==='w'){
    if(conflict){ cls='err'; txt='نیاز به انتخاب'; }
    else if(phase==='busy'){ cls='busy'; txt='در حال همگام‌سازی…'; }
    else if(phase==='err'){ cls='err'; txt='همگام نشد'; }
    else if(phase==='off'){ cls='busy'; txt='بدون اینترنت'; }
    else { cls='ok'; txt=s.at?'همگام '+fmtAt(s.at).replace('امروز ',''):'ثبت‌کننده'; }
  }else if(m==='v'){
    if(phase==='busy'){ cls='busy'; txt='در حال دریافت…'; }
    else if(phase==='err'){ cls='err'; txt='دریافت نشد'; }
    else if(phase==='off'){ cls='busy'; txt='بدون اینترنت'; }
    else { cls='ok'; txt='مشاهده'; }
  }
  /* فرزندان دکمه یک بار ساخته می‌شوند؛ اگر وسط کلیک عوض شوند، کلیک گم می‌شود */
  let tx=b.querySelector('.tx');
  if(!tx || !b.querySelector('svg')){ b.innerHTML='<span class="d"></span>'+CLOUD+'<span class="tx"></span>'; tx=b.querySelector('.tx'); }
  if(b.className!=='sybtn '+cls) b.className='sybtn '+cls;
  if(tx.textContent!==txt){ tx.textContent=txt; b.setAttribute('aria-label','اطلاعات مشترک: '+txt); }
  b.title = m==='w'?(cfg.uid?'کاربر: '+(cfg.uname||''):isAdmin()?'سیستم مدیر':'این سیستم ثبت‌کننده است'):m==='v'?'این سیستم فقط مشاهده می‌کند':'اتصال به اطلاعات مشترک';
  /* نوار زیر زبانه‌ها */
  let show=false, bc='', bt='', bb='', act=null;
  if(m==='w' && conflict){ show=true; bc='err'; bt='اطلاعات مشترک با اطلاعات این سیستم فرق دارد. همگام‌سازی متوقف است.'; bb='انتخاب'; act=()=>viewConflict(); }
  else if((m==='w' || m==='v') && phase==='off'){ show=true; bc='new'; bb='تلاش دوباره'; act=()=>sync({manual:true});
    bt=m==='w'?'اینترنت نیست. ثبت‌ها روی همین گوشی ذخیره می‌شود و وقتی اینترنت آمد، خودکار فرستاده می‌شود.'+(unsent()?' (ثبت ارسال‌نشده دارد)':'')
             :'اینترنت نیست. اطلاعات آخرین دریافت نشان داده می‌شود: '+fmtAt(s.at); }
  else if((m==='w' || m==='v') && phase==='err'){ show=true; bc='err'; bt=(m==='w'?'همگام نشد — ':'دریافت نشد — ')+note+(m==='v'?'. اطلاعات نشان داده شده: '+fmtAt(s.at):''); bb='تلاش دوباره'; act=()=>sync({manual:true,reviewIssues:true}); if(needCode){ bb='وارد کردن کد'; act=()=>viewJoin(''); } }
  else if((m==='w' || m==='v') && waiting){ show=true; bc='new'; bt='اطلاعات جدید رسید.'; bb='نمایش'; act=()=>sync({now:true}); }
  else if(m==='w' && tip){ show=true; bc='new'; bt=tip; bb='دیدم'; act=()=>{ tip=''; paint(); }; }
  else if(m==='v'){ show=true; bt='حالت مشاهده — آخرین اطلاعات: '+fmtAt(s.at)+(s.at?'':' (هنوز دریافت نشده)'); bb='تازه‌سازی'; act=()=>sync({manual:true}); }
  if(bar.hidden!==!show) bar.hidden=!show;
  const bcl='sybar'+(bc?' '+bc:''); if(bar.className!==bcl) bar.className=bcl;
  const btEl=$('ntSyBarT'); if(btEl.textContent!==bt) btEl.textContent=bt;
  const bbEl=$('ntSyBarB'); if(bbEl.hidden!==!bb) bbEl.hidden=!bb; if(bbEl.textContent!==bb) bbEl.textContent=bb; bbEl.onclick=act;
}
function setPhase(p,n){ phase=p; note=n||''; if(p!=='busy') stage=0; paint(); try{ window.dispatchEvent(new Event('ntsyncphase')); }catch(e){} }
/** مرحله همگام‌سازی (برای صفحه آغاز): ۱ دریافت، ۲ باز کردن و ادغام، ۳ ارسال */
let stage=0; function setStage(i){ stage=i; try{ window.dispatchEvent(new Event('ntsyncphase')); }catch(e){} }

/* ---------- همگام‌سازی ---------- */
/** اطلاعات مشترک را می‌گیرد (اگر تغییر کرده)، با این سیستم ادغام می‌کند، و اگر این سیستم چیز تازه‌ای دارد می‌فرستد. */
async function sync(opt){
  opt=opt||{}; if(opt.manual) opt.verify=true;
  const m=mode();
  if((m!=='w' && m!=='v') || busy || (conflict && !opt.resolve)) return;
  busy=true; if(!waiting) setPhase('busy');
  let again=false;
  try{
    lastChk=Date.now(); setStage(1);
    /* ۱) اطلاعات مشترک فعلی */
    let ref=null, s=st();
    const reuse = waiting && incoming && !opt.manual && Date.now()-incoming.t<30000;   // کاربر مشغول بود: همان که گرفته شده
    if(reuse){ ref=incoming.ref||null; }
    else if(m==='w'){
      ref=await getRef();
      if(opt.replace) incoming=null;                     // رمز جدید: اطلاعات مشترک قبلی خوانده نمی‌شود
      else if(ref && (ref!==s.sha || opt.verify) && !(incoming && incoming.ref===ref)){
        const f=await getFile(true,'',ref);
        if(f.none) ref=null;
        else if(ref===s.sha && f.w.iv===s.iv){ /* همان است که این سیستم دارد */ }
        else{ const o=await unseal(f.w,cfg.key); incoming={keys:pick(o.keys),ref,iv:f.w.iv,at:f.w.at,n:f.w.n||0,t:Date.now(),fix:ref===s.sha}; }
      }
      if(!ref || (ref===s.sha && !(incoming && incoming.fix && incoming.ref===ref))) incoming=null;
    }else{
      const f=await getAny(opt.manual?'':s.etag);
      if(f.none){ busy=false; setPhase('err',DATA_PRIVATE?'اطلاعات به مخزن خصوصی رفته است. از مدیر کد اتصال بگیرید':'اطلاعات مشترک هنوز ارسال نشده است'); return; }
      if(f.same || f.w.iv===s.iv){ if(f.etag) stSet({etag:f.etag}); incoming=null; }
      else{
        if(f.w.salt!==cfg.salt) throw new Error('PASS');
        const o=await unseal(f.w,cfg.key); incoming={keys:pick(o.keys),ref:'',iv:f.w.iv,at:f.w.at,etag:f.etag,n:f.w.n||0,t:Date.now()};
      }
    }
    /* ۲) ادغام اطلاعات تازه در این سیستم */
    setStage(2);
    let base=baseGet(), local=collect();
    if(incoming){
      const first=!s.iv && !s.sha;                       // این سیستم تا حالا همگام نشده است
      if(m==='w' && fullWriter() && !base && !opt.resolve && total(local)>0 && hashOf(incoming.keys)!==hashOf(local)){
        conflict=incoming; busy=false; waiting=false; setPhase('ok'); viewConflict(); return;
      }
      if(opt.resolve==='give') base=incoming.keys;       // اطلاعات این سیستم جای اطلاعات مشترک را می‌گیرد
      let merged;
      mergeNote={};
      if(opt.resolve==='take' || m==='v') merged=incoming.keys;
      else if(opt.resolve==='give') merged=outgoing(local,incoming.keys);
      else {
        reviewIssues=!!(opt.manual&&opt.reviewIssues);
        try{merged=mergeAll(base||{},local,incoming.keys)}finally{reviewIssues=false}
        if(hashOf(collect())!==hashOf(local))throw new Error('ISSUE_CONFLICT');
      }
      if(!applyKeys(merged,{now:opt.now||opt.manual||first||!!opt.resolve,keepPrev:first||opt.resolve==='take'})){
        waiting=true; busy=false; setPhase('ok'); return;                  // کاربر مشغول است: کمی بعد
      }
      waiting=false; conflict=null;
      /* فقط «آخرین اتصال» یا لیست کاربران عوض شده؟ پس پیامی لازم نیست */
      const real=Object.keys(Object.assign({},local,merged)).some(k=>!QUIET[k] && local[k]!==merged[k]);
      baseSet(incoming.keys);
      stSet({sha:incoming.ref||s.sha||'',iv:incoming.iv,at:incoming.at,n:incoming.n,hash:hashOf(incoming.keys),etag:incoming.etag||s.etag||''});
      const dup=Object.keys(mergeNote);
      if(dup.length) tip='در «'+dup.map(k=>LABEL[k]||k).join('»، «')+'» دو سیستم هم‌زمان یک ردیف را تغییر داده بودند. آن بخش را بررسی کنید؛ اگر ردیفی دو بار آمده، نسخه اضافه را پاک کنید.';
      else if(!first && !opt.resolve && m==='w'){ if(real) toast('اطلاعات جدید از سیستم دیگر رسید'); }
      else if(m==='v' && !first && real) toast('اطلاعات جدید نشان داده شد — '+fmtAt(incoming.at));
      incoming=null; local=collect(); base=baseGet(); s=st();
    }
    /* ۳) ارسال نوشته‌های این سیستم */
    setStage(3);
    if(m==='w'){
      if(!isAdmin() && base && local[UKEY]!==base[UKEY]){    // لیست کاربران فقط از مدیر می‌آید
        try{ if(base[UKEY]===undefined) localStorage.removeItem(UKEY); else localStorage.setItem(UKEY,base[UKEY]); }catch(e){}
        local=collect();
      }
      let out=outgoing(local,base||{}), h=hashOf(out);
      if(touchSeen(h!==s.hash)){ local=collect(); out=outgoing(local,base||{}); h=hashOf(out); }
      const must = !ref || h!==s.hash || opt.replace;
      if(must){
        const now=Date.now();
        const hold = !opt.force && !opt.manual && !opt.resolve && ref && ((lastPush && now-lastPush<T.gap) || (now-changedAt<T.deb && now-(dirtyAt||now)<T.maxWait));
        if(hold){ mayDirty=true; if(!dirtyAt) dirtyAt=now; }
        else{
          try{ if(base && logAppend(logMake(base,local))){ local=collect(); out=outgoing(local,base||{}); h=hashOf(out); } }catch(e){}
          const n=((s.n||0)+1), squash=n>=T.squash || opt.replace;
          const z=await seal(out,squash?0:n);
          let sha;
          try{ sha=await putFile(z.text,ref,squash); }
          catch(e){ if(e && e.message==='MOVED'){ again=true; sha=null; } else throw e; }
          if(sha){
            baseSet(out); stSet({sha,hash:h,iv:z.iv,at:z.at,n:squash?0:n,sent:z.at}); lastPush=Date.now(); dirtyAt=0;
          }
        }
      }else{ dirtyAt=0; if(!base) baseSet(out); }
    }
    if(!again){ needCode=false; setPhase('ok'); }
  }catch(e){
    const c=e && e.message;
    if(cfg.uid && (c==='PASS' || c==='AUTH')){ needCode=true; setPhase('err','کلید یا رمز اطلاعات عوض شده است. از مدیر کد اتصال جدید بگیرید'); }
    else if(c==='PASS'){ setPhase('err','رمز اطلاعات مشترک عوض شده است'); viewPass(m); }
    else if(c==='NET') setPhase('off',errText(e));     // بدون اینترنت: ثبت‌ها روی همین سیستم می‌ماند و بعداً فرستاده می‌شود
    else setPhase('err',errText(e));
    lastErr={t:note,at:Date.now()};
  }finally{ busy=false; }
  if(!again && phase==='ok' && !checkMe()) return;
  if(again && (opt._n||0)>=4){setPhase('err','اطلاعات مشترک چند بار تغییر کرد. ارسال تأیید نشد. دوباره تلاش کنید');return; }
  if(again && (opt._n||0)<4) return sync(Object.assign({},opt,{_n:(opt._n||0)+1,replace:false}));
  if(opt.manual && phase==='ok' && !waiting) toast(m==='v'?'اطلاعات به‌روز است — '+fmtAt(st().at):'همگام شد — '+fmtAt(st().at));
}
/** این سیستم نوشته‌ای دارد که هنوز ارسال نشده است؟ */
function unsent(){ try{ return hashOf(outgoing(collect(),baseGet()||{}))!==st().hash; }catch(e){ return false; } }
function tick(){
  watchFrame();
  const m=mode(); if((m!=='w' && m!=='v') || busy || conflict) return;
  const now=Date.now();
  if(waiting){ sync({}); return; }
  /* «همگام‌سازی خودکار» خاموش (تنظیم بخش خرید؛ فقط همین سیستم): فقط با دکمه همگام‌سازی */
  try{ if(localStorage.getItem('ntui_noauto')==='1') return; }catch(e){}
  if(phase==='err' || phase==='off'){ if(now-lastChk>(phase==='off'?Math.min(T.retry,30000):T.retry)) sync({}); return; }
  if(document.hidden) { if(m==='v') return; }
  if(now-lastChk >= (m==='w'?T.pollW:T.poll)){ sync({}); return; }
  if(m!=='w' || !mayDirty) return;
  const h=hashOf(outgoing(collect(),baseGet()||{}));
  if(h===st().hash){ mayDirty=false; dirtyAt=0; return; }
  if(!dirtyAt) dirtyAt=now;
  const quiet = now-changedAt>=T.deb, late = now-dirtyAt>=T.maxWait;
  if((quiet || late) && now-lastPush>=T.gap) sync({});
}

/* ---------- پنجره تنظیم ---------- */
function dlg(title,html){ $('ntSyH').textContent=title; $('ntSyBody').innerHTML=html; $('ntSyDlg').hidden=false; try{ $('ntSyDlg').scrollTop=0; }catch(e){} }
function dlgClose(){ $('ntSyDlg').hidden=true; $('ntSyBody').innerHTML=''; }
function msg(t,isBad){ const el=$('syMsg'); if(el){ el.textContent=t||''; el.className='symsg'+(isBad?' bad':''); if(t){ try{ el.scrollIntoView({block:'nearest'}); }catch(e){} } } }
function on(id,fn){ const el=$(id); if(el) el.addEventListener('click',fn); }
/** دکمه‌ای که برای کارهای برگشت‌ناپذیر باید دو بار زده شود */
function armEl(el,again,fn){
  if(!el) return; const t0=el.textContent; let t=null;
  el.addEventListener('click',()=>{
    if(t){ clearTimeout(t); t=null; el.textContent=t0; fn(); return; }
    el.textContent=again; t=setTimeout(()=>{ t=null; el.textContent=t0; },5000);
  });
}
const arm=(id,again,fn)=>armEl($(id),again,fn);
function lock(v){ document.querySelectorAll('#ntSyBody button').forEach(b=>{ if(b.id!=='syClose') b.disabled=v; }); }
const showBox='<label class="chk"><input type="checkbox" id="syShow">نمایش رمزها</label>';
function bindShow(){ const c=$('syShow'); if(c) c.addEventListener('change',()=>document.querySelectorAll('#ntSyBody input[data-p]').forEach(i=>{ if(i.classList.contains('ntsec')) i.classList.toggle('show',c.checked); else i.type=c.checked?'text':'password'; })); }
/* کادرهای رمز، کلید و رمز ورود: «مدیر گذرواژه» گوگل/مرورگر نباید آن‌ها را ذخیره یا پیشنهاد کند
   (وگرنه کلید در حساب گوگل می‌ماند و در کادر رمز ورود پیشنهاد می‌شود). نوع text با نقطه‌گذاری CSS. */
const SEC_OK=(()=>{ try{ return CSS.supports('-webkit-text-security','disc'); }catch(e){ return false; } })();
function noSave(root){ if(!SEC_OK || !root || !root.querySelectorAll) return;
  const L=root.matches&&root.matches('input[type=password]')?[root]:root.querySelectorAll('input[type=password]');
  L.forEach(i=>{ i.type='text'; i.classList.add('ntsec'); i.setAttribute('autocomplete','off'); i.setAttribute('autocapitalize','off'); i.setAttribute('autocorrect','off'); i.setAttribute('spellcheck','false'); i.setAttribute('data-lpignore','true'); i.setAttribute('data-1p-ignore',''); }); }
try{ noSave(document.body); new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{ if(n.nodeType===1) noSave(n); }))).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
const NOCRYPTO='<div class="symsg bad">این مرورگر رمزگذاری را پشتیبانی نمی‌کند. سامانه را با مرورگر Edge یا Chrome و از آدرس اینترنتی باز کنید.</div>';
async function copyText(t){
  try{ if(navigator.clipboard && window.isSecureContext){ await navigator.clipboard.writeText(t); return true; } }catch(e){}
  try{ const ta=document.createElement('textarea'); ta.value=t; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;top:0;left:0;opacity:0';
       document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0,t.length); const ok=document.execCommand('copy'); ta.remove(); return ok; }catch(e){ return false; }
}

/* ---------- کاربران ---------- */
function usersGet(src){
  try{ const o=JSON.parse((src===undefined?localStorage.getItem(UKEY):src)||'null'); return (o && isObj(o.users))?o.users:null; }catch(e){ return null; }
}
function usersSet(users){
  try{ localStorage.setItem(UKEY,JSON.stringify({users})); }catch(e){ toast('ذخیره نشد — حافظه مرورگر پر است',true); return; }
  mayDirty=true; changedAt=0; sync({force:true});
}
function seenGet(){ try{ const o=JSON.parse(localStorage.getItem(SKEY)||'null'); return isObj(o)?o:{}; }catch(e){ return {}; } }
function devLabel(){
  const u=navigator.userAgent||'';
  return /Android/i.test(u)?'اندروید':/iPhone|iPad/i.test(u)?'آیفون':/Windows/i.test(u)?'ویندوز':/Mac/i.test(u)?'مک':'دستگاه دیگر';
}
/** این سیستم «آخرین اتصال» خودش را ثبت می‌کند (هر ۱۵ دقیقه، یا همراه ارسال بعدی) */
function touchSeen(dirty){
  if(!cfg.uid) return false;
  const seen=seenGet(), mine=seen[cfg.uid], age=mine&&mine.at?Date.now()-Date.parse(mine.at):Infinity;
  if(!(age>=T.seen || (dirty && age>=T.seenMin))) return false;
  seen[cfg.uid]={at:new Date().toISOString(),dev:devLabel()};
  try{ localStorage.setItem(SKEY,JSON.stringify(seen)); }catch(e){ return false; }
  return true;
}
function accText(a){
  if(!a) return 'کامل (همه زبانه‌ها)';
  const w=[], r=[]; DOCS.forEach(d=>{ if(a[d.name]==='w') w.push(d.name); else if(a[d.name]==='r') r.push(d.name); });
  return ((w.length?'ثبت: '+w.join('، '):'')+(w.length&&r.length?' · ':'')+(r.length?'مشاهده: '+r.join('، '):'')) || 'بدون دسترسی';
}
/** بعد از هر همگام‌سازی: دسترسی این سیستم همان است که مدیر تعیین کرده؟ */
function checkMe(){
  if(!cfg.uid || mode()!=='w') return true;
  const b=baseGet(), U=b?usersGet(b[UKEY]||''):null;      // از آخرین نسخه اطلاعات مشترک، نه از نسخه این سیستم
  if(!U) return true;                                     // لیست کاربران در دسترس نیست: چیزی عوض نمی‌شود
  const me=U[cfg.uid];
  if(!me || me.off){ revoke(); return false; }
  const a=isObj(me.acl)?me.acl:null, dv=Array.isArray(me.dev)&&me.dev.length?me.dev:null;
  const dp=typeof me.dept==='string'?me.dept.slice(0,40):'', ag=(me.ag==='nb'||me.ag==='th')?me.ag:'';
  const sv=Array.isArray(me.sees)&&me.sees.length?me.sees.map(String).slice(0,60):null;
  const sc=typeof me.sec==='string'?me.sec.slice(0,12):'', ss=Array.isArray(me.secs)&&me.secs.length>1?me.secs.map(String).slice(0,10):null, rl=/^[msr]$/.test(me.role||'')?me.role:'';
  if(J(ss)!==J(cfg.secs||null) || rl!==(cfg.role||'') || J(a)!==J(acl()) || (me.name||'')!==(cfg.uname||'') || J(dv)!==J(cfg.devs||null) || !!me.nopin!==!!cfg.nopin || dp!==(cfg.dept||'') || !!me.appr!==!!cfg.appr || ag!==(cfg.ag||'') || J(sv)!==J(cfg.sees||null) || sc!==(cfg.sec||'')){
    if(me.appr) cfg.appr=1; else delete cfg.appr;
    if(a) cfg.acl=a; else delete cfg.acl;
    if(me.nopin) cfg.nopin=1; else delete cfg.nopin;
    if(dv) cfg.devs=dv; else delete cfg.devs;
    if(dp) cfg.dept=dp; else delete cfg.dept;
    if(ag) cfg.ag=ag; else delete cfg.ag;
    if(sv) cfg.sees=sv; else delete cfg.sees;
    if(sc) cfg.sec=sc; else delete cfg.sec;
    if(ss) cfg.secs=ss; else delete cfg.secs;
    if(rl) cfg.role=rl; else delete cfg.role;
    cfg.uname=me.name||''; lsSet(CFG,cfg);
    toast('دسترسی این سیستم تغییر کرد — سامانه دوباره باز می‌شود'); setTimeout(()=>location.reload(),900);
    return false;
  }
  return true;
}
/** مدیر دسترسی را قطع کرده است: اطلاعات از این سیستم برداشته می‌شود */
function revoke(){
  try{ Object.keys(collect()).forEach(k=>localStorage.removeItem(k)); [STK,BASE,PREV,'ntsync_pin_v1'].forEach(k=>localStorage.removeItem(k)); }catch(e){}
  cfg={mode:'off',revoked:1}; lsSet(CFG,cfg);
  location.reload();
}

/* --- کد اتصال: کلید و رمز اطلاعات، قفل‌شده با رمز ۶ رقمی --- */
const u64e=u8=>b64e(u8).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const u64d=s=>b64d(s.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((s.length+3)%4));
const pinNorm=p=>normPass(p).replace(/\D/g,'');
async function pinKey(pin,salt){
  const km=await crypto.subtle.importKey('raw',enc.encode(pinNorm(pin)),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:400000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function codeMake(uid,pin){
  const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12));
  const body=enc.encode(JSON.stringify({v:1,o:OWNER,r:REPO,d:cfg.d||'',t:cfg.token,k:cfg.key,s:cfg.salt,u:uid}));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await pinKey(pin,salt),body));
  return 'NT1.'+u64e(salt)+'.'+u64e(iv)+'.'+u64e(ct);
}
const CODE_RE=/NT1\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{20,}/;
function codeFind(t){ const m=CODE_RE.exec(String(t||'').replace(/[\s​-‏‪-‮⁦-⁩]+/g,'')); return m?m[0]:''; }
async function codeOpen(code,pin){
  const p=code.split('.');
  let pt;
  try{ pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:u64d(p[2])},await pinKey(pin,u64d(p[1])),u64d(p[3])); }catch(e){ throw new Error('PIN'); }
  const o=JSON.parse(dec.decode(pt));
  if(!o || !o.t || !o.k || !o.s || !o.u) throw new Error('PIN');
  return o;
}
/** لینک اتصال همیشه به آدرس اینترنتی سامانه اشاره می‌کند (نه به پرونده روی همین سیستم) */
const joinLink=code=>(/^https?:$/.test(location.protocol)?location.href.split('#')[0].split('?')[0]:'https://'+OWNER+'.github.io/'+REPO+'/'+encodeURIComponent('سامانه-نت.html'))+'#join='+code;
function hashCode(){
  const m=/[#&]join=([^&]+)/.exec(location.hash||''); if(!m) return '';
  try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){}
  try{ return codeFind(decodeURIComponent(m[1])); }catch(e){ return ''; }
}
function viewJoin(code){
  const locked=!!window.ntLocked;
  dlg(locked?'ورود به سامانه':'اتصال به اطلاعات مشترک',`
    ${cfg.revoked?'<div class="symsg bad">دسترسی این سیستم قطع شده است. برای اتصال دوباره، از مدیر کد اتصال جدید بگیرید.</div>':''}
    ${needCode?'<div class="symsg bad">کلید یا رمز اطلاعات عوض شده است. از مدیر کد اتصال جدید بگیرید.</div>':''}
    <p>${code?'کد اتصال از لینک خوانده شد. رمز ۶ رقمی را که از مدیر گرفته‌اید وارد کنید.':'کد اتصال و رمز ۶ رقمی را که از مدیر گرفته‌اید وارد کنید.'}</p>
    ${hasCrypto()?'':NOCRYPTO}
    <div class="symsg" id="syMsg"></div>
    <label ${code?'hidden':''}>کد اتصال (یا لینک اتصال)<textarea id="syCode" rows="3" dir="ltr" spellcheck="false" autocomplete="off">${esc(code||'')}</textarea></label>
    <label>رمز ۶ رقمی<input id="syPin" type="text" inputmode="numeric" autocomplete="off" maxlength="12"></label>
    <button type="button" class="go" id="syJoin">اتصال</button>
    ${mode()==='w'||mode()==='v'?'<small>با اتصال، تنظیم قبلی این سیستم جایگزین می‌شود.</small>':''}
    <button type="button" id="syOther">${DATA_PRIVATE?'بازیابی سیستم مدیر…':'سیستم مدیر، یا مشاهده با رمز اطلاعات…'}</button>
    ${locked?'':'<button type="button" id="syClose">بستن</button>'}`);
  on('syJoin',join);
  $('syPin').addEventListener('keydown',e=>{ if(e.key==='Enter') join(); });
  on('syOther',viewSetup);
  on('syClose',dlgClose);
  try{ (code?$('syPin'):$('syCode')).focus(); }catch(e){}
}
async function join(){
  if(!hasCrypto()) return;
  const code=codeFind($('syCode').value), pin=pinNorm($('syPin').value);
  if(!code){ msg('کد اتصال درست نیست. کد را کامل کپی کنید.',true); return; }
  if(pin.length<6){ msg('رمز ۶ رقمی را وارد کنید',true); return; }
  lock(true); msg('در حال اتصال…');
  const keep=cfg, ko=OWNER, kr=REPO;
  const fail=t=>{ cfg=keep; OWNER=ko; REPO=kr; setData(cfg.d); lsSet(CFG,cfg); lock(false); msg(t,true); };
  try{
    let c; try{ c=await codeOpen(code,pin); }catch(e){ return fail('رمز ۶ رقمی یا کد اتصال درست نیست'); }
    if(c.o) OWNER=c.o; if(c.r) REPO=c.r; setData(c.d);
    cfg={token:c.t,key:c.k,salt:c.s};
    const ref0=await getRef();
    const f=ref0?await getFile(true,'',ref0):{none:true};
    if(f.none) return fail('اطلاعات مشترک پیدا نشد');
    let o; try{ if(f.w.salt!==c.s) throw new Error('PASS'); o=await unseal(f.w,c.k); }catch(e){ return fail('این کد قدیمی است. از مدیر کد اتصال جدید بگیرید.'); }
    const U=usersGet(o.keys[UKEY]||''), me=U && U[c.u];
    if(!me || me.off) return fail('این کد دیگر معتبر نیست. از مدیر کد اتصال جدید بگیرید.');
    cfg={mode:'w',token:c.t,key:c.k,salt:c.s,uid:c.u,uname:me.name||'',o:OWNER,r:REPO}; if(c.d) cfg.d=c.d; if(isObj(me.acl)) cfg.acl=me.acl;
    lsSet(CFG,cfg); lsSet(STK,{}); try{ localStorage.removeItem(BASE); }catch(e){}
    incoming=null; conflict=null; waiting=false; needCode=false;
    await sync({force:true});
    if((phase==='err'||phase==='off')){ const n=note; lsSet(STK,{}); return fail(n); }
    if(conflict) return;
    toast('وصل شد — سامانه دوباره باز می‌شود'); setTimeout(()=>location.reload(),700);
  }catch(e){ fail(e && e.message==='AUTH'?'این کد دیگر معتبر نیست (کلید باطل شده است). از مدیر کد جدید بگیرید.':errText(e)); }
}

/* --- لیست کاربران (فقط سیستم مدیر) --- */
function viewUsers(){
  const U=usersGet()||{}, S=seenGet();
  const ids=Object.keys(U).sort((a,b)=>String(U[a].name||'').localeCompare(String(U[b].name||''),'fa'));
  dlg('کاربران',`
    <div class="symsg" id="syMsg"></div>
    ${ids.length?ids.map(id=>{ const u=U[id], s=S[id];
      return `<div class="syuser${u.off?' off':''}" data-id="${esc(id)}">
        <b>${esc(u.name||'بدون نام')}${u.off?'<span class="sychip">قطع شده</span>':''}</b>
        <small>${Array.isArray(u.dev)&&u.dev.length?'راننده — فقط '+esc(u.dev.join('، ')):esc(accText(isObj(u.acl)?u.acl:null))+(secLabel(secGuess(u))?' — '+esc(secsLabel(secsOf(u).length?secsOf(u):[secGuess(u)])):(u.dept?' — بخش '+esc(u.dept):''))+(roleName(u.role)?' — '+esc(roleName(u.role)):'')+(Array.isArray(u.sees)&&u.sees.length?' — '+fa(u.sees.length)+' دستگاه':'')}</small>
        <small>آخرین اتصال: ${s&&s.at?esc(fmtAt(s.at))+(s.dev?' ('+esc(s.dev)+')':''):'هنوز وصل نشده'}</small>
        <div class="syub"><button type="button" data-act="code">کد اتصال</button><button type="button" data-act="edit">دسترسی</button><button type="button" data-act="off">${u.off?'وصل دوباره':'قطع دسترسی'}</button><button type="button" class="warn" data-act="del">حذف</button></div>
      </div>`; }).join(''):'<p>هنوز کاربری ساخته نشده است. برای هر همکار یا هر سیستم، یک کاربر بسازید.</p>'}
    <button type="button" class="go" id="syUNew">کاربر جدید</button>
    <button type="button" id="syURef">تازه‌سازی لیست</button>
    <small>«آخرین اتصال» حدود ۱۵ دقیقه دقت دارد. سیستم‌هایی که فقط با رمز اطلاعات وصل شده‌اند در این لیست نیستند.</small>
    <button type="button" id="syBack">بازگشت</button>`);
  document.querySelectorAll('#ntSyBody .syuser').forEach(row=>{
    const id=row.dataset.id;
    row.querySelector('[data-act="code"]').addEventListener('click',()=>{ if(U[id].off){ msg('این کاربر قطع شده است. اول «وصل دوباره» را بزنید.',true); return; } viewCode(id); });
    row.querySelector('[data-act="edit"]').addEventListener('click',()=>viewUserEdit(id));
    row.querySelector('[data-act="off"]').addEventListener('click',()=>{ const X=usersGet()||{}; if(!X[id]) return; if(X[id].off) delete X[id].off; else X[id].off=true; usersSet(X); viewUsers(); toast(X[id].off?'دسترسی «'+X[id].name+'» قطع شد':'«'+X[id].name+'» دوباره وصل شد'); });
    armEl(row.querySelector('[data-act="del"]'),'حذف شود؟',()=>{ const X=usersGet()||{}; delete X[id]; usersSet(X); viewUsers(); toast('کاربر حذف شد'); });
  });
  on('syUNew',()=>viewUserEdit(null));
  on('syURef',async()=>{ lock(true); await sync({manual:true}); viewUsers(); });
  on('syBack',viewMain);
}
/* ---- کاربر جدید (طرح ۱۴۰۵/۰۸/۰۹): نوع کاربر، بخش الزامی، دستگاه‌هایی که می‌بیند، دسترسی سه‌تایی ----
   بخش‌ها: تولید، استخراج، نگهداری و تعمیرات، تدارکات (مأمور نهبندان / مأمور تهران / هر دو)، انبار.
   ذخیره: u.sec، u.dept (تولید/استخراج/نگهداری)، u.ag (nb/th)، u.sees (دستگاه‌های انتخاب‌شده؛ خالی = همه دستگاه‌های بخش)، u.acl */
const KHL=['میز خرید','باکس سندپرداز','خرید هفتگی','آب شیرین','خدمات تدارکات','پیش‌فاکتور','فاکتور خرید'];
const SICO={prod:'<path d="M3 21V10l5 3V10l5 3V5h4l1 16zM3 21h18"/>',mine:'<path d="M3 20h18M5 20l4-7 3 3 3-6 4 10"/><path d="M14 4l3 3"/>',
  pm:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',kh:'<path d="M3 4h2l2.4 11h11L21 7H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
  anbar:'<path d="M3 9l9-5 9 5v11H3z"/><path d="M8 20v-6h8v6"/>',boss:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'};
const SECS=[{k:'prod',n:'کارخانه',dept:'تولید',ic:'prod',sub:'خردایش و تولید'},{k:'mine',n:'استخراج',dept:'استخراج',ic:'mine'},{k:'pm',n:'نگهداری و تعمیرات',dept:'نگهداری و تعمیرات',ic:'pm',all:1},
  {k:'kh_nb',n:'مأمور نهبندان',kh:1,ag:'nb',sub:'باکس، هفتگی، آب، خدمات، پیش‌فاکتور، فاکتور'},{k:'kh_th',n:'مأمور تهران',kh:1,ag:'th',sub:'باکس، خدمات، پیش‌فاکتور، فاکتور'},
  {k:'kh_all',n:'هر دو مأمور',kh:1,ag:'',sub:'سرپرست تدارکات'},{k:'anbar',n:'انبار',ic:'anbar'},
  {k:'boss',n:'مدیریت کل',ic:'boss',sub:'خلاصه همه واحدها و مبلغ‌ها؛ فقط دیدن'}];
/** نقش کاربر در واحد: m مدیر (تأیید)، s سرپرست، r ثبت‌کننده */
const ROLES=[['m','مدیر'],['s','سرپرست'],['r','ثبت‌کننده']];
const roleName=r=>(ROLES.find(x=>x[0]===r)||[])[1]||'';
/** واحدهای کاربر (u.secs؛ کاربر قدیمی: u.sec) به ترتیب SECS */
const secsOf=u=>{ const L=u&&Array.isArray(u.secs)&&u.secs.length?u.secs:(u&&u.sec?[u.sec]:[]); return SECS.map(x=>x.k).filter(k=>L.indexOf(k)>-1); };
const secOf=k=>SECS.find(x=>x.k===k)||null;
const secLabel=k=>{ const x=secOf(k); return !x?'':(x.kh?'تدارکات — '+x.n:x.n); };
const secsLabel=L=>(L||[]).map(secLabel).filter(Boolean).join(' + ');
/** نام ردیف‌های دسترسی: زبانه‌های نت + فرم‌های بخش خرید (هر فرم جدا) */
function aclNames(){ const KHT=['میز خرید','لیست خرید','پیش‌فاکتور','فاکتور خرید'], has=n=>DOCS.some(d=>d.name===n);
  const nt=DOCS.filter(d=>KHT.indexOf(d.name)<0).map(d=>d.name), kh=[];
  if(has('میز خرید')) kh.push('میز خرید'); if(has('لیست خرید')) SUBF['لیست خرید'].forEach(n=>kh.push(n)); ['پیش‌فاکتور','فاکتور خرید'].forEach(n=>{ if(has(n)) kh.push(n); });
  return {nt,kh}; }
/** دسترسی پیش‌فرض هر بخش */
function secAcl(k){ const N=aclNames(), all=N.nt.concat(N.kh), a={}; all.forEach(n=>{ a[n]='h'; });
  const set=(n,v)=>{ if(all.indexOf(n)>-1) a[n]=v; };
  if(k==='prod'||k==='mine'){ set('امروز','r'); set('مدیریت','r'); ['توقف شیفت','دفترچه قرائت','ثبت مشکلات'].forEach(n=>set(n,'w')); }
  else if(k==='pm') N.nt.forEach(n=>set(n,'w'));
  else if(/^kh_/.test(k)){ N.kh.forEach(n=>set(n,'w')); set('درخواست خرید','r'); if(k==='kh_th'){ set('خرید هفتگی','h'); set('آب شیرین','h'); } }
  else if(k==='anbar'){ set('انبار','w'); set('برنامه هفتگی انبار','w'); set('درخواست خرید','r'); }
  else if(k==='boss'){ set('مدیریت','r'); set('پیش‌فاکتور','r'); set('فاکتور خرید','r'); }
  return a; }
/** دسترسی چند واحد: بیشترین دسترسی هر ردیف */
function secsAcl(L){ const o={}; (L||[]).forEach(k=>{ const a=secAcl(k); Object.keys(a).forEach(n=>{ if(!o[n] || RANK[a[n]]>RANK[o[n]]) o[n]=a[n]; }); }); return o; }
/** بخش کاربر قدیمی (بدون u.sec): از مأمور خرید، بخش دستگاه‌ها یا دسترسی خرید */
function secGuess(u){ if(!u) return ''; if(secOf(u.sec)) return u.sec; if(u.ag==='nb') return 'kh_nb'; if(u.ag==='th') return 'kh_th';
  const d={'تولید':'prod','استخراج':'mine','نگهداری و تعمیرات':'pm'}[u.dept]; if(d) return d;
  if(isObj(u.acl) && KHL.some(n=>u.acl[n]==='w')) return 'kh_all'; return ''; }
const secDevs=k=>{ const x=secOf(k); if(!x||!x.dept) return []; const L=devList(); return x.all?L:L.filter(n=>{ try{ return window.ntDept && ntDept.of(n)===x.dept; }catch(e){ return false; } }); };
const secsDevs=L=>{ const S=new Set(); (L||[]).forEach(k=>secDevs(k).forEach(n=>S.add(n))); return devList().filter(n=>S.has(n)); };
const secsDept=L=>(L||[]).some(k=>(secOf(k)||{}).dept);
function aclRows(a){ const N=aclNames(), L={h:'پنهان',r:'دیدن',w:'ثبت'}, LAB={'خدمات تدارکات':'خدمات (تدارکات)'};
  const val=n=>a[n]||(n==='مدیریت'&&a['امروز'])||(PARENT[n]&&a[PARENT[n]])||'h';
  const row=n=>`<div class="syacr" data-n="${esc(n)}"><span>${esc(LAB[n]||n)}</span><span class="syseg" role="group" aria-label="دسترسی ${esc(n)}">${['h','r','w'].map(v=>`<button type="button" data-v="${v}" aria-pressed="${val(n)===v}">${L[v]}</button>`).join('')}</span></div>`;
  return `<div class="sygh" data-g="kh">بخش خرید</div>${N.kh.map(row).join('')}<div class="sygh" data-g="nt">بخش نت</div>${N.nt.map(row).join('')}`; }
function viewUserEdit(id){
  const U=usersGet()||{}, u=id?U[id]:null, cur=u&&isObj(u.acl)?u.acl:null, isDrv=!!(u&&Array.isArray(u.dev)&&u.dev.length), lim=u?!!cur:true;
  let secs=isDrv?[]:(secsOf(u).length?secsOf(u):(secGuess(u)?[secGuess(u)]:[])), role=u&&typeof u.role==='string'?u.role:''; const a=cur&&!isDrv?cur:(secs.length?secsAcl(secs):PRESET);
  const sees=new Set(u&&Array.isArray(u.sees)?u.sees:[]);
  const secBtn=x=>`<button type="button" class="sysec" data-sec="${x.k}" aria-pressed="${secs.indexOf(x.k)>-1}"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true">${SICO[x.kh?'kh':x.ic]}</svg></span><span class="t">${esc(x.n)}${x.sub?`<small>${esc(x.sub)}</small>`:''}</span>${x.kh?'':`<em class="${x.dept?'':'n'}">${x.all?'همه دستگاه‌ها':x.dept?fa(secDevs(x.k).length)+' دستگاه':'بدون دستگاه'}</em>`}<i class="rd" aria-hidden="true"></i></button>`;
  dlg(u?'دسترسی کاربر':'کاربر جدید',`
    <div class="symsg" id="syMsg"></div>
    <div class="sycard"><h3>نوع کاربر</h3><div class="sytype" role="group" aria-label="نوع کاربر">
      <button type="button" id="syTPer" aria-pressed="${!isDrv}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>شخص<small>کارمند، مهندس، مأمور</small></button>
      <button type="button" id="syTDrv" aria-pressed="${isDrv}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17V9h9l3 4h4a2 2 0 0 1 2 2v2"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></svg>راننده / اپراتور<small>فقط یک دستگاه</small></button></div>
      <label>نام کاربر<input id="syUName" type="text" autocomplete="off" maxlength="40" value="${esc(u?u.name:'')}" placeholder="مثلاً: مأمور خرید تهران" style="direction:rtl;text-align:right"></label></div>
    <div class="sycard" id="syDrvCard"><h3>دستگاه راننده</h3>
      <label>دستگاه<select id="syUDev" style="display:block;width:100%;margin-top:3px"><option value="">— دستگاه را انتخاب کنید —</option>${devList().map(n=>`<option ${isDrv&&u.dev[0]===n?'selected':''}>${esc(n)}</option>`).join('')}</select></label>
      <small>راننده هیچ زبانه‌ای نمی‌بیند؛ فقط صفحه دستگاه خودش: ثبت قرائت، توقف، سوخت، چک روزانه و ثبت مشکل.</small></div>
    <div class="sycard syreq" id="sySecCard"><h3>واحد <i class="syreqi">الزامی</i></h3><small>یک یا چند واحد. دستگاه‌ها و دسترسی‌ها از همین واحدها می‌آیند.</small>
      ${SECS.filter(x=>!x.kh&&x.k!=='anbar'&&x.k!=='boss').map(secBtn).join('')}
      <div class="sykhg"><b>تدارکات (خرید)</b>${SECS.filter(x=>x.kh).map(secBtn).join('')}</div>
      ${secBtn(secOf('anbar'))}${secBtn(secOf('boss'))}</div>
    <div class="sycard" id="syRoleCard"><h3>نقش</h3><div class="syseg syrole" role="group" aria-label="نقش کاربر">${ROLES.map(r=>`<button type="button" data-role="${r[0]}" aria-pressed="${role===r[0]}">${r[1]}</button>`).join('')}</div>
      <small>مدیر: تأیید پیش‌فاکتور، «ضروری» و توضیح در باکس. سرپرست: ثبت و پیگیری. ثبت‌کننده: فقط ثبت.</small></div>
    <div class="sycard" id="syDevCard"><h3>دستگاه‌هایی که می‌بیند</h3><small>هیچ‌کدام را نزنید یعنی همه دستگاه‌های بخش.</small><div id="syDevL"></div></div>
    <div class="sycard" id="syAccCard"><h3>دسترسی</h3><small id="syAccSub">پیش‌فرض بخش گذاشته می‌شود؛ هر ردیف را می‌توانید عوض کنید.</small>
      <div class="syaccm"><label class="chk"><input type="radio" name="syAcc" value="lim" ${lim?'checked':''}>محدود</label><label class="chk"><input type="radio" name="syAcc" value="full" ${lim?'':'checked'}>کامل — همه زبانه‌ها</label></div>
      <div id="syAclList" ${lim?'':'hidden'}>${aclRows(a)}</div></div>
    <div class="sycard"><h3>تدارکات</h3>
      <label class="chk"><input type="checkbox" id="syRey" ${u&&u.rey===1?'checked':''}>باکس ریحانی و افزودن از باکس خرید</label>
      <small>فقط برای حساب آقای ریحانی با دسترسی مشاهده باکس سندپرداز. برنامه خصوصی روی مرورگر خودش ذخیره می‌شود.</small></div>
    <div class="sycard" id="syApCard"><h3>تایید پیش‌فاکتور</h3>
      <label class="chk"><input type="checkbox" id="syUAppr" ${u&&u.appr?'checked':''}>این کاربر پیش‌فاکتورهای بخش خرید را تایید یا رد می‌کند (مدیر)</label>
      <small>سیستم مدیر اصلی همیشه می‌تواند تایید کند.</small></div>
    <div class="sycard"><h3>رمز ورود</h3>
      <label class="chk"><input type="checkbox" id="syUNoPin" ${u&&u.nopin?'checked':''}>بدون رمز ورود — فقط برای سیستم مشترکی که از محل کار بیرون نمی‌رود</label>
      <small>بقیه سیستم‌ها هر بار که سامانه باز می‌شود و بعد از ۳۰ دقیقه بی‌کاری، رمز ورود می‌خواهند.</small></div>
    <div class="syfoot"><small id="sySum"></small><button type="button" class="go" id="syUSave">${u?'ذخیره':'ساخت کاربر و کد اتصال'}</button>
    <button type="button" id="syBack">انصراف</button></div>`);
  let drv=isDrv;
  const B=$('ntSyBody'), full=()=>document.querySelector('input[name="syAcc"]:checked').value==='full';
  const segVal=n=>{ const b=B.querySelector(`.syacr[data-n="${CSS.escape(n)}"] button[aria-pressed="true"]`); return b?b.dataset.v:'h'; };
  const setSeg=(row,v)=>row.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));
  function devs(){ const L=secsDevs(secs), el=$('syDevL'); const allOn=!L.some(n=>sees.has(n));
    el.innerHTML=`<label class="sydv all"><input type="checkbox" data-all ${allOn?'checked':''}>همه دستگاه‌های ${esc(secsLabel(secs))}<em>${fa(L.length)}</em></label>`+L.map(n=>`<label class="sydv"><input type="checkbox" data-dv="${esc(n)}" ${sees.has(n)?'checked':''}>${esc(n)}</label>`).join(''); }
  function sum(){ const s=$('sySum'); if(!s) return; if(drv){ s.textContent='راننده — '+($('syUDev').value||'دستگاه انتخاب نشده'); return; }
    let w=0, r=0; if(!full()) B.querySelectorAll('.syacr').forEach(x=>{ const v=segVal(x.dataset.n); if(v==='w') w++; else if(v==='r') r++; });
    const L=secsDevs(secs), dv=L.filter(n=>sees.has(n)).length;
    s.textContent=['شخص',secs.length?secsLabel(secs):'واحد انتخاب نشده',roleName(role),secsDept(secs)?(dv?fa(dv)+' دستگاه':'همه دستگاه‌ها'):'',full()?'دسترسی کامل':fa(w)+' ثبت، '+fa(r)+' دیدن'].filter(Boolean).join('، '); }
  function paint(){ $('syTPer').setAttribute('aria-pressed',String(!drv)); $('syTDrv').setAttribute('aria-pressed',String(drv));
    $('syDrvCard').hidden=!drv; ['sySecCard','syRoleCard','syAccCard','syApCard'].forEach(k=>{ $(k).hidden=drv; });
    const x=secOf(secs[0]); $('syDevCard').hidden=drv||!secsDept(secs); if(!$('syDevCard').hidden) devs();
    B.querySelectorAll('.sysec').forEach(b=>b.setAttribute('aria-pressed',String(secs.indexOf(b.dataset.sec)>-1)));
    B.querySelectorAll('.syrole button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===role)));
    /* گروه بخش خرید اول، اگر بخش تدارکات است */
    const L=$('syAclList'), kh=B.querySelector('.sygh[data-g="kh"]'), nt=B.querySelector('.sygh[data-g="nt"]');
    if(L && kh && nt){ const rows=[...L.querySelectorAll('.syacr')], K=rows.filter(r=>KHL.indexOf(r.dataset.n)>-1), T=rows.filter(r=>KHL.indexOf(r.dataset.n)<0);
      const ord=x&&x.kh?[kh,...K,nt,...T]:[nt,...T,kh,...K]; ord.forEach(e=>L.appendChild(e)); }
    $('syAccSub').textContent=x?'پیش‌فرض «'+secsLabel(secs)+'» گذاشته شد؛ هر ردیف را می‌توانید عوض کنید.':'اول واحد را انتخاب کنید؛ دسترسی پیش‌فرض همان واحد گذاشته می‌شود.';
    sum(); }
  on('syTPer',()=>{ drv=false; paint(); }); on('syTDrv',()=>{ drv=true; paint(); });
  $('syUDev').addEventListener('change',()=>{ if($('syUDev').value) drv=true; paint(); });
  /* واحدها: هر دکمه روشن یا خاموش می‌شود؛ از تدارکات فقط یکی (نهبندان، تهران یا هر دو) */
  const apprAuto=()=>{ if(role==='m' && secs.some(k=>k==='pm'||/^kh_/.test(k))) $('syUAppr').checked=true; };
  B.querySelectorAll('.sysec').forEach(b=>b.addEventListener('click',()=>{ const k=b.dataset.sec;
    if(secs.indexOf(k)>-1) secs=secs.filter(y=>y!==k); else { secs=secs.filter(y=>!(/^kh_/.test(k) && /^kh_/.test(y))); secs.push(k); }
    secs=SECS.map(y=>y.k).filter(y=>secs.indexOf(y)>-1); sees.clear(); apprAuto();
    const A=secsAcl(secs); B.querySelectorAll('.syacr').forEach(r=>setSeg(r,A[r.dataset.n]||'h'));
    const lr=document.querySelector('input[name="syAcc"][value="lim"]'); if(lr) lr.checked=true; $('syAclList').hidden=false; paint(); }));
  B.querySelectorAll('.syrole button').forEach(b=>b.addEventListener('click',()=>{ role=role===b.dataset.role?'':b.dataset.role; apprAuto(); paint(); }));
  $('syAclList').addEventListener('click',e=>{ const b=e.target.closest('.syseg button'); if(!b) return; setSeg(b.closest('.syacr'),b.dataset.v); sum(); });
  $('syDevL').addEventListener('change',e=>{ const c=e.target; if(c.dataset.all!==undefined){ if(c.checked) sees.clear(); }
    else if(c.dataset.dv){ if(c.checked) sees.add(c.dataset.dv); else sees.delete(c.dataset.dv); } devs(); sum(); });
  document.querySelectorAll('input[name="syAcc"]').forEach(r=>r.addEventListener('change',()=>{ $('syAclList').hidden=full(); sum(); }));
  paint();
  on('syUSave',()=>{
    const name=$('syUName').value.trim().replace(/\s+/g,' ');
    if(!name){ msg('نام کاربر را بنویسید',true); return; }
    const X=usersGet()||{};
    if(Object.keys(X).some(k=>k!==id && (X[k].name||'')===name)){ msg('کاربری با همین نام هست. نام دیگری بنویسید.',true); return; }
    const dev=drv?$('syUDev').value:'';
    if(drv && !dev){ msg('دستگاه راننده را انتخاب کنید',true); return; }
    if(!drv && !secs.length){ msg('واحد کاربر را انتخاب کنید',true); try{ $('sySecCard').scrollIntoView({block:'center'}); }catch(e){} return; }
    let ac=null;
    if(dev) ac=Object.assign({},DRIVER);
    else if(!full()){
      ac={}; let vis=0;
      B.querySelectorAll('.syacr').forEach(r=>{ const v=segVal(r.dataset.n); ac[r.dataset.n]=v; if(v!=='h') vis++; });
      ac['لیست خرید']=SUBF['لیست خرید'].map(n=>ac[n]||'h').reduce((x,y)=>RANK[y]>RANK[x]?y:x,'h');
      if(!vis){ msg('حداقل یک زبانه باید «ثبت» یا «دیدن» باشد',true); return; }
    }
    const nid=id || ('u'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)), x=secOf(secs[0]);
    X[nid]=Object.assign({},X[nid]||{id:nid,made:new Date().toISOString()},{name});
    if(ac) X[nid].acl=ac; else delete X[nid].acl;
    if(dev) X[nid].dev=[dev]; else delete X[nid].dev;
    ['sec','secs','role','dept','ag','sees'].forEach(k=>{ delete X[nid][k]; });
    if(!dev && x){ X[nid].sec=x.k; if(secs.length>1) X[nid].secs=secs.slice(); if(role) X[nid].role=role;
      /* بخش دستگاه‌ها: یک واحد دستگاه‌دار = همان؛ «نگهداری» = همه؛ چند واحد = فهرست دستگاه‌های همه */
      const D=secs.map(secOf).filter(y=>y&&y.dept), all=D.find(y=>y.all);
      if(all) X[nid].dept=all.dept; else if(D.length===1) X[nid].dept=D[0].dept;
      const kh=secs.map(secOf).find(y=>y&&y.kh); if(kh&&kh.ag) X[nid].ag=kh.ag;
      const L=secsDevs(secs), sv=L.filter(n=>sees.has(n));
      if(D.length && !all){ if(sv.length) X[nid].sees=sv.slice(0,60); else if(D.length>1) X[nid].sees=L.slice(0,60); } }
    if($('syRey').checked){
      if(dev || (ac && !['r','w'].includes(ac['باکس سندپرداز'])))return msg('دسترسی دیدن یا ثبت باکس سندپرداز لازم است',true);
      if(Object.keys(X).some(k=>k!==nid&&X[k].rey===1))return msg('مجوز باکس ریحانی قبلاً به حساب دیگری داده شده است',true);
      X[nid].rey=1;
    }else delete X[nid].rey;
    if($('syUNoPin').checked) X[nid].nopin=1; else delete X[nid].nopin;
    if(!dev && $('syUAppr').checked) X[nid].appr=1; else delete X[nid].appr;
    usersSet(X);
    if(id){ viewUsers(); toast('ذخیره شد — تا ۲ دقیقه دیگر در سیستم کاربر اجرا می‌شود'); } else viewCode(nid);
  });
  on('syBack',viewUsers);
}
async function viewCode(id){
  const U=usersGet()||{}, u=U[id]; if(!u) return viewUsers();
  dlg('کد اتصال',`<p>در حال ساخت کد…</p>`);
  const d=crypto.getRandomValues(new Uint32Array(1))[0]%1000000, pin=String(d).padStart(6,'0');
  let code=''; try{ code=await codeMake(id,pin); }catch(e){ dlg('کد اتصال','<div class="symsg bad">کد ساخته نشد.</div><button type="button" id="syBack">بازگشت</button>'); on('syBack',viewUsers); return; }
  const link=joinLink(code);
  dlg('کد اتصال',`
    <p>برای «${esc(u.name)}»: لینک را بفرستید و رمز ۶ رقمی را <b>تلفنی یا حضوری</b> بگویید.</p>
    <div class="symsg" id="syMsg"></div>
    <label>لینک اتصال<textarea id="syLink" rows="4" dir="ltr" readonly>${esc(link)}</textarea></label>
    <button type="button" class="go" id="syCopyL">کپی لینک اتصال</button>
    <button type="button" id="syCopyC">کپی فقط کد (بدون لینک)</button>
    <div class="sypin">رمز ۶ رقمی<b id="syPinOut" dir="ltr">${pin.slice(0,3)} ${pin.slice(3)}</b></div>
    <small>همکار لینک را باز می‌کند و رمز ۶ رقمی را وارد می‌کند. این رمز فقط همین‌جا دیده می‌شود. اگر گم شد، دوباره «کد اتصال» را بزنید تا لینک و رمز تازه ساخته شود.</small>
    <small>هر کسی لینک و رمز را با هم داشته باشد، با دسترسی این کاربر وصل می‌شود.</small>
    <button type="button" id="syBack">بازگشت به کاربران</button>`);
  on('syCopyL',async()=>msg(await copyText(link)?'لینک کپی شد':'کپی نشد — متن لینک را خودتان انتخاب و کپی کنید',false));
  on('syCopyC',async()=>msg(await copyText(code)?'کد کپی شد':'کپی نشد',false));
  on('syBack',viewUsers);
}

/* --- پنجره اصلی --- */
function viewMain(){
  const m=mode(), s=st();
  if(m!=='w' && m!=='v'){ if(window.ntLocked) viewJoin(''); else viewSetup(); return; }
  const admin=isAdmin(), U=usersGet()||{}, nU=Object.keys(U).length;
  const who = admin?'این سیستم، سیستم مدیر است.':cfg.uid?'کاربر: '+(cfg.uname||'—'):m==='v'?'این سیستم فقط مشاهده می‌کند.':'این سیستم ثبت‌کننده است.';
  dlg('اطلاعات مشترک',`
    <div class="sykv"><b>${esc(who)}</b>${cfg.uid?'دسترسی: '+esc(accText(acl()))+'<br>':''}آخرین همگام‌سازی: ${esc(fmtAt(s.at))}${admin?'<br>این سیستم: '+esc(countText(collect())):''}</div>
    ${m==='w'?`<div class="sykv"><b>وضعیت</b>آخرین بررسی اطلاعات مشترک: ${esc(lastChk?hms(lastChk):'—')}<br>آخرین ارسال از این سیستم: ${esc(s.sent?fmtAt(s.sent):'—')}<br>نوشته ارسال‌نشده در این سیستم: <b style="display:inline">${unsent()?'دارد':'ندارد'}</b>${lastErr?'<br>آخرین خطا ('+esc(hms(lastErr.at))+'): '+esc(lastErr.t):''}</div>`:''}
    ${m==='v'?'<small>هر تغییری که در این سیستم بدهید، با اطلاعات جدید جایگزین می‌شود.</small>':''}
    ${memHTML()}${verHTML()}
    <div class="symsg" id="syMsg"></div>
    <button type="button" class="go" id="syNow">همگام‌سازی الان</button>
    ${admin?`<button type="button" class="go" id="syUsers">کاربران${nU?' ('+fa(nU)+')':''}</button>
      <button type="button" id="syLog">تاریخچه تغییرات (چه کسی، چه چیزی)</button>
      <button type="button" id="syAi">خلاصه برای Claude…</button>
      <div class="sycard"><h3>کلید دسترسی جدید</h3>
        <label>فقط اگر کلید قبلی باطل شده است<input id="syTok" data-p type="password" autocomplete="off" placeholder="github_pat_..."></label>
        <button type="button" id="syTokSave">ذخیره کلید جدید</button></div>
      ${cfg.d?`<div class="sycard"><h3>مخزن اطلاعات</h3><small>اطلاعات در مخزن خصوصی <b dir="ltr">${esc(cfg.d)}</b> است.</small></div>`:`<details class="sycard" id="syMvBox"><summary>انتقال اطلاعات به مخزن خصوصی</summary>
        <small>۱) در GitHub مخزن خصوصی بسازید (با README). ۲) کلیدی بسازید که فقط به همان مخزن دسترسی «Contents: Read and write» دارد. ۳) اینجا وارد کنید و «انتقال» را بزنید. بعد از انتقال، همه سیستم‌ها کد اتصال تازه لازم دارند.</small>
        <label>نام مخزن خصوصی<input id="syMvRepo" dir="ltr" autocomplete="off" value="${esc(OWNER+'/nt-data')}"></label>
        <label>کلید دسترسی تازه<input id="syMvTok" data-p type="password" autocomplete="off" placeholder="github_pat_..."></label>
        <button type="button" class="warn" id="syMv">انتقال</button></details>`}
      <details class="sycard" id="syLsBox"><summary>فهرست‌های پایه</summary>
        <small>نام افراد، فروشنده‌ها، کاتالوگ انبار و شرح کارها در کد سامانه نیست؛ از این فایل می‌آید و رمزدار به همه سیستم‌ها می‌رسد. <span id="syLsInfo">${esc(listsInfo())}</span></small>
        <button type="button" id="syLsUp">بارگذاری فایل فهرست‌ها</button><input type="file" id="syLsFile" accept=".json,application/json" hidden>
        <button type="button" id="syLsDown">گرفتن فایل فهرست‌ها</button></details>
      <details class="sycard" id="syBkBox"><summary>پشتیبان‌ها</summary>
        <small>ربات هر شب (اگر اطلاعات عوض شده باشد) یک نسخه نگه می‌دارد؛ ۳۰ نسخه آخر می‌ماند. با «برگرداندن»، اطلاعات مشترک همه سیستم‌ها به همان نسخه برمی‌گردد و ثبت‌های بعد از آن از بین می‌رود. پیش از برگرداندن، از وضعیت فعلی هم یک نسخه گرفته می‌شود.</small>
        <div id="syBkList"><small>در حال خواندن…</small></div>
        <button type="button" id="syBkNow">پشتیبان الان</button></details>
      <details class="sycard"><summary>قطع قطعی همه کاربران</summary>
        <small>وقتی یک گوشی یا سیستم گم شده است، یا یک کاربر قطع‌شده دیگر به هیچ روشی نباید اطلاعات را بخواند. همان روز انجام دهید:</small>
        <ol class="syst">
          <li>در GitHub یک کلید تازه بسازید: Settings ← Developer settings ← Fine-grained tokens ← Generate new token. فقط مخزن ${esc(cfg.d||(DOWNER+'/'+DREPO))}، Contents: Read and write.</li>
          <li>کلید تازه و یک رمز اطلاعات تازه را همین پایین وارد کنید و «تعویض کلید و رمز» را دو بار بزنید.</li>
          <li>در GitHub کلید قدیمی را پاک کنید (Delete).</li>
          <li>در GitHub، مخزن ${esc(OWNER+'/'+REPO)} ← Settings ← Secrets and variables ← Actions: مقدار NT_DATA_TOKEN را با کلید تازه عوض کنید (Update). اگر رمز اطلاعات را عوض کردید، NT_PASS را هم عوض کنید. بدون این کار گزارش تلگرام قطع می‌شود.</li>
          <li>در «کاربران» به هر سیستم کد اتصال تازه بدهید.</li>
        </ol>
        <small>کلید و رمز تازه را روی کاغذ، بیرون از گوشی، نگه دارید.</small>
        <label>کلید دسترسی جدید GitHub<input id="syRTok" data-p type="password" autocomplete="off" placeholder="github_pat_..."></label>
        <label>رمز اطلاعات جدید (حداقل ۶ حرف)<input id="syRP1" data-p type="password" autocomplete="new-password"></label>
        <label>تکرار رمز اطلاعات جدید<input id="syRP2" data-p type="password" autocomplete="new-password"></label>
        <button type="button" class="warn" id="syRot">تعویض کلید و رمز</button></details>
      ${showBox}`:''}
    ${m==='v'?'<button type="button" id="syToJoin">اتصال با کد اتصال…</button>':''}
    ${pinNeeded()?'<button type="button" id="syPinCh">تغییر رمز ورود</button>':''}
    <button type="button" class="warn" id="syOff">قطع اتصال این سیستم</button>
    <small>${cfg.uid?'برای اتصال دوباره، کد اتصال لازم است.':'با قطع اتصال، اطلاعات این سیستم پاک نمی‌شود. فقط همگام‌سازی متوقف می‌شود.'}</small>
    <button type="button" id="syClose">بستن</button>`);
  on('syNow',async()=>{ lock(true); msg('در حال همگام‌سازی…'); await sync({manual:true}); lock(false); if(conflict) return; msg(phase==='ok'?'همگام شد — '+fmtAt(st().at):'همگام نشد — '+note,phase!=='ok'); });
  on('syUsers',viewUsers);
  on('syLog',viewLog);
  on('syAi',()=>{ dlgClose(); try{ window.ntAi && window.ntAi.open(); }catch(e){} });
  on('syToJoin',()=>viewJoin(''));
  on('syPinCh',()=>{ dlgClose(); pinShow('change'); });
  on('syTokSave',async()=>{
    const t=$('syTok').value.trim(); if(!t){ msg('کلید را وارد کنید',true); return; }
    const old=cfg.token; cfg.token=t; lock(true); msg('در حال بررسی کلید…');
    try{ const r=await gh(repoPath(),{auth:true}); if(!r.ok) throw await bad(r); lsSet(CFG,cfg); msg('کلید ذخیره شد. کاربران باید کد اتصال جدید بگیرند.'); sync({manual:true}); }
    catch(e){ cfg.token=old; msg(errText(e),true); }
    lock(false);
  });
  arm('syRot','همه کاربران قطع می‌شوند. دوباره بزنید',rotate);
  arm('syMv','همه سیستم‌ها کد تازه لازم دارند. دوباره بزنید',moveData);
  { const b=$('syBkBox'); if(b) b.addEventListener('toggle',()=>{ if(b.open) bkShow(); }); }
  on('syBkNow',bkNow);
  on('syLsUp',()=>{ const f=$('syLsFile'); if(f) f.click(); });
  { const f=$('syLsFile'); if(f) f.addEventListener('change',async()=>{ const x=f.files&&f.files[0]; f.value=''; if(!x||!isAdmin()) return;
      try{ if(x.size>1500000) throw new Error('BIG'); const n=listsPut(JSON.parse(await x.text())); msg(fa(n)+' فهرست ذخیره شد. با همگام‌سازی به همه سیستم‌ها می‌رسد.'); const i=$('syLsInfo'); if(i) i.textContent=listsInfo(); }
      catch(e){ msg(e&&e.message==='FULL'?'ذخیره نشد — حافظه مرورگر پر است':e&&e.message==='BIG'?'فایل خیلی بزرگ است':'این فایل، فایل فهرست‌های سامانه نیست',true); } }); }
  on('syLsDown',()=>{ const t=localStorage.getItem(LISTK); if(!t){ msg('هنوز فهرستی بارگذاری نشده است',true); return; }
    try{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([t],{type:'application/json'})); a.download='nt-lists.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); }catch(e){} });
  arm('syOff','مطمئن هستید؟ دوباره بزنید',()=>{ disconnect(); toast('اتصال این سیستم قطع شد'); setTimeout(()=>location.reload(),600); });
  bindShow();
  on('syClose',dlgClose);
}
/** کلید GitHub و/یا رمز اطلاعات عوض می‌شود و اطلاعات مشترک با قفل تازه نوشته می‌شود */
async function rotate(){
  const tok=$('syRTok').value.trim(), p1=normPass($('syRP1').value), p2=normPass($('syRP2').value);
  if(!tok && !p1){ msg('کلید جدید یا رمز جدید را وارد کنید',true); return; }
  if(p1 && p1.length<6){ msg('رمز اطلاعات باید حداقل ۶ حرف باشد',true); return; }
  if(p1!==p2){ msg('رمز و تکرار آن یکی نیست',true); return; }
  lock(true); msg('در حال انجام…');
  const keep=Object.assign({},cfg);
  try{
    await sync({force:true});                              // اول آخرین نوشته‌های دیگران گرفته شود
    if(tok){ cfg.token=tok; const r=await gh(repoPath(),{auth:true}); if(!r.ok) throw await bad(r); }
    if(p1){ cfg.salt=newSalt(); cfg.key=await derive(p1,cfg.salt); }
    lsSet(CFG,cfg);
    await sync({replace:true,force:true});
    if((phase==='err'||phase==='off')) throw Object.assign(new Error('X'),{text:note});
    lock(false); msg('انجام شد. حالا کلید قدیمی را در GitHub پاک کنید و از بخش «کاربران» به هر کاربر کد اتصال جدید بدهید.');
  }catch(e){ cfg=keep; lsSet(CFG,cfg); lock(false); msg(e.text||errText(e),true); }
}
/** انتقال اطلاعات به مخزن خصوصی: اول آخرین اطلاعات گرفته می‌شود، بعد با کلید تازه در مخزن خصوصی نوشته می‌شود،
    بعد نسخه قدیمی از مخزن عمومی (با کلید قدیمی) پاک می‌شود. اگر جایی خطا داد، همه چیز به حالت قبل برمی‌گردد. */
async function moveData(){
  const d=String($('syMvRepo').value||'').trim().replace(/^https?:\/\/github\.com\//i,'').replace(/\/+$/,''), tok=$('syMvTok').value.trim();
  if(!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(d)){ msg('نام مخزن را مثل javad23195-lang/nt-data بنویسید',true); return; }
  if(d.toLowerCase()===(OWNER+'/'+REPO).toLowerCase()){ msg('مخزن خصوصی باید جدا از مخزن سامانه باشد',true); return; }
  if(!tok){ msg('کلید دسترسی تازه را وارد کنید',true); return; }
  lock(true); msg('در حال گرفتن آخرین اطلاعات…');
  const keep=Object.assign({},cfg), keepSt=st(), oldTok=cfg.token, oldOwner=OWNER, oldRepo=REPO;
  try{
    await sync({force:true});
    if(phase==='err'||phase==='off') throw Object.assign(new Error('X'),{text:'اول باید همگام‌سازی درست کار کند: '+note});
    msg('در حال بررسی مخزن خصوصی…');
    cfg.token=tok; setData(d);
    const r=await gh(repoPath(),{auth:true}); if(!r.ok) throw await bad(r);
    const info=await r.json();
    if(info && info.private===false) throw Object.assign(new Error('X'),{text:'این مخزن عمومی است. در GitHub آن را Private کنید.'});
    if(await getRef()) throw Object.assign(new Error('X'),{text:'در این مخزن از قبل اطلاعات هست. یک مخزن تازه بسازید.'});
    cfg.d=d; lsSet(STK,{});
    msg('در حال انتقال…');
    await sync({force:true});
    if(phase==='err'||phase==='off') throw Object.assign(new Error('X'),{text:note});
    lsSet(CFG,cfg);
    /* نسخه قدیمی از مخزن عمومی پاک شود (با کلید قدیمی) */
    let gone=false;
    try{ const h={'Accept':'application/vnd.github+json','Authorization':'Bearer '+oldTok};
      const q=await fetch(`${API}/repos/${oldOwner}/${oldRepo}/git/refs/tags/${TAG}`,{method:'DELETE',headers:h,cache:'no-store'}); gone=q.ok||q.status===422; }catch(e){}
    lock(false);
    msg('انتقال انجام شد.'+(gone?' نسخه قدیمی از مخزن عمومی پاک شد.':' نسخه قدیمی پاک نشد؛ در GitHub برچسب nt-data مخزن سامانه را دستی پاک کنید.')+' حالا از «کاربران» به هر سیستم کد اتصال تازه بدهید.');
    const b=$('syMvBox'); if(b) b.hidden=true;
  }catch(e){ cfg=keep; setData(cfg.d); lsSet(CFG,cfg); lsSet(STK,keepSt); lock(false); msg(e.text||errText(e),true); }
}

/* ---------- پشتیبان‌ها: برچسب‌های bk-… در مخزن اطلاعات (ربات هر شب می‌سازد؛ bot/backup.mjs) ---------- */
const BK_RE=/^bk-(\d{4})-(\d{2})-(\d{2})(?:-(\d{2})(\d{2}))?(?:-(pre|man))?$/;
function bkName(kind){ const d=new Date(), p=n=>String(n).padStart(2,'0');
  return `bk-${d.getUTCFullYear()}-${p(d.getUTCMonth()+1)}-${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}-${kind}`; }
function bkLabel(n){ const m=BK_RE.exec(n); if(!m) return n;
  const t=Date.UTC(+m[1],+m[2]-1,+m[3],m[4]?+m[4]:3,m[5]?+m[5]:0);
  let s=''; try{ s=new Intl.DateTimeFormat('fa-IR-u-ca-persian',Object.assign({timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'},m[4]?{hour:'2-digit',minute:'2-digit',hour12:false}:{})).format(new Date(t)); }catch(e){ s=n; }
  return s+(m[6]==='pre'?' (پیش از برگرداندن)':m[6]==='man'?' (دستی)':''); }
async function bkList(){
  const r=await gh(`${repoPath()}/git/matching-refs/tags/bk-`,{auth:true}); if(!r.ok) throw await bad(r);
  const a=await r.json(); return (Array.isArray(a)?a:[]).map(x=>({n:String(x.ref||'').replace('refs/tags/',''),sha:x.object&&x.object.sha}))
    .filter(x=>BK_RE.test(x.n) && /^[0-9a-f]{40}$/.test(x.sha||'')).sort((a,b)=>a.n<b.n?1:-1);
}
async function bkShow(){
  const box=$('syBkList'); if(!box) return; box.innerHTML='<small>در حال خواندن…</small>';
  try{ const L=await bkList();
    box.innerHTML=L.length?L.map((x,i)=>`<div class="sybk"><span>${esc(bkLabel(x.n))}</span><button type="button" class="warn" data-bk="${i}">برگرداندن</button></div>`).join('')
      :'<small>هنوز پشتیبانی نیست. ربات هر شب یکی می‌سازد؛ یا «پشتیبان الان» را بزنید.</small>';
    box.querySelectorAll('[data-bk]').forEach(b=>{ const x=L[+b.dataset.bk]; armEl(b,'ثبت‌های بعد از آن از بین می‌رود. دوباره بزنید',()=>bkRestore(x)); });
  }catch(e){ box.innerHTML='<small>'+esc(errText(e))+'</small>'; }
}
function requireBackupSync(){
  if(phase!=='ok'||busy||waiting||conflict||hashOf(outgoing(collect(),baseGet()||{}))!==st().hash)
    throw {text:'همگام‌سازی کامل نشده است. ابتدا وضعیت اتصال و تغییرات ارسال‌نشده را بررسی کنید.'};
}
async function bkTag(kind){
  requireBackupSync();
  const sha=st().sha,name=bkName(kind);
  if(!/^[0-9a-f]{40}$/.test(sha||'')||await getRef()!==sha)throw {text:'نسخه مشترک تأیید نشد. دوباره همگام کنید.'};
  const r=await gh(repoPath()+'/git/refs',{method:'POST',auth:true,body:{ref:'refs/tags/'+name,sha}});
  if(!r.ok&&r.status!==422)throw await bad(r);
  const check=await gh(repoPath()+'/git/ref/tags/'+name,{auth:true});
  if(!check.ok|| (await check.json()).object?.sha!==sha)
    throw {text:'پشتیبان این نسخه تأیید نشد. یک دقیقه دیگر دوباره تلاش کنید.'};
  requireBackupSync();
  if(st().sha!==sha||await getRef()!==sha)throw {text:'نسخه مشترک تغییر کرد. دوباره همگام کنید.'};
  requireBackupSync();
}
async function bkNow(){
  lock(true); msg('در حال گرفتن پشتیبان…');
  try{ await sync({force:true}); if(phase==='err'||phase==='off') throw Object.assign(new Error('X'),{text:note});
    await bkTag('man'); lock(false); msg('پشتیبان گرفته شد.'); bkShow(); }
  catch(e){ lock(false); msg(e.text||errText(e),true); }
}
/** اطلاعات مشترک به نسخه پشتیبان برمی‌گردد. لیست کاربران و «آخرین اتصال» عوض نمی‌شود (کاربر قطع‌شده دوباره وصل نشود). */
async function bkRestore(x){
  if(!x || !/^[0-9a-f]{40}$/.test(x.sha||'')) return;
  lock(true); msg('در حال برگرداندن «'+bkLabel(x.n)+'»…');
  try{
    await sync({force:true}); if(phase==='err'||phase==='off') throw Object.assign(new Error('X'),{text:note});
    const f=await getFile(true,'',x.sha); if(f.none) throw Object.assign(new Error('X'),{text:'این نسخه پیدا نشد'});
    let o; try{ if(f.w.salt!==cfg.salt) throw new Error('PASS'); o=await unseal(f.w,cfg.key); }
    catch(e){ throw Object.assign(new Error('X'),{text:'این نسخه با رمز قدیمی قفل شده است و برگردانده نمی‌شود'}); }
    const keys=pick(o.keys), cur=collect();
    Object.keys(cur).forEach(k=>{ if(!(k in keys) || QUIET[k]) keys[k]=cur[k]; });
    Object.keys(QUIET).forEach(k=>{ if(!(k in cur)) delete keys[k]; });
    await bkTag('pre');
    if(hashOf(cur)!==hashOf(collect()))throw {text:'اطلاعات هنگام آماده‌سازی تغییر کرد. بازیابی انجام نشد.'};
    if(!applyKeys(keys,{now:true,keepPrev:true})) throw Object.assign(new Error('X'),{text:'دوباره امتحان کنید'});
    await sync({force:true}); if(phase==='err'||phase==='off') throw Object.assign(new Error('X'),{text:note});
    requireBackupSync();
    lock(false); msg('برگردانده شد: '+bkLabel(x.n)+'. سیستم‌های دیگر در همگام‌سازی بعدی همین را می‌گیرند.'); bkShow();
  }catch(e){ lock(false); msg(e.text||errText(e),true); }
}
/** تنظیم سیستم مدیر با کلید GitHub، یا مشاهده ساده با رمز اطلاعات */
function viewSetup(){
  const n=total(collect());
  dlg('اطلاعات مشترک',`
    ${hasCrypto()?'':NOCRYPTO}
    <div class="symsg" id="syMsg"></div>
    ${DATA_PRIVATE?`<div class="sycard"><h3>اتصال</h3><small>اطلاعات در مخزن خصوصی است. برای اتصال این سیستم، از سیستم مدیر کد اتصال بگیرید.</small></div>
    <details class="sycard" id="syRcBox"><summary>بازیابی سیستم مدیر</summary>
      <small>فقط وقتی سیستم مدیر خراب یا پاک شده است. هر سه لازم است: نام مخزن خصوصی، کلید همان مخزن، و رمز اطلاعات. روی گوشی انجام ندهید.</small>
      <label>نام مخزن خصوصی<input id="syRcRepo" dir="ltr" autocomplete="off" value="${esc(OWNER+'/nt-data')}"></label>
      <label>کلید دسترسی مخزن خصوصی<input id="syRcTok" data-p type="password" autocomplete="off" placeholder="github_pat_..."></label>
      <label>رمز اطلاعات<input id="syRcPass" data-p type="password" autocomplete="off"></label>
      <button type="button" class="go" id="syRc">بازیابی</button></details>`:`
    <div class="sycard"><h3>سیستم مدیر</h3>
      <small>این سیستم همه زبانه‌ها را دارد و کاربران را مدیریت می‌کند. نوشته‌های این سیستم (${esc(n?countText(collect()):'بدون ردیف')}) با اطلاعات مشترک یکی می‌شود.</small>
      <label>کلید دسترسی GitHub<input id="syTok" data-p type="password" autocomplete="off" placeholder="github_pat_..."></label>
      <label>رمز اطلاعات (حداقل ۶ حرف)<input id="syP1" data-p type="password" autocomplete="new-password"></label>
      <label>تکرار رمز اطلاعات<input id="syP2" data-p type="password" autocomplete="new-password"></label>
      <button type="button" class="go" id="syStartW">شروع همگام‌سازی</button></div>
    <div class="sycard"><h3>فقط مشاهده با رمز اطلاعات</h3>
      <small>${n?'توجه: اطلاعات فعلی این سیستم با اطلاعات مشترک جایگزین می‌شود.':'همه زبانه‌ها دیده می‌شود، بدون ثبت. این سیستم در لیست کاربران نمی‌آید.'}</small>
      <label>رمز اطلاعات<input id="syPv" data-p type="password" autocomplete="off"></label>
      <button type="button" class="go" id="syStartV">دریافت اطلاعات</button></div>
    `}
    ${showBox}
    <button type="button" id="syBack">بازگشت</button>`);
  on('syStartW',()=>startWriter(false));
  on('syRc',adminRecover);
  on('syStartV',()=>startViewer($('syPv').value));
  on('syBack',()=>{ if(window.ntLocked) viewJoin(''); else dlgClose(); });
  bindShow();
}

/** بازیابی سیستم مدیر در حالت خصوصی: نام مخزن + کلید همان مخزن + رمز اطلاعات (هر سه لازم) */
async function adminRecover(){
  if(!hasCrypto()) return;
  const d=String($('syRcRepo').value||'').trim().replace(/^https?:\/\/github\.com\//i,'').replace(/\/+$/,''), tok=$('syRcTok').value.trim(), pass=normPass($('syRcPass').value);
  if(!/^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/.test(d)){ msg('نام مخزن را مثل javad23195-lang/nt-data بنویسید',true); return; }
  if(!tok){ msg('کلید دسترسی را وارد کنید',true); return; }
  if(!pass){ msg('رمز اطلاعات را وارد کنید',true); return; }
  lock(true); msg('در حال بررسی…');
  const keep=cfg, keepD=cfg.d;
  const fail=t=>{ cfg=keep; setData(keepD); lsSet(CFG,cfg); lock(false); msg(t,true); };
  try{
    cfg={token:tok}; setData(d);
    const r=await gh(repoPath(),{auth:true});
    if(r.status===404||r.status===401) return fail('مخزن با این کلید پیدا نشد');
    if(!r.ok) throw await bad(r);
    const info=await r.json(); if(info && info.private===false) return fail('این مخزن عمومی است؛ بازیابی فقط با مخزن خصوصی');
    const ref=await getRef(); if(!ref) return fail('در این مخزن اطلاعاتی نیست');
    const f=await getFile(true,'',ref); if(f.none) return fail('در این مخزن اطلاعاتی نیست');
    const key=await derive(pass,f.w.salt);
    try{ await unseal(f.w,key); }catch(e){ return fail('رمز اطلاعات درست نیست'); }
    cfg={mode:'w',token:tok,salt:f.w.salt,key,d};
    lsSet(CFG,cfg); lsSet(STK,{}); try{ localStorage.removeItem(BASE); }catch(e){}
    incoming=null; conflict=null; waiting=false; needCode=false;
    msg('در حال همگام‌سازی…');
    await sync({force:true});
    if(phase==='err'||phase==='off'){ const n=note; lsSet(STK,{}); return fail(n); }
    if(conflict) return;
    toast('سیستم مدیر بازیابی شد — سامانه دوباره باز می‌شود'); setTimeout(()=>location.reload(),700);
  }catch(e){ fail(e.text||errText(e)); }
}
async function startWriter(replace){
  if(!hasCrypto()) return;
  const tok=$('syTok').value.trim(), p1=normPass($('syP1').value), p2=normPass($('syP2').value);
  if(!tok){ msg('کلید دسترسی را وارد کنید',true); return; }
  if(p1.length<6){ msg('رمز اطلاعات باید حداقل ۶ حرف باشد',true); return; }
  if(p1!==p2){ msg('رمز و تکرار آن یکی نیست',true); return; }
  lock(true); msg('در حال بررسی کلید…');
  const keep=cfg; cfg={token:tok};
  const fail=(t)=>{ cfg=keep; lsSet(CFG,cfg); lock(false); msg(t,true); };
  try{
    const r=await gh(repoPath(),{auth:true});
    if(r.status===404) return fail('مخزن '+OWNER+'/'+REPO+' با این کلید پیدا نشد');
    if(!r.ok) throw await bad(r);
    const ref0=await getRef();
    const f=ref0?await getFile(true,'',ref0):{none:true};
    let salt, key;
    if(f.none || replace){ salt=newSalt(); key=await derive(p1,salt); }
    else{
      salt=f.w.salt; key=await derive(p1,salt);
      try{ await unseal(f.w,key); }
      catch(e){
        cfg=keep; lock(false);
        msg('اطلاعات مشترک از قبل با رمز دیگری وجود دارد. همان رمز را وارد کنید.',true);
        if(!$('syRep')){
          const b=document.createElement('button'); b.type='button'; b.className='warn'; b.id='syRep'; b.textContent='رمز قبلی را ندارم — اطلاعات مشترک با اطلاعات این سیستم و رمز جدید جایگزین شود';
          $('syStartW').after(b); arm('syRep','اطلاعات مشترک قبلی پاک می‌شود. دوباره بزنید',()=>startWriter(true));
        }
        return;
      }
    }
    cfg={mode:'w',token:tok,salt,key};
    lsSet(CFG,cfg); lsSet(STK,{}); try{ localStorage.removeItem(BASE); }catch(e){}
    incoming=null; conflict=null; waiting=false; needCode=false;
    msg('در حال همگام‌سازی…');
    if(replace) await sync({replace:true,resolve:'give',force:true}); else await sync({force:true});
    if((phase==='err'||phase==='off')){ const n=note; lsSet(STK,{}); return fail(n); }
    if(conflict) return;                                   // پنجره انتخاب باز شده است
    toast('این سیستم، سیستم مدیر شد — سامانه دوباره باز می‌شود'); setTimeout(()=>location.reload(),700);
  }catch(e){ fail(e.text||errText(e)); }
}
async function startViewer(pass,w){
  if(!hasCrypto()) return;
  pass=normPass(pass);
  if(!pass){ msg('رمز اطلاعات را وارد کنید',true); return; }
  lock(true); msg('در حال دریافت…');
  try{
    if(!w){ const f=await getAny(''); if(f.none){ lock(false); msg('اطلاعات مشترک هنوز ارسال نشده است. اول سیستم مدیر را تنظیم کنید.',true); return; } w=f.w; }
    const key=await derive(pass,w.salt); await unseal(w,key);
    const tok=(mode()==='w' && !cfg.uid)?cfg.token:undefined, was=mode();
    cfg={mode:tok?'w':'v',salt:w.salt,key}; if(tok) cfg.token=tok;
    lsSet(CFG,cfg);
    if(was!=='w' && was!=='v'){ lsSet(STK,{}); try{ localStorage.removeItem(BASE); }catch(e){} }
    incoming=null; waiting=false; needCode=false;
    await sync({manual:true,now:true});
    if((phase==='err'||phase==='off')){ lock(false); msg(note,true); return; }
    toast('اطلاعات دریافت شد — سامانه دوباره باز می‌شود'); setTimeout(()=>location.reload(),700);
  }catch(e){ lock(false); msg(e.text||errText(e),true); }
}
/** رمز اطلاعات عوض شده است (سیستم مدیر دوم، یا سیستمی که با رمز اطلاعات می‌بیند) */
function viewPass(kind,w){
  dlg('اطلاعات مشترک',`
    <p>رمز اطلاعات مشترک عوض شده است. رمز جدید را وارد کنید.</p>
    ${hasCrypto()?'':NOCRYPTO}
    <div class="symsg" id="syMsg"></div>
    <label>رمز اطلاعات<input id="syPv" data-p type="password" autocomplete="off"></label>
    ${showBox}
    <button type="button" class="go" id="syStartV">تأیید</button>
    <button type="button" id="syClose">بستن</button>`);
  bindShow();
  on('syStartV',()=>startViewer($('syPv').value,w));
  const inp=$('syPv'); if(inp) inp.addEventListener('keydown',e=>{ if(e.key==='Enter') startViewer(inp.value,w); });
  on('syClose',dlgClose);
}
function viewConflict(){
  if(!conflict) return;
  dlg('با اطلاعات این سیستم چه کنم؟',`
    <p>این سیستم اطلاعاتی دارد که با اطلاعات مشترک فرق دارد. یکی را انتخاب کنید.</p>
    <div class="sykv"><b>اطلاعات مشترک — ${esc(fmtAt(conflict.at))}</b>${esc(countText(conflict.keys))}</div>
    <div class="sykv"><b>این سیستم</b>${esc(countText(collect()))}</div>
    <div class="symsg" id="syMsg"></div>
    <button type="button" class="go" id="syMerge">ادغام — هر دو نگه داشته شود</button>
    <button type="button" id="syTake">فقط اطلاعات مشترک (اطلاعات این سیستم جایگزین می‌شود)</button>
    <button type="button" id="syGive">فقط اطلاعات این سیستم (اطلاعات مشترک جایگزین می‌شود)</button>
    <button type="button" id="syClose">بعداً</button>`);
  const run=async(how,okText)=>{
    lock(true); msg('در حال همگام‌سازی…');
    await sync({resolve:how,force:true});
    lock(false);
    if(phase==='ok' && !conflict){ toast(okText+' — سامانه دوباره باز می‌شود'); setTimeout(()=>location.reload(),700); }
    else msg('انجام نشد — '+(note||'دوباره امتحان کنید'),true);
  };
  on('syMerge',()=>run('merge','ادغام شد'));
  arm('syTake','مطمئن هستید؟ دوباره بزنید',()=>run('take','اطلاعات مشترک دریافت شد'));
  arm('syGive','مطمئن هستید؟ دوباره بزنید',()=>run('give','اطلاعات این سیستم ارسال شد'));
  on('syClose',dlgClose);
}
/** راننده: دستگاه‌هایی که این سیستم فقط برای آن‌ها ثبت می‌کند (از لیست کاربران مدیر) */
function myDevs(){ return cfg.uid && mode()==='w' && Array.isArray(cfg.devs) && cfg.devs.length ? cfg.devs.slice() : null; }
function disconnect(){
  cfg={mode:'off'}; lsSet(CFG,cfg);
  try{ localStorage.removeItem(STK); localStorage.removeItem(BASE); localStorage.removeItem('ntsync_pin_v1'); }catch(e){}
  conflict=null; incoming=null; waiting=false; window.ntViewer=false; setPhase('');
}

/* ---------- زبانه‌های مجاز ---------- */
function applyAcl(){
  const a=acl(); if(!a) return;
  if(myDevs()){ DOCS.forEach((d,i)=>{ try{ tabs[i].hidden=true; }catch(e){} }); document.body.classList.add('ntdriver'); window.show=function(){}; return; }
  let first=-1;
  DOCS.forEach((d,i)=>{ const h=tabAcc(d.name)==='h'; try{ tabs[i].hidden=h; }catch(e){} if(!h && first<0) first=i; });
  try{ if(first>-1 && tabAcc(DOCS[start].name)==='h') start=first; }catch(e){}
  const _show=window.show;
  window.show=function(i){ if(DOCS[i] && tabAcc(DOCS[i].name)==='h') return; _show(i); };
}

/* ---------- شروع ---------- */
let timers=false;
function startTimers(){
  if(timers) return; timers=true;
  window.addEventListener('storage',e=>{ if(!e || !e.key || isSync(e.key)){ mayDirty=true; changedAt=Date.now(); } });
  setInterval(tick,T.tick);
  setInterval(()=>{ mayDirty=true; },15000);
  const wake=()=>{
    if(busy || conflict) return;
    if(document.hidden){ if(mode()==='w' && unsent()) sync({force:true}); return; }
    if(Date.now()-lastChk>=T.refocus || (mode()==='w' && unsent())) sync({});
  };
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('pagehide',()=>{ if(!busy && !conflict && mode()==='w' && unsent()) sync({force:true}); });
  window.addEventListener('focus',wake);
  /* اینترنت برگشت: هر چه روی این سیستم مانده فرستاده شود */
  window.addEventListener('online',()=>{ if(!busy && !conflict) sync({force:true}); });
  /* اطلاعات تازه هنگام رفتن به زبانه دیگر نشان داده می‌شود */
  $('tabs').addEventListener('click',()=>{ if(waiting) sync({now:true}); },true);
}

/* ---------- رمز ورود هر سیستم ----------
   رمز ۴ تا ۶ رقمی فقط روی همین سیستم (هش PBKDF2؛ به GitHub نمی‌رود). هنگام باز شدن سامانه و بعد از ۳۰ دقیقه بی‌کاری پرسیده می‌شود.
   ۵ اشتباه: یک دقیقه صبر. ۱۰ اشتباه: اتصال و اطلاعات این سیستم پاک می‌شود (کد اتصال تازه لازم است).
   سیستم مدیر همیشه رمز می‌خواهد؛ مدیر می‌تواند برای یک کاربر «بدون رمز ورود» بگذارد. */
const PINK='ntsync_pin_v1', PINT='ntpin_t';
const PIN_ON=window.NTSYNC_TEST?!!TEST.pin:true;
let pinAct=0, pinLocked=false;
function pinNeeded(){ const m=mode(); return PIN_ON && hasCrypto() && (m==='w'||m==='v') && !(cfg.uid && cfg.nopin); }
async function pinHash(pin,salt){ const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return b64e(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:b64d(salt),iterations:100000,hash:'SHA-256'},km,256))); }
function pinGet(){ const o=lsGet(PINK); return (o && o.h && o.s)?o:null; }
function pinBad(p){ return !/^\d{4,6}$/.test(p) || /^(\d)\1+$/.test(p) || '0123456789'.includes(p) || '9876543210'.includes(p); }
function pinMark(){ pinAct=Date.now(); try{ sessionStorage.setItem(PINT,String(pinAct)); }catch(e){} }
function pinLast(){ let t=0; try{ t=+sessionStorage.getItem(PINT)||0; }catch(e){} return Math.max(t,pinAct,lastAct||0); }
function pinLogo(){ try{ const l=document.querySelector('.brand .lg'); return l&&l.src&&/^data:image\/png;base64,/.test(l.src)?l.src:''; }catch(e){ return ''; } }
/** قفل باز می‌شود: یک کپی از کارت روی صفحه حرکت «باز شدن» را نشان می‌دهد و خودش حذف می‌شود (خود قفل همان لحظه بسته می‌شود) */
function pinFx(el){ try{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const box=el.querySelector('.pinbox'); if(!box) return;
  const fx=document.createElement('div'); fx.id='ntPinFx'; fx.setAttribute('aria-hidden','true'); fx.innerHTML=el.innerHTML; fx.querySelectorAll('input,button').forEach(x=>{ x.disabled=true; x.tabIndex=-1; });
  document.body.appendChild(fx); requestAnimationFrame(()=>fx.classList.add('ok')); setTimeout(()=>fx.remove(),1100); }catch(e){} }
/** کارت قفل: حرکت ورود، بعد از صفحه شروع (اگر هست) */
function pinIn(el){ const go=()=>{ el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); };
  const sp=document.getElementById('ntSplash'); if(!sp){ go(); return; } el.classList.add('wait');
  const t=setInterval(()=>{ if(!document.getElementById('ntSplash')){ clearInterval(t); el.classList.remove('wait'); go(); } },80); setTimeout(()=>{ clearInterval(t); el.classList.remove('wait'); go(); },4500); }
/** صفحه رمز: پس‌زمینه سایه دستگاه‌های خودمان (icons.js) + دکمه چشم برای دیدن رمز (فقط روی همین گوشی) */
const PIN_EYE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3" fill="currentColor"/><path class="x" d="M4 4l16 16" stroke="#E6A52E" stroke-width="2.4"/></svg>';
function pinDeco(el){ try{
  if(!el.querySelector('.pinbg')){ const bg=document.createElement('div'); bg.className='pinbg'; bg.setAttribute('aria-hidden','true'); el.prepend(bg); let n=0;
    const fill=()=>{ if(!window.ntIcon){ if(++n<50) setTimeout(fill,100); return; }
      let h='<svg class="gr" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 55C55 30 105 44 165 50S290 22 400 42V100H0z"/></svg>';
      [['pc290','a'],['lk1924','b'],['wa470','c']].forEach(x=>{ const v=ntIcon.byName(x[0]); if(v) h+='<i class="'+x[1]+'">'+v+'</i>'; });
      bg.innerHTML=h; };
    fill(); }
  el.querySelectorAll('label input').forEach(i=>{ if(i.nextElementSibling && i.nextElementSibling.classList.contains('eye')) return;
    const b=document.createElement('button'); b.type='button'; b.className='eye'; b.setAttribute('aria-label','نمایش رمز'); b.innerHTML=PIN_EYE;
    b.addEventListener('mousedown',e=>e.preventDefault());
    b.addEventListener('click',e=>{ e.preventDefault(); let on; if(i.classList.contains('ntsec')) on=i.classList.toggle('show'); else { on=i.type==='password'; i.type=on?'text':'password'; }
      b.classList.toggle('on',on); b.setAttribute('aria-label',on?'پنهان کردن رمز':'نمایش رمز'); try{ i.focus(); }catch(x){} });
    i.after(b); });
}catch(e){} }
/** رمز اشتباه: کارت می‌لرزد */
function pinShake(el){ const b=el.querySelector('.pinbox'); if(!b) return; b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad'); }
function pinWait(o){
  const sec=((o&&o.u)||0)-Date.now();
  if(sec<=0)return '';
  const n=Math.ceil(sec/1000);
  return 'ورود موقتاً قفل است. '+fa(Math.floor(n/60))+' دقیقه و '+fa(n%60)+' ثانیه دیگر تلاش کنید. اطلاعات این دستگاه حفظ شده است.';
}
function pinShow(kind){
  pinLocked = kind!=='change'; if(pinLocked) document.body.classList.add('ntpin');
  let el=$('ntPin'); if(!el){ el=document.createElement('div'); el.id='ntPin'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); document.body.appendChild(el); }
  const admin=isAdmin(), P=pinGet();
  const H={new:['رمز ورود بسازید','از این به بعد، هر بار که سامانه باز می‌شود و بعد از ۳۰ دقیقه بی‌کاری، این رمز پرسیده می‌شود. رمز را به کسی ندهید.'],
           ask:['رمز ورود','رمز ورود این سیستم را وارد کنید.'],
           change:['تغییر رمز ورود','رمز فعلی و رمز تازه را وارد کنید.']}[kind];
  el.hidden=false; el.dataset.k=kind;
  el.innerHTML=`<div class="pinbr" aria-hidden="true"><img alt="" src="${pinLogo()}"><span>واحد نگهداری و تعمیرات</span></div><div class="pinbox"><div class="pinic">${window.NT_PINLOCK||'<svg class="pinlk" viewBox="0 0 64 74" aria-hidden="true"><path class="sh" d="M19 33V22a13 13 0 0 1 26 0v11"/><rect class="bd" x="8" y="31" width="48" height="39" rx="10"/><g class="kh"><circle cx="32" cy="47" r="5"/><path d="M29.6 49h4.8l1.6 9h-8z"/></g><path class="ck" d="M21 51l7.5 7.5L44 43"/></svg>'}</div><h2>${H[0]}</h2><p>${H[1]}</p>
    <div class="symsg" id="pinMsg" role="alert"></div>
    ${kind!=='new'?`<label>${kind==='change'?'رمز فعلی':'رمز ورود'}<input id="pin0" type="password" inputmode="numeric" autocomplete="off" maxlength="6"></label>`:''}
    ${kind!=='ask'?`<label>رمز تازه (۴ تا ۶ رقم)<input id="pin1" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6"></label>
      <label>تکرار رمز تازه<input id="pin2" type="password" inputmode="numeric" autocomplete="new-password" maxlength="6"></label>`:''}
    <button type="button" class="go" id="pinGo">${kind==='ask'?'ورود':'ذخیره'}</button>
    ${kind==='ask'?`<button type="button" class="lnk" id="pinForgot">رمز را فراموش کرده‌ام</button><div id="pinFg" hidden>
      <small>${admin?'این سیستم، سیستم مدیر است. با «قطع اتصال» اطلاعات این سیستم پاک می‌شود؛ بعد با «بازیابی سیستم مدیر» (نام مخزن، کلید و رمز اطلاعات) دوباره وصل شوید.':'از مدیر کد اتصال تازه بگیرید. با «قطع اتصال» اطلاعات این سیستم پاک می‌شود (اطلاعات مشترک می‌ماند)؛ بعد با کد تازه وصل شوید و رمز تازه بسازید.'}</small>
      <button type="button" class="warn" id="pinWipe">قطع اتصال این سیستم</button><small>هشدار: ثبت‌های ارسال‌نشده با قطع اتصال از این دستگاه حذف می‌شوند.</small></div>`:''}
    ${kind==='change'?'<button type="button" id="pinCancel">انصراف</button>':''}</div>`;
  const m=t=>{ const b=$('pinMsg'); b.textContent=t||''; b.className='symsg'+(t?' bad':''); };
  if(P&&pinWait(P)){
    m(pinWait(P));
    const msg=$('pinMsg'),timer=setInterval(()=>{
      if(!msg.isConnected||!pinWait(P)){clearInterval(timer);if(msg.isConnected)m('');return}
      m(pinWait(P));
    },1000);
  }
  const f=$(kind==='new'?'pin1':'pin0'); try{ f.focus(); }catch(e){}
  pinIn(el); pinDeco(el);
  el.querySelectorAll('input').forEach(i=>i.addEventListener('input',()=>{ const k=el.querySelector('.pinlk'); if(k){ k.classList.remove('tick'); void k.getBoundingClientRect(); k.classList.add('tick'); } }));
  el.querySelectorAll('input').forEach(i=>i.addEventListener('keydown',e=>{ if(e.key==='Enter') $('pinGo').click(); }));
  on('pinCancel',()=>{ el.hidden=true; el.innerHTML=''; });
  on('pinForgot',()=>{ $('pinFg').hidden=false; });
  { const w=$('pinWipe'); if(w) armEl(w,'اطلاعات این سیستم پاک می‌شود. دوباره بزنید',()=>revoke()); }
  on('pinGo',async()=>{
    const b=$('pinGo'); if(b.disabled) return;
    const v0=pinNorm(($('pin0')||{}).value||''), v1=pinNorm(($('pin1')||{}).value||''), v2=pinNorm(($('pin2')||{}).value||'');
    if(kind!=='new'){
      const o=pinGet(); if(!o){ pinShow('new'); return; }
      if(pinWait(o)){m(pinWait(o));return}
      b.disabled=true; let good;
      try{good=(await pinHash(v0,o.s))===o.h}
      catch(e){m('بررسی رمز ممکن نشد. دوباره تلاش کنید.');return}
      finally{b.disabled=false}
      if(!b.isConnected)return;
      const latest=pinGet();
      if(!latest||latest.s!==o.s||latest.h!==o.h||pinWait(latest)){pinShow(kind);return}
      if(!good){
        latest.f=(latest.f||0)+1;
        const minutes=latest.f>=15?60:latest.f>=10?15:latest.f===5?1:0;
        latest.u=Date.now()+minutes*60000;
        if(!lsSet(PINK,latest)){m('ثبت تلاش ناموفق ممکن نشد. حافظه مرورگر را بررسی کنید.');return}
        if(minutes){pinShow(kind);return}
        m('رمز درست نیست. اطلاعات این دستگاه حفظ شده است.');
        pinShake(el); const i=$('pin0'); if(i){ i.value=''; i.focus(); } return;
      }
      latest.f=0; delete latest.u;
      if(!lsSet(PINK,latest)){m('ثبت وضعیت ورود ممکن نشد. حافظه مرورگر را بررسی کنید.');return}
      if(kind==='ask'){ pinMark(); pinLocked=false; pinFx(el); el.hidden=true; el.innerHTML=''; document.body.classList.remove('ntpin'); return; }
    }
    if(pinBad(v1)){ pinShake(el); m('رمز باید ۴ تا ۶ رقم باشد و ساده نباشد (مثل ۱۱۱۱ یا ۱۲۳۴ نباشد).'); return; }
    if(v1!==v2){ pinShake(el); m('رمز و تکرار آن یکی نیست'); return; }
    b.disabled=true;
    try{
      const salt=newSalt(),h=await pinHash(v1,salt);
      if(!lsSet(PINK,{s:salt,h,f:0})||pinGet()?.h!==h||pinGet()?.s!==salt)throw new Error('PIN_SAVE');
    }catch(e){b.disabled=false;m('ذخیره رمز تأیید نشد. حافظه مرورگر را بررسی و دوباره تلاش کنید.');return;}
    pinMark(); pinLocked=false; pinFx(el); el.hidden=true; el.innerHTML=''; document.body.classList.remove('ntpin');
    toast(kind==='change'?'رمز ورود عوض شد':'رمز ورود ساخته شد');
  });
}
/** «خروج»: سامانه همین الان قفل می‌شود (اطلاعات می‌ماند؛ ورود دوباره با رمز). اول تغییرها فرستاده می‌شود. سیستم بدون رمز → false */
function lockNow(){
  if(!pinNeeded() || pinLocked) return false;
  try{ sync({manual:true}); }catch(e){}
  try{ sessionStorage.removeItem(PINT); }catch(e){} pinAct=0;
  if(!pinGet()){ pinShow('new'); return true; }
  pinShow('ask'); return true;
}
function pinCheck(){
  if(!pinNeeded()){ if(pinLocked){ pinLocked=false; const el=$('ntPin'); if(el){ el.hidden=true; el.innerHTML=''; } document.body.classList.remove('ntpin'); } return; }
  if(pinLocked) return;
  if(!pinGet()){ pinShow('new'); return; }
  if(Date.now()-pinLast()>T.pinIdle) pinShow('ask');
}
function pinStart(){
  if(!PIN_ON) return;
  ['pointerdown','keydown','input'].forEach(ev=>document.addEventListener(ev,()=>{ if(!pinLocked) pinAct=Date.now(); },true));
  setInterval(()=>{ if(!pinLocked && pinAct && pinNeeded()){ try{ sessionStorage.setItem(PINT,String(pinLast())); }catch(e){} } pinCheck(); },Math.min(30000,Math.max(500,T.pinIdle/4)));
  document.addEventListener('visibilitychange',()=>{ if(!document.hidden) pinCheck(); else if(!pinLocked){ try{ sessionStorage.setItem(PINT,String(pinLast())); }catch(e){} } });
  pinCheck();
}
/* ---------- قفل ورود ----------
   سیستمی که وصل نشده است، هیچ زبانه‌ای را نمی‌بیند؛ فقط پنجره ورود با کد اتصال.
   تنها استثنا: وقتی هنوز هیچ اطلاعات مشترکی ساخته نشده است (تنظیم اول سیستم مدیر). */
function lockOn(){
  window.ntLocked=true; document.body.classList.add('ntlocked');
  try{ const l=$('load'); if(l) l.textContent='برای ورود به سامانه، کد اتصال لازم است.'; }catch(e){}
  if(!lockOn.done){ lockOn.done=1; const _s=window.show; window.show=function(i){ if(window.ntLocked) return; _s(i); }; }
}
function lockOff(){
  window.ntLocked=false; document.body.classList.remove('ntlocked');
  try{ const l=$('load'); if(l) l.textContent='در حال آماده‌سازی…'; }catch(e){}
  try{ ntBoot(); }catch(e){}
}
async function probeLock(jc){
  let exists=true;                                        // اگر GitHub جواب نداد، قفل می‌ماند
  if(!DATA_PRIVATE){ try{ const f=await getFile(false); if(f.none) exists=false; }catch(e){} }
  if(!exists && !jc && !cfg.revoked){ lockOff(); return; }
  viewJoin(jc||'');
}
function init(){
  if(cfg.o) OWNER=cfg.o; if(cfg.r) REPO=cfg.r; setData(cfg.d);
  $('ntSyBtn').addEventListener('click',viewMain);
  applyAcl(); paint();
  const m=mode(), jc=hashCode();
  const go=()=>{ try{ ntBoot(); }catch(e){} };
  if((m==='w' || m==='v') && !hasCrypto()){ setPhase('err','این مرورگر رمزگذاری را پشتیبانی نمی‌کند'); go(); return; }
  if(m==='w'||m==='v') pinStart();
  if(m==='w'){ go(); startTimers(); sync({force:true,verify:true}); }
  else if(m==='v'){ startTimers(); sync({now:true}).then(go,go); }
  else{ lockOn(); probeLock(jc); return; }
  if(jc){ if(isAdmin()) setTimeout(()=>toast('این سیستم، سیستم مدیر است. لینک اتصال برای سیستم‌های دیگر است.',true),400); else setTimeout(()=>viewJoin(jc),300); }
}
/** نوشتن از خود پوسته (صفحه دستگاه): زبانه‌هایی که این کلیدها را دارند تازه شوند و ارسال شود */
/* ---------- فهرست‌های پایه (nt_lists_v1): فقط سیستم مدیر بارگذاری می‌کند؛ فرم‌ها در add_lists.py از آن پر می‌شوند ---------- */
function listsClean(v,dp){ dp=dp||0;
  if(typeof v==='string') return v.replace(/[<>"]/g,'').slice(0,1200);
  if(typeof v==='number') return isFinite(v)?v:0;
  if(v===null || typeof v==='boolean') return v;
  if(dp<4 && Array.isArray(v)) return v.slice(0,5000).map(x=>listsClean(x,dp+1));
  if(dp<4 && isObj(v)){ const o={}; Object.keys(v).slice(0,40).forEach(k=>{ o[String(k).replace(/[<>"]/g,'').slice(0,40)]=listsClean(v[k],dp+1); }); return o; }
  return ''; }
/** فایل فهرست‌ها → ذخیره. خروجی: تعداد فهرست‌ها. شکل: {app:'nt-lists', docs:{نام زبانه:{کلید:[...]}}} */
function listsPut(w){
  if(!isObj(w) || w.app!=='nt-lists' || !isObj(w.docs)) throw new Error('BAD');
  const docs={}; let n=0;
  Object.keys(w.docs).slice(0,30).forEach(d=>{ const o=w.docs[d]; if(!isObj(o)) return; const c={};
    Object.keys(o).slice(0,30).forEach(k=>{ if(Array.isArray(o[k])){ c[String(k).replace(/[<>"]/g,'').slice(0,40)]=listsClean(o[k],0); n++; } });
    docs[String(d).replace(/[<>"]/g,'').slice(0,40)]=c; });
  if(!n) throw new Error('BAD');
  try{ localStorage.setItem(LISTK,JSON.stringify({app:'nt-lists',v:1,at:new Date().toISOString(),docs})); }catch(e){ throw new Error('FULL'); }
  touch([LISTK]); setTimeout(()=>{ try{ sync({}); }catch(e){} },300); return n; }
function listsInfo(){ try{ const w=JSON.parse(localStorage.getItem(LISTK)||'null'); if(!w||!isObj(w.docs)) return 'هنوز بارگذاری نشده است.';
  let n=0; Object.keys(w.docs).forEach(d=>{ n+=Object.keys(w.docs[d]||{}).length; }); return fa(n)+' فهرست، آخرین بارگذاری '+fmtAt(w.at)+'.'; }catch(e){ return ''; } }
function touch(keys){
  mayDirty=true; changedAt=Date.now();
  try{ frames.forEach((f,i)=>{ if(!f || !f.dataset.loaded) return; const m=keysOfFrame(i); if((keys||[]).some(k=>m[k])) reloadFrame(i,true); }); }catch(e){}
}
function myName(){ try{ const u=cfg.uid && usersGet(); return (u && u[cfg.uid] && u[cfg.uid].name)||''; }catch(e){ return ''; } }
let reyCache;
function reyOwner(){
 if(!cfg.uid||mode()!=='w'||pinLocked||window.ntLocked||myDevs()||tabAcc('باکس سندپرداز')==='h')return '';
 const raw=localStorage.getItem(BASE);
 if(!raw){reyCache=null;return ''}
 if(reyCache?.raw!==raw){
  try{reyCache={raw,users:usersGet(JSON.parse(raw)?.[UKEY]||'')}}catch(e){return ''}
 }
 const users=reyCache.users,u=users?.[cfg.uid];
 if(!u||u.off||u.rey!==1||Object.values(users).filter(v=>v?.rey===1).length!==1)return '';
 return JSON.stringify([cfg.d,cfg.uid]);
}
window.ntSync={reyOwner,memUse,listsPut:w=>{ if(!isAdmin()) throw new Error('BAD'); return listsPut(w); },state:()=>({phase,note,stage,busy,mode:mode(),at:(st()||{}).at||''}),fmtAt,khForms:()=>KHFORMS.filter(n=>tabAcc(n)!=='h'),formLabel:n=>FLABEL[n]||n,T,lockNow,canLock:()=>pinNeeded(),get cfg(){ return cfg; },st,sync,collect,hashOf,mergeAll,baseGet,outgoing,usersGet,seenGet,canSee:n=>tabAcc(n)!=='h',
  canWriteTab:n=>mode()!=='v' && tabAcc(n)==='w',touch,myName,myDevs,myDept:()=>(cfg.uid && mode()==='w' && typeof cfg.dept==='string')?cfg.dept:'',mySec:()=>(cfg.uid && typeof cfg.sec==='string')?cfg.sec:'',mySecs:()=>!cfg.uid?[]:(Array.isArray(cfg.secs)&&cfg.secs.length?cfg.secs.slice():(typeof cfg.sec==='string'&&cfg.sec?[cfg.sec]:[])),myRole:()=>(cfg.uid && /^[msr]$/.test(cfg.role||''))?cfg.role:'',
  canMoney:()=>!acl() || tabAcc('پیش‌فاکتور')!=='h' || tabAcc('فاکتور خرید')!=='h',secName:k=>{ const x=secOf(k); return x?x.n:''; },mySees:()=>(cfg.uid && Array.isArray(cfg.sees) && cfg.sees.length)?cfg.sees.slice():null,myAg:()=>(cfg.uid && (cfg.ag==='nb'||cfg.ag==='th'))?cfg.ag:'',canApprove:()=>isAdmin() || (!!cfg.uid && mode()==='w' && !!cfg.appr),get pinLocked(){ return pinLocked; }};
init();
setTimeout(memWarn,6000);
})();
