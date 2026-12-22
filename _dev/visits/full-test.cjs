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
for(const j of [0,18,6,12,8,1,2]){
 await show(p,j);
 console.log('VIS',j,await frame(p,j).locator('body').evaluate(b=>[b.innerText.length,!!b.querySelector('#shiftLab'),b.querySelectorAll('article').length,b.querySelectorAll('.sheet305').length,b.querySelectorAll('[data-ed]').length,b.querySelectorAll('form').length]));
}
console.log('XLS',await p.evaluate(()=>[typeof ntReport,typeof XLSX,typeof ntSvc,typeof ntStops,typeof ntWs]));
}finally{await browser.close()}
})()