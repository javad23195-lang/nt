function notifyParent(){
 const d=localDay();
 parent.labVisits=rows.map(r=>({id:r.id,v:r.v,due:dueNow(r,d),action:follow(r,d),today:r.events.filter(x=>x.at===d).map(x=>x.status).join('، ')}));
 parent.labNotify()
}
window.labOpen=id=>{const r=rows.find(x=>x.id===id);if(!r)return false;openPlan(r.i,r.when);$('visit-'+rows.indexOf(r)).scrollIntoView();return true};
function dueNow(r,day){
 const last=r.events.at(-1);
 if(!last)return r.when<=day;
 if(last.status==='تأیید')return false;
 const when=r.retry||last.next||last.due||last.at;
 return when<=day
}
