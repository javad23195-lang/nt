const {chromium}=require('playwright'),fs=require('fs');
const A='خودروی پشتیبانی نمونه',B='لودر الف',C='بیل ب',D='کامیون ج',E='پمپ د',date='1405/09/21',key='nt_prog_v1';
const list=[A,B,C,D,E];
function task(i,extra={}){return {id:'t'+i,dev:list[i],prog:['بازدید و تنظیم ترمز','رفع نشتی جک فرمان','تعویض فیلتر روغن','کنترل چراغ عقب','بررسی صدای غیرعادی'][i],act:'بازدید',sta:'انجام شده',done:true,dur:'0:45',ppl:'2',kind:'PM',caseRef:'a',custom:{preserve:7},...extra}}
async function suite(run){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
 const html=fs.readFileSync(process.env.HTML||__dirname+'/../out.html');
 async function open(db,role='full',width=1366){
   const context=await browser.newContext({locale:'fa-IR',serviceWorkers:'block',permissions:['clipboard-read','clipboard-write'],viewport:{width,height:width<600?900:768}});
   const url='http://localhost/nt/s.html';
   await context.route('**/*',r=>r.request().url()===url?r.fulfill({body:html,contentType:'text/html; charset=utf-8'}):r.abort());
   const cfg={mode:'w',uid:'synthetic',nopin:true,acl:{'برنامه روزانه':role==='read'?'r':'w','ثبت مشکلات':'r'}};
   if(role!=='full')cfg.sees=[A];
   await context.addInitScript(({cfg,db,key,list})=>{
     if(top!==window||localStorage.seed)return;
     localStorage.seed='1';localStorage.ntsync_cfg_v1=JSON.stringify(cfg);localStorage[key]=JSON.stringify(db);
     localStorage.nt_lists_v1=JSON.stringify({docs:{'برنامه روزانه':{dev:list}}});
     localStorage.nt_moshkel_v1=JSON.stringify({rows:[{dev:list[0],caseRef:'a',desc:'پرونده نمونه',state:'باز'}]});
   },{cfg,db,key,list});
   const p=await context.newPage();p.setDefaultTimeout(20000);
   p.on('pageerror',e=>console.log('pageerror',e.message.slice(0,120)));
   const f=p.frameLocator('iframe[title="برنامه روزانه"]'),el=x=>f.locator(x);
   async function load(){
     await p.goto(url,{waitUntil:'domcontentloaded'});
     await p.waitForFunction(()=>window.ntSync&&window.ntDept);
     await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'});
     await p.evaluate(()=>{window.ntLocked=false;document.body.classList.remove('ntlocked','ntpin');ntBoot();tabs[1].click()});
     await el('#list').waitFor();
   }
   await load();
   return {context,p,el,load,read:()=>p.evaluate(k=>JSON.parse(localStorage[k]),key),shot:async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})},
    daily:expr=>el('#list').evaluate((x,s)=>x.ownerDocument.defaultView.eval(s),expr)};
 }
 try{await run(open)}finally{await browser.close()}
}
module.exports={suite,A,B,C,D,E,list,task,key,date};
