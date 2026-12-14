const fs=require('node:fs');
const src=fs.readFileSync(require('node:path').join(__dirname,'../src/tarad.html'),'utf8');
const script=src.split('<script>')[1].split('</script>')[0];
new Function(script);
const core=script.split('// ETS core begin')[1].split('// ETS core end')[0];
const run=new Function(core+'\n'+`const list=[{id:'a',name:'A',g:'s'},{id:'b',name:'B',g:'m',duty:true}];
const cal=etsCalendar(new Date('2026-12-14T09:00:00Z'));
let count=0;
function ok(x,msg){if(!x)throw Error(msg);count++;}
ok(cal.today.ym==='1405/09','Tehran');
ok(cal.month(-1).ym==='1405/08','previous');
ok(cal.month(3).days[2]===29,'Esfand');
ok(!etsPending([],{},cal),'empty');
ok(cal.month(0).thurs.length===4,'Thursdays');
let state={rounds:{},shifts:{}};
for(const [i,d] of [10,25,30].entries()){
 cal.today.day=d-3;
 ok(!etsPending(list,state,cal),'early');
 cal.today.day=d-2;
 const r=etsPending(list,state,cal);
 ok(r.slot===i&&r.left===2&&!r.late,'window');
 cal.today.day=d+1;
 ok(etsPending(list,state,cal).late,'late');
 state.rounds[r.key]={checks:{'p:a':Array(5).fill(true),'p:b':Array(5).fill(true)}};
 ok(etsStatus(list,state,cal,0,i).left===1,'missing duty');
 for(const day of r.rows[1].shifts)state.shifts['b|'+day]='yes';
 ok(etsStatus(list,state,cal,0,i).left===0,'ready');
 state.rounds[r.key].closed=1;
}
ok(!etsPending(list,state,cal),'closed');
ok(etsPending(list,{start:'1405/08'},cal).offset===-1,'carry');
ok(etsCalendar(new Date('2026-12-14T20:31:00Z')).today.day===24,'midnight');
return count;`);
console.log(run(),'ETS checks passed');
