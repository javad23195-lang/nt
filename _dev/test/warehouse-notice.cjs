const {chromium}=require('playwright'),a=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await b.newPage({viewport:{width:1280,height:800}});
 const old={id:'old',src:'q',batch:'old-slip',dev:'تجهیز آزمایشی',item:'قدیمی',by:'انباردار نمونه',qty:1,date:'1405/09/18'};
 const new1={...old,id:'new1',batch:'new-slip',item:'روغن آزمایشی'};
 const new2={...new1,id:'new2',item:'فیلتر آزمایشی'};
 await p.route('**/*',r=>r.request().url()==='http://localhost/preview'?r.fulfill({path:__dirname+'/../out.html',contentType:'text/html'}):r.abort());
 await p.addInitScript(old=>{
  if(window!==top)return;
  localStorage.ntsync_cfg_v1=JSON.stringify({mode:'w'});
  localStorage.nt_anbar_out_v1=JSON.stringify({rows:[old]});
  window.noticeLog=[]; window.badgeLog=[];
  window.Notification=class {
   static permission='default';
   static async requestPermission(){this.permission='granted';return this.permission;}
   constructor(title,opts){Object.assign(this,{title,opts});window.noticeLog.push(this);}
   close(){}
  };
  navigator.setAppBadge=async n=>badgeLog.push(n);navigator.clearAppBadge=async()=>badgeLog.push(0);
 },old);
 await p.goto('http://localhost/preview');
 p.setDefaultTimeout(7500);
 await p.waitForFunction(()=>window.ntWarehouseNotice);
 await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'});
 await p.evaluate(()=>{
  window.ntLocked=false;document.body.classList.remove('ntlocked','ntpin');ntBoot();
  ntSync.state=()=>({mode:'w',phase:'ok'}); Object.defineProperty(ntSync,'pinLocked',{get:()=>false});
  ntSync.canSee=ntSync.canWriteTab=()=>true;ntSync.myDevs=()=>null;ntSync.myName=()=> 'گیرنده آزمایشی';
  ntDept.mine=d=>d!=='خارج از دسترسی';
  ntWs.set('nt',{noShow:true});
  show(DOCS.findIndex(d=>d.name==='انبار'));
 });
 const wh=p.frameLocator('iframe.on');
 await wh.getByRole('button',{name:'فعال‌کردن اعلان ویندوز',exact:true}).click();
 await wh.getByRole('button',{name:'خاموش‌کردن اعلان ویندوز',exact:true}).waitFor();
 const scan=()=>window.dispatchEvent(new Event('ntsyncphase'));
 await p.evaluate(scan);
 a.equal(await p.evaluate(()=>noticeLog.length),0);
 await p.evaluate(({old,new1,new2})=>{
  localStorage.nt_anbar_out_v1=JSON.stringify({rows:[old,new1,new2,{...new1,id:'private',batch:'other',dev:'خارج از دسترسی'},{...new1,id:'manual',batch:'manual',src:'manual'},{...new1,id:'mine',batch:'mine',by:'گیرنده آزمایشی'}]});
  ntSync.touch(['nt_anbar_out_v1']);window.dispatchEvent(new Event('ntsyncphase'));
 },{old,new1,new2});
 await p.waitForFunction(()=>noticeLog.length===1 && badgeLog.at(-1)===1);
 await p.evaluate(scan);
 a.equal(await p.evaluate(()=>noticeLog.length),1);
 a.doesNotMatch(await p.evaluate(()=>noticeLog[0].opts.body),/روغن|فیلتر|آزمایشی/);
 await p.evaluate(()=>{
  show(DOCS.findIndex(d=>d.name==='امروز'));
  window.ntLocked=true; noticeLog[0].onclick();
 });
 a.equal(await p.evaluate(()=>DOCS[active].name),'امروز');
 await p.evaluate(()=>{window.ntLocked=false});
 await p.waitForFunction(()=>DOCS[active].name==='انبار');
 await wh.locator('.sheet305 [data-id=new1]').waitFor();
 await p.waitForFunction(()=>badgeLog.at(-1)===0);
 a.equal(await p.evaluate(()=>ntWarehouseNotice.viewState().unread),0);
 // Show a new slip on returning to the installed app, without clicking its system notification.
 await p.evaluate(({new1})=>{
  show(DOCS.findIndex(d=>d.name==='امروز'));
  document.body.tabIndex=-1; document.body.focus();
  ntPwa.standalone=()=>true;
  window.previewHidden=true;
  Object.defineProperty(document,'hidden',{get:()=>window.previewHidden});
  document.dispatchEvent(new Event('visibilitychange'));
  const rows=JSON.parse(localStorage.nt_anbar_out_v1).rows;
  rows.push({...new1,batch:'resume',id:'resume'});
  localStorage.nt_anbar_out_v1=JSON.stringify({rows});
  ntSync.touch(['nt_anbar_out_v1']);window.dispatchEvent(new Event('ntsyncphase'));
 },{new1});
 await p.waitForFunction(()=>noticeLog.length===2);
 await p.waitForTimeout(2100);
 await p.evaluate(()=>{window.previewHidden=false; document.dispatchEvent(new Event('visibilitychange'));});
 await p.waitForFunction(()=>DOCS[active].name==='انبار'&&badgeLog.at(-1)===0);
 await wh.getByRole('button',{name:'خاموش‌کردن اعلان ویندوز',exact:true}).click();
 await p.evaluate(({new1})=>{
  let rows=JSON.parse(localStorage.nt_anbar_out_v1).rows;
  rows.push({...new1,batch:'newer',id:'newer'});
  localStorage.nt_anbar_out_v1=JSON.stringify({rows});
  window.dispatchEvent(new Event('ntsyncphase'));
 },{new1});
 a.equal(await p.evaluate(()=>noticeLog.length),2);
 console.log('PASS warehouse batches, first-run baseline, no duplicates, role and device scope, opt-in and off, click waits for unlock and opens same slip');
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
