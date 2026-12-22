(()=>{
 const day=new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const h=new Date().getHours(),shift=h>=6&&h<14?'صبح':h>=14&&h<22?'عصر':'شب';
 const seed={
 nt_prog_v1:{[day]:{tasks:[{id:'P1',dev:'تست الف',prog:'بررسی صدا',done:false}],parts:[]}},
 nt_tavaqof_v1:{[day+'|'+shift]:{stops:[{id:'S1',dev:'تست الف',from:'07:10',cause:'خرابی موتور',labOwner:'net'},{id:'S2',dev:'تست ب',from:'07:10',to:'07:40',cause:'خرابی برق',labOwner:'net'}]}},
 nt_anbar_out_v1:{rows:['A1','A2','B1'].map((id,j)=>({id,batch:id[0],dev:j===2?'تست ب':'تست الف',date:day,item:'کالای آزمایشی '+id,name:'کالا '+id,qty:1,unit:'عدد',code:'000'+j,doc:j===2?'TEST':'',by:'نمونه'}))},
 nt_moshkel_v1:{rows:[{caseRef:'X1',dev:'تست ب',sys:'برق',desc:'ایراد آزمایشی مدار',state:'باز',sev:'بالا',y:1405,m:1,d:1}]},
 nt_svc_v1:[{id:'V1',dev:'تست الف',name:'فیلتر آزمایشی',unit:'ساعت',last:10,ld:'1400/01/01',months:1,every:100},{id:'V2',dev:'تست الف',name:'سرویس آینده',ld:day,months:1,every:100,last:10,labOwner:'net'}],
 nt_staff_v1:[{id:'T01',name:'آزمایشی'}]
 };
 const raw=window.localStorage,prefix='NT-19-test:';
 const keys=()=>Object.keys(raw).filter(k=>k.startsWith(prefix));
 window.labStore={getItem:k=>raw.getItem(prefix+k),setItem:(k,v)=>raw.setItem(prefix+k,v),removeItem:k=>raw.removeItem(prefix+k),key:i=>keys()[i]?.slice(prefix.length),get length(){return keys().length},clear(){keys().forEach(k=>raw.removeItem(k))}};
 Object.defineProperty(window,'localStorage',{value:labStore});
 if(!labStore.getItem('_seed')){
 for(const [k,v] of Object.entries(seed))labStore.setItem(k,JSON.stringify(v));
 labStore.setItem('_seed','1')
 }
 window.labDay=day;
 window.labGo=(name,cb)=>{
 const idx=DOCS.findIndex(d=>d.name===name);
 show(idx);
 let count=0;const timer=setInterval(()=>{
 const w=frames[idx].contentWindow;
 if(!cb||cb(w)||++count>60)clearInterval(timer)
 },50)
 };
 window.labVisits=[];
 window.labNotify=()=>frames[0]?.contentWindow?.refreshLab?.();
})();
const originalFetch=window.fetch.bind(window);
window.fetch=(url,opts)=>location.origin==='http://127.0.0.1:18762'&&String(url)===location.origin+'/lab'?originalFetch(url,opts):Promise.reject(Error('offline lab'));
window.open=()=>null;
window.labLink=e=>{const a=e.target.closest?.('a[href]');if(a&&!/^(#|blob:|data:)/.test(a.getAttribute('href')))e.preventDefault()};
document.addEventListener('click',labLink,true);