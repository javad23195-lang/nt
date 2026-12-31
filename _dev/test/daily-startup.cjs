const assert=require('node:assert/strict'),fs=require('fs'),{chromium}=require('playwright');
const {task,key,date,A,B}=require('./day-browser.cjs');
const baseline=!!process.env.BASELINE, url='http://localhost/nt/s.html';
const html=fs.readFileSync(__dirname+(baseline?'/../../سامانه-نت.html':'/../out.html'));
const db={[date]:{tasks:[task(0),task(1,{prog:'خارج محدوده',extra:42})]}};
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 try{
 for(const role of (process.argv.slice(2).length?process.argv.slice(2):['limited','delay','admin','pin','read','viewer'])){
 const c=await browser.newContext({serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']});
 await c.route('**/*',async r=>{
   if(r.request().url()===url)return r.fulfill({body:html,contentType:'text/html; charset=utf-8'});
   if(role==='delay')await new Promise(r=>setTimeout(r,1800));
   await r.abort();
 });
 await c.addInitScript(({role,db,key,A,B})=>{
   if(top!==window)return;
   if(!localStorage.seed){
     const cfg={mode:role==='viewer'?'v':'w'};
     if(!['admin','viewer'].includes(role))Object.assign(cfg,{uid:'synthetic',nopin:role!=='pin',acl:{'برنامه روزانه':role==='read'?'r':'w','امروز':'r'},sees:[A]});
     localStorage.seed=1;localStorage.nt_lasttab='1';localStorage.ntsync_cfg_v1=JSON.stringify(cfg);
     localStorage[key]=JSON.stringify(db);localStorage.nt_lists_v1=JSON.stringify({docs:{'برنامه روزانه':{dev:[A,B]}}});
   }
   if(role==='delay'){
     let dept;
     Object.defineProperty(window,'ntDept',{configurable:true,get:()=>dept,set:v=>{window.readyDept=()=>{dept=v}}});
   }
 },{role,db,key,A,B});
 const p=await c.newPage();p.setDefaultTimeout(30000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,95)));
 const frame=p.frameLocator('iframe[title="برنامه روزانه"]'),el=s=>frame.locator(s);
 const snapshot=async()=>el('body').evaluate(b=>{
   const w=b.ownerDocument.defaultView;
   let devices;try{devices=w.eval('DATA.dev.length')}catch{}
   return {active:w.frameElement.classList.contains('on'),dept:!!w.parent.ntDept,pin:w.parent.ntSync.pinLocked,devices,changed:!!b.querySelector('#accessChanged'),rows:b.querySelectorAll('.dayRow').length};
 });
 const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+(baseline?'before':'after')+'-'+role+'-'+n+'.png'})};
 const start=async()=>{await p.goto(url,{waitUntil:'domcontentloaded'});await el('body').waitFor({state:'attached'});await p.waitForTimeout(800)};
 const locked=async()=>{for(const s of ['#pNew','#bToReport','#dqOpen','.dayRow'])assert.ok(!await el(s).first().isVisible(),s)};
 const ready=async()=>{
   await el('.dayRow').first().waitFor();
   const state=await snapshot();console.log(role,'opened',state);
   assert.ok(state.active&&!state.changed);assert.equal(state.rows,['admin','viewer'].includes(role)?2:1);assert.equal(state.devices,state.rows);
   if(!['admin','viewer'].includes(role))assert.doesNotMatch(await el('body').innerText(),/خارج محدوده/);
   assert.equal(await el('#pNew').isDisabled(),['read','viewer'].includes(role));
 };
 const unlock=async()=>{
   await p.fill('#pin1','5842');await p.fill('#pin2','5842');await p.click('#pinGo');
   await p.waitForFunction(()=>!ntSync.pinLocked);
 };
 if(role==='limited')await c.setOffline(true);
 await start();
 console.log(role,'cold',await snapshot());
 if(['delay','admin','pin','viewer'].includes(role)){
   if(!baseline){
     await locked();
     assert.equal((await snapshot()).devices,undefined);
     assert.equal(await el('#list').count(),0);
     assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage[k]),key),db);
     await shot('waiting');
   }
   if(role==='delay')await p.evaluate(()=>window.readyDept());
   else await unlock();
   await p.waitForTimeout(850);console.log(role,'released',await snapshot());
   await shot('released');
 }
 if(baseline){
   const state=await snapshot();
   assert.equal(state.changed,['delay','admin','pin','viewer'].includes(role));
   if(role==='admin'||role==='pin'){
     await p.close();const next=await c.newPage();await next.goto(url,{waitUntil:'domcontentloaded'});
     await next.fill('#pin0','5842');await next.click('#pinGo');await next.waitForFunction(()=>!ntSync.pinLocked);
     await next.waitForTimeout(800);
     assert.ok(await next.frameLocator('iframe[title="برنامه روزانه"]').locator('#accessChanged').isVisible());
     console.log('Reproduced after reopen with existing PIN',role);
   }
   console.log(role,'errors',errors.slice(0,2));await c.close();continue;
 }
 await ready();
 if(role==='pin'||role==='admin'){
   assert.deepEqual(errors,[]);
   await el('#dqOpen').click();await el('#dqText').fill('متن آزمایشی');
   await p.evaluate(()=>ntSync.lockNow());await p.waitForTimeout(700);await locked();
   await p.fill('#pin0','5842');await p.click('#pinGo');await ready();
   if(!await el('#dqText').isVisible())await el('#dqOpen').click();
   assert.equal(await el('#dqText').inputValue(),'متن آزمایشی');await el('#dqClose').click();
   await p.close();const next=await c.newPage();await next.goto(url,{waitUntil:'domcontentloaded'});
   await next.fill('#pin0','5842');await next.click('#pinGo');
   await next.frameLocator('iframe[title="برنامه روزانه"]').locator('.dayRow').first().waitFor();
   console.log('PASS relock, draft and new page PIN');await c.close();continue;
 }
 if(role==='limited'){
   await c.setOffline(false);
   await p.getByRole('button',{name:/^امروز(\s|$)/}).first().click();
   await p.getByRole('button',{name:/^برنامه روزانه(\s|$)/}).first().click();await ready();
   await el('#dqOpen').click();await el('#dqText').fill('پیش‌نویس');
   await p.evaluate(b=>ntSync.cfg.sees=[b],B);await el('#accessChanged').waitFor();await locked();
   assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage[k]),key),db);
   await p.reload();await ready();await el('#dqOpen').click();assert.equal(await el('#dqText').inputValue(),'پیش‌نویس');
   console.log('PASS offline return, device change, protected draft and hidden record');
 }
 if(role==='read'){await p.evaluate(()=>ntSync.cfg.revoked=true);await el('#accessChanged').waitFor();await locked()}
 assert.deepEqual(errors,[]);await c.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
