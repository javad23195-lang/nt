// انبار: ثبت مصرف سریع (انباردار)، منتظر سندپرداز (شماره سند، برگرداندن)، ثبت‌های من، خروجی اکسل، بارگذاری موجودی، «امروز». همه نام‌ها ساختگی است.
const {chromium}=require('playwright'); const http=require('http'), fs=require('fs'), path=require('path');
const HTML=fs.readFileSync(path.join(__dirname,'..','out.html'));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const J=dt=>{ const p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(dt); const g=t=>p.find(x=>x.type===t).value; return `${g('year')}/${g('month')}/${g('day')}`; };
const ago=n=>J(new Date(Date.now()-n*864e5));
(async()=>{
  const web=http.createServer((q,r)=>{ r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}); r.end(HTML); }); await new Promise(r=>web.listen(0,r));
  const br=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  const c=await br.newContext({locale:'fa-IR',viewport:{width:412,height:900}});
  await c.addInitScript(()=>{ if(!localStorage.getItem('__s')){ localStorage.setItem('__s','1'); localStorage.setItem('ntsync_cfg_v1',JSON.stringify({mode:'w'}));
    localStorage.setItem('nt_stock_v1',JSON.stringify({at:'1405/08/01',items:{'112045':{n:'روغن هیدرولیک 68',q:400,u:'لیتر'},'115002':{n:'گریس نسوز',q:30,u:'کیلوگرم'}}}));
    localStorage.setItem('nt_anbar_out_v1',JSON.stringify({row:720,rows:[{date:'1405/08/01',y:1405,m:8,d:1,dev:'لودر ZL50',item:'کالای قدیمی',qty:1,why:'مورد نیاز لودر ZL50',cond:'',doc:'1900'}]})); } });
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>{ if(!/Unexpected token '<'/.test(String(e))) errs.push(String(e)); });
  await p.goto(`http://localhost:${web.address().port}/nt/s.html`); await p.waitForFunction(()=>window.ntSync&&window.ntQr,null,{timeout:15000});
  await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'}); await p.evaluate(()=>{ window.ntLocked=false; document.body.classList.remove('ntlocked','ntpin'); try{ ntBoot(); }catch(e){} }); await sleep(800);
  await p.evaluate(()=>ntWs.toggle());
  await p.click("#ntWs [data-ws=wh]"); await sleep(800);
  ok(await p.evaluate(()=>ntWs.cur==="wh" && tabs.filter(t=>!t.hidden).length===2),"independent warehouse");
  const go=async t=>{ await p.evaluate(t=>show(DOCS.findIndex(d=>d.name===t)),t); await sleep(1500); return await (await p.$$('iframe'))[await p.evaluate(t=>DOCS.findIndex(d=>d.name===t),t)].contentFrame(); };
  const OUT=()=>p.evaluate(()=>JSON.parse(localStorage.nt_anbar_out_v1).rows);
  let f=await go('انبار');

  console.log('۱) ثبت مصرف سریع');
  ok(await f.locator('#qkCard').isVisible() && await f.locator('#pdCard').isHidden(),'keeper view');
  let R=await OUT(); ok(R.length===1 && /^a/.test(R[0].id||''),'ردیف قدیمی شناسه گرفت (از متن خودش)');
  await f.click('#qDevs [data-dv="بیل مکانیکی کوماتسو PC290"]');
  await f.fill('#qItem','هیدرولیک ۶۸'); await sleep(100);
  ok(/کد ۱۱۲۰۴۵/.test(await f.evaluate(()=>document.getElementById('qSug').innerText)) && /۴۰۰ لیتر/.test(await f.evaluate(()=>document.getElementById('qSug').innerText)),'پیشنهاد از موجودی سندپرداز: کد و موجودی');
  await f.click('#qSug button[data-i="0"]'); await f.fill('#qQty','20');
  await f.click('#qGo'); await sleep(300);
  R=await OUT(); let q=R.find(r=>r.src==='q');
  ok(q && q.item==='روغن هیدرولیک 68' && q.code==='112045' && q.qty===20 && q.dev==='بیل مکانیکی کوماتسو PC290' && q.u==='لیتر' && q.id && !q.svc && !q.doc,'ردیف ثبت شد (کالا، کد، مقدار، دستگاه، شناسه)');
  ok(/ثبت شد/.test(await f.evaluate(()=>document.getElementById('qMsg').textContent)) && await f.evaluate(()=>document.getElementById('qItem').value===''),'پیام و پاک شدن فرم برای قلم بعدی');
  p.setDefaultTimeout(4000);
  const edit='.mn[data-id="'+q.id+'"] [data-ed]';
  await f.click(edit);
  ok(await f.inputValue('#qQty')==='20','open pending');
  await f.click('#qCancel');
  await f.fill('#qItem','قلم آزمایشی'); await f.fill('#qQty','4'); await f.click('#addLine');
  await f.fill('#qItem','قلم بعدی');
  const draft=()=>p.evaluate(()=>localStorage[Object.keys(localStorage).find(k=>k.startsWith('wh305-draft:'))]);
  const before=await draft();
  await f.click(edit);
  ok(await f.inputValue('#qQty')==='20','open with draft');

  if(!fails){
    await f.fill('#qQty','12'); await f.click('#qGo');
    const rows=await OUT();
    ok(rows.length===2 && rows.some(x=>x.id===q.id&&x.qty===12&&x.batch===q.batch&&!x.doc),'same pending row');
    ok(before&&before===await draft()&&await f.inputValue('#qItem')==='قلم بعدی'&&(await f.textContent('#staged')).includes('قلم آزمایشی'),'restore draft');
    await f.click(edit); await f.click('#qCancel');
    ok(before===await draft()&&await f.inputValue('#qItem')==='قلم بعدی','cancel preserves draft');
    await p.reload(); await p.waitForFunction(()=>window.ntSync&&window.ntQr);
    await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'});
    await p.evaluate(()=>{window.ntLocked=false;document.body.classList.remove('ntlocked','ntpin');ntBoot()});
    await sleep(800);await p.evaluate(()=>ntWs.set('wh'));f=await go('انبار');
    ok(await f.inputValue('#qItem')==='قلم بعدی'&&before===await draft(),'draft survives reload');
    await f.click(edit);
    ok(await f.inputValue('#qQty')==='12','edited quantity survives reload');
    ok(!errs.length,errs.join(' ')||'no page errors');
  }
  await br.close(); web.close(); process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
