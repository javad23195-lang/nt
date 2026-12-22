const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 for(const width of [390,1280]){
 const ctx=await b.newContext({viewport:{width,height:844}});const page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
 page.setDefaultTimeout(4000);
 await page.goto('http://127.0.0.1:8123/preview.html');
 await page.fill('#when','1405/09/15');await page.selectOption('#unit','3');await page.click('#show');
 await page.fill('#vendor','نمونه');await page.fill('#vehicle','جرثقیل تست');
 await page.click('#add');await page.click('#invite');assert.match(await page.inputValue('#draft'),/ایمنی/);
 await page.context().setOffline(true);
 await page.selectOption('[name=state]','نقص');await page.fill('[name=note]','آزمایشی');await page.fill('[name=due]','1405/09/20');
 await page.click('form button');await page.waitForSelector('#all button');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('nt-pilot-visits-v1'))[0].events.length),1);await page.context().setOffline(false);await page.reload();await page.click('#all button');
 await page.click('#result');assert.match(await page.inputValue('#draft'),/1405\/09\/20/);
 await page.fill('[name=at]','1405/09/20');await page.selectOption('[name=state]','تأیید');await page.click('form button');
 assert.equal(await page.locator('#all button').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);

 await page.emulateMedia({media:'print'});assert(await page.isVisible('#paper table'));
 for(let j=0;j<5;j++){
 await page.evaluate(async j=>{
 const item={...rows[0],i:j};
 rows=[item];openPlan(j,item.when);
 const expected=[6,7,3,2,1][j];
 ensure(document.querySelectorAll('#paper tbody tr').length===expected,'paper capacity');
 const out=await workbook(j,group);
 const copy=new ExcelJS.Workbook();await copy.xlsx.load(out);
 const w=copy.worksheets[0];
 ensure(w.getCell('B1').text===title(j)&&w.rowCount===expected+2,'headers and rows');
 ensure(w.getCell('H3').text==='1405/09/20'&&w.getCell('I3').text==='مورد تأیید','round trip');
 w.getCell('B1').value='بازدید ماهانه اشتباه';w.getCell('D3').value='آبان';
 w.getColumn(6).width=29;
 const {style,warnings}=await dimensions(await copy.xlsx.writeBuffer(),j);
 ensure(warnings.length>=2&&style.widths[4]===29&&!JSON.stringify(style).includes(item.p),'sanitize');
 localStorage.setItem(dimKey(j),JSON.stringify(style));
 },j);
 if(width===1280)await page.pdf({path:'sample-'+j+'.pdf',preferCSSPageSize:true});
 }
 await page.emulateMedia({media:'screen'});await page.reload();
 await page.evaluate(()=>{
 ensure(layout(3).widths[4]===29,'persist');
 const r={...rows[0],events:[]};rows=[r];render();
 ensure($('all').textContent.includes('بدون نتیجه'),'missed');
 for(const status of ['عدم حضور','عدم همکاری','خارج از سرویس']){
 rows=[record(r,r.when,status,'','','1405/09/21')];render();
 ensure($('all').textContent.includes(status)&&$('all').textContent.includes('1405/09/21'),'follow')
 }
 });
 await page.evaluate(()=>{openPlan(3,rows[0].when);$('vehicle').value='';$('vendor').value=''});
 await page.screenshot({path:'view-'+width+'.png',fullPage:true});
 const second=await page.context().newPage();await second.goto(page.url());
 await page.evaluate(()=>save(rows));
 assert(await second.evaluate(()=>{try{save([]);return false}catch{return JSON.parse(localStorage.getItem(key)).length===1}}));
 await second.close();
 assert.deepEqual(errors,[]);await ctx.close();console.log(width,'passed')
 }
 }finally{await b.close()}
})()