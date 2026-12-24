// Only headings and capacity from each source. Default dimensions are estimates.
const forms=[{"cols":["تاریخ بازدید اول","روز","ماه","نام پیمانکار","نوع دستگاه","شرح خرابی","تاریخ بازدید دوم(تایید واحد نت)","تاییدیه واحد نت","تاریخ تعیین شده برای تعمیر"],"lines":6,"widths":[15,13,10,19,23,36,19,18,17],"warning":""},{"cols":["تاریخ بازدید اول","روز","ماه","نام پیمانکار","نوع دستگاه","شرح خرابی","تاریخ بازدید دوم(تایید واحد نت)","تاییدیه واحد نت","تاریخ تعیین شده برای تعمیر"],"lines":7,"widths":[15,13,10,20,20,40,19,18,17],"warning":""},{"cols":["تاریخ بازدید اول","روز","ماه","نام پیمانکار","نوع دستگاه","شرح خرابی","تاریخ بازدید دوم(تایید واحد نت)","تاییدیه واحد نت","تاریخ تعیین شده برای تعمیر"],"lines":3,"widths":[15,13,10,21,21,37,19,18,17],"warning":"عنوان فایل تولید «استخراج» است. خروجی آزمایشی برای تولید است."},{"cols":["تاریخ بازدید اول","روز","ماه","نام پیمانکار","نوع دستگاه","شرح خرابی","تاریخ بازدید دوم(تایید واحد نت)","تاییدیه واحد نت","تاریخ تعیین شده برای تعمیر"],"lines":2,"widths":[15,13,10,17,25,38,19,18,17],"warning":"عنوان فایل جرثقیل «استخراج» است. خروجی آزمایشی برای ایمنی است."},{"cols":["تاریخ بازدید اول","روز","ماه","نام پیمانکار","نوع دستگاه","شرح خرابی","تاریخ بازدید دوم(تایید واحد نت)","تاییدیه واحد نت","تاریخ تعیین شده برای تعمیر"],"lines":1,"widths":[15,13,10,18,22,42,19,18,17],"warning":"در نمونه لودر، ماه با تاریخ همخوان نیست."}];
const dimKey=j=>'nt-visit-layout-1-'+j;
function layout(j){return JSON.parse(localStorage.getItem(dimKey(j))||'null')||{widths:forms[j].widths,height:42}}
function buildPaper(){
 const spec=forms[i],style=layout(i);
 $('warn').textContent=spec.warning+' '+(localStorage.getItem(dimKey(i))?'اندازه‌های ذخیره‌شده':'اندازه‌های پیشنهادی');
 const table=el('table',''),head=table.createTHead(),row=head.insertRow();
 const total=style.widths.reduce((a,b)=>a+b,0);
 spec.cols.forEach((v,k)=>{let th=el('th',v);th.style.width=style.widths[k]*100/total+'%';row.append(th)});
 const body=table.createTBody();
 for(let j=0;j<Math.max(spec.lines,group.length);j++){
 const tr=body.insertRow(),values=group[j]?line(group[j]):[];
 tr.style.height=style.height+'pt';
 spec.cols.forEach((_,k)=>tr.insertCell().textContent=values[k]||'')
 }
 $('paper').replaceChildren(el('h3',title(i)+' • '+types[i]+' • تاریخ برنامه '+s),table,el('p','نتیجه بازدید مجدد و تاریخ ........................................... امضای واحد نت .........................'))
}
async function dimensions(buf,index){
 const book=new ExcelJS.Workbook();await book.xlsx.load(buf);
 ensure(book.worksheets.length===1,'فقط یک برگه مجاز است');
 const sh=book.worksheets[0],norm=t=>t.replace(/[\s‌]/g,'').replace(/ی/g,'ي').replace(/ک/g,'ك');
 let h,c,head;
 sh.eachRow((row,j)=>row.eachCell((cell,k)=>{
 if(cell.master!==cell)return;
 if(cell.text.includes('بازدید ماهانه'))head=cell;
 if(norm(cell.text)===norm(headers[0])){h=j;c=k}
 }));
 ensure(h&&head,'عنوان یا ستون تاریخ یافت نشد');
 const warnings=[];
 if(norm(head.text)!==norm(title(index)))warnings.push('عنوان واحد مغایرت دارد');
 headers.forEach((v,k)=>ensure(norm(sh.getCell(h,c+k).text)===norm(v),'ستون نامعتبر '+v));
 for(let j=h+1;j<=sh.rowCount;j++){
 const val=k=>sh.getCell(j,c+k).text.trim(),d=val(0);
 if(!d||/^[-*]+$/.test(d))continue;
 try{const t=date(d);
 if((val(1)&&norm(val(1))!==norm(t.day))||(val(2)&&norm(val(2))!==norm(t.month)))warnings.push('روز یا ماه ناسازگار در ردیف '+j)
 }catch{warnings.push('تاریخ نامعتبر ردیف '+j)}
 }
 const widths=headers.map((_,k)=>Math.max(6,Math.min(80,sh.getColumn(c+k).width||forms[index].widths[k])));
 return {warnings,style:{widths,height:Math.min(150,Math.max(20,sh.getRow(h+1).height||42))}}
}
async function workbook(index,items){
 ensure(items.length&&items.every(r=>r.i===index),'برنامه خالی یا نامعتبر است');
 const book=new ExcelJS.Workbook(),sh=book.addWorksheet('Sheet1',{views:[{rightToLeft:true}],pageSetup:{paperSize:9,orientation:'landscape',fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:'1:2'}});
 const spec=forms[index],style=layout(index);
 sh.mergeCells('B1:J1');sh.getCell('B1').value=title(index);
 sh.getRow(2).values=[null,...spec.cols];
 style.widths.forEach((w,k)=>sh.getColumn(k+2).width=w);
 const end=2+Math.max(items.length,spec.lines);
 for(let j=1;j<=end;j++){
 const r=sh.getRow(j),item=items[j-3];
 if(item){const vals=line(item);if(!item.events.length)vals[5]='نتیجه ثبت نشده';r.values=[null,...vals]}
 const lines=item?line(item).map((v,k)=>String(v).split('\n').reduce((n,t)=>n+Math.max(1,Math.ceil(t.length/Math.max(3,Math.floor(style.widths[k]*.77)-1))),0)):[1];
 r.height=j<3?42:Math.min(409,Math.max(style.height,8+17*Math.max(...lines)));
 for(let k=2;k<=10;k++){
 const cell=r.getCell(k);cell.alignment={horizontal:'center',vertical:'middle',wrapText:true};
 cell.font={name:'Tahoma',size:10,bold:j<=2};
 cell.border=Object.fromEntries(['top','bottom','right','left'].map(x=>[x,{style:'thin'}]));
 if(j<=2)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFDAEDEE'}}
 }
 }
 sh.pageSetup.printArea='B1:J'+end;return book.xlsx.writeBuffer()
}
$('set').onclick=safe(async()=>{
 const file=$('file').files[0],j=i;ensure(file,'فایل را انتخاب کنید');
 const {warnings,style}=await dimensions(await file.arrayBuffer(),j);
 ensure(i===j,'واحد تغییر کرده است');
 if(warnings.length&&!confirm(warnings.join('\n')+'\nفقط اندازه‌ها برای '+types[j]+' ذخیره شود؟'))return;
 localStorage.setItem(dimKey(j),JSON.stringify(style));$('file').value='';buildPaper()
});
$('excel').onclick=safe(async()=>{
 const idx=i,day=s,out=await workbook(idx,group);
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([out]));link.download=units[idx]+'-'+types[idx]+'-'+day.replaceAll('/','-')+'.xlsx';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
});
render()