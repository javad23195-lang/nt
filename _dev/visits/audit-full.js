// Local source audit. Persist only dimensions; never persist workbook contents.
const audit=el('details','');
audit.append(el('summary','مقایسه محلی چاپ و اکسل با فایل اصلی این واحد'));
const input=document.createElement('input');input.type='file';input.accept='.xlsx';
const output=el('div','');
audit.append(input,output);$('visits').append(audit);
input.onchange=safe(async()=>{
 const f=input.files[0],j=i;
 input.value='';if(!f)return;
 output.replaceChildren();
 const buf=await f.arrayBuffer(),{style,warnings}=await dimensions(buf,j);
 ensure(i===j,'واحد تغییر کرده است');
 const book=new ExcelJS.Workbook();await book.xlsx.load(buf);
 const src=book.worksheets[0];let h=0;
 src.eachRow((row,n)=>{if(row.getCell(2).text.trim()===headers[0])h=n});
 ensure(h,'محل ستون‌ها تغییر کرده است');
 const dst=new ExcelJS.Workbook();
 await dst.xlsx.load(await workbook(j,group.length?group:[{i:j,p:'',v:'',when:s,events:[]}]));
 const sh=dst.worksheets[0];
 const msg=v=>output.append(el('div',v));
 msg('تطبیق ۹ عنوان • '+units[j]+' • '+types[j]);
 warnings.forEach(msg);
 msg('تعداد ردیف • اصل '+(src.rowCount-h)+' | خروجی '+(sh.rowCount-2));
 msg('چاپ • اصل '+(src.pageSetup.orientation||'نامشخص')+' | خروجی '+sh.pageSetup.orientation);
 msg('ارتفاع ردیف • اصل '+(src.getRow(h+1).height||'پیش‌فرض')+' | خروجی '+sh.getRow(3).height);
 headers.forEach((v,k)=>{
 const a=src.getColumn(k+2).width,b=sh.getColumn(k+2).width;
 msg(v+' • عرض اصلی '+(a||'پیش‌فرض')+' | خروجی '+b+(a===b?' ✓':' • بررسی'))
 });
 msg('نمای تقریبی پاک‌شده از اصل');output.append(previewGrid(src));
 msg('نمای تقریبی خروجی');output.append(previewGrid(sh));
 msg('فایل اصلی ذخیره و ارسال نشد. بررسی بصری رنگ، قلم و حاشیه چاپ جداست.')
})
function previewGrid(sheet){
 const pane=el('div','');pane.style.cssText='max-width:100%;overflow:auto';
 const t=el('table','');t.style.cssText='table-layout:fixed;border-collapse:collapse;direction:rtl;font-size:12px';
 const widths=headers.map((_,k)=>Math.max(52,Math.round((sheet.getColumn(k+2).width||12)*7)));
 t.style.width=widths.reduce((x,y)=>x+y,0)+'px';
 const cg=document.createElement('colgroup');
 widths.forEach(w=>{const col=document.createElement('col');col.style.width=w+'px';cg.append(col)});t.append(cg);
 const rows=t.createTBody();
 for(let j=1;j<=Math.min(16,sheet.rowCount);j++){
 const tr=rows.insertRow();tr.style.height=(sheet.getRow(j).height||16)+'pt';
 for(let k=2;k<=(j===1?2:10);k++){
 const ref=sheet.getCell(j,k),cell=tr.insertCell();
 if(j===1)cell.colSpan=9;
 cell.textContent=j===1?'عنوان واحد':j===2?headers[k-2]:'';
 const color=ref.fill?.fgColor?.argb;
 if(/^[A-Fa-f0-9]{8}$/.test(color||''))cell.style.background='#'+color.slice(-6);
 cell.style.fontWeight=ref.font?.bold?'bold':'normal';cell.style.fontSize=Math.min(20,ref.font?.size||11)+'pt';
 cell.style.height='auto';cell.style.textAlign='center'
 }
 }
 pane.append(t);return pane
}
