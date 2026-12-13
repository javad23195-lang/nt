const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../out.html','utf8');
const auth=html.slice(html.indexOf('let reyCache;'),html.indexOf('window.ntSync={memUse')>-1?html.indexOf('window.ntSync={memUse'):html.indexOf('window.ntSync={reyOwner'));
const ctx={cfg:{uid:'p',d:'demo'},mode:()=>'w',pinLocked:false,window:{},myDevs:()=>null,tabAcc:()=>'r',BASE:'base',UKEY:'users',usersGet:JSON.parse};
let u={p:{},q:{}};
ctx.localStorage={getItem:()=>JSON.stringify({users:JSON.stringify(u)})};
require('node:vm').runInNewContext(auth,ctx);
assert.equal(ctx.reyOwner(),'');
u.p.rey=1;assert.ok(ctx.reyOwner());
ctx.cfg.uid='q';assert.equal(ctx.reyOwner(),'');
ctx.cfg.uid='p';u.p.off=true;assert.equal(ctx.reyOwner(),'');
u.p.off=false;u.q.rey=1;assert.ok(ctx.reyOwner());ctx.cfg.uid='q';assert.ok(ctx.reyOwner());ctx.cfg.uid='p';
delete u.q.rey;delete u.p.rey;assert.equal(ctx.reyOwner(),'');
const start=html.indexOf('const DOCS = ')+13;
const doc=JSON.parse(html.slice(start,html.indexOf('];\nconst $',start)+1)).find(x=>x.name==='لیست خرید');
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await br.newPage();p.setDefaultTimeout(4000);p.on('pageerror',console.error);
 await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:Buffer.from(doc.b64,'base64')}));
 await p.addInitScript(()=>{
 window.ntSync={cfg:{uid:'p'},myName:()=>'کارشناس اول',canSee:()=>true,canWriteTab:()=>!localStorage.demoRegion,reyOwner:()=>window.owner||''};
 window.ntAg={cur:()=>localStorage.demoRegion||'nb'};
 localStorage.nt_kbox_v1=JSON.stringify([{name:'قطعه نمونه',id:'sp-1405-90-1-42',code:'42',pno:'12',py:'1405',unit:'عدد',qty:'3',imp:1}]);
 });
 await p.goto('https://localhost/');
 assert.equal(await p.locator('[data-rey]').count(),0);
 assert.equal(await p.isVisible('#reyOpen'),false);
 await p.evaluate(()=>{window.owner='user';dispatchEvent(new Event('ntsyncphase'))});
 const enter=async()=>{
 await p.locator('#rey input[type=password]').first().waitFor();
 for(const input of await p.locator('#rey input[type=password]').all())await input.fill('sample-test-key');
 await p.click('#rey form button');await p.waitForSelector('#rey nav');
 };
 await p.click('[data-rey]');assert.equal(await p.isVisible('#rey'),false);await p.click('#reyOpen');await enter();
 await p.click('[data-edit]');await p.fill('#rey textarea','یادداشت ساختگی');await p.click('#rey form button');
 await p.waitForSelector('#rey [name=task]');await p.fill('#rey [name=task]','پیگیری نمونه');await p.click('#rey form button');
 await p.waitForSelector('#rey article:nth-of-type(2)');
 await p.screenshot({path:'/tmp/rey-today.png'});
 await p.click('#reyClose');
 await p.screenshot({path:'/tmp/rey-box.png'});
 await p.click('#reyOpen');await enter();
 await p.click('[data-tab=goods]');
 p.on('dialog',d=>d.accept());
 await p.click('[data-buy]');
 const shared=()=>p.evaluate(()=>JSON.parse(localStorage.nt_kbox_v1));
 assert.equal((await shared())[0].st,'me');
 assert.equal(await p.locator('[data-rey]').count(),0);
 await p.click('[data-undo=true]');
 assert.ok(!(await shared())[0].st);
 await p.click('#reyClose');await p.click('#reyOpen');await enter();await p.click('[data-tab=today]');
 assert.equal(await p.locator('#rey article').count(),2);
 assert.ok((await p.textContent('#rey')).includes('یادداشت ساختگی'));
 assert.ok(!await p.evaluate(()=>JSON.stringify(localStorage).includes('یادداشت ساختگی')));
 await p.click('[data-tab=goods]');
 await p.click('[data-buy]');
 await p.evaluate(async()=>{
  window.ntReport={readAoa:()=>[['سال مالی','شماره','ردیف','کد کالا','شرح کالا','مقدار','واحد'],['1405','12','1','42','قطعه نمونه','3','عدد']]};
  await importBox(new Blob(), 'sabt');
 });
 assert.equal((await shared())[0].reyRegistered,'sb-1405-12-1-42');
 await p.click('#reyClose');await p.click('#reyOpen');await enter();
 await p.click('[data-tab=goods]');
 assert.ok((await p.textContent('#reyList')).includes('ثبت فاکتور'));
 await p.setViewportSize({width:390,height:844});
 await p.screenshot({path:'/tmp/rey-mobile.png'});
 assert.ok(await p.evaluate(()=>document.querySelector('#rey').scrollWidth<=document.querySelector('#rey').clientWidth+1));
 await p.click('#reyClose');
 await p.evaluate(()=>{
 const records=Array.from({length:1000},(_,i)=>({id:'demo'+i,name:'قطعه '+i,imp:1}));
 localStorage.nt_kbox_v1=JSON.stringify(records);drawBox();
 });
 assert.equal(await p.locator('[data-rey]').count(),20);
 await p.click('[data-step="1"]');
 await p.locator('[data-rey]').nth(1).click();
 assert.equal(await p.isVisible('#rey'),false);
 assert.equal((await shared()).filter(x=>x.deskOwner).length,1);
 await p.click('[data-rey]');assert.equal(await p.isVisible('#rey'),false);await p.click('#reyOpen');await enter();
 assert.equal((await shared()).filter(x=>x.deskOwner).length,2);
 await p.evaluate(()=>{window.owner='';dispatchEvent(new Event('ntsyncphase'))});
 assert.equal(await p.isVisible('#rey'),false);assert.equal(await p.locator('[data-rey]').count(),0);
 await p.setViewportSize({width:1280,height:840});
 for(const region of ['nb','th']){
  await p.evaluate(r=>{localStorage.demoRegion=r},region);await p.reload();
  await p.evaluate(region=>{window.owner=region;window.ntSync.canWriteTab=()=>false;const records=['mamur','sabt'].map(src=>({src,id:region+src,name:'قطعه آزمایشی '+region,qty:'1',imp:1}));localStorage.nt_kbox_v1=localStorage.nt_kbox_th_v1=JSON.stringify(records);dispatchEvent(new Event('ntsyncphase'))},region);
  for(const src of ['mamur','sabt']){
   await p.click('#bSrc [data-src="'+src+'"]');
   await p.waitForSelector('[data-rey]');
   assert.equal(await p.evaluate(()=>AG),region);
   assert.equal(await p.evaluate(()=>W.box),false);
   assert.equal(await p.locator('[data-rey]').count(),1);
   await p.click('[data-rey]');assert.equal(await p.isVisible('#rey'),false);await p.click('#reyOpen');await enter();
   assert.equal(await p.locator('[data-buy]').count(),0);
   await p.click('#reyClose');
  }
 }
 console.log('PASS both regions and stages, read-only, encrypted history and 1000 items');
 console.log('PASS grant, encrypted storage, plan, reload on reopen, dedup and revoke');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
