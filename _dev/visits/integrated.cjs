const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const browser=await chromium.launch();
try{
const [editor,reader]=fs.readFileSync('roles','utf8').trim().split('\n').map(l=>l.split(' ')[1]);
const make=async(url,width)=>{
 const ctx=await browser.newContext({viewport:{width,height:878},locale:'fa-IR'});
 const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on('pageerror',e=>console.log(e.message));p.on('dialog',async d=>{console.log(d.message());await d.dismiss()});
 await p.goto(url);await p.waitForSelector('#home h2');return p
};
for(const width of [390,1280]){
 const page=await make('file://'+process.cwd()+'/preview.html',width);
 const home=await page.innerText('#home');
 console.log(home);assert(home.includes('بازدید امروز')&&!home.includes('موعد آینده')&&home.includes('توقف باز')&&home.includes('نمونه C'));
 assert(!await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth));
 assert.equal(await page.locator('#stage #atList').count(),1);
 await page.screenshot({path:'today-'+width+'.png',fullPage:true});
 await page.locator('#atList>details summary').click();await page.locator('#atList>details button').first().click();assert(await page.isVisible('#source'));
 await page.keyboard.press('Escape');
 await page.locator('#home button').filter({hasText:'بازدید امروز'}).first().click();assert(await page.isVisible('#list article'));
 assert((await page.innerText('#all')).includes('موعد آینده'));
 console.log('passed local',width)
}
const pdf=await make('file://'+process.cwd()+'/preview.html',1280);
await pdf.click('#vis');
for(let j=0;j<5;j++){
 const bytes=await pdf.evaluate(async j=>{
 const item={id:crypto.randomUUID(),i:j,v:types[j]+' آزمایشی',p:'نمونه',when:localDay(),events:[]};
 rows=[item];openPlan(j,item.when);
 const expected=[6,7,3,2,1][j];
 ensure(document.querySelectorAll('#paper tbody tr').length===expected,'print capacity');
 const out=await workbook(j,rows),b=new ExcelJS.Workbook();await b.xlsx.load(out);
 const sh=b.worksheets[0];
 ensure(sh.rowCount===expected+2&&sh.pageSetup.orientation==='landscape','page');
 ensure(sh.getCell('B1').text===title(j),'title');
 headers.forEach((v,n)=>ensure(v===sh.getCell(2,n+2).text&&v===document.querySelectorAll('#paper th')[n].textContent,'column'));
 return Array.from(new Uint8Array(out))
 },j);
 fs.writeFileSync('sample-'+j+'.xlsx',Buffer.from(bytes));
 await pdf.pdf({path:'sample-'+j+'.pdf',preferCSSPageSize:true});
}
console.log('passed 5 print and XLSX layouts');
const a=await make(editor,1280),b=await make(reader,390);
assert.equal((await b.request.post(new URL('/lab',reader).href,{data:{}})).status(),403);
await a.click('#vis');await a.fill('#vendor','نمونه');await a.fill('#vehicle','V7');
await a.context().setOffline(true);await a.click('#add');await a.waitForFunction(()=>queue.length===1);
await b.click('#refresh');await b.click('#vis');assert.equal(await b.locator('article').count(),0);
await a.context().setOffline(false);await a.waitForFunction(()=>!queue.length);
await b.click('#refresh');await b.waitForSelector('article');assert(await b.isDisabled('#add'));
const c=await make(editor,1280);await c.click('#vis');
async function enter(p,name){await p.selectOption('[name=state]',name);await p.click('#list form button')}
await c.context().setOffline(true);await enter(c,'عدم حضور');
await enter(a,'عدم همکاری');await a.waitForFunction(()=>queue.length===0&&!busy);
await c.context().setOffline(false);await c.waitForSelector('#conflict');
await b.reload();await b.waitForFunction(()=>rows[0]?.events[0]?.status==='عدم همکاری');
await a.reload();await a.waitForFunction(()=>rows[0]?.events.length===1);
await a.click('#vis');await a.fill('[name=at]',await a.evaluate(()=>localDay()));await enter(a,'تأیید');await a.waitForFunction(()=>queue.length===0&&!busy);
await b.reload();await b.waitForFunction(()=>rows[0]?.events.length===2);assert.deepEqual(await b.evaluate(()=>rows[0].events.map(e=>e.status)),['عدم همکاری','تأیید']);
console.log('passed independent contexts, offline, roles, conflict and retained events')
}finally{await browser.close()}
})()