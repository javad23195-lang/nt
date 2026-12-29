;(()=>{
 const sync=parent.ntSync;
 const owner=()=>JSON.stringify([sync?.cfg?.d,sync?.cfg?.uid,sync?.myDept?.()]);
 const draftKey='daily-quick:'+owner()+(limitedDay?initialScope:'');
 const writable=()=>dayWritable()&&sync?.state().mode==='w'&&sync.canWriteTab('برنامه روزانه')&&!parent.ntLocked&&!sync.pinLocked&&
   !sync.myDevs();
 const devices=()=>DATA.dev.filter(inScope);
 const uid=()=>crypto.randomUUID();
 const digits=s=>String(s??'').trim().replace(/[۰-۹٠-٩]/g,c=>c.charCodeAt(0)&15);
 const clean=s=>digits(s).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s‌-]+/g,'').toLowerCase();
 const statuses=STA_CYCLE.slice(1);
 const kinds=['PM','EM'];
 const fields=['dev','prog','sta','dur','ppl','act','kind'];
 const labels=['دستگاه','شرح فعالیت','وضعیت','مدت کار','نفرات','دسته','نوع نگهداری'];
 const options=(xs,v,empty='—')=>['',...xs].map(x=>`<option value="${esc(x)}" ${x===v?'selected':''}>${esc(x||empty)}</option>`).join('');
 const panel=document.createElement('dialog');
 panel.id='dq';
 panel.dir='rtl';
 panel.innerHTML=`<style>
 #dq{width:min(1350px,98vw);max-width:98vw;max-height:calc(98vh - var(--dqTop,0px));inset-block-start:var(--dqTop,0px);box-sizing:border-box;padding:12px 16px;border:1px solid #c1d1e4;border-radius:16px;background:#fff;color:#152842;font:inherit;font-size:15px;line-height:1.75;color-scheme:light;box-shadow:0 12px 38px #12345426}
 #dq[open]{display:flex;flex-direction:column}
 #dq>*{flex-shrink:0}
 #dq .grid{flex-shrink:1;min-height:110px}
 #dq::backdrop{background:#d6e5f4ce}
 #dq :is(input,textarea,select,button){color:inherit;background:white;border:1px solid #a1b3c9;border-radius:7px;padding:6px 9px;font:inherit;box-sizing:border-box;min-height:37px}
 #dq button,#dqOpen{cursor:pointer;font-weight:700;color:#055651;border:1px solid #15776f}
 #dqOpen,#dq .badge{background:#dff7f2;color:#035957;padding:4px 12px;border-radius:8px;font:inherit;font-weight:bold}
 #dqOpen{margin:8px}
 #dq button.primary{background:#00645e;color:white;padding-inline:20px}
 #dq button:disabled{opacity:.55}
 #dq :focus-visible{outline:2px solid #188c88;outline-offset:1px}
 #dq .line{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:6px 0}
 #dq .head{margin-top:0;border-bottom:1px solid #cedae9;padding-bottom:10px}
 #dq strong{font-size:21px}
 #dq .spacer{flex:1}
 #dq .grid{overflow:auto;max-height:48vh;margin:7px 0;border-radius:8px;border:1px solid #adbed4}
 #dq table{width:100%;min-width:1000px;border-collapse:collapse;table-layout:fixed;text-align:center}
 #dq th{background:#dce7f5;position:sticky;top:0;padding:7px 0;z-index:1}
 #dq td{padding:4px;border:1px solid #c7d4e5}
 #dq tbody tr:nth-child(even){background:#f7faff}
 #dq td :is(input,select){width:100%;border-color:transparent;background:transparent;padding:4px}
 #dq td [data-col=sta]{font-weight:bold;text-align:center}
 #dq [data-state="0"]{color:#45546b;background:#eef2f8}
 #dq [data-state="1"]{color:#08602a;background:#dcfce3}
 #dq [data-state="2"]{color:#9e1630;background:#ffe5eb}
 #dq [data-state="3"]{color:#06489e;background:#dcedff}
 #dq option{color:#132340;background:white}
 #dq td [aria-invalid=true]{border:2px solid #dc7900;background-color:#fff8e6}
 #dq .warn td,#dq .notice:not(:empty){background:#fff5da;color:#853600;border:1px solid #edb558;padding:6px 10px;text-align:right}
 #dq .notice:not(:empty){border-radius:8px;margin:6px 0;font-weight:bold}
 #dq .info button{margin-inline:8px}
 #dq .info td{overflow-wrap:anywhere}
 #dq .sub{font-size:14px;color:#425675}
 #dq #dqSummary:not(:empty){background:#e4edf9;padding:7px 12px;border-radius:8px;font-weight:bold}
 #dq [data-col=dur]{text-align:center;font-variant-numeric:tabular-nums}
 #dq #dqText{flex:1;min-width:220px;resize:vertical;background:#f7faff}
 #dq .origin{outline:2px dashed #008778;outline-offset:-2px}
 #dq input[type=checkbox]{width:17px;min-height:17px;accent-color:#00756b}
 #dq #dqFeedback:not(:empty){padding:6px;color:#075c55;background:#e1f7f3}
 #dq [hidden]{display:none}
 #dq .head svg{width:21px;height:21px;vertical-align:middle;stroke:#06685d;fill:none;stroke-width:1.8}
 @media(min-width:1000px) and (max-height:840px){
 #dq{font-size:14px;line-height:1.55;padding:9px 14px}
 #dq .line{margin:4px 0;gap:6px}
 #dq .head{padding-bottom:6px}
 #dq :is(input,textarea,select,button){min-height:34px;padding:4px 6px}
 #dq button.primary{padding-inline:10px}
 #dq .grid{margin:4px 0}
 }
 </style>
 <div class="line head"><strong>برنامه روزانه</strong><span class="badge">ثبت سریع</span><span class="spacer"></span>
 <span><svg viewBox="0 0 24 24"><path d="M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8"/></svg> <span id="dqDraft"></span></span> │
 <span><svg viewBox="0 0 24 24"><path d="M12 17H6a5 5 0 0 1 0-10 7 7 0 0 1 13 3"/><circle cx="17" cy="16" r="5"/><path d="M17 13v3l2 1"/></svg> <span id="dqSync"></span></span>
 <button id="dqClose">بازگشت به برنامه</button></div>
 <div class="line"><label>تاریخ برگه <input id="dqDate" dir="ltr" size="10" aria-label="تاریخ شمسی برگه"></label>
 <label>پیش‌فرض نفرات <select id="dqPpl">${options(['1','2','3','4'])}</select></label>
 <label>دسته <select id="dqAct">${options(DATA.gact)}</select></label>
 <label title="برای ردیف‌های جدید">نوع نگهداری مشترک <select id="dqKind">${options(kinds)}</select></label>
 <button id="dqApply" title="فقط نوع نگهداری ردیف‌های بدون انتخاب">اعمال نوع به خانه‌های خالی</button></div>
 <div class="line"><textarea id="dqText" rows="1" aria-label="چسباندن چند سطر" placeholder="هر خط یک کار با Tab یا |   دستگاه | شرح | وضعیت | مدت (۰:۴۵) | نفرات | دسته | PM یا EM"></textarea>
 <button id="dqPaste">انتقال چند سطر</button></div>
 <div id="dqAlert" class="notice" role="alert"></div><div class="notice" id="dqOld"></div><div class="notice" id="dqWarning"></div>
 <div id="dqDurationHelp" class="sub">مدت کار (ساعت:دقیقه) • در سلول، یک یا دو رقم یعنی دقیقه؛ <bdi>45 → 00:45</bdi> و <bdi>400 → 04:00</bdi> • در متن چندخطی از <bdi>0:45</bdi> یا «۴۵ دقیقه» استفاده کنید.</div>
 <datalist id="dqList"></datalist>
 <div class="grid"><table><thead><tr>${['<input id="dqAll" type="checkbox" aria-label="انتخاب ردیف‌های معتبر">',...labels,'ویرایش'].map((l,i)=>`<th style="width:${[4,17,21,13,9,6,13,9,8][i]}%">${l}</th>`).join('')}</tr></thead><tbody id="dqBody"></tbody></table></div>
 <div id="dqFeedback" role="status"></div><div id="dqSummary"></div>
 <div class="line"><button id="dqAdd">＋ ردیف جدید</button><span class="sub">Ctrl+D کپی سلول بالا • Tab ستون بعد • Enter ردیف بعد</span><span class="spacer"></span>
 <span id="dqCount"></span><button id="dqReview">بازبینی</button><button class="primary" id="dqCommit" hidden></button></div>
 <div id="dqLocal" role="status"></div>`;
 document.body.append(panel);
 $('pTop').insertAdjacentHTML('beforebegin','<button id="dqOpen">ثبت سریع</button>');
 let draft,revision,review,busy=false;
 const separate=new Map();
 window.dailyDraftHint=()=>{
   try{
     const raw=localStorage.getItem(draftKey);
     if(raw&&draft&&panel.open&&raw!==JSON.stringify(draft))return 'پیش‌نویس تأیید نشده';
     const d=raw&&JSON.parse(raw);
     return d&&(d.text||d.rows.some(r=>!r.deleted))?'پیش‌نویس محفوظ':'بدون پیش‌نویس';
   }catch{return 'وضعیت ذخیره نامشخص'}
 };
 function invalidate(){
   review=null;
   $('dqFeedback').textContent='';
   $('dqAll').disabled=true;
   panel.querySelectorAll('[data-pick]').forEach(x=>x.disabled=true);
   $('dqCommit').hidden=true;
   $('dqCount').textContent='';
   $('dqAlert').textContent='';
   for(const id of ['dqSummary','dqWarning','dqOld'])$(id).textContent='';
   $('dqApply').disabled=!draft.kind;
 }
 function persist(){
   try{
     if(!writable()||localStorage.getItem(draftKey)!==revision)throw Error();
     const next=JSON.stringify(draft);
     localStorage.setItem(draftKey,next);
     revision=next;
     $('dqDraft').textContent='پیش‌نویس روی دستگاه ذخیره شد';
     return true;
   }catch{
     $('dqDraft').textContent='پیش‌نویس ذخیره نشد؛ ظرفیت، مجوز یا تغییر در تب دیگر را بررسی کنید. صفحه را نبندید.';
     return false;
   }
 }
 function row(parts=[]){
   const [dev='',prog='',sta='',rawDuration='',ppl='',act='',kind='',...extra]=parts;
   const dur=duration(rawDuration)||rawDuration;
   const state=statuses.find(x=>clean(x)===clean(sta));
   return {id:'t'+uid(),dev,prog,sta:state||sta,dur,ppl:digits(ppl).replace(/\s*نفر$/,'')||draft.ppl,
     kind:kind?kind.toUpperCase():draft.kind,
     act:act==='توقف ثبت نشده'||!act?draft.act:act,extra:extra.join(' | ')};
 }
 function draw(results=[]){
   $('dqList').innerHTML=devices().map(x=>`<option value="${esc(x)}"></option>`).join('');
   $('dqBody').innerHTML=draft.rows.map((r,i)=>{
     const res=results[i],msg=res?.msg||'';
     const cells=fields.map((f,j)=>{
       const v=f==='dur'&&rowDuration(r)?displayDuration(r.dur):r[f]||'', choices=f==='kind'?kinds:f==='sta'?statuses:f==='act'?DATA.gact:null;
       const attrs=`aria-invalid="${!!res?.invalid?.includes(f)}" ${f==='sta'?'data-state="'+Math.max(0,STA_CYCLE.indexOf(v))+'"':''} aria-label="${labels[j]} ${i+1}" data-col="${f}" ${r.deleted?'disabled':''}`;
       return '<td>'+(choices?`<select ${attrs}>${options(v&&!choices.includes(v)?[v,...choices]:choices,v,f==='sta'?'نامشخص':'—')}</select>`:
         `<input ${attrs} value="${esc(v)}" ${j===0?'list="dqList"':f==='dur'?'placeholder="HH:MM" aria-describedby="dqDurationHelp" dir="ltr" autocomplete="off"':j>=3?'dir="ltr"':''}>`)+'</td>';
     }).join('');
     return `<tr data-row="${i}"><td><input tabindex="-1" type="checkbox" data-pick="${i}" aria-label="ردیف ${i+1}" ${res?.eligible?'':'disabled'} ${res?.task?'checked':''}></td>${cells}<td><button tabindex="-1" data-toggle="${i}">${r.deleted?'بازگردانی':'حذف'}</button></td></tr>
       <tr ${msg||r.extra?'':'hidden'} class="info ${res&&(!res.task||res.missing)?'warn':''}"><td colspan="9">${esc(msg)}
       ${res?.similar?`<details style="display:inline-block"><summary>مشاهده قبلی</summary>${esc(res.prior)}</details><button data-separate="${i}">${res.accept?'نگه‌داشتن برای بعد':'تأیید کار جداگانه'}</button>`:''}
       ${r.extra?`<button data-extra="${i}">کنار گذاشتن متن اضافی: ${esc(r.extra)}</button>`:''}</td></tr>`;
   }).join('');
 }
 function restore(){
   $('dqLocal').textContent='';
   if(!writable())return say('مجوز ثبت برنامه در این محدوده وجود ندارد',true);
   try{
     revision=localStorage.getItem(draftKey);
     draft=revision===null?{date:key(),group:uid(),ppl:'',act:'',text:'',rows:[]}:JSON.parse(revision);
     if(!Array.isArray(draft.rows)||!draft.group)throw Error();
     draft.kind??='';
     $('dqDraft').textContent=revision===null?'پیش‌نویس جدید':'پیش‌نویس روی دستگاه ذخیره شد';
     if(!draft.rows.some(r=>!r.deleted)&&!draft.text)draft.date=key();
     for(const f of ['date','act','ppl','kind','text'])$('dq'+f[0].toUpperCase()+f.slice(1)).value=draft[f];
     separate.clear();invalidate();draw();panel.showModal();syncStatus();
     if(draft.rows.length)inspect();
   }catch{say('خواندن پیش‌نویس ممکن نیست',true)}
 }
 $('dqOpen').onclick=restore;dayPermissions();
 $('dqClose').onclick=()=>panel.close();
 // Keep the report parser and legacy drafts independent of the cell's digit shortcut.
 function displayDuration(raw){
   const value=duration(raw);
   return value?value.padStart(5,'0'):raw;
 }
 function rowDuration(r){
   return r.durIncomplete?null:duration(r.dur);
 }
 const typing=new WeakMap();
 let before;
 $('dqBody').addEventListener('beforeinput',({target:el})=>{
   if(el.dataset.col==='dur')before={el,value:el.value,start:el.selectionStart,end:el.selectionEnd};
 });
 $('dqBody').addEventListener('focusout',({target:el})=>{
   if(el.dataset.col!=='dur')return;
   typing.delete(el);
   const r=draft.rows[el.closest('tr').dataset.row];
   if(r&&rowDuration(r))el.value=displayDuration(r.dur);
 });
 function editDuration(event,r){
   const el=event.target;
   const prev=before?.el===el?before:null;
   before=null;
   const caret=el.selectionStart;
   const whole=!prev||prev.start===0&&prev.end===prev.value.length;
   const tail=prev&&prev.start===prev.value.length;
   const buffer=typing.get(el);
   let text=digits(el.value);
   typing.delete(el);
   if(event.isComposing){
     r.durIncomplete=true;
     return;
   }
   // Only append to the actual digits entered, never to the synthetic leading zeros.
   if(tail&&buffer&&event.inputType==='deleteContentBackward'){
     text=buffer.slice(0,-1);
   }else if(tail&&buffer&&event.inputType==='insertText'&&event.data){
     text=buffer+digits(event.data);
   }
   const compact=(whole||tail&&buffer)&&/^\d{1,5}$/.test(text);
   if(compact){
     typing.set(el,text);
     const padded=text.padStart(4,'0');
     text=padded.slice(0,-2)+':'+padded.slice(-2);
   }
   // A partially edited clock must not silently become a new compact duration.
   const complete=/^\d{1,3}:\d{2}$/.test(text)||/^\d{1,4}\s*دقیقه(?:\s*کار)?$/.test(text);
   const valid=complete&&duration(text);
   const middle=prev&&!whole&&!tail&&caret<el.value.length;
   const view=valid&&!middle?displayDuration(text):text;
   if(view!==el.value){
     el.value=view;
     if(middle)el.setSelectionRange(caret,caret);
   }
   if(text&&!complete)r.durIncomplete=true;
   else delete r.durIncomplete;
   r.dur=valid||text;
 }
 panel.oninput=e=>{
   const el=e.target;
   $('dqLocal').textContent='';
   invalidate();separate.clear();
   if(el.dataset.col){
     const current=draft.rows[el.closest('tr').dataset.row];
     if(el.dataset.col==='dur')editDuration(e,current);
     else current[el.dataset.col]=el.value;
     if(el.dataset.col==='kind')current.kindCleared=!el.value;
   }
   else draft[el.id.slice(2).toLowerCase()]=el.value;
   if(el.dataset.col==='sta')el.dataset.state=Math.max(0,STA_CYCLE.indexOf(el.value));
   if(el.dataset.col==='dur'&&el.value&&!rowDuration(draft.rows[el.closest('tr').dataset.row]))el.setAttribute('aria-invalid','true');
   else el.removeAttribute('aria-invalid');
   $('dqApply').disabled=!draft.kind;
   panel.querySelectorAll('.info').forEach(x=>x.hidden=true);
   persist();
 };
 function add(rows,col){
   draft.rows.push(...rows);invalidate();persist();draw();
   if(col)panel.querySelector(`[data-row="${draft.rows.length-1}"] [data-col="${col}"]`).focus();
 }
 $('dqApply').onclick=()=>{
   if(!writable()||!kinds.includes(draft.kind))return;
   for(const r of draft.rows)if(!r.deleted&&!r.kind&&!r.kindCleared)r.kind=draft.kind;
   separate.clear();persist();inspect();
 };
 $('dqAdd').onclick=()=>add([row()],'dev');
 $('dqPaste').onclick=()=>{
   if(!draft.text.trim())return;
   const rows=draft.text.split(/\r?\n/).filter(x=>x.trim()).map(x=>row(x.split(/[|\t]/).map(s=>s.trim())));
   draft.text=$('dqText').value='';
   add(rows);inspect();
 };
 // Excel-style fill down. Only a focused draft cell may consume Ctrl+D.
 function fillDown(e){
   const el=e.target,col=el.dataset.col;
   if(!col||!e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||
     !(e.code==='KeyD'||['d','D','ی','ي'].includes(e.key)))return false;
   e.preventDefault();e.stopPropagation();
   const i=+el.closest('tr').dataset.row;
   const source=draft.rows[i-1],dest=draft.rows[i];
   if(!writable()||!source||source.deleted||!String(source[col]??'').trim()){
     $('dqFeedback').textContent='سلول بالایی در دسترس نیست یا خالی است؛ تغییری انجام نشد';
     return true;
   }
   if(col==='dur'&&!rowDuration(source)){
     $('dqFeedback').textContent='مدت سلول بالا معتبر نیست';return true;
   }
   const v=source[col];
   if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===v)){
     $('dqFeedback').textContent='انتخاب ردیف بالا معتبر نیست';return true;
   }
   dest[col]=v;
   if(col==='dur'){delete dest.durIncomplete;typing.delete(el)}
   if(col==='kind')delete dest.kindCleared;
   separate.clear();inspect();
   const target=panel.querySelector('[data-row="'+i+'"] [data-col="'+col+'"]');
   target.focus();if(target.select)target.select();
   panel.querySelector('[data-row="'+(i-1)+'"] [data-col="'+col+'"]').classList.add('origin');
   $('dqFeedback').textContent='Ctrl+D • فقط '+labels[fields.indexOf(col)]+' از سلول بالا کپی شد';
   return true;
 }
 panel.onkeydown=e=>{
   if(fillDown(e))return;
   const col=e.target.dataset.col;
   if(!col||e.key!=='Enter'||e.isComposing)return;
   e.preventDefault();
   const i=+e.target.closest('tr').dataset.row;
   const next=draft.rows.findIndex((r,j)=>j>i&&!r.deleted);
   if(next<0)add([row()],col);
   else panel.querySelector(`[data-row="${next}"] [data-col="${col}"]`).focus();
 };
 $('dqAll').onchange=e=>{
   review?.results.forEach((v,i)=>{if(v.eligible)draft.rows[i].hold=!e.target.checked});
   persist();inspect();
 };
 $('dqBody').onclick=e=>{
   if(e.target.dataset.pick!==undefined){
     draft.rows[e.target.dataset.pick].hold=!e.target.checked;
     persist();inspect();return;
   }
   const {toggle,extra,separate:index}=e.target.dataset;
   if(index!==undefined){
     const result=review?.results[index];
     if(!result)return;
     if(result.accept)separate.delete(index);else separate.set(index,result.similar);
   }else if(toggle!==undefined||extra!==undefined){
     if(toggle!==undefined)draft.rows[toggle].deleted=!draft.rows[toggle].deleted;
     else draft.rows[extra].extra='';
     separate.clear();persist();
   }else return;
   inspect();
 };
 function duration(value){
   const s=digits(value);
   const m=/^(\d{1,4})\s*دقیقه(?:\s*کار)?$/.exec(s);
   if(m)return Math.floor(+m[1]/60)+':'+String(+m[1]%60).padStart(2,'0');
   if(s==='0')return '0:00';
   return /^\d{1,3}:\d{1,2}$/.test(s)?parseDur(s)?.slice(0,-3):null;
 }
 function analyze(){
   if(!writable())throw Error('مجوز ثبت تغییر کرده است');
   const date=normDate(draft.date);
   if(!date)throw Error('تاریخ شمسی معتبر وارد کنید');
   const raw=localStorage.getItem(SKEY),latest=dailyRead(raw);
   const ids=new Set(Object.values(latest).flatMap(d=>d.tasks.map(t=>t.id)));
   const seen=(latest[date]?.tasks||[]).filter(t=>dayDevice(t.dev)), allowed=devices();
   const results=draft.rows.map((r,i)=>{
     if(r.deleted)return {msg:'حذف از پیش‌نویس • قابل بازگردانی'};
     if(!r.id||ids.has(r.id))return {msg:'شناسه قبلاً ثبت شده؛ ثبت مجدد مجاز نیست'};
     ids.add(r.id);
     const matches=allowed.filter(x=>clean(x)===clean(r.dev));
     const dev=matches[0],prog=r.prog.trim(),sta=r.sta,dur=rowDuration(r),ppl=digits(r.ppl),act=r.act;
     const kind=r.kind||'',errors=[],invalid=[];
     function issue(f,reason){invalid.push(f);errors.push(reason)}
     if(kind&&!kinds.includes(kind))issue('kind','نوع نگهداری نامعتبر؛ PM یا EM را انتخاب کنید یا خالی بگذارید');
     if(matches.length!==1)issue('dev','دستگاه نامعتبر یا مبهم');
     if(!prog)issue('prog','شرح خالی');
     if(!statuses.includes(sta))issue('sta','وضعیت نامشخص');
     if(!dur)issue('dur',!r.dur?'مدت نامشخص':/^\d+$/.test(digits(r.dur))?
       'عدد خام مبهم؛ مدت را با دونقطه یا واحد دقیقه مشخص کنید':'مدت نامعتبر یا ناقص؛ دقیقه از ۰۰ تا ۵۹');
     if(!/^[1-9]\d?$/.test(ppl))issue('ppl','نفرات نامعتبر یا نامشخص');
     if(act&&!DATA.gact.includes(act))issue('act','دسته نامعتبر');
     if(r.extra)errors.push('ستون اضافی');
     if(errors.length)return {invalid,msg:'در پیش‌نویس • '+errors.join('، ')};
     const task={id:r.id,quickGroup:draft.group,dev,prog,sta,done:sta==='انجام شده',dur,ppl,act,kind,
       fault:false,caseRef:'',stop:'',sdur:'',note:'',added:false,fdesc:'',sys:'',pri:''};
     setSta(task,sta);
     const hits=seen.filter(t=>clean(t.dev)===clean(dev)&&clean(t.prog)===clean(prog));
     seen.push(task);
     const similar=hits.length?JSON.stringify([date,hits,task]):'';
     const accept=similar&&separate.get(String(i))===similar;
     const [h,m]=dur.split(':').map(Number);
     const hours=((h*60+m)*Number(ppl)/60).toLocaleString('fa-IR');
     const prior=hits.map(t=>[t.dev,t.prog,staOf(t),t.dur,t.ppl&&t.ppl+' نفر',t.note].filter(Boolean).join(' • ')).join(' / ');
     const missing=REQ.filter(f=>!(f==='sta'?staOf(task):task[f])).map(f=>G[f]).join('، ');
     const msg=(similar&&!accept?'در پیش‌نویس • مشابه':accept?'کار جداگانه':'آماده')+' • '+hours+' نفرساعت'+(prior?' | سابقه یا ردیف قبلی: '+prior:'');
     const eligible=!similar||!!accept;
     return {task:eligible&&!r.hold?task:null,eligible,similar,accept,missing,prior,
       msg:eligible&&r.hold?'برای بعد در پیش‌نویس':similar?msg.split(' | سابقه')[0]:missing?'ناقص گزارش • '+missing:''};
   });
   return {raw,latest,date,results,tasks:results.flatMap(x=>x.task?[x.task]:[])};
 }
 function inspect(){
   invalidate();
   try{
     review=analyze();draw(review.results);
     const eligible=review.results.filter(r=>r.eligible).length;
     $('dqAll').disabled=!eligible; $('dqAll').checked=eligible>0&&eligible===review.tasks.length;
     $('dqAll').indeterminate=review.tasks.length>0&&eligible!==review.tasks.length;
     const n=review.tasks.length, removed=draft.rows.filter(r=>r.deleted).length;
     const incomplete=review.tasks.filter(t=>!repComplete(t)).length;
     const blocked=(review.latest[review.date]?.tasks||[]).filter(t=>dayDevice(t.dev)&&!repComplete(t)).length;
     const pending=draft.rows.length-n-removed;
     $('dqOld').textContent=blocked?'⚠ '+fa(blocked)+' فعالیت ثبت‌شده این روز ناقص است؛ گزارش کل روز تا تکمیل آن متوقف می‌ماند.':'';
     $('dqWarning').textContent=[pending?fa(pending)+' ردیف باقی در پیش‌نویس':'',
       incomplete?'ثبت اولیه مجاز است؛ فیلدهای گزارش را تکمیل کنید':'',removed?fa(removed)+' حذف موقت':''].filter(Boolean).join(' • ');
     $('dqCount').textContent=review.date+' • '+fa(n)+' آماده ثبت • '+fa(n-incomplete)+' آماده گزارش • '+fa(incomplete)+' ناقص گزارش';
     let minutes=0,labor=0;
     for(const t of review.tasks){
       const [h,m]=t.dur.split(':').map(Number);
       minutes+=h*60+m;labor+=(h*60+m)*Number(t.ppl);
     }
     $('dqSummary').textContent=n?'ردیف‌های آماده ثبت • مدت کار '+fa(minutes)+' دقیقه • '+(labor/60).toLocaleString('fa-IR')+' نفرساعت • توقف ثبت نشده':'';
     $('dqCommit').textContent='تأیید و ثبت '+fa(n)+' ردیف انتخابی';
     const stored=persist(); $('dqCommit').hidden=!n||!stored;
   }catch(e){draw();$('dqAlert').textContent=e instanceof SyntaxError||e.message==='invalid daily data'?'اطلاعات برنامه خوانده نشد؛ ثبت متوقف شد':e.message}
 }
 $('dqReview').onclick=inspect;
 function syncStatus(){
   if(!panel.open)return;
   // The shell's offline banner sits above the iframe, even above a modal.
   const bar=parent.document.querySelector('.sybar:not([hidden])');
   const top=bar?Math.max(0,bar.getBoundingClientRect().bottom-window.frameElement.getBoundingClientRect().top):0;
   panel.style.setProperty('--dqTop',top+'px');
   const state=sync.state();
   const ok=navigator.onLine&&state.phase==='ok'&&!state.busy&&sync.baseGet()?.[SKEY]===localStorage.getItem(SKEY)&&!!state.at;
   $('dqSync').textContent='همگام‌سازی: '+(ok?'تأیید شد':navigator.onLine&&state.phase!=='off'?'در انتظار تأیید':'ارتباط قطع است');
 }
 setInterval(syncStatus,2000);
 function commit(snapshot){
   if(snapshot!==review||revision!==localStorage.getItem(draftKey))throw Error('پیش‌نویس تغییر کرده؛ دوباره باز کنید');
   const {raw,latest,date,tasks}=analyze();
   if(snapshot.raw!==raw||JSON.stringify(snapshot.tasks)!==JSON.stringify(tasks)||!tasks.length)
     throw Error('برنامه تغییر کرده؛ دوباره بازبینی کنید');
   const day=latest[date]??={sup:'',tasks:[]};
   day.tasks.push(...tasks);
   const value=JSON.stringify(latest);
   if(localStorage.getItem(SKEY)!==raw||!writable())throw Error('تعارض؛ دوباره بازبینی کنید');
   localStorage.setItem(SKEY,value);
   if(localStorage.getItem(SKEY)!==value)throw Error('ثبت قابل تأیید نیست؛ دوباره بازبینی کنید');
   dailyRaw=value;dailyReady=true;db=dayView(latest);
   const saved=new Set(tasks.map(t=>t.id));
   draft.rows=draft.rows.filter(r=>!saved.has(r.id));
   if(!draft.rows.length)draft.group=uid();
   separate.clear();
   $('dqLocal').textContent=fa(tasks.length)+' فعالیت در '+date+' محلی ذخیره شد';
   persist();invalidate();inspect();syncStatus();
   // Rendering the freshly committed day must never cause a second write.
   dailyReading=true;
   try{cancelEdit();pGo(date)}finally{dailyReading=false}
 }
 $('dqCommit').onclick=async()=>{
   if(!review||busy)return;
   const snapshot=review;
   busy=true;$('dqCommit').disabled=true;
   try{
     if(navigator.locks)await navigator.locks.request(SKEY,()=>commit(snapshot));
     else commit(snapshot);
   }catch(e){
     invalidate();separate.clear();
     $('dqAlert').textContent=e.name==='QuotaExceededError'?'ظرفیت کافی نیست؛ پیش‌نویس محفوظ است':e instanceof SyntaxError?'اطلاعات برنامه خراب است':e.message;
   }finally{busy=false;$('dqCommit').disabled=false}
 };
})();
