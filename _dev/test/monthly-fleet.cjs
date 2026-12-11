const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await browser.newPage({viewport:{width:412,height:900}});p.setDefaultTimeout(5000);
 await p.clock.setFixedTime(new Date('2026-04-25T10:00:00Z'));
 await p.route('**/*',r=>r.request().url()==='http://localhost/test'?r.fulfill({path:__dirname+'/../out.html',contentType:'text/html'}):r.abort());
 await p.goto('http://localhost/test');await p.waitForFunction(()=>window.ntReport&&window.ntStops);
 await p.evaluate(()=>{
 const row=(dev,from,to,cause)=>({dev,from,to,cause});
 localStorage.nt_tavaqof_v1=JSON.stringify({'1405/02/01|صبح':{stops:[
 row('لودر نمونه','07:00','08:00','خرابی برق'),row('لودر نمونه','07:30','08:30','نبود سوخت'),
 row('بیل نمونه','10:00','10:45','سرویس دوره‌ای'),row('بیل نمونه','11:00','','خرابی موتور')]}});
 window.ntLocked=false;ntSync.canSee=()=>true;ntReport.open();
 });
 await p.locator('#fleetReport summary').first().click();
 const body=p.locator('#fleetBody');await body.locator('details').first().waitFor();
 assert.match(await body.innerText(),/۲:۱۵/);assert.match(await body.innerText(),/۱ توقف باز/);
 assert.match(await body.locator('summary').first().innerText(),/لودر نمونه.*۱:۳۰/);
 await body.locator('summary').first().click();
 assert.match(await body.locator('details').first().innerText(),/توقف عملیاتی ۰:۳۰/);
 assert.equal(await body.locator('li:visible').count(),2);assert.equal(await body.locator('meter').count(),3);
 await p.locator('[name=rpR][value=prev]').check();assert.match(await body.innerText(),/توقفی ثبت نشده/);
 await p.evaluate(()=>{ntSync.myDevs=()=>['بیل نمونه']});
 await p.locator('[name=rpR][value=cur]').check();
 assert.equal(await body.locator('summary').count(),1);assert.doesNotMatch(await body.innerText(),/لودر نمونه/);
 console.log('PASS monthly ranking, class totals, open stops, cause chart, drill-down, month and visibility');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
