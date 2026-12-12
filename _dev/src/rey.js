function reyAllowed(){return SEE.box && parent.ntSync?.reyOwner?.() || ''}
function reyShow(id){$('rey').start(id)}
(()=>{
 const modal=$('rey'),body=$('reyBody'),msg=$('reyMsg'),open=$('reyOpen');
 const stages=['پیگیری','استعلام','سفارش','انتظار ارسال','انجام شد'];
 let owner=reyAllowed(),generation=0;
 function lock(){
  generation++;modal.close();body.replaceChildren();msg.textContent='';
 }
 function refresh(){
  const next=reyAllowed();
  if(next!==owner){lock();owner=next;drawBox()}
  open.hidden=!owner;
 }
 refresh();setInterval(refresh,1000);
 parent.addEventListener('ntsyncphase',refresh);
 window.addEventListener('pagehide',()=>{parent.removeEventListener('ntsyncphase',refresh);lock()});
 $('reyClose').onclick=lock;modal.oncancel=lock;open.onclick=()=>modal.start('');
 modal.start=id=>{
  refresh();if(!owner)return;
  const token=++generation,store='rey-private:'+owner,codec=new TextEncoder();
  const valid=()=>token===generation&&owner&&reyAllowed()===owner;
  let raw=localStorage.getItem(store),key,salt,rows=[],busy=false;
  modal.showModal();msg.textContent='';
  body.innerHTML='<form><b>'+(raw?'رمز شخصی باکس':'تعیین رمز شخصی باکس')+'</b><small>فقط در همین مرورگر ذخیره می‌شود. با پاک شدن داده‌های سایت یا فراموشی رمز، بازیابی ممکن نیست.</small><input type="password" class="in" minlength="10" required placeholder="حداقل ۱۰ نویسه">'+(raw?'':'<input type="password" class="in" required placeholder="تکرار رمز">')+'<button class="btn p">ورود</button></form>';
  async function save(next){
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const bytes=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:codec.encode(store)},key,codec.encode(JSON.stringify(next)));
   if(!valid())throw Error();
   if(localStorage.getItem(store)!==raw)throw Error('changed');
   const value=JSON.stringify({salt:[...salt],iv:[...iv],data:[...new Uint8Array(bytes)]});
   localStorage.setItem(store,value);raw=value;rows=next;
  }
  function draw(edit=-1){
   if(!valid())return lock();
   const today=todayJ(),items=new Map(box().map(x=>[x.id,x]));
   const title=r=>r.ref?(r.source===BK?items.get(r.ref):null):null;
   const label=r=>{
    const x=title(r);
    return x?[x.name,fa(x.qty||''),x.unit,x.dev||x.req,x.no?'درخواست '+fa(x.no):''].filter(Boolean).join(' · '):r.ref?'قلم در باکس جاری موجود نیست':r.name;
   };
   const active=r=>r.stage!==4,late=r=>active(r)&&r.date<today;
   const data=rows[edit]||{date:today,stage:0};
   const entries=rows.map((r,i)=>({r,i})).sort((a,b)=>a.r.date.localeCompare(b.r.date)||Number(b.r.high)-Number(a.r.high));
   function section(name,filter){
    const list=entries.filter(({r})=>filter(r));
    return '<h3>'+name+' · '+fa(list.length)+'</h3>'+list.map(({r,i})=>
     '<article><b>'+esc(label(r))+'</b><span class="'+(late(r)?'late':'')+'">'+(late(r)?'عقب‌افتاده · ':'')+(r.high?'فوری · ':'')+fa(r.date)+' · '+stages[r.stage]+'</span>'+esc(r.supplier||'')+
     (r.log.length?'<details><summary>سوابق پیگیری</summary>'+r.log.slice().reverse().map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>':'')+
     '<button class="cp" data-edit="'+i+'">ویرایش و پیگیری</button></article>').join('');
   }
   body.innerHTML='<div class="stats">امروز '+fa(today)+' · موعد امروز '+fa(rows.filter(r=>active(r)&&r.date===today).length)+' · عقب‌افتاده '+fa(rows.filter(late).length)+'</div>'+
    '<form><b>'+ (edit<0?'برنامه جدید':esc(label(data)))+'</b>'+
    (data.ref?'<input class="in" name="supplier" placeholder="تأمین‌کننده" maxlength="100" value="'+esc(data.supplier)+'">':'<input required class="in" name="task" maxlength="160" placeholder="عنوان کار" value="'+esc(data.name)+'">')+
    '<label>تاریخ پیگیری (شمسی)<input name="due" required class="in" dir="ltr" value="'+data.date+'"></label><label><input type="checkbox" name="high" '+(data.high?'checked':'')+'> اولویت بالا</label>'+
    '<select name="stage" class="in">'+stages.map((s,i)=>'<option value="'+i+'" '+(data.stage===i?'selected':'')+'>'+s+'</option>').join('')+'</select>'+
    '<textarea class="in" name="note" maxlength="500" placeholder="نتیجه پیگیری"></textarea><button class="btn p">ذخیره</button>'+(edit>=0?'<button type="button" class="cp" data-edit="-1">انصراف</button>':'')+'</form>'+
    section('برنامه من',r=>active(r)&&!r.ref)+section('اقلام خرید',r=>active(r)&&r.ref)+section('انجام‌شده',r=>!active(r));
   modal.scrollTop=0;
   body.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{if(!busy)draw(+b.dataset.edit)});
   body.querySelector('form').onsubmit=e=>run(e,async f=>{
    const date=lat(f.due.value.trim()),name=f.task?.value.trim();
    if(!/^14\d\d\/(0[1-9]|1[012])\/(0[1-9]|[12]\d|3[01])$/.test(date)||(+date.slice(5,7)>6&&date.endsWith('31')))return msg.textContent='تاریخ را مانند '+today+' وارد کنید.';
    if(!data.ref&&!name)return msg.textContent='عنوان کار را وارد کنید.';
    const next=rows.slice(),stage=+f.stage.value;
    next[edit<0?rows.length:edit]={...data,name,date,stage,high:f.high.checked,supplier:f.supplier?.value.trim(),log:[...(data.log||[]),todayJ()+' · '+stages[stage]+' · '+f.note.value.trim()]};
    await save(next);if(valid())draw();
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
   let i=id?rows.findIndex(r=>r.ref===id&&r.source===BK):-1;
   if(id&&i<0&&box().some(x=>x.id===id)){
    i=rows.length;await save([...rows,{source:BK,ref:id,date:todayJ(),stage:0,log:[]}]);
   }else if(!old)await save([]);
   if(valid())draw(i);
  });
 };
})();
