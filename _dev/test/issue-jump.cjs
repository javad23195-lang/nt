const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
 const p=await b.newPage({viewport:{width:412,height:900}});
 await p.route('**/*',r=>r.request().url()==='http://localhost/test'?r.fulfill({path:__dirname+'/../out.html',contentType:'text/html'}):r.abort());
 const issue={dev:'لودر آزمایشی',desc:'خرابی نمونه',sev:'بالا',state:'باز',y:1405,m:1,d:1,sys:'موتور'};
 await p.addInitScript(row=>{if(window===top){
 localStorage.ntsync_cfg_v1=JSON.stringify({mode:'w'});
 localStorage.nt_moshkel_v1=JSON.stringify({rows:[row,{...row,caseRef:'other',desc:'مشکل دوم'}]});
 }},issue);
 await p.goto('http://localhost/test');
 await p.waitForFunction(()=>window.ntSync);
 await p.addStyleTag({content:'.sydlg,.sybd,#ntPin,#ntSp{display:none!important}'});
 await p.evaluate(()=>{window.ntLocked=false;document.body.classList.remove('ntlocked','ntpin');ntBoot();show(DOCS.findIndex(d=>d.name==='امروز'))});
 const active=()=>p.frameLocator('iframe.on');
 await active().getByText(issue.desc,{exact:false}).last().click({timeout:10000});
 await active().locator('.slip:focus').waitFor({timeout:5000});
 assert.match(await active().locator('.slip:focus').innerText(),/خرابی نمونه/);

 const result=await active().locator('body').evaluate((body,row)=>{
 const jump=key=>{parent.ntIssueJump={dev:row.dev,key,at:Date.now()};focusIssue()};
 let warnings=0;window.alert=()=>warnings++;
 jump('other');
 const second=document.activeElement.innerText.includes('مشکل دوم');
 const data=JSON.parse(localStorage.nt_moshkel_v1);
 data.rows.push(data.rows[0]);localStorage.nt_moshkel_v1=JSON.stringify(data);
 const key=JSON.stringify([row.dev,row.y,row.m,row.d,row.sys,row.desc]);
 jump(key);
 const duplicate=warnings===1;
 data.rows.pop();localStorage.nt_moshkel_v1=JSON.stringify(data);
 parent.ntSync.canSee=()=>false;
 jump(key);
 return {second,duplicate,blocked:document.activeElement.innerText.includes('مشکل دوم')};
 },issue);
 assert.deepEqual(result,{second:true,duplicate:true,blocked:true});
 console.log('PASS navigation, stable reference, duplicate rejection and restricted access');
 }finally{await b.close()}
})()
