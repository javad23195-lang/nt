const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
const html=fs.readFileSync(__dirname+'/../out.html','utf8');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const page=await browser.newPage({locale:'fa-IR',viewport:{width:412,height:900}});
  await page.clock.setFixedTime(new Date('2026-04-25T10:00:00Z'));
  await page.route('**/*',r=>r.request().url()==='http://localhost/test'?r.fulfill({body:html,contentType:'text/html; charset=utf-8'}):r.abort());
  page.setDefaultTimeout(7000);
  await page.addInitScript(()=>{if(top===window)localStorage.ntsync_cfg_v1=JSON.stringify({mode:'w'})});
  await page.goto('http://localhost/test');
  await page.waitForFunction(()=>window.ntStops&&window.ntDev&&window.ntReport);
  const device='لودر ZL50';
  const results=await page.evaluate(dev=>{
    window.ntLocked=false;document.body.classList.remove('ntlocked','ntpin');
    ntSync.canSee=()=>true;ntBoot();
    const row=(from,to,extra={})=>({dev,from,to,cause:'خرابی برق',...extra});
    const save=obj=>localStorage.setItem('nt_tavaqof_v1',JSON.stringify(obj));
    function summary(start,end){
      const R=ntReport.collect(start,end);
      const sheets=ntReport.sheets(R,start,end,{stops:true});
      const line=sheets[0].aoa.find(r=>r[0]===dev);
      return [line[4],R.stops.map(r=>r.periodMin)];
    }
    save({'1405/01/31|شب':{stops:[row('23:30','01:00',{toD:'1405/02/01'})]}});
    const april=summary('1405/01/01','1405/01/31'),may=summary('1405/02/01','1405/02/31');
    save({'1405/02/01|صبح':{stops:[row('07:00','08:00'),row('07:30','08:30')]}});
    const overlap=summary('1405/02/01','1405/02/05');
    show(DOCS.findIndex(d=>d.name==='امروز'));
    return {april,may,overlap};
  },device);
  assert.deepEqual(results,{april:['0:30',[30]],may:['1:00',[60]],overlap:['1:30',[60,30]]});
  const f=page.frameLocator('iframe.on');
  await f.locator('#kpis').waitFor({state:'attached'});
  await f.locator('#kpis').evaluate(()=>kpRender());
  assert.match(await f.locator('#kpis .kp.stop').innerText(),/۱[٫.]۵/);
  await page.evaluate(dev=>ntDev.open(dev),device);
  const tile=page.locator('#ntQrBody .pft').filter({hasText:'توقف این ماه'});
  await tile.waitFor({timeout:5000});assert.match(await tile.innerText(),/۱[٫.]۵/);
  console.log('PASS month boundary and agreement across Today, equipment file and Excel summary');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
