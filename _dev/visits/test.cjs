const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 for(const width of [390,1280]){
 const page=await b.newPage({viewport:{width,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',async d=>{errors.push(d.message());await d.dismiss()});
 page.setDefaultTimeout(4000);
 await page.goto('http://127.0.0.1:8123/');
 await page.selectOption('#unit','3');await page.click('#show');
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
 await page.emulateMedia({media:'print'});assert(await page.isVisible('#paper article'));
 await page.evaluate(async()=>{
 for(let j=0;j<5;j++){
 const book=new ExcelJS.Workbook(),sh=book.addWorksheet('Sheet1');
 sh.getCell('B1').value=title(j);
 headers.forEach((t,k)=>{sh.getCell(2,k+2).value=t;sh.getCell(3,k+2).value='OLD'});
 sh.getCell('B3').value='1405/09/15';sh.getCell('C3').value='';sh.getCell('D3').value='آبان';
 let mismatch=false;try{await workbook(await book.xlsx.writeBuffer(),j,[{...group[0],i:j}])}catch(e){mismatch=e.message.includes('روز یا ماه')}
 ensure(mismatch,'wrong month');sh.getCell('D3').value='آذر';
 const bytes=await book.xlsx.writeBuffer();
 const out=await workbook(bytes,j,[{...group[0],i:j}]);
 const copy=new ExcelJS.Workbook();await copy.xlsx.load(out);
 const w=copy.worksheets[0];
 ensure(w.getCell('H3').text==='1405/09/20'&&w.getCell('I3').text==='مورد تأیید','round trip');
 let rejected=false;try{await workbook(bytes,(j+1)%5,[{...group[0],i:(j+1)%5}])}catch{rejected=true}
 ensure(rejected,'wrong title')
 }
 });
 assert.deepEqual(errors,[]);await page.close();console.log(width,'passed')
 }
 }finally{await b.close()}
})()