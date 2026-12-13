const {chromium}=require('playwright'); const http=require('http'), fs=require('fs'), path=require('path');
const HTML=fs.readFileSync(path.join(__dirname,'..','out.html'));
let fails=0; const ok=(c,m)=>{ console.log((c?'  ok  ':'  FAIL ')+m); if(!c) fails++; };
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const web=http.createServer((q,r)=>{ r.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}); r.end(HTML); }); await new Promise(r=>web.listen(0,r));
  const br=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  const c=await br.newContext({locale:'fa-IR',viewport:{width:1280,height:840}});
  await c.addInitScript(()=>{ if(!localStorage.getItem('__s')){ localStorage.setItem('__s','1'); localStorage.setItem('ntsync_cfg_v1',JSON.stringify({mode:'w',nopin:1,uid:'fixture'}));
    localStorage.nt_sh8_v1=JSON.stringify({row:1,rows:[{desc:'تعمیر آزمایشی',dev:'دستگاه نمونه',st:'1405/09/01',hasA:true,costA:'15000000',hasK:true,costK:'10000000'}]});}});
  const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>{ if(!/Unexpected token '<'/.test(String(e))) errs.push(String(e)); });
  await p.goto(`http://localhost:${web.address().port}/nt/s.html`); await p.waitForFunction(()=>window.ntSync&&window.ntQr,null,{timeout:15000});
  await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'}); await p.evaluate(()=>{ window.ntLocked=false; document.body.classList.remove('ntlocked','ntpin'); try{ ntBoot(); }catch(e){} }); await sleep(800);
 p.setDefaultTimeout(4500);
 const idx=await p.evaluate(()=>{const i=DOCS.findIndex(d=>d.name==='شناسنامه');show(i);return i});
 const f=await (await p.$$('iframe'))[idx].contentFrame();
 const cost=f.locator('.slip .cost').first();
 await cost.waitFor();
 for(const mode of ['light','dark','sun']){
  await p.evaluate(m=>ntTheme.set(m),mode);await sleep(100);
  const [fg,bg,value]=await cost.evaluate(e=>[getComputedStyle(e).color,getComputedStyle(e).backgroundColor,e.textContent]);
  const lum=s=>s.match(/\d+/g).reduce((a,c,i)=>a+[.2126,.7152,.0722][i]*((c/=255)<=.04045?c/12.92:((c+.055)/1.055)**2.4),0);
  const ratio=(lum(fg)+.05)/(lum(bg)+.05);
  ok(Math.max(ratio,1/ratio)>=4.5,mode+' '+fg+' '+bg+' '+value);
  ok(value.replace(/[^۰-۹]/g,'')==='۲۵۰۰۰۰۰۰','total');
 }
 await f.evaluate(()=>document.documentElement.classList.add('nomoney'));
 ok(await cost.isHidden(),'restricted view');
 await br.close();web.close();process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
