;(()=>{
 const sheet=$('pSheet'),top=sheet.querySelector('.sh-top'),week=sheet.querySelector('.wk');
 const months='فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
 const label=d=>d?fa(+d.slice(-2))+' '+months[+d.slice(5,7)-1]:'';
 const button=(id,title)=>'<button type="button" id="'+id+'">'+title+'</button>';
 top.append($('pSheetX'));
 $('pSheetX').insertAdjacentHTML('beforebegin','<label class="target">تاریخ مقصد <input id="addDate" dir="ltr" aria-label="تاریخ مقصد شمسی" placeholder="۱۴۰۵/۱۰/۰۸"><span id="targetText"></span></label>');
 $('pKindRow').insertAdjacentHTML('beforeend',button('openBatch','▦ ثبت سریع گروهی'));
 $('openBatch').onclick=()=>{$('dqOpen').click()};
 $('dq').addEventListener('close',()=>{if(sheet.classList.contains('on')&&normDate(date.value)!==key())pSheetClose()});
 $('fDev').placeholder='جست‌وجوی دستگاه';
 $('fProg').placeholder='شرح کار را بنویسید';
 $('pQuick').insertAdjacentHTML('afterend','<section hidden id="manualReview"></section>');
 $('wkTitle').insertAdjacentHTML('afterend','<label class="pattern">روز الگو <select id="pattern">'+DAYS.map((d,i)=>'<option value="'+i+'">'+d+'</option>').join('')+'</select></label>');
 $('wkNote').outerHTML='<div id="mismatch" hidden><span></span>'+button('acceptDay','تأیید مقصد')+button('matchDay','تغییر الگو')+'</div>'+
 '<div class="tools"><strong id="pickCount"></strong>'+button('pickAll','انتخاب همه')+button('pickNone','هیچ‌کدام')+
 '<input type="search" id="ruleSearch" aria-label="فیلتر برنامه هفتگی" placeholder="فیلتر"></div>';
 $('footTask').prepend($('bWkAdd'));
 $('footTask').insertAdjacentHTML('afterbegin','<span id="weekStatus" aria-live="polite"></span>');
 $('bAdd').textContent='ثبت کار دستی';
 $('bAdd').title='فقط کار دستی';
 $('pAddNext').title='فقط کار دستی، بدون ثبت الگو';
 $('caseChoice').removeAttribute('style');
 $('pQuick').before($('caseChoice'));
 const pattern=$('pattern'),date=$('addDate'),search=$('ruleSearch'),body=$('wkList');
 const same=(a,b)=>norm(a.dev)===norm(b.dev)&&norm(a.prog)===norm(b.prog);
 const details=matches=>'<details><summary>مشاهده قبلی</summary>'+matches.map(t=>'<div>'+esc([t.dev,t.prog,t.sta,t.dur,t.note].filter(Boolean).join(' • '))+'</div>').join('')+'</details>';
 let rows=[],selected=new Set(),allowed=new Set(),confirmed='',manual='',activeDate='',ruleSnapshot;
 const valid=()=>normDate(date.value)===key()&&!!key();
 const pairing=()=>key()+'-'+pattern.value;
 const matches=i=>[...(db[key()]?.tasks||[]),...rows.slice(0,i).filter((_,j)=>selected.has(j))].filter(t=>same(t,rows[i]));
 const shown=r=>norm(r.dev+' '+r.prog).includes(norm(search.value));
 function reset(){
   confirmed='';manual='';allowed.clear();$('manualReview').hidden=true;
   rows=todayRules(+pattern.value).filter(r=>dayDevice(r.dev));
   selected=new Set(rows.map((_,i)=>i));
   draw();
 }
 function draw(){
   const count=selected.size;
   const mismatch=count>0&&+pattern.value!==weekdayOf(key())&&confirmed!==pairing();
   $('mismatch').hidden=!mismatch;
   $('mismatch').firstElementChild.textContent='استفاده از الگوی '+DAYS[+pattern.value]+' برای '+DAYS[weekdayOf(key())]+' '+label(key());
   let blocked=false,hidden=0,hiddenConflict=false;
   const contents=rows.map((r,i)=>{
     const pick=selected.has(i),hits=pick?matches(i):[];
     const conflict=hits.length&&!allowed.has(i);
     if(conflict)blocked=true;
     if(!shown(r)){if(pick)hidden++;if(conflict)hiddenConflict=true;return ''}
     const warning=conflict?'<div class="ruleWarn"><b>⚠ احتمال تکرار</b>'+details(hits)+
       '<button data-allow="'+i+'">کار جداگانه است</button><button data-unpick="'+i+'">لغو انتخاب</button></div>':'';
     return '<div class="choice '+(conflict?'warn':pick?'picked':'')+'"><input type="checkbox" data-w="'+i+'" aria-label="'+esc(r.dev+' '+r.prog)+'" '+(pick?'checked':'')+'>'+
       '<b>'+esc(r.dev)+'</b><span>'+esc(r.prog)+(r.opt?' • اگر آمد':'')+(r.gen?' • ژنراتور':'')+'</span>'+warning+'</div>';
   }).join('');
   body.innerHTML='<div class="choice headings"><b>انتخاب</b><b>دستگاه</b><b>شرح فعالیت</b></div>'+(contents||'<p>فعالیتی برای نمایش نیست</p>');
   $('pickCount').textContent=fa(count)+' انتخاب شده';
   $('weekStatus').textContent=(blocked||mismatch?'نیاز به بازبینی • ':'')+fa(count)+' از الگو (PM)'+(hidden?' • '+fa(hidden)+' خارج فیلتر':'')+(hiddenConflict?' • فیلتر را پاک کنید':'');
   $('bWkAdd').textContent='افزودن '+fa(count)+' فعالیت الگو به '+label(key());
   $('bWkAdd').disabled=!dayWritable()||!valid()||!count||blocked||!!mismatch||!!editId;
 }
 window.addRefresh=()=>{
   if(!sheet.classList.contains('on'))return;
   if(activeDate!==key()){activeDate=key();confirmed='';allowed.clear();manual=''}
   draw();
 };
 function describe(){
   const d=normDate(date.value);
   $('targetText').textContent=d?DAYS[weekdayOf(d)]+' '+label(d):'تاریخ نامعتبر';
   date.setAttribute('aria-invalid',String(!d));
 }
 window.addOpen=edit=>{
   activeDate=key();date.disabled=!!edit;date.value=fa(activeDate);describe();
   ruleSnapshot=localStorage.getItem(WKEY);
   if(!edit)$('bAdd').textContent='ثبت کار دستی';
   pattern.value=weekdayOf(activeDate);search.value='';reset();
 };
 date.oninput=()=>{confirmed='';manual='';$('manualReview').hidden=true;describe();draw()};
 date.onchange=()=>{
   const d=normDate(date.value);
   if(!d||date.disabled)return;
   const follow=+pattern.value===weekdayOf(key());
   if(d!==key()){
     dailyReading=true;
     try{pGo(d)}finally{dailyReading=false}
     if(follow){pattern.value=weekdayOf(d);reset()}
     else{
       const prev=rows;
       rows=todayRules(+pattern.value).filter(r=>dayDevice(r.dev));
       selected=new Set(rows.map((r,i)=>selected.has(prev.indexOf(r))?i:-1).filter(i=>i>=0));
       allowed.clear();draw();
     }
   }
   date.value=fa(d);describe();
 };
 pattern.onchange=reset;
 $('matchDay').onclick=()=>{pattern.value=weekdayOf(key());reset()};
 $('acceptDay').onclick=()=>{if(valid()){confirmed=pairing();draw()}};
 search.oninput=draw;
 function pick(i,checked){
   if(checked)selected.add(i);else selected.delete(i);
   for(const j of allowed)if(j>=i&&same(rows[i],rows[j]))allowed.delete(j);
 }
 for(const id of ['pickAll','pickNone']){
   $(id).onclick=()=>{rows.forEach((r,i)=>{if(shown(r))pick(i,id==='pickAll')});draw()};
   $(id).title='فقط ردیف‌های نمایان';
 }
 body.onchange=e=>{if(e.target.matches('[data-w]')){pick(+e.target.dataset.w,e.target.checked);draw()}};
 body.onclick=e=>{
   const {allow,unpick}=e.target.dataset;
   if(allow!=null)allowed.add(+allow);
   else if(unpick!=null)pick(+unpick,false);
   else return;
   draw();
 };
 function guard(e,message){
   e.preventDefault();e.stopImmediatePropagation();pWatch=null;pKeep=false;
   if(message)say(message,true);
 }
 const review=$('manualReview');
 sheet.addEventListener('input',e=>{
   if(['fDev','fProg','fQuick'].includes(e.target.id)){manual='';review.hidden=true}
 });
 sheet.addEventListener('click',e=>{
   const action=e.target.closest('button')?.id;
   if(!['bAdd','bQuick','bAddFault','bAddPart','bWkAdd','bCopyPrev','bCopyPick','openBatch'].includes(action))return;
   if(sheet.classList.contains('on')&&!valid())return guard(e,'تاریخ مقصد را بررسی کنید');
   if(!dayWritable()||!dailyReady||dailyRaw!==SS.getItem(SKEY))return guard(e,'دسترسی یا برنامه تغییر کرده است. صفحه را تازه کنید.');
   if(action==='bWkAdd'){
     draw();
     if(!sheet.classList.contains('on')||pKindNow!=='task'||$('bWkAdd').disabled)return guard(e);
     if(ruleSnapshot!==localStorage.getItem(WKEY)||[...selected].some(i=>!dayDevice(rows[i].dev)))
       return guard(e,'الگو یا دسترسی تغییر کرده است. برنامه را تازه کنید.');
   }
   if(!['bAdd','bQuick'].includes(action)||editId)return;
   const r=action==='bQuick'?splitQuick($('fQuick').value):{dev:cDev.val(),prog:cProg.val()};
   if(!r?.prog||!dayDevice(r.dev))return;
   const hits=(db[key()]?.tasks||[]).filter(t=>same(t,r));
   const token=JSON.stringify([key(),action,r,hits]);
   if(!hits.length||manual===token){manual='';review.hidden=true;return}
   guard(e);review.hidden=false;
   review.innerHTML='⚠ احتمال تکرار '+details(hits)+button('manualAllow','کار جداگانه است')+button('manualCancel','لغو ثبت');
   $('manualAllow').onclick=()=>{manual=token;review.hidden=true;say('اکنون ثبت دستی را بزنید')};
   $('manualCancel').onclick=()=>{review.hidden=true;manual=''};
   review.scrollIntoView({block:'nearest'});
 },true);
 $('bWkAdd').onclick=()=>{
   const c=cur(),n=selected.size;
   rows.forEach((r,i)=>{if(selected.has(i))appendRule(c,r)});
   selected.clear();allowed.clear();render();say(fa(n)+' فعالیت از الگو اضافه شد');
 };
 $('weekly').onclick=()=>{$('pNew').click();week.scrollIntoView({block:'nearest'})};
})();
