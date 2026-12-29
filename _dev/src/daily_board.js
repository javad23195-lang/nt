;(()=>{
 const wrap=document.querySelector('.wrap'),head=wrap.querySelector('.nh'),tabs=wrap.querySelector('.tabs');
 const symbols={
   grid:'M3 4h18v16H3z M3 10h18M10 4v16',add:'M12 4v16M4 12h16',
   file:'M6 2h8l5 5v15H6z M14 2v6h5M9 12h7M9 16h6',
   print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z',
   copy:'M9 9h12v13H9zM5 16H3V3h12v2',clock:'M3 11a9 9 0 1 1 3 8M3 5v6h5M12 7v5l4 2',
   calendar:'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4',search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
   alert:'M12 3 1 21h22zM12 10v4m0 3v.4',save:'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8',
   cloud:'M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 3 4 4 0 0 1 0 7z',
   box:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10',
   export:'M13 4h7v7M20 4 9 15M9 5H4v15h15v-5',
   tool:'M14 4l-2 6 3 3 6-2a6 6 0 0 1-8 5L6 23l-4-4 7-7a6 6 0 0 1 5-8z'
 };
 const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[k]}"/></svg>`;
 const btn=(id,label,k)=>`<button id="${id}">${k?icon(k):''}${label}</button>`;
 const actions=$('pBar');
 head.insertAdjacentHTML('beforeend',`<div id="dayCalendar">${icon('calendar')}</div>${btn('goToday','امروز')}${btn('historyToggle','روزهای دیگر','clock')}<div id="localHint"></div><div id="syncHint"></div>`);
 $('dayCalendar').append($('fDate'));$('fDate').setAttribute('aria-label','تاریخ شمسی');
 $('pTop').after(actions);
 actions.prepend($('dqOpen'));
 for(const [id,k,label] of [['dqOpen','grid','ثبت سریع گروهی'],['pNew','add','افزودن کار'],['bToReport','file','ساخت گزارش کار'],['shiftSummary','copy','خلاصه آخر شیفت'],['bPrint','print','چاپ A5']]){
   $(id).innerHTML=icon(k)+label;
 }
 actions.insertAdjacentHTML('afterend','<div id="daySecondary"></div>');
 const secondary=$('daySecondary');
 secondary.append($('shiftSummary'),$('bPrint'));
 secondary.insertAdjacentHTML('beforeend',btn('exportDay','خروجی','export'));
 actions.before(secondary);
 actions.before(document.createElement('section'));const toolbar=actions.previousElementSibling;
 toolbar.id='dayToolbar';toolbar.append(actions,secondary);
 tabs.insertAdjacentHTML('beforeend',btn('missingFilter','ردیف ناقص گزارش','alert'));
 $('list').after(document.createElement('section'));
 const foot=$('list').nextElementSibling;foot.id='dayFoot';
 foot.innerHTML='<div id="dayTotals"></div><div id="correction" hidden>'+btn('nextMissing','نقص بعدی ←')+btn('allAgain','بازگشت به همه')+'</div><div id="dayNotice" role="status"></div>';
 const nav=document.createElement('nav');nav.id='dayNav';
 nav.innerHTML=btn('newFault','خرابی‌ها','tool')+btn('newPart','قطعات','box')+btn('weekly','برنامه هفتگی','calendar')+btn('copyLast','کپی از روز قبل','copy')+btn('pickCopy','کپی از تاریخ دیگر','clock')+btn('settingsDay','تنظیمات');
 $('outFold').before(nav);
 const pane=document.createElement('aside');pane.id='dayPane';pane.hidden=true;
 pane.innerHTML=`<div><strong>روزهای دیگر</strong><button aria-label="بستن" id="closePane">×</button></div>
 <label>از تاریخ<input id="rangeFrom" dir="ltr"></label><label>تا تاریخ<input id="rangeTo" dir="ltr"></label>
 ${btn('rangeShow','نمایش بازه')}<div id="dateResults"></div>`;
 toolbar.before(pane);
 $('dayToolbar').before(document.createElement('main'));const main=toolbar.previousElementSibling;
 main.id='dayMain';main.append(toolbar,tabs,$('list'),foot);
 pane.before(document.createElement('section'));const layout=pane.previousElementSibling;
 layout.id='dayLayout';layout.append(main,pane);
 const openFold=id=>{const x=$(id);x.open=true;x.scrollIntoView({block:'center'})};
 $('settingsDay').onclick=()=>openFold('setFold');
 $('exportDay').onclick=()=>openFold('outFold');
 $('goToday').onclick=()=>pGo(normDate(todayJalali()));
 $('newFault').onclick=()=>pSheetOpen('fault');
 $('newPart').onclick=()=>pSheetOpen('part');
 $('weekly').onclick=()=>{$('pNew').click();$('bWkAdd').closest('.wk')?.scrollIntoView()};
 $('copyLast').onclick=()=>$('bCopyPrev').click();
 $('pickCopy').onclick=()=>{$('pNew').click();$('bCopyPick').click()};
 let chosen=null,query='',cursor=-1;
 const collapsed=new Set();
 const ready=t=>repComplete(t);
 const missing=t=>REQ.filter(k=>!(k==='sta'?staOf(t):t[k]));
 const formatDate=o=>[o.y,...[o.m,o.d].map(v=>String(v).padStart(2,'0'))].join('/');
 const offset=(d,n)=>formatDate(pAddDays(...d.split('/').map(Number),n));
 function historyDays(){
   const start=normDate($('rangeFrom').value),end=normDate($('rangeTo').value);
   if(!start||!end||start>end){$('dateResults').textContent='بازه تاریخ معتبر نیست';return}
   const gaps=[],bad=[],complete=[];
   for(let d=start;d<=end;d=offset(d,1)){
     const day=db[d],rows=day?.tasks||[],n=rows.filter(t=>!ready(t)).length;
     const html=`<button data-date="${d}" class="${key()===d?'active':''}" data-repair="${n}"><bdi>${fa(d)}</bdi> ${n?fa(n)+' ردیف':''}</button>`;
     if(n)bad.push(html);
     else if(!rows.length&&!day?.faults?.length&&!day?.parts?.length)gaps.push(html);
     else complete.push(html);
   }
   $('dateResults').innerHTML='<h3>⚠ گزارش ناقص</h3>'+ (bad.join('')||'موردی نیست')+'<h3>فاقد ثبت</h3><small>برای این روزها در محدوده شما اطلاعاتی ثبت نشده است.</small>'+gaps.join('')+'<h3>دارای ثبت</h3>'+complete.join('');
 }
 $('rangeShow').onclick=historyDays;
 $('closePane').onclick=()=>pane.hidden=true;
 $('historyToggle').onclick=()=>{
   pane.hidden=!pane.hidden;
   if(pane.hidden)return;
   const d=key()||normDate(TODAY);
   $('rangeFrom').value=offset(d,-6);$('rangeTo').value=d;historyDays();
 };
 $('dateResults').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   filter=+b.dataset.repair?'missing':'all';pGo(b.dataset.date);
   if(innerWidth<760)pane.hidden=true;
   if(filter==='missing')jump();
 };
 window.dayReset=()=>{chosen=null;cursor=-1;query=''};
 $('fDate').addEventListener('input',dayReset,true);
 function quietRender(){
   dailyReading=true;
   try{render()}finally{dailyReading=false}
 }
 function jump(){
   const cells=[...$('list').querySelectorAll('[data-inline].needs:not(:disabled)')];
   if(!cells.length)return;
   cursor=(cursor+1)%cells.length;
   const el=cells[cursor],row=el.closest('.dayRow');row.classList.remove('folded');collapsed.delete(row.dataset.id);
   el.focus();el.scrollIntoView({block:'nearest'});
 }
 $('missingFilter').onclick=()=>{filter='missing';query='';cursor=-1;quietRender();jump()};
 $('nextMissing').onclick=jump;
 $('allAgain').onclick=()=>{query='';filter='all';quietRender()};
 const time=value=>{const v=parseDur(value);return v?v.slice(0,-3).padStart(5,'0'):value||''};
 const statusClass=t=>Math.max(0,STA_CYCLE.indexOf(staOf(t)));
 function total(t){
   if(!t)return 'ردیفی انتخاب نشده است';
   const work=parseDur(t.dur),stop=t.sdur||t.stop;
   const labor=work&&/^\d+$/.test(String(t.ppl))?((+work.split(':')[0]*60+Number(work.split(':')[1]))*Number(t.ppl)/60).toLocaleString('fa-IR'):'—';
   return 'مدت کار '+(work?time(t.dur):'نامشخص')+'  │  '+(stop?'توقف '+stop:'توقف ثبت نشده')+'  │  '+labor+' نفرساعت';
 }
 function highlight(row){
   chosen=row.dataset.id;
   for(const el of $('list').querySelectorAll('.dayRow'))el.classList.toggle('chosen',el===row);
   const item=cur().tasks.find(t=>t.id===chosen);
   $('dayTotals').textContent=item?'ردیف انتخابی • '+item.dev+'  │  '+total(item):'';
 }
 const names={sta:'وضعیت',dur:'مدت کار',ppl:'نفرات',act:'دسته',kind:'نوع'};
 const short={sta:'مانده',dur:'HH:MM',ppl:'—',act:'دسته',kind:'نوع'};
 function field(t,k){
   const value=k==='sta'?staOf(t):String(t[k]??'');
   const needs=missing(t).includes(k);
   const hint=names[k]+' ثبت نشده';
   const props=`data-inline="${k}" aria-label="${names[k]}" class="${needs?'needs':''}" ${dayWritable()&&t.id?'':'disabled'} title="${needs?hint:names[k]}"`;
   const choices=k==='sta'?STA_CYCLE.slice(1):k==='act'?DATA.gact:k==='kind'?['PM','EM']:null;
   const control=choices?`<select ${props}>${optList(value&&!choices.includes(value)?[value,...choices]:choices,value,short[k])}</select>`:
     `<input ${props} dir="ltr" inputmode="numeric" placeholder="${short[k]}" value="${esc(k==='dur'?time(value):value)}">`;
   return `<div class="field ${k}"><small>${names[k]}</small>${control}</div>`;
 }
 window.dayGrid=rows=>{
   const shown=rows.filter(t=>norm(t.dev).includes(norm(query)));
   if(!shown.some(t=>t.id===chosen))chosen=shown[0]?.id;
   const titles=['دستگاه','شرح فعالیت','وضعیت','مدت کار','نفرات','دسته','نوع',''];
   return `<div class="dayHeader">${titles.map((n,i)=>i?'<b>'+n+'</b>':'<label>'+icon('search')+'<input id="devSearch" aria-label="جست‌وجوی دستگاه" placeholder="دستگاه" value="'+esc(query)+'"></label>').join('')}</div>`+
   shown.map(t=>{
     const id=esc(t.id),open=pOpen===t.id;
     return `<article class="dayRow ${chosen===t.id?'chosen':''} ${collapsed.has(t.id)?'folded':''}" data-id="${id}" data-state="${statusClass(t)}">
       <button class="device" data-collapse>${esc(t.dev||'—')}<span>⌄</span></button>
       <div class="prog">${esc(t.prog)}</div>
       ${Object.keys(names).map(k=>field(t,k)).join('')}
       <button class="menu" data-open="${id}" aria-expanded="${open}" aria-label="جزئیات و ویرایش">⋮</button>
       ${filter==='missing'?'<div class="why">⚠ '+missing(t).map(k=>names[k]).join('، ')+' ثبت نشده • اگر نمی‌دانید، خالی بگذارید.</div>':''}
       <div class="rowTotal">${esc(total(t))}</div>
       ${open?'<div class="task open">'+tdet(t)+'</div>':''}</article>`;
   }).join('')+(shown.length?'':'<div class="none">ردیفی برای نمایش وجود ندارد</div>');
 };
 const list=$('list');
 list.addEventListener('focusin',e=>{const row=e.target.closest('.dayRow');if(row)highlight(row)});
 list.addEventListener('click',e=>{
   const row=e.target.closest('.dayRow');if(!row)return;
   highlight(row);
   if(e.target.closest('[data-collapse]')&&innerWidth<760){
     const hide=row.classList.toggle('folded');
     if(hide)collapsed.add(row.dataset.id);else collapsed.delete(row.dataset.id);
   }
 });
 list.addEventListener('input',e=>{
   if(e.target.id!=='devSearch')return;
   query=e.target.value;quietRender();$('devSearch').focus();
 });
 // Rebase a single edited field on the latest stored task, never on a filtered day.
 async function changeCell(el){
   const date=key(),id=el.closest('.dayRow').dataset.id,k=el.dataset.inline;
   const source=cur().tasks.find(t=>t.id===id);
   let v=el.value;
   if(!source||!dayWritable())return;
   if(k==='dur'&&v){
     const n=v.replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)&15);
     const digits=/^\d{1,5}$/.test(n)?n.padStart(4,'0'):null;
     const raw=digits?digits.slice(0,-2)+':'+digits.slice(-2):n;
     v=/^\d{1,3}:\d{2}$/.test(raw)?parseDur(raw)?.slice(0,-3):null;
   }
   if(v==null||k==='ppl'&&v&&!/^\d{1,2}$/.test(v=v.replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)&15))){
     el.classList.add('needs');$('dayNotice').textContent='مقدار نامعتبر ذخیره نشد';return;
   }
   const apply=()=>{
     if(!dayWritable()||!date||!id)throw Error('مجوز ثبت تغییر کرد');
     const raw=SS.getItem(SKEY),latest=dailyRead(raw);
     const hits=latest[date]?.tasks.filter(x=>x.id===id)||[],target=hits[0];
     if(hits.length!==1||target.dev!==source.dev||!dayDevice(target.dev)||
        target[k]!==source[k]||k==='sta'&&(target.done!==source.done||target.cond!==source.cond))
       throw Error('ردیف تغییر کرده است. صفحه را تازه کنید.');
     if(k==='sta')setSta(target,v);else target[k]=v;
     const next=JSON.stringify(latest);
     if(!dayWritable()||SS.getItem(SKEY)!==raw)throw Error('تعارض؛ دوباره بررسی کنید');
     SS.setItem(SKEY,next);
     if(SS.getItem(SKEY)!==next)throw Error('ذخیره تأیید نشد');
     dailyRaw=next;dailyReady=true;db=dayView(latest);
   };
   try{
     if(navigator.locks)await navigator.locks.request(SKEY,apply);else apply();
     const focused=document.activeElement,field=focused?.dataset.inline,active=focused?.closest('.dayRow')?.dataset.id;
     quietRender();$('dayNotice').textContent='روی دستگاه ذخیره شد';
     if(field){
       const row=[...list.querySelectorAll('.dayRow')].find(x=>x.dataset.id===active);
       row?.querySelector('[data-inline="'+field+'"]')?.focus({preventScroll:true});
     }
   }catch(e){
     el.classList.add('needs');
     $('dayNotice').textContent='ذخیره نشد • '+(e instanceof SyntaxError?'اطلاعات خراب است':e.name==='QuotaExceededError'?'ظرفیت کافی نیست':e.message);
   }
 }
 list.addEventListener('change',e=>{if(e.target.dataset.inline)changeCell(e.target)});
 list.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[data-inline]'))e.target.blur()});
 function indicators(){
   if(!$('syncHint'))return;
   const bar=parent.document.querySelector('.sybar:not([hidden])');
   const inset=bar&&window.frameElement?Math.max(0,bar.getBoundingClientRect().bottom-window.frameElement.getBoundingClientRect().top):0;
   wrap.style.setProperty('--shellInset',inset+'px');
   const state=daySync.state();
   const ok=navigator.onLine&&state.phase==='ok'&&!state.busy&&state.at&&dailyRaw&&daySync.baseGet()?.[SKEY]===dailyRaw&&SS.getItem(SKEY)===dailyRaw;
   $('syncHint').innerHTML=icon('cloud')+esc(ok?'همگام شد '+daySync.fmtAt(state.at):'در انتظار همگام‌سازی');
   $('localHint').innerHTML=icon('save')+esc(window.dailyDraftHint?.()||'');
 }
 window.dayRefresh=()=>{
   const T=cur().tasks;
   const bad=T.filter(t=>!ready(t)).length;
   $('missingFilter').innerHTML=icon('alert')+fa(bad)+' ردیف ناقص گزارش';
   for(const b of tabs.querySelectorAll('button'))b.classList.toggle('on',b.dataset.f===filter||b.id==='missingFilter'&&filter==='missing');
   $('correction').hidden=filter!=='missing';
   $('nextMissing').disabled=!bad;
   $('dayTotals').hidden=!list.querySelector('.dayRow');
   const row=list.querySelector('.chosen');if(row)highlight(row);
   for(const id of ['copyLast','pickCopy','weekly','newFault','newPart'])$(id).disabled=!dayWritable();
   if(!pane.hidden)historyDays();
   indicators();
 };
 const shellBar=parent.document.querySelector('.sybar');
 if(shellBar)new ResizeObserver(indicators).observe(shellBar);
 window.addEventListener('resize',indicators);
 setInterval(indicators,1500);
 quietRender();
})();
