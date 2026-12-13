function reyAllowed(){return SEE.box && parent.ntSync?.reyOwner?.() || ''}
function deskUid(){return parent.ntSync?.cfg?.uid||''}
function deskKey(){return 'desk-picks:'+JSON.stringify([reyAllowed(),BK])}
function picks(){try{return new Set(JSON.parse(sessionStorage.getItem(deskKey())||'[]'))}catch{return new Set()}}
function deskAction(x){
 const claim=x.deskOwner,mine=claim&&claim.uid===deskUid();
 const badge=claim?'<span class="deskBadge">مسئول پیگیری · '+esc(claim.name)+'</span>':'';
 if(!reyVisible||!isOpen(x))return badge;
 const write=W.box&&canWT(FORM.box);
 if(write&&claim&&!mine)return badge;
 const selected=write?mine:picks().has(x.id);
 return badge+'<button type="button" class="cp" data-rey aria-pressed="'+!!selected+'">'+
 (write?(selected?'✓ به عهده من · انصراف':'به عهده می‌گیرم'):(selected?'لغو انتخاب شخصی':'انتخاب شخصی'))+'</button>';
}
function reyShow(id,expected){
 if(!reyAllowed())return;
 const all=box(),x=all.find(r=>r.id===id);
 if(!x||!isOpen(x))return drawBox();
 if(W.box&&canWT(FORM.box)&&expected!==!!x.deskOwner){drawBox();return}
 const note=$('deskNotice');
 if(W.box&&canWT(FORM.box)){
  const uid=deskUid(),name=myName();
  if(!uid||!name){alert('نام حساب کاربری مشخص نیست.');return}
  if(x.deskOwner&&x.deskOwner.uid!==uid){drawBox();return}
  if(x.deskOwner)delete x.deskOwner;
  else x.deskOwner={uid,name,at:new Date().toISOString()};
  if(!put(BK,all)){alert('مسئول پیگیری ذخیره نشد.');return}
  note.textContent=fa(all.filter(y=>y.deskOwner?.uid===uid&&isOpen(y)).length)+' قلم باز به عهده شما · پس از همگام‌سازی برای همکاران قابل مشاهده است.';
 }else{
  const ids=picks();if(ids.has(id))ids.delete(id);else ids.add(id);
  try{sessionStorage.setItem(deskKey(),JSON.stringify([...ids]))}catch{return alert('انتخاب ذخیره نشد')}
  note.textContent=fa(ids.size)+' انتخاب شخصی · پیش از بستن صفحه وارد میز کار شوید. مسئول عمومی تغییر نکرد.';
 }
 drawBox();
}

