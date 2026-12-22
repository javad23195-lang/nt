const remote=location.protocol==='http:'&&location.hostname==='127.0.0.1';
let holds=[];
function review(){
 const box=$('conflict');box.hidden=!holds.length;box.replaceChildren();
 for(const h of holds){
 const row=h.pending.at(-1).row,other=rows.find(x=>x.id===row.id)||h.other;
 const card=el('article','');
 card.append(el('b',row.v+' • '+(h.closed?'بررسی شده، نسخه محلی در بایگانی':'نیازمند بررسی')));
 for(const [name,v] of [['محلی',row],['سرویس',other]]){
 card.append(el('div',name+' • '+(v?line(v).join(' | '):'مورد مشابه با شناسه دیگر')))
 }
 if(!h.closed){
 const use=el('button','پذیرش نسخه سرویس و بایگانی محلی');
 use.onclick=safe(()=>{h.closed=true;try{persist(rows,queue,versions)}catch(e){h.closed=false;throw e}review()});
 card.append(use);
 if(other&&other.id===row.id&&other.events.at(-1)?.status!=='تأیید'){
 const redo=el('button','باز کردن برگه برای ثبت نتیجه پس از بررسی');
 redo.onclick=()=>{openPlan(other.i,other.when);$('visit-'+rows.indexOf(other)).scrollIntoView({block:'center'})};
 card.append(redo)
 }
 }
 box.append(card)
 }
}
let rows=[],role='locked',queue=[],versions={},key='',busy=false,stamp=null;
function persist(r,q,v){
 const state=JSON.stringify({holds,rows:r,queue:q,versions:v});
 ensure(localStorage.getItem(key)===stamp,'پنجره دیگری ذخیره کرده است. صفحه را تازه کنید.');
 localStorage.setItem(key,state);stamp=state;rows=r;queue=q;versions=v
}
function save(next){
 ensure(role==='editor','فقط مشاهده');
 let changed=next.filter((r,j)=>r!==rows[j]);
 ensure(changed.length===1&&next.length>=rows.length,'تغییر نامعتبر');
 const row=changed[0];row.id ||= crypto.randomUUID();
 row.events.forEach(e=>e.id ||= crypto.randomUUID());
 const base=(versions[row.id]||0)+queue.filter(x=>x.row.id===row.id).length;
 persist(next,remote?[...queue,{op:crypto.randomUUID(),base,row}]:[],versions);
 render();sync()
}
async function sync(){
 if(!remote||busy)return;
 busy=true;
 try{
 let resp=await fetch(location.origin+'/lab',{cache:'no-store'});
 ensure(resp.ok,'دسترسی تأیید نشد');
 let data=await resp.json();
 const k='visits-lab:'+data.instance+':'+data.role;
 if(!key){key=k;role=data.role;stamp=localStorage.getItem(key);const st=JSON.parse(stamp||'{}');holds=st.holds||[];rows=st.rows||[];versions=st.versions||{};queue=st.queue||[]}
 ensure(k===key,'نشست عوض شده است. صفحه را تازه کنید');
 while(queue.length){
 const a=queue[0];
 resp=await fetch(location.origin+'/lab',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)});
 if(resp.status===409){
 const current=await fetch(location.origin+'/lab',{cache:'no-store'});
 ensure(current.ok,'دریافت ناموفق');
 data=await current.json();
 const pending=queue.filter(q=>q.row.id===a.row.id);
 const other=data.data[a.row.id]?.[1]||Object.values(data.data).map(x=>x[1]).find(r=>['v','p','i','when'].every(k=>r[k]===a.row[k]));
 holds.push({pending,other,closed:false});
 try{persist(Object.values(data.data).map(x=>x[1]).filter(x=>!queue.some(q=>q.row.id===x.id&&x.id!==a.row.id)).concat(rows.filter(x=>x.id!==a.row.id&&queue.some(q=>q.row.id===x.id))),queue.filter(q=>q.row.id!==a.row.id),versions)}catch(e){holds.pop();throw e}
 review();continue
 }
 ensure(resp.ok,'ذخیره روی سرویس تأیید نشد');
 data=await resp.json();persist(rows,queue.slice(1),{...versions,[a.row.id]:a.base+1})
 }
 const list=Object.values(data.data);
 persist(list.map(x=>x[1]),[],Object.fromEntries(list.map(([n,r])=>[r.id,n])));
 $('net').textContent=(role==='editor'?'ویرایش':'فقط مشاهده')+' • دریافت از سرویس آزمایشی';
 render();review()
 }catch(err){$('net').textContent=queue.length?'روی این دستگاه ذخیره شد؛ تحویل تأیید نشده • '+err.message:err.message}
 finally{busy=false}
}
function startLab(){
 if(remote){sync();window.addEventListener('online',sync);return}
 key='nt-standalone-integration-3';role='editor';stamp=localStorage.getItem(key);
 const demo=['بازدید امروز','موعد آینده','نیازمند هماهنگی'].map((v,i)=>({id:crypto.randomUUID(),v,i,p:'پیمانکار نمونه',when:localDay(),events:i?[{id:crypto.randomUUID(),at:localDay(),status:'عدم حضور',note:'',next:i===1?'1490/01/01':'',due:''}]:[]}));
 rows=stamp?JSON.parse(stamp).rows:demo;
 if(!stamp)persist(rows,[],{});
 $('net').textContent='نمایش محلی • داده ساختگی • بدون اتصال';
 $('refresh').hidden=true;render()
}
$('refresh').onclick=sync;
