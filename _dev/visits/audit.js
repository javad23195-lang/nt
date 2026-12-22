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
 msg('فایل اصلی ذخیره و ارسال نشد. بررسی بصری رنگ، قلم و حاشیه چاپ جداست.')
})