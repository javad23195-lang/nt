const az='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function decode(s){let out=[],b=0,n=0;for(let ch of s){const k=az.indexOf(ch);if(k<0)continue;b=(b<<6)|k;n+=6;if(n>=8){n-=8;out.push(String.fromCharCode((b>>n)&255))}}return decodeURIComponent(escape(out.join('')))}
function encode(t){let s=unescape(encodeURIComponent(t)),a=[],n=0,b=0;for(let j=0;j<s.length;j++){b=b<<8|s.charCodeAt(j);n+=8;while(n>=6){n-=6;a.push(az[(b>>n)&63])}}if(n)a.push(az[(b<<(6-n))&63]);while(a.length%4)a.push('=');return a.join('')}
function build(raw,read){
const pos=raw.indexOf('const DOCS = ')+13,end=raw.indexOf('];\nconst $',pos)+1;
if(pos<13||!end)throw Error('DOCS');
const docs=JSON.parse(raw.slice(pos,end));
let shell=raw.slice(0,pos)+'__LAB_DOCS__'+raw.slice(end);
const js=x=>'<script>'+x.replace(/<\/script>/gi,'<\\/script>')+'</script>';
const isolate=js("Object.defineProperty(window,'localStorage',{value:parent.labStore});window.fetch=parent.fetch.bind(parent);window.open=()=>null;document.addEventListener('click',parent.labLink,true);");
function scrub(src){
 return src.replace(/مهندس گودرزی/g,'مسئول نمونه').replace(/(?:const|let|var)\s+(DATA|OILS|RULES_DEF|METERS)\s*=\s*(\{[^\n]*?\}|\[[^\n]*?\]);/g,(line,k,v)=>{
 let obj;try{obj=JSON.parse(v)}catch{return line}
 if(k==='OILS')obj={svc:[],fil:{},fil2:{}};
 if(k==='METERS'||k==='RULES_DEF')obj=[];
 if(k==='DATA'){
 for(const name of ['dev','devs'])if(obj[name])obj[name]=['تست الف','تست ب'];
 for(const name of ['rep','sup','gsup','items','buy','req','apr','desc','part','reasons'])if(obj[name])obj[name]=[];
 if(obj.d)obj.d=[{dev:'تست الف',unit:'ساعت',cur:'',date:'',cells:[]}];
 }
 return line.replace(v,JSON.stringify(obj))
 }).replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,'').replace(/https?:\/\/(?!www.w3.org)[a-zA-Z0-9._:-]+/g,'https://blocked.invalid').replace(/nt-data/gi,'sandbox-disabled')
}
for(const doc of docs){
 let code=scrub(decode(doc.b64));
 code=code.replace(/<head[^>]*>/i,x=>x+isolate);
 if(!code.includes(isolate))code=isolate+code;
 // The board controller is scoped to its own script. Use its existing List control.
 if(doc.name==='ثبت مشکلات'){
  const call=" bSet('list');\n const card=$('slips')";
  if(!code.includes(call))throw Error('issue navigation changed');
  code=code.replace(call," $('vwList').click();\n const card=$('slips')");
 }
 if(doc.name==='امروز')code+=js(read('shift.js'));
 if(doc.name==='توقف شیفت')code=code.replace("function formOpen(id){","window.labStop=(k,id)=>{let [d,sh]=k.split('|');let x=new Date();for(let i=0;i<3660;i++){if(jKey(x)===d){gDate=x;shift=sh;render();formOpen(id);return true}x.setDate(x.getDate()-1)}return false};function formOpen(id){");
 if(doc.name==='برنامه روزانه')code=code.replace('function beginEdit(id){','window.beginEdit=beginEdit;function beginEdit(id){');
 if(doc.name==='تردد و اضافه‌کار')code=code.replace('function etsStatus(list','window.labETS=()=>etsStatus([{id:"T01",name:"نمونه"}],{},etsCalendar(),0,0);function etsStatus(list');
 doc.b64=encode(code)
}
let v=read('index.html');
v=v.replace("),key='nt-pilot-visits-v1';",");");
v=v.slice(0,v.indexOf('let raw='))+'let i=0,s=localDay(),group=[];'+v.slice(v.indexOf("$('when').value=s;"));
v=v.slice(0,v.indexOf('function save(next)'))+read('sync-lab.js').replaceAll("location.origin+'/lab'","parent.location.origin+'/lab'").replace("location.protocol==='http:'&&location.hostname","parent.location.protocol==='http:'&&parent.location.hostname")+v.slice(v.indexOf('units.forEach'));
v=v.replace('<h2>','<button id="refresh">دریافت و ارسال</button><div id="net"></div><div id="conflict" hidden></div><h2>').replace(' • ذخیره در همین مرورگر','').replace('buildPaper();for', "notifyParent();$('add').disabled=role!=='editor';buildPaper();for").replace("if(r.events.at(-1)?.status!=='تأیید')","if(role==='editor'&&r.events.at(-1)?.status!=='تأیید')");
v=v.replace('<script src="exceljs.min.js"></script>',()=>js(read('exceljs.min.js'))).replace('<script src="model.js"></script>',js(read('model.js'))).replace('<script src="export.js"></script>',()=>js(read('export.js').replace(/render\(\)\s*$/,'')+read('bridge.js')+'\nstartLab();')+js(read('audit-full.js').replace("$('visits').append(audit)","document.body.append(audit)")));
docs.push({name:'بازدید پیمانکاران',color:'#116455',icon:'◷',b64:encode(isolate+v)});
let j=0;
shell=shell.replace(/<script>([\s\S]*?)<\/script>/g,(m,code)=>{
 j++;if(j===5)return js(read('../src/uicons.js'));if([1,3,10].includes(j))return '';
 if(j===4)code=code.replace('setTimeout(ntBoot,6000);','setTimeout(ntBoot,10);').replace('function show(i){','function show(i){if(i===0)setTimeout(labNotify,60);');
 if(j===12)code=code.slice(0,code.indexOf('/* Desktop notifications')>0?code.indexOf('/* Desktop notifications'):undefined);
 return js(scrub(code))
});
const csp="default-src 'none'; script-src 'unsafe-inline'; frame-src 'self' about:; connect-src http://127.0.0.1:18762/lab; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; form-action 'none'; base-uri 'none'";
shell=shell.replace(/<meta http-equiv="Content-Security-Policy"[^>]+>|<link[^>]+>/gi,'').replace('<head>',()=>'<head><meta http-equiv="Content-Security-Policy" content="'+csp+'">'+js(read('runtime.js'))+js(read('xlsx.full.min.js')));
const queue=read('../src/warehouse_alerts.js').split('function queue(')[1].split('function context')[0];
shell=shell.replace(/<\/body>\s*<\/html>\s*$/,()=>js("window.labQueue=function queue("+queue+";window.ntLocked=false;ntBoot();frames[18].srcdoc=srcFor(18);frames[18].dataset.loaded='1';frames[18].loading='eager';")+ '</body></html>');
if(!shell.includes(csp)||docs.length!==19)throw Error('unexpected layout');
return shell.replace('__LAB_DOCS__',()=>JSON.stringify(docs))
}
const fs=require('fs');
const out=build(fs.readFileSync('../out.html','utf8'),f=>fs.readFileSync(f,'utf8'));
fs.writeFileSync('preview.html',out);
