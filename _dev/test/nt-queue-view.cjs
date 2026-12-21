const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const src=fs.readFileSync('_dev/out.html','utf8');
const at=src.indexOf('const DOCS = ')+13;
const doc=JSON.parse(src.slice(at,src.indexOf('];\nconst $',at)+1)).find(x=>x.name==='انبار');
const html=Buffer.from(doc.b64,'base64').toString('utf8');
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const role of ['pm','anbar','read']){
 const page=await browser.newPage({viewport:{width:390,height:850}});
 page.setDefaultTimeout(4500);
 page.on('pageerror',e=>console.log('page error',e.message));
 await page.route('**/*',r=>r.request().url()==='http://localhost/test'?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
 await page.addInitScript(role=>{
 window.ntWs={cur:role==='anbar'?'wh':'nt'};
 window.ntSync={baseGet:()=>({nt_anbar_out_v1:JSON.stringify({rows:[{id:'d',batch:'sheetd',doc:'77'}]})}),mySec:()=>role,mySecs:()=>[role],myName:()=>'demo',canWriteTab:()=>role!=='read',canSee:()=>true,myDevs:()=>null};
 const rows=['a','b','c','d','e'].map((id,i)=>({id,dev:'نمونه',item:'قطعه '+id,qty:2,by:'demo',src:'q',batch:i<2?'sheetA':'sheet'+id,date:'1405/09/29',y:1405,m:9,d:29,doc:i>2?'77':'',voucherDoc:i===4?'77':''}));
 localStorage.setItem('nt_anbar_out_v1',JSON.stringify({rows}));
 },role);
 await page.goto('http://localhost/test');
 const loc=x=>page.locator(x);
 if(role!=='pm'){
 assert.equal(await loc('.ntQueue').count(),0);
 if(role==='anbar'){assert(await loc('#qkCard').isVisible());assert(await loc('#voucher').isVisible());assert(await loc('[data-issue]').count())}
 console.log('PASS unchanged view',role);continue}
 await loc('.ntQueue').waitFor();
 assert.equal(await loc('#pdList .sheet305').count(),2);
 assert.equal(await loc('#pdList .sheet305:visible').count(),2);
 assert.equal(await loc('[data-doc]:visible').count(),0);
 assert.equal(await loc('#ntFollow[open]').count(),0);
 assert.equal(await loc('#ntFollow .ntWait').count(),1);
 assert.equal(await loc('#ntFollow .ntPast').count(),1);
 const first=loc('.sheet305').filter({hasText:'قطعه a'});
 await first.locator('summary').click();
 assert.equal(await first.locator('[data-include]:checked').count(),2);
 await first.locator('[data-doc]').fill('۰۰۱۲۳');
 await first.locator('[data-ok]').click();
 await page.waitForFunction(()=>document.querySelectorAll('#pdList .sheet305').length===1);
 const rows=await page.evaluate(()=>JSON.parse(localStorage.getItem('nt_anbar_out_v1')).rows);
 assert.equal(rows.filter(r=>r.doc==='00123').length,2);
 assert(!rows.find(r=>r.id==='c').doc);
 assert.equal(rows.filter(r=>r.voucherDoc).length,1);
 assert.equal(await loc('#ntFollow .ntUnknown').count(),1);
 assert.equal(await loc('#ntFollow .ntWait').count(),1);
 await page.evaluate(()=>{window.ntSync.baseGet=()=>({nt_anbar_out_v1:localStorage.getItem('nt_anbar_out_v1')})});
 console.log('PASS 390px grouped, inline code, separate batches, no voucher changes');
 await page.setViewportSize({width:1280,height:850});
 await loc('#ntFollow > summary').click();
 await loc('#ntFollow .ntUnknown').waitFor({state:'detached'});
 assert.equal(await loc('#ntFollow .ntWait').count(),2);
 assert(await loc('#ntFollow .ntPast').isVisible());
 await loc('#ntTools').click();
 await loc('[data-p=stock]').click();
 assert(await loc('#pStock').isVisible());
 await loc('[data-p=out]').click();
 await loc('#ntTools').click();
 assert(await page.evaluate(()=>whAlertFocus('net',['c'])));
 assert(await loc('[data-doc]').isVisible());
 console.log('PASS 1280px follow-up, stock, return and alert focus');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
