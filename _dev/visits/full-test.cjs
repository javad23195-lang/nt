const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const browser=await chromium.launch();
try{
const [editor,reader]=fs.readFileSync('roles','utf8').trim().split('\n').map(l=>l.split(' ')[1]);
const make=async(url,width)=>{
 const ctx=await browser.newContext({viewport:{width,height:860},locale:'fa-IR',serviceWorkers:'block'});
 await ctx.route('**/*',r=>/^(file:|http:\/\/127\.0\.0\.1:18762\/)/.test(r.request().url())?r.continue():r.abort());
 const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on('pageerror',e=>console.log('FAIL',e.message.slice(0,100),e.stack?.split('\n')[1]?.slice(0,120)));p.on('dialog',d=>d.dismiss());
 await p.goto(url);await p.waitForTimeout(650);
 console.log('STATE',await p.evaluate(()=>[typeof DOCS,document.body.className,document.querySelectorAll('iframe').length,document.querySelector('#stage')?.getBoundingClientRect().height]));
 return p
};
const frame=(p,j)=>p.locator('#stage iframe').nth(j).contentFrame();
const show=async(p,j)=>{await p.evaluate(j=>show(j),j);await p.waitForTimeout(420)};
const p=await make('file://'+process.cwd()+'/preview.html',1280);
const home=frame(p,0),vis=frame(p,18);
await home.locator('#shiftLab').waitFor();
const text=await home.locator('#shiftLab').innerText();
console.log('DASH',text.slice(0,320));
assert(!text.includes('موعد آینده')&&text.includes('بازدید امروز'));
await home.locator('#shiftLab button').filter({hasText:'ثبت کد'}).first().click();
await frame(p,6).locator('#pdList .sheet305').first().waitFor();
await show(p,0);await home.locator('#shiftLab button').filter({hasText:'توقف باز'}).first().click();
await frame(p,8).locator('#fSheet.on').waitFor();
await show(p,0);await home.locator('#shiftReport summary').click();await home.locator('#shiftReport button').filter({hasText:'بررسی صدا'}).click();
await frame(p,1).getByText('ویرایش کار',{exact:true}).first().waitFor({state:'attached'});
await show(p,0);await home.locator('#shiftLab button').filter({hasText:'بازدید امروز'}).first().click();
await vis.locator('#list article').first().waitFor();
console.log('passed real routes');
await show(p,6);
console.log('role',await p.evaluate(()=>[typeof ntWs,window.ntWs?.cur]));
await p.evaluate(()=>{window.ntWs={cur:'wh'};frames[6].contentWindow.anFlowDraw()});
await frame(p,6).locator('#qkCard').waitFor();
assert.equal(await frame(p,6).locator('#voucher [data-issue]').count(),1);
await show(p,12);
assert.equal(await p.evaluate(()=>frames[12].contentWindow.labETS().rows.length),1);
await p.evaluate(()=>{
 const r=ntReport.collect(labDay,labDay), sheets=ntReport.sheets(r,labDay,labDay,{stops:true}),wb=ntReport.workbook(sheets);
 const again=XLSX.read(XLSX.write(wb,{type:'array',bookType:'xlsx'}),{type:'array'});
 if(!again.SheetNames.length||r.stops.length!==2)throw Error('report')
});
console.log('passed warehouse, quick form, ETS, workbook');
const a=await make(editor,1280),b=await make(reader,390),c=await make(editor,1200);
for(const page of [a,b,c])await show(page,18);
const v=frame(a,18),read=frame(b,18),other=frame(c,18);
await v.locator('#vendor').fill('نمونه');await v.locator('#vehicle').fill('SAMPLE');
await a.context().setOffline(true);await v.locator('#add').click();
await v.locator('#list article').waitFor();
await a.context().setOffline(false);
await v.getByText(/دریافت از سرویس/).waitFor();
for(const view of [read,other]){await view.locator('#refresh').click();await view.locator('#list article').waitFor()}
assert(await read.locator('#add').isDisabled());
async function enter(view,value){await view.locator('[name=state]').selectOption(value);await view.locator('#list form button').click()}
await c.context().setOffline(true);await enter(other,'عدم حضور');
await enter(v,'عدم همکاری');await v.locator('#list').getByText(/عدم همکاری/).first().waitFor({state:'attached'});
await a.waitForTimeout(300);await c.context().setOffline(false);
await other.locator('#conflict button').first().click();
await other.locator('#vehicle').fill('SECOND');await other.locator('#vendor').fill('نمونه');await other.locator('#add').click();
await c.waitForTimeout(300);await read.locator('#refresh').click();await read.locator('#list article').nth(1).waitFor();
assert((await read.locator('#list').innerText()).includes('عدم همکاری'));
console.log('passed offline, retained history, conflict review and progress')
}finally{await browser.close()}
})()