const key=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]/g,'');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>{const s=String(v??'').replace(/[₹,\s]/g,'');return /^\d+(\.\d+)?$/.test(s)?Math.round(+s):null};
// Excel rows -> {head, rows, name, prices, best}
function analyse(all){
 let h=all.findIndex((r,i)=>i<20&&r.some(c=>/desc|size|sku|product|item/i.test(c))&&r.filter(c=>String(c??'').trim()).length>1);
 const head=Array.from({length:Math.max(...all.map(r=>r.length))},(_,i)=>String(all[h]?.[i]??'').trim()||'Column '+String.fromCharCode(65+i));
 const rows=all.slice(h+1);
 const count=f=>head.map((_,i)=>rows.filter(r=>f(r[i])).length);
 const nums=count(v=>num(v)>100),text=count(v=>/[a-z ].*\d|\d.*[a-z ]/i.test(v??'')&&String(v).includes(' '));
 const name=text.indexOf(Math.max(...text));
 const prices=head.map((_,i)=>i).filter(i=>i!==name&&!/code/i.test(head[i])&&nums[i]>Math.max(...nums)*.3);
 const best=[...prices].reverse().find(i=>/net|final|invoice|nlc/i.test(head[i]))??prices.at(-1);
 return{head,rows,name,prices,best};
}
// PDF text lines -> same table: code, name, trailing price columns
function pdfTable(lines){
 const P=lines.map(l=>{const t=l.trim().split(/\s+/),p=[];while(t.length>2&&num(t.at(-1))>100)p.unshift(t.pop());
  const code=/^[A-Z0-9]{5,}$/.test(t[0])&&/\d{4}/.test(t[0])&&!t[0].includes('/')?t.shift():'';return{code,n:t.join(' '),p}}).filter(x=>x.p.length&&/\d/.test(x.n));
 const w=Math.max(1,...P.map(x=>x.p.length));
 return[['Code','Product description',...Array.from({length:w},(_,i)=>'Rate '+(i+1))],...P.map(x=>[x.code,x.n,...Array(w-x.p.length).fill(''),...x.p])];
}
function toItems(t,name,price){const m=new Map();for(const r of t.rows){const size=String(r[name]??'').trim(),invoice=num(r[price]);if(size&&invoice>0)m.set(key(size),{size,invoice,searchKey:key(size)})}return[...m.values()]}
if(typeof module!=='undefined')module.exports={key,num,analyse,pdfTable,toItems};
