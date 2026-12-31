// The shell can start this iframe before PIN unlock. Keep the form and all
// its scripts inert until the local access decision can actually be made.
const dayName='برنامه روزانه';
function dayAvailability(){
 const s=parent.ntSync;
 if(s?.cfg?.revoked)return 'denied';
 if(!s?.cfg||!['state','canSee','myDevs','myDept','mySees','canWriteTab'].every(k=>typeof s[k]==='function'))return 'waiting';
 if(parent.ntLocked||s.pinLocked)return 'locked';
 if(!['w','v'].includes(s.state().mode)||!s.canSee(dayName)||s.myDevs())return 'denied';
 if((s.myDept()||s.mySees()?.length)&&typeof parent.ntDept?.mine!=='function')return 'waiting';
 return 'ready';
}
function dayMessage(state){
 const el=document.getElementById('dayWait');
 if(!el)return;
 const pause=state!=='ready';
 document.documentElement.toggleAttribute('data-day-wait',pause);
 if(pause){
   document.querySelectorAll('dialog[open]').forEach(x=>x.close());
   el.textContent=state==='locked'?'در انتظار باز شدن قفل سامانه…':'در انتظار آماده شدن دسترسی برنامه روزانه…';
 }
 el.hidden=!pause;
}
function dayDenied(){
 if(document.getElementById('accessChanged'))return;
 document.querySelectorAll('dialog[open]').forEach(x=>x.close());
 const msg=document.createElement('p');
 msg.id='accessChanged';msg.role='alert';
 msg.textContent='دسترسی تغییر کرده است. برنامه را تازه کنید.';
 document.body.replaceChildren(msg);
 document.documentElement.removeAttribute('data-day-wait');
}
(()=>{
 const template=document.getElementById('dayTemplate');
 function start(){
   const state=dayAvailability();
   if(state==='denied')return dayDenied();
   dayMessage(state);
   if(state!=='ready')return setTimeout(start,150);
   template.replaceWith(document.importNode(template.content,true));
 }
 start();
})();
