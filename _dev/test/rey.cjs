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
u.p.off=false;u.q.rey=1;assert.equal(ctx.reyOwner(),'');
delete u.q.rey;delete u.p.rey;assert.equal(ctx.reyOwner(),'');
const start=html.indexOf('const DOCS = ')+13;
const doc=JSON.parse(html.slice(start,html.indexOf('];\nconst $',start)+1)).find(x=>x.name==='لیست خرید');
(async()=>{
 const br=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await br.newPage();p.setDefaultTimeout(4000);p.on('pageerror',console.error);
 await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:Buffer.from(doc.b64,'base64')}));
 await p.addInitScript(()=>{
 window.ntSync={canSee:()=>true,canWriteTab:()=>true,reyOwner:()=>window.owner||''};
 localStorage.nt_kbox_v1=JSON.stringify([{name:'قطعه نمونه',id:'s',qty:3,imp:1}]);
 });
 await p.goto('https://localhost/');
 assert.equal(await p.locator('[data-rey]').count(),0);
 assert.equal(await p.isVisible('#reyOpen'),false);
 await p.evaluate(()=>{window.owner='user';dispatchEvent(new Event('ntsyncphase'))});
 const enter=async()=>{
 await p.locator('#rey input[type=password]').first().waitFor();
 for(const input of await p.locator('#rey input[type=password]').all())await input.fill('sample-test-key');
 await p.click('#rey form button');await p.waitForSelector('#rey [name=due]');
 };
 await p.click('[data-rey]');await enter();
 await p.fill('#rey textarea','یادداشت ساختگی');await p.click('#rey form button');
 await p.waitForSelector('#rey [name=task]');await p.fill('#rey [name=task]','پیگیری نمونه');await p.click('#rey form button');
 await p.waitForSelector('#rey article:nth-of-type(2)');
 await p.click('#reyClose');await p.click('[data-rey]');await enter();
 assert.equal(await p.locator('#rey article').count(),2);
 assert.ok((await p.textContent('#rey')).includes('یادداشت ساختگی'));
 assert.ok(!await p.evaluate(()=>JSON.stringify(localStorage).includes('یادداشت ساختگی')));
 await p.evaluate(()=>{window.owner='';dispatchEvent(new Event('ntsyncphase'))});
 assert.equal(await p.isVisible('#rey'),false);assert.equal(await p.locator('[data-rey]').count(),0);
 console.log('PASS grant, encrypted storage, plan, reload on reopen, dedup and revoke');
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
