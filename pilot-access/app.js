'use strict';
const el=id=>document.getElementById(id);
let account=JSON.parse(sessionStorage.getItem('pilot-account')||'null');
const prefix=a=>'pilot-op:'+encodeURIComponent(a.user)+':';
async function request(path,data,a){
 const headers={'Content-Type':'application/json'};
 if(a)headers.Authorization='Bearer '+a.session;
 const response=await fetch('/api/'+path,{method:'POST',headers,body:JSON.stringify(data)});
 if(!response.ok)throw Error(String(response.status));
 return response.json();
}
function view(){
 el('desk').hidden=!account;el('join').hidden=!!account;
 el('create').hidden=account?.role!=='warehouse';
 el('who').textContent=account?.user||'';el('rows').replaceChildren();
}
function pending(a){return Object.keys(localStorage).filter(k=>k.startsWith(prefix(a))).sort()}
function stage(data){
 const op=crypto.randomUUID();
 localStorage.setItem(prefix(account)+op,JSON.stringify({...data,op}));
 el('status').textContent='روی دستگاه ذخیره شد';sync();
}
function draw(rows){
 const list=el('rows');list.replaceChildren();
 for(const r of rows){
  const li=document.createElement('li');
  li.textContent=[r.device,r.item,r.qty,{pending:'منتظر سند',documented:'منتظر حواله',issued:'حواله صادر شد'}[r.state],r.doc].filter(Boolean).join(' — ');
  const documentStep=r.state==='pending'&&account.role==='maintenance';
  if(documentStep||r.state==='documented'&&account.role==='warehouse'){
   const button=document.createElement('button');button.textContent=documentStep?'ثبت سند':'تأیید صدور حواله';
   button.onclick=()=>{
    const doc=documentStep?prompt('شماره سند')?.trim():'';
    if(documentStep&&!doc)return;
    stage({action:documentStep?'document':'voucher',id:r.id,version:r.version,doc});
   };li.append(button);
  }
  list.append(li);
 }
}
let busy=false,again=false;
async function sync(){
 if(!account)return;
 if(busy){again=true;return}
 busy=true;const a=account;
 try{
  for(const k of pending(a)){
   if(account!==a)return;
   const body=localStorage.getItem(k);if(!body)continue;
   await request('apply',JSON.parse(body),a);localStorage.removeItem(k);
  }
  const data=await request('list',{},a);
  if(account===a){draw(data.rows);el('status').textContent='همگام شد'}
 }catch(e){if(account===a)el('status').textContent=({'401':'دسترسی لغو شده یا نشست پایان یافته است.','403':'مجوز این اقدام را ندارید.','409':'وضعیت برگه تغییر کرده است. صف نیاز به بررسی دارد.'}[e.message]||'ارسال کامل نشد.')+' تعداد عملیات باقی‌مانده: '+pending(a).length}
 finally{busy=false;if(again){again=false;sync()}}
}
el('join').onsubmit=async e=>{e.preventDefault();try{
 const a=await request('join',{invite:el('invite').value.trim()});el('invite').value='';
 sessionStorage.setItem('pilot-account',JSON.stringify(a));account=a;view();sync();
}catch{el('status').textContent='ورود موفق نبود. دعوت و اتصال را بررسی کنید.'}};
el('create').onsubmit=e=>{e.preventDefault();stage({action:'create',id:crypto.randomUUID(),device:el('device').value,item:el('item').value,qty:Number(el('qty').value)});e.target.reset()};
el('leave').onclick=()=>{sessionStorage.removeItem('pilot-account');account=null;view();el('status').textContent='نشست در این مرورگر بسته شد'};
el('sync').onclick=sync;window.addEventListener('online',sync);view();sync();
