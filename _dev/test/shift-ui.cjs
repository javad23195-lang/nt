const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await b.newPage({viewport:{width:412,height:900}});
 await p.route('**/*',r=>r.request().url()==='http://localhost/test'?r.fulfill({path:__dirname+'/../out.html',contentType:'text/html'}):r.abort());
 const issue={dev:'لودر آزمایشی',desc:'خرابی نمونه',sev:'بالا',state:'باز',y:1405,m:1,d:1,sys:'موتور'};
 p.setDefaultTimeout(5000);
 await p.addInitScript(()=>{if(window!==top||localStorage.nt_prog_v1)return;
 localStorage.ntsync_cfg_v1=JSON.stringify({mode:'w'});
 localStorage.nt_moshkel_v1=JSON.stringify({rows:['باز','بسته'].map((state,i)=>({dev:'A',state,caseRef:'id'+i,desc:'description'+i}))});
 localStorage.nt_prog_v1=JSON.stringify({'1405/01/01':{tasks:[0,1].map(i=>({id:'t'+i,dev:'A',prog:'task'+i,caseRef:'id'+i,done:true}))}});
 });
 const f=p.frameLocator('iframe.on');
 async function open(){
 await p.goto('http://localhost/test');
 await p.waitForFunction(()=>window.ntSync);
 await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'});
 await p.evaluate(()=>{window.ntLocked=false;document.body.classList.remove('ntlocked','ntpin');ntBoot();show(DOCS.findIndex(d=>d.name==='برنامه روزانه'))});
 await f.locator('#fDate').evaluate(e=>{e.value='1405/01/02';e.dispatchEvent(new Event('change'))});
 }
 await open();
 await f.locator('#bCopyPrev').evaluate(e=>e.click());
 await f.locator('#bCopyPrev').evaluate(e=>e.click());
 await open();
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.nt_prog_v1)['1405/01/02'].tasks.map(t=>t.caseRef)),['id0','']);
 await f.locator('#shiftSummary').click();
 const report=await f.locator('dialog[open] textarea').inputValue();
 assert.match(report,/description0/);assert.doesNotMatch(report,/description1/);assert.match(report,/تعداد کارها ۲/);
 await p.evaluate(()=>{window.ntSync.canSee=()=>false});
 await f.locator('dialog[open] button').first().click();
 const revised=await f.locator('dialog[open] textarea').inputValue();
 assert.doesNotMatch(revised,/description0/);
 assert.match(revised,/نیاز به بررسی/);
 assert.match(await f.locator('dialog[open] button').first().innerText(),/بازبینی/);
 console.log('PASS permission recheck before copying');
 console.log('PASS daily copy, duplicate prevention, reload and mobile report');
 }finally{await b.close()}
})()
