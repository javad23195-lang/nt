// Device scope is a view. Never serialize it in place of the shared day map.
const daySync=parent.ntSync;
let dayInvalid=false;
const dayScopeKey=()=>JSON.stringify([daySync?.cfg?.d,daySync?.cfg?.uid,daySync?.myDept?.(),daySync?.mySees?.(),daySync?.myDevs?.(),daySync?.mySecs?.()]);
const initialScope=dayScopeKey();
const limitedDay=!!(daySync?.myDept?.()||daySync?.mySees?.()?.length);
function dayVisible(){
 return !dayInvalid&&parent.ntSync===daySync&&dayAvailability()==='ready'&&initialScope===dayScopeKey();
}
function dayWritable(){
 return dayVisible()&&daySync.state().mode==='w'&&daySync.canWriteTab(dayName);
}
function dayDevice(dev){
 return dayVisible()&&(!limitedDay||!!dev)&&inScope(dev);
}
const dayLists=['tasks','faults','parts'];
const originalSlot=new WeakMap();
function dayView(full){
 if(!dayVisible())return {};
 if(!limitedDay)return full;
 const result={};
 for(const [date,day] of Object.entries(full)){
   const view={sup:day.sup||'',tasks:[]};
   for(const field of dayLists){
     if(!Array.isArray(day[field]))continue;
     view[field]=day[field].filter((row,i)=>{
       if(!row||!dayDevice(row.dev))return false;
       originalSlot.set(row,i);
       return true;
     });
   }
   if(dayLists.some(f=>view[f]?.length))result[date]=view;
 }
 return result;
}
function wholeDays(){
 if(!limitedDay)return db;
 const full=dailyRead(dailyRaw);
 for(const [date,view] of Object.entries(db)){
   if(!full[date]&&!dayLists.some(f=>view[f]?.length))continue;
   const day=full[date]??={sup:'',tasks:[]};
   for(const field of dayLists){
     const rows=view[field];
     if(!rows)continue;
     const old=day[field]||[],edits=new Map(),adds=[];
     for(const row of rows){
       if(!dayDevice(row.dev))throw Error('محدوده دستگاه');
       if(originalSlot.has(row))edits.set(originalSlot.get(row),row);
       else adds.push(row);
     }
     if(!old.length&&!adds.length)continue;
     const kept=[];
     old.forEach((row,i)=>{
       if(!row||!dayDevice(row.dev))kept.push(row);
       else if(edits.has(i))kept.push(edits.get(i));
     });
     day[field]=kept.concat(adds);
     day[field].forEach((row,i)=>{if(row&&dayDevice(row.dev))originalSlot.set(row,i)});
   }
 }
 return full;
}
const editControls='#dqOpen,#pNew,#bAdd,#bQuick,#bCopyPrev,#bCopyPick,#bWkAdd,#pWkGo,#bLateAdd,#bAddFault,#bAddPart,#bWkEdit,#bWipeDay,#fSup,#rSave,#rReset,.chk,.ed,.dl,.fed,.fdl,.ped,.pdl,.nt,.odet input,.odet select,[data-sta],[data-set],.mode';
function dayPermissions(){
 const write=dayWritable();
 document.querySelectorAll(editControls).forEach(el=>{
   el.disabled=!write||(limitedDay&&['bWipeDay','bWkEdit','fSup','rSave','rReset'].includes(el.id));
 });
}
function checkDayScope(){
 if(dayInvalid)return false;
 const state=dayAvailability();
 if(state==='waiting'||state==='locked'){
   dayMessage(state);
   return false;
 }
 if(!dayVisible()){
   dayInvalid=true;
   dayDenied();
   return false;
 }
 if(document.documentElement.hasAttribute('data-day-wait')){
   dayMessage('ready');
   dayPermissions();
 }
 return true;
}
for(const name of ['click','change','input','keydown','beforeinput','submit']){
 document.addEventListener(name,e=>{
   const ctrl=e.target.closest?.(editControls);
   if(!checkDayScope()||ctrl&&(!dayWritable()||ctrl.disabled)){
     e.preventDefault();e.stopImmediatePropagation();
     if(ctrl)dayPermissions();
   }
 },true);
}
window.addEventListener('beforeprint',checkDayScope);
// PIN updates the parent class synchronously. Poll as well for config changes.
const lockObserver=new MutationObserver(checkDayScope);
lockObserver.observe(parent.document.body,{attributes:true,attributeFilter:['class']});
window.addEventListener('pagehide',()=>lockObserver.disconnect());
window.addEventListener('pageshow',checkDayScope);
setInterval(checkDayScope,500);
DATA.dev=DATA.dev.filter(dayDevice);
