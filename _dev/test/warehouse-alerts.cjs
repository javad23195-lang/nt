const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'../src/warehouse_alerts.js'),'utf8');
const data=new Map(),calls=[],rows=[],ctx={};let role='pm',tick;
class Notice{static permission='granted';static async requestPermission(){return 'granted'}constructor(t,o){calls.push([t,o])}}
Object.assign(ctx,{window:ctx,Notification:Notice,navigator:{},setInterval:f=>tick=f,addEventListener(){},localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)},ntSync:{cfg:{uid:'demo',d:'test'},myDevs:()=>null,canWriteTab:()=>true,mySecs:()=>[role],myName:()=>'tester'},ntDept:{mine:d=>d==='A'}});
vm.runInNewContext(src,ctx);const save=()=>data.set('nt_anbar_out_v1',JSON.stringify({rows}));
(async()=>{await ctx.whAlerts.toggle();calls.length=0;
rows.push(...['x','y'].map(id=>({id,batch:'one',dev:'A',by:'tester'})),{id:'z',dev:'B'});save();tick();tick();assert.equal(calls.length,1);
rows[0].doc='100';save();tick();assert.equal(calls.length,1);
role='anbar';await ctx.whAlerts.toggle();calls.length=0;rows[1].doc='101';save();tick();tick();assert.equal(calls.length,1);
rows[0].voucherDoc='100';save();tick();assert.equal(calls.length,1);
rows[0].doc='';rows[0].back={t:'fix'};save();tick();assert.equal(calls.length,2);
const prefs=[...data.keys()].find(k=>k.startsWith('whAlert2:')&&k.includes('wh"'));const p=JSON.parse(data.get(prefs));p.day='yesterday';data.set(prefs,JSON.stringify(p));tick();tick();assert.equal(calls.length,3);
ctx.ntSync.pinLocked=true;rows[1].doc='102';save();tick();assert.equal(calls.length,3);
console.log('PASS grouping, duplicate suppression, role, partial processing, returns, daily reminder and lock')})().catch(e=>{console.error(e);process.exitCode=1});