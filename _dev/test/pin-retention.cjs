const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('fs'),os=require('os'),path=require('path');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'nt-pin-'));
 let c,p;
 async function open(){
  c=await chromium.launchPersistentContext(dir,{executablePath:process.env.CHROMIUM,serviceWorkers:'block',viewport:{width:412,height:900}});
  await c.route('**/*',r=>r.request().url()==='http://localhost/test'?r.fulfill({path:__dirname+'/../out.html',contentType:'text/html'}):r.abort());
  await c.addInitScript(()=>{
   if(window!==top)return;
   if(!localStorage.seed){localStorage.seed='1';localStorage.ntsync_cfg_v1=JSON.stringify({mode:'w'});localStorage.nt_prog_v1=JSON.stringify({'1405/01/01':{tasks:[{id:'sample',prog:'unsent'}]}})}
   const now=Date.now;Date.now=()=>now()+Number(localStorage.offset||0);
  });
  p=c.pages()[0];p.setDefaultTimeout(5000);await p.goto('http://localhost/test');
 }
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.ntsync_pin_v1));
 const submit=async v=>{await p.fill('#pin0',v);await p.click('#pinGo')};
 const check=async()=>assert.match(await p.evaluate(()=>localStorage.nt_prog_v1),/unsent/);
 try{
  await open();await p.fill('#pin1','5842');await p.fill('#pin2','5842');await p.click('#pinGo');
  await p.waitForFunction(()=>localStorage.ntsync_pin_v1);
  await c.close();await open();
  for(let i=1;i<=15;i++){
   await submit('0000');await p.waitForFunction(n=>JSON.parse(localStorage.ntsync_pin_v1).f===n,i);
   const minutes=i>=15?60:i>=10?15:i===5?1:0;
   if(!minutes)continue;
   const left=(await state()).u-await p.evaluate(()=>Date.now());
   assert(left>minutes*60000-10000&&left<=minutes*60000);
   if(i===10){await c.close();await open()}
   await submit('5842');assert.equal((await state()).f,i);assert.match(await p.innerText('#pinMsg'),/قفل/);await check();
   await p.evaluate(ms=>localStorage.offset=Number(localStorage.offset||0)+ms,minutes*60000+1000);
  }
  await submit('5842');await p.waitForFunction(()=>JSON.parse(localStorage.ntsync_pin_v1).f===0);
  assert.equal((await state()).u,undefined);await check();
  console.log('PASS 15 failures, timed locks, browser restart, successful reset and unsent record retention');
 }finally{await c?.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
