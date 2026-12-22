async function workbook(buf,index,items){
 ensure(items.length&&items.every(r=>r.i===index&&r.events.length),'ابتدا نتیجه همه ردیف‌ها را ثبت کنید');
 const book=new ExcelJS.Workbook();await book.xlsx.load(buf);
 ensure(book.worksheets.length===1,'فقط یک برگه مجاز است');
 const sh=book.worksheets[0],norm=t=>t.replace(/[\s‌]/g,'').replace(/ی/g,'ي').replace(/ک/g,'ك');
 let h,c,head;
 sh.eachRow((row,j)=>row.eachCell((cell,k)=>{
 if(cell.master!==cell)return;
 if(cell.text.includes('بازدید ماهانه'))head=cell;
 if(norm(cell.text)===norm(headers[0])){h=j;c=k}
 }));
 ensure(h&&head&&norm(head.text)===norm(title(index)),'عنوان واحد در قالب مغایرت دارد. نسخه خالی اصلاح‌شده را انتخاب کنید');
 headers.forEach((v,k)=>ensure(norm(sh.getCell(h,c+k).text)===norm(v),'ستون نامعتبر '+v));
 for(let j=h+1;j<=sh.rowCount;j++){
 const val=k=>sh.getCell(j,c+k).text.trim(),d=val(0);
 if(!d||/^[-*]+$/.test(d))continue;
 const expected=date(d);
 ensure((!val(1)||norm(val(1))===norm(expected.day))&&(!val(2)||norm(val(2))===norm(expected.month)),'روز یا ماه قالب با تاریخ ردیف '+j+' مغایرت دارد')
 }
 const sample=sh.getRow(h+1);
 ensure(sample.cellCount>=c+8,'یک ردیف نمونه با قالب‌بندی لازم است');
 const styles=headers.map((_,k)=>sample.getCell(c+k).style);
 const height=sample.height;
 for(let j=h+1;j<=sh.rowCount;j++){
 const row=sh.getRow(j);
 row.eachCell(cell=>{ensure(cell.col>=c&&cell.col<c+9&&!cell.isMerged,'ردیف اضافی یا ادغام‌شده در قالب');cell.value=null})
 }
 items.forEach((r,j)=>{
 const row=sh.getRow(h+1+j);
 row.height=Math.max(height||25,20*(r.events.length+1));
 line(r).forEach((v,k)=>{const cell=row.getCell(c+k);cell.style={...styles[k],alignment:{...styles[k].alignment,wrapText:true}};cell.value=v})
 });
 sh.pageSetup.printArea=head.address+':'+sh.getCell(h+items.length,c+8).address;
 return book.xlsx.writeBuffer()
}
$('excel').onclick=safe(async()=>{
 const file=$('file').files[0];ensure(file,'قالب واحد را انتخاب کنید');
 const idx=i,day=s,items=group;
 const out=await workbook(await file.arrayBuffer(),idx,items);
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([out]));link.download=units[idx]+'-'+types[idx]+'-'+day.replaceAll('/','-')+'.xlsx';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
})