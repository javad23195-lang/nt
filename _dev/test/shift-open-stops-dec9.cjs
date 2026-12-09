const {chromium}=require('playwright'),a=require('node:assert/strict');
const reportPath=process.env.NT_HTML||__dirname+'/../out.html';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
 const c=await b.newContext({viewport:{width:412,height:900},permissions:['clipboard-read','clipboard-write']});
 const p=await c.newPage();
 const pc400='بیل مکانیکی کوماتسو PC400',pc290='بیل مکانیکی کوماتسو PC290';
 const day='1405/09/18',prev='1405/09/17',next='1405/09/19';
 await p.route('**/*',r=>r.request().url()==='http://localhost/test'?r.fulfill({path:reportPath,contentType:'text/html'}):r.abort());
 await p.addInitScript(({pc400,pc290,day,prev,next})=>{if(window!==top)return;
  localStorage.ntsync_cfg_v1=JSON.stringify({mode:'w'});
  localStorage.nt_prog_v1=JSON.stringify({[day]:{tasks:[{id:'sample1',dev:pc290,prog:'گریسکاری نمونه',done:true}]}});
  const stop=(dev,note,extras)=>({dev,from:'08:00',cause:'خرابی هیدرولیک',note,...extras});
  localStorage.nt_tavaqof_v1=JSON.stringify({
   [day+'|صبح']:{stops:[stop(pc400,'نمونه همان روز'),stop('لودر ZL50','نمونه بخش دیگر'),stop('لودر کوماتسو WA470','نمونه بسته همان روز',{to:'11:00'})]},
   [prev+'|صبح']:{stops:[stop('کامیون TRS01','نمونه مانده از دیروز'),stop('کامیون TRS02','نمونه بسته دیروز',{to:'11:00'}),stop('کامیون TRS03','نمونه بسته در روز بعد',{to:'11:00',toD:'۱۴۰۵/۹/۱۹'})]},
   [next+'|صبح']:{stops:[stop('کامیون مایلر 2624','نمونه آینده')]}
  });
 },{pc400,pc290,day,prev,next});
 await p.goto('http://localhost/test');
 await p.waitForFunction(()=>window.ntSync);
 await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'});
 await p.evaluate(()=>{window.ntLocked=false;document.body.classList.remove('ntlocked','ntpin');ntBoot();window.ntSync.canSee=()=>true;window.ntSync.myDevs=()=>null;window.ntDept.mine=d=>d!=='لودر ZL50';show(DOCS.findIndex(d=>d.name==='برنامه روزانه'))});
 const f=p.frameLocator('iframe.on'), dlg=f.locator('dialog[open]');
 p.setDefaultTimeout(4500);
 await f.locator('#fDate').evaluate((e,day)=>{e.value=day;e.dispatchEvent(new Event('change'))},day);
 await f.locator('#shiftSummary').click();
 const value=()=>dlg.locator('textarea').inputValue();
 const s=await value();
 a.match(s,/گریسکاری نمونه/);
 if(process.env.BASELINE){
  a.doesNotMatch(s,/PC400/);
  const hits=await p.evaluate(({day,pc400})=>ntStops.list(day,day,{shift:true,prog:false}).filter(x=>x.dev===pc400&&!x.to).length,{day,pc400});
  a.equal(hits,1);
  console.log('CONFIRMED published mobile preview omits the PC400 stop despite an open record');
 }
 else{
  a.equal(s.match(/PC400/g)?.length,1);a.match(s,/TRS01/);a.match(s,/TRS03/);
  a.doesNotMatch(s,/ZL50|WA470|TRS02|2624/);
  a.match(s,/تعداد کارها ۱/);
  await dlg.locator('textarea').evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copiedForTest=text}}}));
  await dlg.getByText('کپی متن',{exact:true}).click();
  await dlg.getByText('کپی شد',{exact:true}).waitFor();
  a.equal(await dlg.locator('textarea').evaluate(()=>window.copiedForTest),s);
  await p.evaluate(()=>{ntSync.canSee=name=>name!=='توقف شیفت'});
  await dlg.getByText('کپی شد',{exact:true}).click();
  a.doesNotMatch(await value(),/PC400|TRS01|TRS03/);a.match(await value(),/گریسکاری نمونه/);
  await p.evaluate(()=>{ntSync.canSee=()=>true});
  console.log('PASS mixed day, next-day closure, carryover, future and closed records, department scope, clipboard and copy-time permission');
 }
 await dlg.getByText('بستن',{exact:true}).click();
 await f.locator('#fDate').evaluate(e=>{e.value='1405/09/20';e.dispatchEvent(new Event('change'))});
 await f.locator('#shiftSummary').click();
 if(process.env.BASELINE){
  a.equal(await dlg.count(),0);console.log('CONFIRMED published mobile preview has no report on a day with only open shift stops');
 }else{
  const stopOnly=await value();a.match(stopOnly,/PC400/);a.match(stopOnly,/تعداد کارها ۰/);a.doesNotMatch(stopOnly,/TRS03/);
  console.log('PASS stop-only day');
 }
 } finally {await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
