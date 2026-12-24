const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const browser=await chromium.launch();
try{
const [editor,reader]=fs.readFileSync('roles','utf8').trim().split('\n').map(l=>l.split(' ')[1]);
const make=async(url,width)=>{
 const ctx=await browser.newContext({viewport:{width,height:860},locale:'fa-IR',serviceWorkers:'block'});
 await ctx.route('**/*',r=>/^(file:|http:\/\/127\.0\.0\.1:18762\/)/.test(r.request().url())?r.continue():r.abort());
 const p=await ctx.newPage();p.setDefaultTimeout(4500);p.setDefaultNavigationTimeout(20000);p.on('pageerror',e=>console.log('FAIL',e.message.slice(0,100),e.stack?.split('\n')[1]?.slice(0,120)));p.on('dialog',d=>{console.log('dialog',d.type());return d.type()==='beforeunload'?d.accept():d.dismiss()});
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
await show(p,0);
assert(!/نوبت نامی|خلاصه آخر شیفت|گزارش پایان شیفت|نمودارها/.test(await home.locator('body').innerText()));
assert.equal(await home.locator('#shiftReport').count(),0);
assert.equal(await home.locator('#kpis').isVisible(),false);
const row=(kind,id)=>home.locator('#shiftLab [data-source="'+kind+'"][data-ref="'+id+'"]');
assert.equal(await row('stop','S1').count(),1);
await row('stop','S1').click();
await frame(p,8).locator('#fSheet.on').waitFor();
assert.equal(await frame(p,8).locator('#fFrom').inputValue(),'07:10');
assert(await frame(p,8).locator('#fOpen').isChecked());
console.log('passed open fault direct record');
await show(p,0);
assert.equal(await row('stop','S2').count(),0);
console.log('passed closed stop excluded');
assert.equal(await home.locator('#checkStatus [data-ref="V1"]').count(),1);
assert((await row('service','V1').innerText()).includes('عقب‌افتاده'));
await row('service','V1').click();
await frame(p,2).locator('.sr[data-id="V1"]:focus').waitFor();
console.log('passed overdue service direct record');
await show(p,0);
assert.equal(await row('service','V2').count(),0);
console.log('passed future service excluded');
await row('issue','X1').click();
await frame(p,3).locator('.slip:focus').waitFor();
await show(p,0);
await home.locator('body').evaluate(body=>{
 const w=body.ownerDocument.defaultView,ls=w.localStorage,day=w.parent.labDay;
 const keys=['nt_prog_v1','nt_staff_v1','nt_today_todo_v1','nt_anbar_out_v1','nt_svc_v1','nt_tavaqof_v1','nt_moshkel_v1'];
 const saved=keys.map(k=>ls.getItem(k)),visits=w.parent.labVisits;
 try{
  keys.forEach(k=>ls.removeItem(k));w.parent.labVisits=[];
  ls.setItem('nt_tavaqof_v1',JSON.stringify({[day+'|صبح']:{stops:[{id:'ONLY',dev:'تست الف',from:'07:00',cause:'خرابی موتور'}]}}));
  w.refreshLab();
  const mine=body.querySelector('#shiftLab article'),review=body.querySelector('#checkStatus');
  if(mine.querySelector('button')||mine.querySelector('p')?.textContent!=='در حال حاضر کاری در نوبت شما نیست.'||!review?.querySelector('[data-ref="ONLY"]')||!review.textContent.includes('مسئول نامشخص'))throw Error('review only '+body.querySelector('#shiftLab').innerText);
 }finally{keys.forEach((k,j)=>saved[j]===null?ls.removeItem(k):ls.setItem(k,saved[j]));w.parent.labVisits=visits;w.refreshLab()}
});
console.log('passed unassigned stop only');
await home.locator('body').evaluate(body=>{
 const w=body.ownerDocument.defaultView,ls=w.localStorage;
 const keys=['nt_tavaqof_v1','nt_svc_v1','nt_daftar_v1','nt_moshkel_v1'];
 const saved=keys.map(k=>ls.getItem(k)),day=w.parent.labDay;
 try{
  const stop={id:'SX',dev:'تست الف',from:'07:00',cause:'خرابی موتور'};
  ls.setItem(keys[0],JSON.stringify({[day+'|صبح']:{stops:[{...stop,cause:'انتظار بارگیری'},{...stop,id:'SY',labOwner:'wh'},{...stop,id:'SZ',by:'نمونه'}]}}));
  ls.setItem(keys[1],JSON.stringify([{id:'now',dev:'تست الف',name:'سرویس آزمایشی',last:0,every:100,labOwner:'net'},{id:'soon',dev:'تست الف',name:'سرویس آزمایشی',last:0,every:101},{id:'done',dev:'تست الف',name:'سرویس آزمایشی',last:100,every:100,ld:day},{id:'other',dev:'تست الف',name:'سرویس آزمایشی',last:0,every:99,labOwner:'wh'}]));
  ls.setItem(keys[2],JSON.stringify([{dev:'تست الف',val:100,date:day}]));
  ls.setItem(keys[3],JSON.stringify({rows:[{dev:'تست ب',sev:'بالا',state:'بسته'},{dev:'تست الف',sev:'پایین',state:'باز'}]}));
  w.refreshLab();
  const ids=[...body.querySelectorAll('#shiftLab [data-source]')].map(b=>b.dataset.ref).sort().join(',');
  if(ids!=='SZ,now'||!body.querySelector('#checkStatus [data-ref="SZ"]'))throw Error('wrong scope '+ids);
 }finally{keys.forEach((k,i)=>saved[i]===null?ls.removeItem(k):ls.setItem(k,saved[i]));w.refreshLab()}
});
console.log('passed issue link, unknown author, due today, near, completed, other owner and idle');
const day=frame(p,1);
await home.locator('#shiftLab button').filter({hasText:'بررسی صدا'}).click();
await day.getByText('ویرایش کار',{exact:true}).first().waitFor({state:'attached'});
assert.equal(await day.locator('#shiftSummary').count(),1);
await day.locator('#shiftSummary').evaluate(b=>b.click());
const summary=day.locator('dialog[open] textarea');
await summary.waitFor();const val=await summary.inputValue();
assert(val.includes('بررسی صدا')&&val.includes('توقف‌های باز')&&!val.includes('خرابی برق'));
await day.locator('dialog[open] button').last().click();
await show(p,9);await show(p,11);
assert(await frame(p,11).locator('#kpis, #flCard, #atCard').count()>0);
await show(p,0);
await home.locator('#shiftLab button').filter({hasText:'بازدید امروز'}).first().click();
await vis.locator('#list article').first().waitFor();
console.log('passed single native summary, Today actions and real routes');
await vis.locator('body').evaluate(async b=>{
const w=b.ownerDocument.defaultView;
for(let j=0;j<5;j++){
 const plan=w.document.querySelector('#unit');plan.value=j;plan.dispatchEvent(new Event('change'));
 const paper=w.document.querySelector('#paper'),headers=[...paper.querySelectorAll('th')].map(e=>e.textContent);
 const expected=[6,7,3,2,1][j];
 if(headers.length!==9||paper.querySelectorAll('tbody tr').length!==expected)throw Error('paper');
 const buf=await w.workbook(j,[{i:j,v:'',p:'',events:[],when:w.localDay()}]);
 const book=new w.ExcelJS.Workbook();await book.xlsx.load(buf);
 const sheet=book.worksheets[0];
 if(sheet.rowCount!==expected+2||sheet.pageSetup.orientation!=='landscape'||!headers.every((v,k)=>sheet.getCell(2,k+2).text===v))throw Error('xlsx mismatch');
 const grid=w.previewGrid(sheet);if(grid.querySelectorAll('tr').length!==expected+2)throw Error('grid');
}
});
console.log('passed 5 empty print and spreadsheet structures');
const vf=await (await p.locator('#stage iframe').nth(18).elementHandle()).contentFrame();
const proof=await browser.newPage();
for(let j=0;j<5;j++){
 const sample=await vf.evaluate(async j=>{
  openPlan(j,'1405/09/01');
  const before=group;
  try{
   const base=n=>plan([],j,s,'نمونه '+n,'آزمایشی')[0];
   const absent=record(base(2),'1405/09/02','عدم حضور','حضور نداشت','');
   const fault=record(base(3),'1405/09/03','نقص','بررسی دوباره اتصالات و رفع نشتی پیش از تأیید واحد نت لازم است. '.repeat(3),'1405/09/06');
   const retry=record(fault,'1405/09/05','نقص','نشتی باقی است','1405/09/07');
   const ok=record(record(base(4),'1405/09/02','نقص','نقص چراغ','1405/09/07'),'1405/09/08','تأیید','رفع شد','');
   group=[base(1),absent,retry,ok];buildPaper();
   const paper=document.querySelector('#paper'),buf=await workbook(j,group),book=new ExcelJS.Workbook();await book.xlsx.load(buf);
   const sh=book.worksheets[0];
   for(let n=0;n<4;n++){
    const vals=Array.from(paper.querySelectorAll('tbody tr')[n].cells,c=>c.textContent);
    if(vals.some((v,k)=>v!==sh.getCell(n+3,k+2).text)||vals[0]!==['','1405/09/02','1405/09/03','1405/09/02'][n]||vals[6]!==(n===3?'1405/09/08':'')||(!n&&(vals[1]||vals[2]))||(n===1&&!vals[5].includes('عدم حضور'))||(n===2&&!vals[5].includes('1405/09/05')))throw Error('date mismatch '+vals);
   }
   return {html:'<!doctype html><html dir="rtl" lang="fa"><style>'+Array.from(document.querySelectorAll('style'),x=>x.textContent).join('\n')+'</style><body>'+paper.outerHTML+'</body></html>',data:Array.from(new Uint8Array(buf))};
  }finally{group=before;buildPaper()}
 },j);
 fs.writeFileSync('grid'+j+'.xlsx',Buffer.from(sample.data));
 await proof.setContent(sample.html);await proof.pdf({path:'paper'+j+'.pdf',preferCSSPageSize:true});
}
await proof.close();console.log('passed five paper and XLSX attempts, pending, recheck, final approval');
await show(p,6);
console.log('role',await p.evaluate(()=>[typeof ntWs,window.ntWs?.cur]));
await p.evaluate(()=>{window.ntWs={cur:'wh'};frames[6].contentWindow.anFlowDraw()});
await frame(p,6).locator('#qkCard').waitFor();
assert.equal(await frame(p,6).locator('#voucher [data-issue]').count(),1);
await frame(p,6).locator('#qItem').evaluate(e=>{e.value='TEST DRAFT';e.dispatchEvent(new Event('input',{bubbles:true}))});
await p.reload();await p.waitForTimeout(600);await show(p,6);await p.evaluate(()=>{window.ntWs={cur:'wh'};frames[6].contentWindow.anFlowDraw()});
assert.equal(await frame(p,6).locator('#qItem').inputValue(),'TEST DRAFT');
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('nt_anbar_out_v1')).rows.length),3);
console.log('passed quick draft reload');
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
assert(await read.locator('#add').isDisabled());assert.equal(await frame(b,0).locator('#shiftLab button').filter({hasText:'SAMPLE'}).count(),0);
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