(()=>{
 const modal=$('rey'),body=$('reyBody'),msg=$('reyMsg'),open=$('reyOpen');
 const stages=['پیگیری','استعلام','سفارش','انتظار ارسال','انجام شد'];
 let owner=reyAllowed(),generation=0,previousY=0;
 function lock(){
  generation++;body.onclick=null;if(!modal.hidden){modal.hidden=true;modal.parentElement.classList.remove('deskActive');window.scrollTo(0,previousY)}body.replaceChildren();msg.textContent='';
 }
 function refresh(){
  const next=reyAllowed();
  if(next!==owner){lock();$('deskNotice').textContent='';owner=next;drawBox()}
  open.hidden=!owner;
 }
 refresh();setInterval(refresh,1000);
 parent.addEventListener('ntsyncphase',refresh);
 window.addEventListener('pagehide',()=>{parent.removeEventListener('ntsyncphase',refresh);lock()});
 $('reyClose').onclick=lock;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)lock()});open.onclick=()=>modal.start();
 modal.start=()=>{
  refresh();if(!owner||!modal.hidden)return;
  const token=++generation,store='rey-private:'+owner,codec=new TextEncoder();
  const valid=()=>token===generation&&owner&&reyAllowed()===owner;
  let raw=localStorage.getItem(store),key,salt,rows=[],busy=false;
  body.onclick=null;previousY=window.scrollY;modal.hidden=false;modal.parentElement.classList.add('deskActive');window.scrollTo(0,0);msg.textContent='';
  body.innerHTML='<form><b>'+(raw?'رمز شخصی میز کار':'تعیین رمز شخصی میز کار')+'</b><small>فقط در همین مرورگر ذخیره می‌شود. با پاک شدن داده‌های سایت یا فراموشی رمز، بازیابی ممکن نیست.</small><input type="password" class="in" minlength="10" required placeholder="حداقل ۱۰ نویسه">'+(raw?'':'<input type="password" class="in" required placeholder="تکرار رمز">')+'<button class="btn p">ورود</button></form>';
  async function save(next){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:codec.encode(store)},key,codec.encode(JSON.stringify(next)));
   if(!valid())throw Error();
   if(localStorage.getItem(store)!==raw)throw Error('changed');
   const value=JSON.stringify({salt:[...salt],iv:[...iv],data:[...new Uint8Array(bytes)]});
   localStorage.setItem(store,value);raw=value;rows=next;
  }
  function canonical(items,x){
   if(!x)return null;
   
   if(x.dup)return items.get(x.dup)||x;
   if(srcOf(x)==='sabt'&&x.code&&!x.gone){
    const peers=[...items.values()].filter(y=>y.gone&&srcOf(y)==='mamur'&&y.py&&y.pno&&
     String(y.py)===String(yOf(x))&&String(y.pno)===String(x.no)&&nkey(y.code)===nkey(x.code)&&
     String(y.qty)===String(x.qty)&&y.unit===x.unit);
    if(peers.length===1&&successor(items,peers[0])?.id===x.id)return peers[0];
   }
   return x;
  }
  function successor(items,x){
   if(!x?.gone||!x.py||!x.pno||!x.code||srcOf(x)!=='mamur')return null;
   const all=[...items.values()];
   const same=y=>nkey(y.code)===nkey(x.code)&&String(y.qty)===String(x.qty)&&y.unit===x.unit;
   const matches=all.filter(y=>!y.gone&&!y.dup&&srcOf(y)==='sabt'&&String(y.no)===String(x.pno)&&String(yOf(y))===String(x.py)&&same(y));
   return matches.length===1&&all.filter(y=>y.pno===x.pno&&y.py===x.py&&same(y)).length===1?matches[0]:null;
  }
  let tab='today',page=0,search='',filter='all';
  function draw(edit=-1){
   if(!valid())return lock();
   const today=todayJ(),items=new Map(box().map(x=>[x.id,x]));
   function linked(r){
    if(r.source!==BK)return null;
    const x=items.get(r.ref);
    const original=canonical(items,x);return successor(items,original)||original;
   }
   function title(r){
    const x=linked(r);
    return r.ref?x?.name||r.snapshot||'قلم در باکس جاری موجود نیست':r.name;
   }
   const data=rows[edit]||{date:today,stage:0};
   const active=r=>r.stage!==4;
   const visibleRows=rows.filter(r=>!r.fromClaim||r.source!==BK||!active(r)||items.get(r.ref)?.deskOwner?.uid===deskUid());
   const field=(name,label,value='',attrs='')=>'<label>'+label+'<input class="in" name="'+name+'" value="'+esc(value||'')+'" '+attrs+'></label>';
   const tabs=[['today','برنامه من'],['goods','خریدهای من'],['due','پیگیری امروز'],['late','عقب‌افتاده‌ها'],['done','انجام‌شده'],['history','تاریخچه']];
   const stats=[['موعد امروز',visibleRows.filter(r=>active(r)&&r.date===today).length],['خرید باز',visibleRows.filter(r=>active(r)&&r.ref).length],['عقب‌افتاده',visibleRows.filter(r=>active(r)&&r.date<today).length],['انجام‌شده',rows.filter(r=>!active(r)).length]];
   const summary='<div class="stats" aria-label="عملکرد من">'+stats.map(([label,count])=>'<span>'+label+'<b>'+fa(count)+'</b></span>').join('')+'</div>';
   const editor='<form class="reyForm"><strong>'+(edit<0?'برنامه شخصی جدید':esc(title(data)))+'</strong>'+
    (data.ref?field('supplier','تأمین‌کننده',data.supplier,'maxlength="100"'):field('task','عنوان کار شخصی',data.name,'required maxlength="160"'))+
    field('due','تاریخ پیگیری',data.date,'required dir="ltr"')+
    '<label><input type="checkbox" name="high" '+(data.high?'checked':'')+'> اولویت بالا</label>'+
    '<label>وضعیت شخصی<select name="stage" class="in">'+stages.map((s,i)=>'<option value="'+i+'" '+(data.stage===i?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+
    '<label>نتیجه پیگیری<textarea class="in" maxlength="500" name="note"></textarea></label><button class="btn p">ذخیره</button>'+
    (edit>=0?'<button type="button" class="cp" data-edit="-1">بازگشت</button>':'')+'</form>';
   body.innerHTML=summary+'<nav>'+tabs.map(([k,t])=>'<button aria-pressed="'+(k===tab)+'" data-tab="'+k+'">'+t+'</button>').join('')+'</nav>'+
    '<div class="reyGrid">'+(edit>=0||tab==='today'?editor:'')+
    '<section><div class="reyTools"><input class="in" type="search" placeholder="جست‌وجوی عنوان یا کد" value="'+esc(search)+'">'+
    (tab==='goods'?'<select class="in" aria-label="مرحله سندپرداز"><option value="all">همه مراحل</option><option value="mamur">گزارش مأمور</option><option value="sabt">ثبت فاکتور</option><option value="review">نیازمند بررسی</option></select>':'')+
    '</div><div id="reyList"></div></section></div>';
   const input=body.querySelector('[type=search]'),select=body.querySelector('.reyTools select');
   input.oninput=()=>{search=input.value;page=0;list()};
   if(select){select.value=filter;select.onchange=()=>{filter=select.value;page=0;list()}}
   function phase(x){
    if(!x||x.reyReview||x.gone&&!x.reyRegistered)return 'review';
    return x.reyRegistered?'sabt':srcOf(x);
   }
   function card({r,i}){
    const x=linked(r),status=phase(x);
    const action=x&&(!x.deskOwner||x.deskOwner.uid===deskUid())&&W.box&&canWT(FORM.box)&&status==='mamur'&&(isOpen(x)||x.reyPurchased&&x.st==='me'&&!x.fac&&!x.rs);
    const info=r.ref?[r.source==='nt_kbox_th_v1'?'تهران':'نهبندان',x?.code,x?.qty,x?.unit,x?.req,
      status==='review'?'نیازمند بررسی':status==='sabt'?'ثبت فاکتور':x.st==='me'?'منتظر فاکتور':'گزارش مأمور',x?.deskOwner?.name,r.supplier]:[];
    return '<article><b>'+esc(title(r))+'</b><small>'+esc(info.filter(Boolean).join(' · '))+'</small>'+
      '<span class="'+(active(r)&&r.date<today?'late':'')+'">'+(active(r)&&r.date<today?'عقب‌افتاده · ':'')+(r.high?'فوری · ':'')+fa(esc(r.date))+' · '+stages[r.stage]+'</span>'+
      (r.log?.length?'<details '+(tab==='history'?'open':'')+'><summary>سوابق پیگیری</summary>'+r.log.slice().reverse().map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':'')+
      '<div><button class="cp" data-edit="'+i+'">ویرایش و پیگیری</button>'+
      (action?'<button class="cp" data-buy="'+i+'" data-undo="'+(x.st==='me')+'">'+(x.st==='me'?'بازگرداندن به صف':'خرید شد')+'</button>':'')+'</div></article>';
   }
   function list(){
    const visible=rows.map((r,i)=>({r,i})).filter(({r})=>{
     if(r.fromClaim&&r.source===BK&&active(r)&&tab!=='history'&&items.get(r.ref)?.deskOwner?.uid!==deskUid())return false;
     if(tab==='history'){if(!r.log?.length)return false}
     else if(tab==='done'?active(r):!active(r))return false;
     if(tab==='late'&&r.date>=today||tab==='due'&&r.date!==today)return false;
     const x=linked(r);
     if(tab==='today'&&r.ref&&r.date>today)return false;
     if(tab==='goods'&&(!r.ref||filter!=='all'&&phase(x)!==filter))return false;
     return norm([title(r),x?.code,r.supplier].join(' ')).includes(norm(search));
    }).sort((a,b)=>a.r.date.localeCompare(b.r.date)||Number(b.r.high)-Number(a.r.high));
    const max=Math.max(1,Math.ceil(visible.length/20));
    page=Math.min(page,max-1);
    $('reyList').innerHTML=(visible.slice(page*20,page*20+20).map(card).join('')||'<p>موردی برای نمایش نیست.</p>')+
      (max>1?'<button data-page="-1" '+(!page?'disabled':'')+'>قبلی</button> '+fa(page+1)+' از '+fa(max)+' <button data-page="1" '+(page+1>=max?'disabled':'')+'>بعدی</button>':'');
   }
   list();window.scrollTo(0,0);
   body.onclick=e=>{
    const b=e.target.closest('button');
    if(!b||busy||!valid())return;
    if(b.dataset.tab){tab=b.dataset.tab;search='';filter='all';page=0;draw()}
    if(b.dataset.page){page+=Number(b.dataset.page);list();window.scrollTo(0,0)}
    if(b.hasAttribute('data-edit'))draw(Number(b.dataset.edit));
    if(b.hasAttribute('data-buy')){
     const r=rows[Number(b.dataset.buy)],x=linked(r),undo=b.dataset.undo==='true';
     if(!x||!canWT(FORM.box)||!W.box)return;
     if(!confirm((undo?'بازگرداندن به صف عمومی خرید':'ثبت خرید و خروج از صف عمومی')+' — '+x.name+'؟'))return;
     const all=box(),live=all.find(y=>y.id===x.id);
     if(!valid()||!live||live.deskOwner&&live.deskOwner.uid!==deskUid()||JSON.stringify(live)!==JSON.stringify(x)||phase(live)!=='mamur'||
        (undo?(!live.reyPurchased||live.st!=='me'||live.fac||live.rs):!isOpen(live))){
      msg.textContent='وضعیت تغییر کرده است. باکس را دوباره بررسی کنید.';return;
     }
     live.reyHistory=[...(live.reyHistory||[]),{action:undo?'restore':'buy',by:myName(),at:new Date().toISOString()}];
     if(undo){delete live.st;delete live.stAt;delete live.stBy;delete live.reyPurchased}
     else Object.assign(live,{st:'me',stAt:today,stBy:myName(),reyPurchased:true});
     if(!put(BK,all)){msg.textContent='ذخیره انجام نشد';return}
     sel.delete(x.id);drawBox();draw();
     msg.textContent=undo?'به صف خرید برگشت':'خرید ثبت شد و در انتظار فاکتور است';
    }
   };
   const form=body.querySelector('form');
   if(!form)return;
   form.onsubmit=e=>run(e,async f=>{
    const date=lat(f.due.value.trim()),name=f.task?.value.trim();
    if(!/^14\d\d\/(0[1-9]|1[012])\/(0[1-9]|[12]\d|3[01])$/.test(date)||(+date.slice(5,7)>6&&date.endsWith('31')))return msg.textContent='تاریخ را مانند '+today+' وارد کنید.';
    if(!data.ref&&!name)return msg.textContent='عنوان کار را وارد کنید.';
    const next=rows.slice(),stage=+f.stage.value;
    next[edit<0?rows.length:edit]={...data,name,date,stage,high:f.high.checked,supplier:f.supplier?.value.trim(),log:[...(data.log||[]),todayJ()+' · '+stages[stage]+' · '+f.note.value.trim()]};
    await save(next);if(valid()){search='';page=0;tab="today";draw()}
   });
  }
  async function run(e,action){
   e.preventDefault();if(!valid()||busy)return;
   busy=true;msg.textContent='';
   try{await action(e.target)}catch(err){if(valid())msg.textContent=err.message==='changed'?'اطلاعات تغییر کرد. باکس را دوباره باز کنید.':'رمز یا فضای ذخیره‌سازی را بررسی کنید. تغییر ذخیره نشد.'}
   finally{busy=false}
  }
  body.querySelector('form').onsubmit=e=>run(e,async f=>{
   const pw=f.elements[0].value;
   if(!raw&&pw!==f.elements[1].value)return msg.textContent='تکرار رمز یکسان نیست.';
   const old=raw&&JSON.parse(raw);
   salt=old?new Uint8Array(old.salt):crypto.getRandomValues(new Uint8Array(16));
   const material=await crypto.subtle.importKey('raw',codec.encode(pw),'PBKDF2',false,['deriveKey']);
   key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   if(old)rows=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(old.iv),additionalData:codec.encode(store)},key,new Uint8Array(old.data))));
   if(!valid())return;
   const sourceItems=new Map(box().map(x=>[x.id,x]));
   const pending=picks(),uid=deskUid(),next=rows.slice();
   const known=new Set(rows.filter(r=>r.source===BK&&r.ref).map(r=>canonical(sourceItems,sourceItems.get(r.ref))?.id||r.ref));
   for(const x of sourceItems.values()){
    const assigned=!!uid&&x.deskOwner?.uid===uid;
    if(!assigned&&!pending.has(x.id))continue;
    const item=canonical(sourceItems,x);
    if(known.has(item.id))continue;
    known.add(item.id);
    next.push({source:BK,snapshot:item.name,ref:item.id,date:todayJ(),stage:0,log:[],fromClaim:assigned});
   }
   if(!old||next.length!==rows.length)await save(next);
   if(valid()){
    sessionStorage.removeItem(deskKey());$('deskNotice').textContent='';
    if(next.length&&next.some(r=>r.ref&&r.stage!==4))tab='goods';
    draw();
   }
  });
 };
 function intent(){
  const raw=sessionStorage.getItem('desk-intent');if(!raw)return;
  sessionStorage.removeItem('desk-intent');
  try{const x=JSON.parse(raw);if(x.owner===reyAllowed()&&Date.now()-x.at<15000)modal.start()}catch{}
 }
 window.addEventListener('message',e=>{if(e.source===parent&&e.data?.nt==='show')intent()});
 intent();
})();
