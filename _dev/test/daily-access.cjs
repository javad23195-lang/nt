const assert=require('node:assert/strict'),{suite,A,B,date,task}=require('./day-browser.cjs');
const remote=task(1,{prog:'پنهان',secret:'hidden',caseRef:'restricted'});
const day={sup:'نمونه',custom:333,tasks:[remote,task(0)],faults:[{id:'f',dev:B,fdesc:'پنهان'}],parts:[{id:'p',dev:B,name:'پنهان'}]};
const db={[date]:day,'1405/09/19':{tasks:[remote]}};
suite(async open=>{
 const {p,el,load,read,shot,daily,context}=await open(db,'limited');
 assert.equal(await p.evaluate(b=>ntDept.mine(b),B),false);
 const text=await el('#list').innerText();
 await shot(process.env.HTML?'scope-before':'scope-after');
 if(process.env.HTML){assert.match(text,/پنهان/);console.log('BASELINE reproduced hidden task on 2923c955');return}
 assert.doesNotMatch(text,/پنهان/);assert.match(text,/ترمز/);
 assert.equal(await daily('cur().tasks.length'),1);
 assert.equal(await daily('daysWithTasks().length'),1);
 assert.equal(await daily('cur().parts.length+cur().faults.length'),0);
 assert.doesNotMatch(await daily('sheetHTML()+shiftText()'),/پنهان/);
 await el('#bToReport').click();
 await p.waitForFunction(async()=> (await navigator.clipboard.readText()).includes('ترمز'));
 const clip=await p.evaluate(()=>navigator.clipboard.readText());assert.doesNotMatch(clip,/پنهان/);
 assert.equal(clip.split('\n').length,1);
 await daily("beginEdit('t0');cProg.set('اصلاح مجاز');$('bAdd').click()");
 const result=(await read())[date];assert.equal(result.tasks[1].prog,'اصلاح مجاز');
 assert.deepEqual(result.tasks[1].custom,day.tasks[1].custom);assert.equal(result.tasks[1].caseRef,'a');
 assert.deepEqual(result.tasks[0],remote);assert.deepEqual(result.parts,day.parts);assert.deepEqual(result.faults,day.faults);assert.equal(result.custom,333);
 await load();assert.doesNotMatch(await el('#list').innerText(),/پنهان/);
 await daily("pGo('1405/09/22');$('bCopyPrev').click()");
 const copy=(await read())['1405/09/22'].tasks;assert.equal(copy.length,1);assert.equal(copy[0].dev,A);
 await daily("beginEdit(cur().tasks[0].id);cDev.set('لودر الف');$('bAdd').click()");
 assert.deepEqual((await read())['1405/09/22'].tasks,copy);
 await daily("cDev.set('خودروی پشتیبانی نمونه');cProg.set('ممنوع')");
 await p.evaluate(()=>ntSync.cfg.acl['برنامه روزانه']='r');
 await daily("$('bAdd').click()");assert.deepEqual((await read())['1405/09/22'].tasks,copy);
 await load();
 await daily("pGo('1405/09/21');pOpen='t0';render();document.querySelector('.dl').click();document.querySelector('.dl').click()");
 const left=(await read())[date];assert.deepEqual(left.tasks,[remote]);assert.deepEqual(left.parts,day.parts);
 await el('#dqOpen').click();await el('#dqDate').fill(date);
 await el('#dqText').fill([A,B].map(x=>x+' | آزمایشی | انجام شده | 0:45 | 2 | بازدید | PM').join('\n'));
 await el('#dqPaste').click();
 assert.match(await el('#dqBody').innerText(),/دستگاه نامعتبر/);
 await el('#dqCommit').click();await el('#dqLocal').filter({hasText:'محلی'}).waitFor();
 const saved=(await read())[date];assert.equal(saved.tasks.length,2);
 assert.deepEqual(saved.tasks[0],remote);assert.equal(saved.tasks[1].dev,A);
 await el('#dqClose').click();
 console.log('PASS limited quick partial, allowed device only, hidden record intact');
 await p.evaluate(()=>ntSync.cfg.sees=['لودر الف']);
 await el('#accessChanged').waitFor();assert.deepEqual((await read())[date],saved);
 console.log('PASS scoped delete, device permission change, reloaded projection');
 await context.close();
 console.log('PASS limited list, date history, parts, faults, clipboard, A5 content, case, edit, copy, refresh, revoked write and hidden fields');
 for(const role of ['read','full']){
   const x=await open(db,role);
   assert.equal(await x.daily('cur().tasks.length'),role==='read'?1:2);
   if(role==='read'){
     assert.equal(await x.el('#pNew').isDisabled(),true);
     await x.daily("$('bCopyPrev').click()");assert.deepEqual(await x.read(),db);
   }else{
     await x.daily("beginEdit('t1');cProg.set('مجاز');$('bAdd').click()");
     assert.equal((await x.read())[date].tasks[0].prog,'مجاز');
   }
   await x.context.close();console.log('PASS',role)
 }
}).catch(e=>{console.error(e);process.exitCode=1})
