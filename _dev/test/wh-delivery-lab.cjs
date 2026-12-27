// انتقال اطلاعات به مخزن خصوصی
const {chromium}=require('playwright'); const http=require('http'), fs=require('fs');
const {make}=require('./fakegh.js');
const HTML=fs.readFileSync(require('path').join(__dirname,'..','out.html'));
const baseline=process.env.NT_BASELINE?fs.readFileSync(process.env.NT_BASELINE):null;
let serving=baseline||HTML;
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* تاریخ امروز (شمسی) — فرم انبار ردیف‌های همان روز را نشان می‌دهد */
const JT=(()=>{ const p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()); const g=t=>p.find(x=>x.type===t).value; return {s:`${g('year')}/${g('month')}/${g('day')}`,y:+g('year'),m:+g('month'),d:+g('day')}; })();
(async()=>{
  const {S,srv}=make(); await new Promise(r=>srv.listen(0,r)); const P2=srv.address().port;
  const cached=process.env.CACHED==='1';
  const web=http.createServer((q,r)=>{
    if(q.url==='/nt/sw.js'){r.writeHead(200,{'Content-Type':'application/javascript'});r.end(fs.readFileSync('sw.js'));return}
    if(!q.url.includes('.html')){r.writeHead(404);r.end();return}
    r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}); r.end(serving); }); await new Promise(r=>web.listen(0,r)); const P1=web.address().port;
  const raw=http.createServer((q,r)=>{ const f=S.file(); if(!f){ r.writeHead(404,{'Access-Control-Allow-Origin':'*'}); r.end(); return; }
    r.writeHead(200,{'Access-Control-Allow-Origin':'*','Content-Type':'text/plain; charset=utf-8'}); r.end(f); }); await new Promise(r=>raw.listen(0,r)); const P3=raw.address().port;
  const URL1=`http://localhost:${P1}/nt/${encodeURIComponent("سامانه-نت.html")}`;
  const br=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  const TT={deb:300,gap:500,maxWait:2000,tick:200,poll:1500,pollW:800,busy:1500,maxDefer:8000,refocus:0,retry:1000,squash:30,seen:4000,seenMin:300};
  async function ctx(seed,vp,T,url){
    const c=await br.newContext({viewport:vp||{width:1100,height:800},locale:'fa-IR'});
    await c.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
    await c.addInitScript(([api,rawu,T,seed])=>{
      window.notices=[];
      window.Notification=class{
        static permission='granted';static async requestPermission(){return 'granted'}
        constructor(title,opt){this.title=title;this.tag=opt.tag;window.notices.push(this)}close(){}
      };
      window.NTSYNC_TEST={api,raw:rawu,T,private:!!(seed&&seed.__private)};
      if(seed && !localStorage.getItem('__seed')){ localStorage.setItem('__seed','1'); Object.keys(seed).forEach(k=>localStorage.setItem(k,seed[k])); }
    },[`http://localhost:${P2}`,`http://localhost:${P3}`,Object.assign({},TT,T||{}),seed||null]);
    await c.route('**/*',r=>c.transportDown&&[P2,P3].some(port=>r.request().url().startsWith('http://localhost:'+port+'/'))?r.abort('internetdisconnected'):[P1,P2,P3].some(port=>r.request().url().startsWith('http://localhost:'+port+'/'))?r.continue():r.abort());
    const p=await c.newPage();p.setDefaultTimeout(9000);
    p.dialogs=[]; p.on('dialog',d=>{ p.dialogs.push(d.type()+':'+d.message()); d.accept().catch(()=>{}); });
    p.errs=[];p.on('requestfailed',r=>{p.errs.push([r.method(),r.failure()?.errorText,r.resourceType()]);}); p.on('pageerror',e=>p.errs.push(String(e)));
    await p.goto(url||URL1); await p.waitForFunction(()=>window.ntSync);
    return p;
  }
  const settle=async p=>{ await sleep(1100); await p.waitForFunction(()=>window.ntSync && typeof ntBooted!=='undefined' && ntBooted,null,{timeout:15000}); await sleep(300); };
  const ls=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
  const btn=p=>p.locator('#ntSyBtn').innerText();
  const bar=p=>p.evaluate(()=>{ const b=document.getElementById('ntSyBar'); return b.hidden?'':b.innerText; });
  const dlgText=p=>p.evaluate(()=>{ const d=document.getElementById('ntSyDlg'); return d.hidden?'':d.innerText; });
  const smsg=p=>p.locator('#syMsg').innerText().catch(()=>'');
  const waitFor=async(fn,ms=9000)=>{ const t=Date.now(); while(Date.now()-t<ms){ try{ if(await fn()) return true; }catch(e){} await sleep(100); } return false; };
  const tab=(p,name)=>p.evaluate(n=>{ show(DOCS.findIndex(d=>d.name===n)); },name);
  const visTabs=p=>p.evaluate(()=>tabs.map((t,i)=>t.hidden?null:DOCS[i].name).filter(Boolean).join(','));
  const fr=p=>p.frameLocator('iframe.on');
  async function addNote(p,text){ await tab(p,'امروز'); await fr(p).locator('#tIn').fill(text); await fr(p).locator('#tAdd').click(); }
  async function addReading(p,dev,val){ await tab(p,'دفترچه قرائت'); const card=fr(p).locator('.dev',{hasText:dev}); await card.locator('input.rv').fill(String(val)); await card.locator('button.sv').click(); }
  async function addStop(p,i,note){ await tab(p,'توقف شیفت'); const f=fr(p); await f.locator('#bNew').click(); await f.locator('#fPick button').nth(i).click();
    await f.locator('#fFrom').fill('08:1'+i); await f.locator('#fWhy button').first().click(); if(note) await f.locator('#fNote').fill(note); await f.locator('#fSave').click(); }
  const synced=async p=>{ const s=JSON.parse(await ls(p,'ntsync_state_v1')||'{}'); return s.sha===S.tags['nt-data'] && s.hash===await p.evaluate(()=>ntSync.hashOf(ntSync.outgoing(ntSync.collect(),ntSync.baseGet()||{}))); };
  const has=async(p,k,txt)=>((await ls(p,k))||'').includes(txt);
  const openSetup=async p=>{ await p.waitForFunction(()=>window.ntSync && (window.ntLocked===false || !document.getElementById('ntSyDlg').hidden),null,{timeout:15000});
    if(await p.evaluate(()=>document.getElementById('ntSyDlg').hidden)) await p.click('#ntSyBtn'); if(await p.locator('#syOther').count()) await p.click('#syOther'); await p.waitForSelector('#syTok'); };
  const adminSetup=async(p,pass)=>{ await openSetup(p); await p.fill('#syTok',S.goodToken); await p.fill('#syP1',pass); await p.fill('#syP2',pass); await p.click('#syStartW'); };
  /** مدیر یک کاربر می‌سازد؛ لینک و رمز ۶ رقمی را برمی‌گرداند */
  async function newUser(p,name,sec){
    if(await dlgText(p)==='') await p.click('#ntSyBtn');
    if(await p.locator('#syUsers').count()) await p.click('#syUsers');
    await p.click('#syUNew'); await p.fill('#syUName',name); await p.click('[data-sec="'+sec+'"]');await p.click('#syUSave');
    await p.waitForSelector('#syLink');
    const link=await p.inputValue('#syLink'), pin=(await p.locator('#syPinOut').innerText()).replace(/\D/g,'');
    return {link,pin,code:link.split('#join=')[1]};
  }

  const assert=require('node:assert/strict');
  const log=(msg)=>console.log('CHECK '+msg);
  const check=(v,msg)=>{assert(v,msg);log(msg)};
  const admin=await ctx();await sleep(1300);await adminSetup(admin,'fake-test-1405');await settle(admin);
  const invite=async sec=>{
    const u=await newUser(admin,'demo-'+sec+Math.random().toString(36).slice(2,6),sec);
    const p=await ctx();await sleep(1300);
    if(!await p.locator('#syCode').isVisible())await openSetup(p);
    await p.fill('#syCode',u.code);await p.fill('#syPin',u.pin);await p.click('#syJoin');await settle(p);
    check(await p.evaluate(s=>ntSync.cfg.uid&&ntSync.mySec()===s&&ntSync.canWriteTab('انبار'),sec),'joined '+sec);
    return p;
  };
  const wh=await invite('anbar');
  await admin.reload();await settle(admin);
  const pm=await invite('pm');
  check(await wh.evaluate(()=>ntSync.cfg.uid)!==await pm.evaluate(()=>ntSync.cfg.uid),'distinct sessions');
  const review=!!process.env.REVIEW;
  let backup;
  if(review){
    await admin.reload();await settle(admin);
    backup=await invite('anbar');
    check(await backup.evaluate(()=>ntSync.cfg.uid)!==await wh.evaluate(()=>ntSync.cfg.uid),'separate backup warehouse UID');
    await backup.context().setOffline(true);
  }
  await admin.close();
  async function view(p,reload=false){
    if(reload){await p.reload();await settle(p)}
    await tab(p,'انبار');await sleep(900);
    const f=fr(p);await f.locator('.tab[data-p=out]').evaluate(el=>el.click());return f;
  }
  const rows=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('nt_anbar_out_v1')||'{}').rows||[]);
  const refresh=async p=>sleep(900);
  const expect=async(fn,msg)=>{if(!(await waitFor(fn,25000))){
    for(const p of [wh,pm])console.log('DEBUG',await p.evaluate(()=>[navigator.onLine,ntSync.state(),window.notices.map(n=>n.title),localStorage.getItem('nt_wh_receipts_v1')]),p.errs.slice(-2),await fr(p).locator('#whDelivery').textContent({timeout:500}).catch(()=>'-'));
    throw Error(msg)
  }log(msg)};
  const identity=p=>p.evaluate(()=>[ntSync.cfg.uid,ntSync.mySecs(),ntSync.myRole(),ntSync.myDept(),ntSync.canWriteTab('انبار'),ntSync.cfg.d]);
  const identities=()=>Promise.all([identity(wh),identity(pm)]);
  const prior=await identities();
  const quick=async w=>w.locator('#qkCard').evaluate(el=>Array.from(el.querySelectorAll('button,input,select,textarea'),x=>[x.tagName,x.id,x.type,x.placeholder,x.getAttribute('aria-label'),x.disabled]));
  const candidate=p=>p.evaluate(()=>typeof window.whAlerts?.updateDelivery==='function');
  const activate=async(p,target)=>{
    for(let n=1;n<=2;n++){
      const frame=await view(p,true);
      const current=await candidate(p);
      log('navigation '+n+' active '+(current?'candidate':'main')+' expected '+(target?'candidate':'main'));
      if(current===target)return frame;
    }
    throw Error('version did not activate after cache refresh');
  };
  if(baseline){
    check(!await candidate(wh)&&!await candidate(pm),'both sessions initially on main');
    const old=await view(wh),form=await quick(old);
    check(form.length>5&&await (await view(pm)).locator('#pdCard').isVisible(),'main quick form and code queue');
    if(process.env.LEGACY==='1'){
      const devices=['لودر نمونه','کامیون نمونه','بیل نمونه','تانکر نمونه'];
      const batches=new Set();
      for(const dev of devices){
        const w=fr(wh);
        await w.locator('#qDev').fill(dev);
        for(const item of ['فیلتر نمونه','واشر نمونه']){
          await w.locator('#qItem').fill(item);await w.locator('#qQty').fill('2');
          await w.locator('#addLine').click();
        }
        await w.locator('#qGo').click();
        await expect(async()=> (await rows(pm)).filter(x=>x.dev===dev).length===2,'main received '+dev);
        const lines=(await rows(wh)).filter(x=>x.dev===dev);
        assert.equal(lines.length,2);assert(lines[0].batch&&lines[0].batch===lines[1].batch);
        batches.add(lines[0].batch);
      }
      assert.equal(batches.size,4);
      const code=async(i,v)=>{
        const sheet=fr(pm).locator('.sheet305').filter({hasText:devices[i]});
        await sheet.locator('summary').click();
        await sheet.locator('[data-doc]').fill(v);
        await sheet.locator('[data-ok]').click();
        await expect(async()=> (await rows(wh)).filter(x=>x.dev===devices[i]&&x.doc===v).length===2,'warehouse imported '+v);
      };
      for(let i=1;i<=3;i++)await code(i,'000'+i);
      const picks=v=>fr(wh).locator('[data-issue][value="'+v+'"]');
      // Submit each baseline voucher separately. Keep the checkbox clicks and submit
      // in one UI turn so an unrelated sync redraw cannot reset the selection.
      for(const [doc,n] of [['0003',2],['0002',1]]){
        await expect(async()=>await picks(doc).count()===2,'two available for '+doc);
        await fr(wh).locator('#voucher').evaluate((box,{doc,n})=>{
          const inputs=[...box.querySelectorAll('[data-issue]')].filter(el=>el.value===doc);
          if(inputs.length!==2)throw Error('wrong voucher size');
          for(const input of inputs.slice(0,n))input.click();
          if(box.querySelectorAll(':checked').length!==n)throw Error('selection lost');
          box.querySelector('[data-issued]').click();
        },{doc,n});
        const issued=a=>a.filter(r=>r.voucherDoc===doc).length;
        log('main local count '+doc+' '+issued(await rows(wh)));
        await expect(async()=>issued(await rows(pm))===n,'main voucher synced '+doc);
      }
      await expect(async()=> (await rows(pm)).filter(x=>x.voucherDoc).length===3,'main partial and completed synced');
      const snapshot=async p=>(await rows(p)).map(x=>[x.id,x.batch,x.dev,x.item,x.qty,x.date,x.doc||'',x.voucherDoc||'',x.docAt,x.docBy,x.voucherAt,x.voucherBy,x.back||null]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])));
      const original=await snapshot(wh);
      assert.equal(original.length,8);assert.equal(new Set(original.map(r=>r[0])).size,8);
      for(const [i,dev] of devices.entries()){
        const pair=original.filter(r=>r[2]===dev);assert.equal(pair.length,2);
        assert(pair.every(r=>r[6]===(i?'000'+i:'')));
        assert.equal(pair.filter(r=>r[7]).length,[0,0,1,2][i]);
      }
      const verify=async stage=>{
        assert.deepEqual(await identities(),prior);
        for(const p of [wh,pm])assert.deepEqual(await snapshot(p),original);
        assert.deepEqual(await quick(fr(wh)),form);
        assert.equal(await fr(pm).locator('.sheet305').count(),1);
        assert.equal(await fr(pm).locator('.sheet305 [data-include]').count(),2);
        assert.equal(await picks('0001').count(),2);assert.equal(await picks('0002').count(),1);
        assert.equal(await fr(wh).locator('[data-issue]').count(),3);
        assert.equal(await fr(wh).locator('#mnList .mn').count(),8);
        log(stage+' exact 8 IDs, 4 batches, codes, owners, queues and partial preserved');
      };
      await verify('main');
      const history=async()=>Promise.all([wh,pm].map(p=>p.evaluate(()=>whAlerts.settings(ntSync.mySec()==='pm'?'net':'wh').history.map(e=>e.id))));
      for(const p of [wh,pm])await p.evaluate(async()=>{await whAlerts.toggle();notices.length=0});
      const seen=await history();
      const quiet=async()=>{
        for(const p of [wh,pm])await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
        await sleep(900);
        assert.deepEqual(await history(),seen);
        for(const p of [wh,pm])assert.equal(await p.evaluate(()=>notices.length),0);
        log('no repeat notification for legacy queue');
      };
      serving=HTML;await Promise.all([activate(wh,true),activate(pm,true)]);
      await verify('upgraded');await quiet();
      const tracking=async()=>fr(pm).locator('#ntFollow').textContent();
      const unconfirmed=async()=> (await tracking()).includes('برگه قدیمی')&&!(await tracking()).includes('منتظر حواله');
      await expect(unconfirmed,'legacy rows do not imply confirmed delivery');
      for(const p of [wh,pm])assert.equal(await fr(p).locator('#whDelivery').count(),0);
      serving=baseline;await Promise.all([activate(wh,false),activate(pm,false)]);
      await verify('rollback while three batches still open');await quiet();
      serving=HTML;await activate(pm,true);
      check(!await candidate(wh),'warehouse still on old client');
      await verify('mixed clients');
      await code(0,'0004');
      const delivery=()=>fr(pm).locator('#whDelivery').innerText({timeout:1500});
      await expect(async()=> (await delivery()).includes('در انتظار تأیید دریافت')&&!(await tracking()).includes('منتظر حواله'),'old recipient cannot acknowledge');
      await view(wh,true);
      // The old client has now refreshed to the new bundle in cache. Verify actual active version.
      if(!await candidate(wh))await activate(wh,true);
      await expect(async()=> (await delivery()).includes('به دستگاه طرف مقابل رسید')&&(await tracking()).includes('منتظر حواله'),'receipt only after upgraded recipient imports code');
      for(const p of [wh,pm]){
        const final=await snapshot(p);
        assert.deepEqual(final.map(r=>r.slice(0,6)),original.map(r=>r.slice(0,6)));
        assert.deepEqual(final.filter(r=>r[2]!==devices[0]),original.filter(r=>r[2]!==devices[0]));
      }
      check(await picks('0004').count()===2,'one pending pair after re-upgrade');
      await br.close();process.exit(0);
    }
    serving=HTML;
    const [updated]=await Promise.all([activate(wh,true),activate(pm,true)]);
    assert.deepEqual(await identities(),prior);
    assert.deepEqual(await quick(updated),form);
    log('main to candidate: same accounts, sections, permissions and quick controls without rejoin');
  }
  const reloadMode=process.env.PARTIAL==='1'||cached;
  if(cached)for(const p of [wh,pm]){
    await p.evaluate(async()=>{await navigator.serviceWorker.register('/nt/sw.js');await navigator.serviceWorker.ready});
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:9000});
  }
  const connection=async (p,down)=>{
    if(reloadMode&&!cached)p.context().transportDown=down;
    else await p.context().setOffline(down);
  };
  log(cached?'offline cached shell via repository sw.js':reloadMode?'transport outage with app reload':'browser offline with automatic reconnect');
  const offlineReload=async p=>{
    // The local shell remains reachable, while both sync routes are blocked.
    if(!reloadMode)return fr(p);
    const response=await p.reload();if(cached)check(response.fromServiceWorker(),'offline reload from actual service worker');await settle(p);
    const f=await view(p);await status(p,offline);return f;
  };
  const count=p=>p.evaluate(()=>whAlerts.settings(ntSync.mySec()==='pm'?'net':'wh').history.filter(x=>['منتظر ثبت در سندپرداز','آماده صدور حواله'].includes(x.title)).length);
  const status=(p,txt)=>expect(async()=>await fr(p).locator('#whDelivery').filter({hasText:txt}).isVisible(),txt);
  const arrival='به دستگاه طرف مقابل رسید',offline='روی این دستگاه ذخیره شد؛ هنوز به طرف مقابل نرسیده',pending='در انتظار تأیید دریافت';
  for(const p of [wh,pm])await p.evaluate(async()=>{await whAlerts.toggle();notices.length=0});
  const clickNotice=async p=>{await p.evaluate(()=>notices[0].onclick())};
  const until=async(p,pred,name)=>{for(let n=0;n<25;n++){await refresh(p);if(pred(await rows(p)))return log(name)}throw Error(name)};
  let w=await view(wh),j=await view(pm);
  check(await w.locator('#qkCard').isVisible()&&await j.locator('#pdCard').isVisible(),'separate views');
  await w.locator('#qDev').fill('دستگاه نمونه');
  if(review)await wh.evaluate(()=>localStorage.setItem('nt_stock_v1',JSON.stringify({at:'demo',items:{'001':{n:'قطعه الف',u:'L',q:15},'002':{n:'قطعه ب',u:'kg',q:20}}})));
  for(const name of ['قطعه الف','قطعه ب']){
    await w.locator('#qItem').fill(name);if(review)await w.locator('#qSug button').first().click();await w.locator('#qQty').fill('2');await w.locator('#addLine').click();
  }
  await connection(wh,true);
  await w.locator('#qGo').click();await sleep(1400);
  const first=await rows(wh), ids=a=>a.map(x=>x.id).sort().join('/');
  check(first.length===2&&first[0].batch&&first[0].batch===first[1].batch&&first[0].id!==first[1].id,'offline one batch two items');
  const same=a=>a.length===2&&ids(a)===ids(first)&&a.every(x=>x.batch===first[0].batch&&+x.qty===2);
  await refresh(pm);check(!(await rows(pm)).length,'no remote rows offline');
  await status(wh,offline);
  w=await offlineReload(wh);if(reloadMode)check(same(await rows(wh)),'saved batch survives sync outage and shell reload');
  await connection(pm,true);
  await connection(wh,false);
  await status(wh,pending);
  check(!await count(wh)&&!await count(pm),'no premature alert or receipt');
  await connection(pm,false);
  await until(pm,same,'same two items received');
  await status(wh,arrival);
  await expect(async()=>await count(pm)===1,'notification to PM only');
  check(!await count(wh),'sender not notified');
  await tab(pm,'امروز');await clickNotice(pm);
  await expect(async()=>await fr(pm).locator('.sheet305[open] [data-doc]').isVisible(),'notice opens correct code sheet');
  j=fr(pm);
  const sheet=j.locator('.sheet305');
  check(await sheet.count()===1&&await sheet.locator('[data-include]').count()===2,'one matching sheet after notice');
  await connection(pm,true);
  await sheet.locator('[data-doc]').fill('۰۰۱۲۳');await sheet.locator('[data-ok]').click();await sleep(1400);
  const coded=a=>same(a)&&a.every(x=>x.doc==='00123');
  check(coded(await rows(pm)),'local code on both items');
  await refresh(wh);check(same(await rows(wh))&&(await rows(wh)).every(x=>!x.doc)&&!await w.locator('[data-issue]').count(),'no early voucher');
  await status(pm,offline);
  j=await offlineReload(pm);if(reloadMode)check(coded(await rows(pm))&&!await j.locator('.sheet305').count(),'saved code survives sync outage and shell reload without re-entry');
  await connection(wh,true);
  await connection(pm,false);
  await status(pm,pending);
  check(!await count(wh),'no code alert until warehouse imports');
  if(review){
    await backup.context().setOffline(false);const bw=await activate(backup,true);
    await until(backup,coded,'backup imports same coded rows');
    await expect(async()=>await bw.locator('[data-issue]').count()===2,'backup sees voucher');
    const data=await backup.evaluate(()=>{whAlerts.updateDelivery();return [whAlerts.settings('wh').count,Object.keys(JSON.parse(localStorage.getItem('nt_wh_receipts_v1')||'{}')).filter(x=>x.startsWith('codeSend:')).length]});
    assert.deepEqual(data,[0,0]);await status(pm,pending);
    log('backup no targeted queue or ACK while sender offline');
    await backup.context().setOffline(true);
    await bw.locator('[data-issued]').click();
    check((await rows(backup)).every(x=>x.voucherDoc==='00123'),'existing backup can confirm locally, isolated');
    await backup.context().close();
  }
  await connection(wh,false);await until(wh,coded,'code received by warehouse');
  await status(pm,arrival);
  await expect(async()=>await count(wh)===1,'warehouse received one notice');
  await fr(wh).locator('.tab[data-p=stock]').click();await clickNotice(wh);
  await expect(async()=>await fr(wh).locator('[data-issued]').isVisible(),'notice returns to correct voucher');
  await connection(wh,true);await connection(wh,false);
  await connection(pm,true);await connection(pm,false);await sleep(3500);
  check(await count(pm)===1&&await count(wh)===1,'no duplicate after reconnect');
  w=await view(wh,true);
  const picks=w.locator('[data-issue][value="00123"]'), issue=w.locator('[data-issued]');
  check(await picks.count()===2&&await issue.isVisible(),'both lines visible in warehouse after reload');
  if(process.env.RACE){
    const fixed=process.env.RACE==='fixed';
    const id=await picks.first().getAttribute('data-issue');
    const chosen=()=>fr(wh).locator('[data-issue][data-issue="'+id+'"]');
    await chosen().check();
    const before=await wh.locator('iframe.on').elementHandle();
    // Trigger an actual remote import through NT's sync engine, not a local redraw.
    await pm.evaluate(()=>{
      const k='nt_anbar_out_v1',data=JSON.parse(localStorage.getItem(k));
      data.rows.push({...data.rows[0],id:'second-id',batch:'second-batch',codeSend:'second-dispatch',slipSend:'second-slip'});
      localStorage.setItem(k,JSON.stringify(data));ntSync.touch([k]);
    });
    await expect(async()=> (await rows(wh)).length===3&&await fr(wh).locator('[data-issued]').count()===2,'second batch arrived through sync');
    check(!await before.evaluate(f=>f.isConnected),'sync replaced warehouse iframe');
    const retained=await chosen().isChecked();
    log('partial selection after sync '+retained);
    await chosen().locator('xpath=ancestor::section[1]').locator('[data-issued]').click();
    const confirmed=(await rows(wh)).filter(r=>r.voucherDoc).map(r=>r.id);
    log('issued after sync '+confirmed.length);
    check(!confirmed.includes('second-id'),'same doc different batch untouched');
    if(fixed){
      assert(retained);assert.deepEqual(confirmed,[id]);
      await expect(async()=> (await rows(pm)).some(r=>r.id===id&&r.voucherDoc),'partial returned before concurrent edit');
      const other=()=>fr(wh).locator('[data-issue="second-id"]');
      await other().check();
      const priorFrame=await wh.locator('iframe.on').elementHandle();
      await pm.evaluate(()=>{
        const k='nt_anbar_out_v1',data=JSON.parse(localStorage.getItem(k));
        Object.assign(data.rows.find(r=>r.id==='second-id'),{qty:99,code:'009',u:'kg'});
        localStorage.setItem(k,JSON.stringify(data));ntSync.touch([k]);
      });
      const action=()=>other().locator('xpath=ancestor::section[1]').locator('[data-issued]');
      await expect(async()=> (await rows(wh)).some(r=>r.id==='second-id'&&r.qty===99&&r.code==='009'&&r.u==='kg')&&
        (await action().innerText({timeout:800})).includes('بررسی دوباره'),'remote change invalidates selection and requires review');
      check(!await priorFrame.evaluate(f=>f.isConnected),'actual sync rebuilt changed sheet');
      await action().click();
      assert.deepEqual((await rows(wh)).filter(r=>r.voucherDoc).map(r=>r.id),[id]);
      check((await action().innerText()).includes('۱ قلم'),'review does not issue; current count shown');
    }
    await br.close();process.exit(0);
  }
  check(await issue.count()===1&&await issue.innerText()==='حواله را کشیدم، ۲ قلم','one action for batch');
  check(await w.locator('[data-issue]:checked').count()===0,'no preselection');
  if(review){
    await connection(wh,true);
    const [x,y]=(await rows(wh)).sort((a,b)=>a.code.localeCompare(b.code));
    check(x.code==='001'&&x.u==='L'&&y.code==='002'&&y.u==='kg','catalog strings retained through sync');
    const receipts=await pm.evaluate(r=>{
      const test=(a,b)=>whAlerts.codeReceived(a,b,{[['codeSend',a.codeSend,a.id,a.codeSendFrom].map(encodeURIComponent).join(':')]:a.slipSendFrom});
      const old={...r};delete old.code;delete old.u;
      return [test(r,r),test(r,{...r,code:'002'}),test(r,{...r,u:'kg'}),test(r,{...r,qty:99}),test(old,{...old,u:'',code:null}),test(old,r),test({...r,code:'1'},r)];
    },x);
    log('receipt comparisons '+JSON.stringify(receipts));
    const generated=await wh.evaluate(()=>{
      const k='nt_anbar_out_v1',ak='nt_wh_receipts_v1',s=localStorage.getItem(k),saved=localStorage.getItem(ak);
      try{
        return [{code:'009'},{u:'kg'},{qty:99},{}].map(patch=>{
          const data=JSON.parse(s),row=data.rows.find(r=>r.code==='001');
          Object.assign(row,patch);localStorage.setItem(k,JSON.stringify(data));localStorage.setItem(ak,'{}');
          whAlerts.updateDelivery();
          return Object.keys(JSON.parse(localStorage.getItem(ak))).length;
        });
      }finally{localStorage.setItem(k,s);localStorage.setItem(ak,saved)}
    });
    log('ACK counts with one changed line '+JSON.stringify(generated));
    const wf=await (await wh.locator('iframe.on').elementHandle()).contentFrame();
    const results=await wf.evaluate(()=>{
      const saved=structuredClone(outRows);
      const reset=()=>{outRows=structuredClone(saved);outRows.push({...saved[0],id:'different',batch:'other'});render()};
      const box=()=>document.querySelector('[data-voucher-group]');
      const submit=()=>box().querySelector('[data-issued]').click();
      const done=()=>outRows.filter(r=>r.voucherDoc).map(r=>r.id);
      const select=()=>box().querySelector('[data-issue]').click();
      const result={};
      for(const [field,value] of Object.entries({qty:99,code:'other',u:'other',item:'changed',dev:'changed',id:'changed'})){
        reset();outRows[0][field]=value;submit();result[field]=done().length;
      }
      reset();outRows.push({...saved[0],id:'additional'});save();submit();result.added=done().length;
      reset();select();const selected=box().querySelector(':checked').dataset.issue;
      render();submit();result.redraw=done().length;
      if(result.redraw===1&&done()[0]!==selected)throw Error('wrong partial ID');
      reset();select();outRows[0].qty=99;render();submit();result.changedSelection=done().length;
      reset();const stored=JSON.parse(localStorage.getItem(OKEY));stored.rows[0].qty=99;
      parent.localStorage.setItem(OKEY,JSON.stringify(stored));submit();result.storage=done().length;
      reset();submit();result.sameDoc=done().length;
      if(done().includes('different'))throw Error('cross-batch voucher');
      reset();outRows[0].u='changed';save();submit();result.storedAndMemory=done().length;
      return result;
    });
    log('voucher outcomes '+JSON.stringify(results));
    if(process.env.REVIEW==='fixed'){
      assert.deepEqual(generated,[1,1,1,2]);
      assert.deepEqual(receipts,[true,false,false,false,true,false,false]);
      assert.deepEqual(results,{qty:0,code:0,u:0,item:0,dev:0,id:0,added:0,redraw:1,changedSelection:0,storage:0,sameDoc:2,storedAndMemory:0});
    }
    await br.close();process.exit(0);
  }
  if(process.env.PARTIAL==='1'){
    const id=await picks.first().getAttribute('data-issue');
    await picks.first().check();await issue.click();
    const partial=a=>coded(a)&&a.every(x=>x.id===id?x.voucherDoc==='00123':!x.voucherDoc);
    check(partial(await rows(wh))&&await picks.count()===1,'partial keeps second item pending');
    await refresh(wh);await until(pm,partial,'partial received');
    w=await view(wh,true);
    check(await w.locator('[data-issue]').count()===1,'partial survives reload');
    await w.locator('[data-issued]').click();
  }else{
    await issue.click();
    check(await picks.count()===0,'single click cleared both items without selection');
  }
  const finished=a=>coded(a)&&a.every(x=>x.voucherDoc==='00123');
  check(finished(await rows(wh)),'voucher recorded on both');
  await refresh(wh);await until(pm,finished,'voucher synced back');
  w=await view(wh,true);j=await view(pm,true);
  check(!await w.locator('[data-issue]').count()&&!await j.locator('.sheet305').count(),'both queues empty');
  check(finished(await rows(wh))&&finished(await rows(pm)),'both records retained after reload');
  check(await count(pm)===1&&await count(wh)===1,'no duplicate notices after close and reload');
  check(await w.locator('#mnList .mn').count()===2,'two history rows');
  if(baseline){
    serving=baseline;
    await Promise.all([activate(wh,false),activate(pm,false)]);
    assert.deepEqual(await identities(),prior);
    check(finished(await rows(wh))&&finished(await rows(pm)),'rollback main retains both rows, code and voucher');
    serving=HTML;await Promise.all([activate(wh,true),activate(pm,true)]);
    check(finished(await rows(wh))&&finished(await rows(pm)),'re-upgrade retains history');
  }
  await br.close();process.exit(0);
})().catch(e=>{console.error(e);process.exit(1)});
