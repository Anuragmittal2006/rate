const API='https://api.github.com/repos/Anuragmittal2006/rate/contents/data/suppliers.json';
let D={},sha,wb,T,items=[];
const say=t=>msg.textContent=t;
async function gh(opt={}){const r=await fetch(API,{cache:'no-store',...opt,headers:{Authorization:'Bearer '+localStorage.tok,Accept:'application/vnd.github+json'}});
 if(!r.ok)throw Error(r.status===401||r.status===403?'Token galat ya expire ho gaya. "Token hatayein" dabake naya daalein.':r.status===409?'Kisi aur ne abhi update kiya. Dobara Publish dabayein.':'GitHub error '+r.status);return r.json()}
async function load(){const j=await gh();sha=j.sha;D=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0)))).suppliers;
 const was=sup.value;sup.innerHTML='<option value="">+ Naya supplier</option>'+Object.entries(D).map(([k,s])=>`<option value="${esc(k)}">${esc(s.name)}</option>`).join('');if(D[was])sup.value=was;pick()}
async function start(){login.hidden=!!localStorage.tok;app.hidden=!localStorage.tok;if(localStorage.tok)try{await load()}catch(e){say(e.message)}}
save.onclick=()=>{localStorage.tok=tok.value.trim();tok.value='';say('');start()};
out.onclick=()=>{localStorage.removeItem('tok');start()};
file.onchange=async()=>{const f=file.files[0];if(!f)return;map.hidden=true;say('File padh raha hoon…');
 try{if(/pdf$/i.test(f.name)){
  const lib=await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';
  const doc=await lib.getDocument({data:await f.arrayBuffer()}).promise,lines=[];
  for(let n=1;n<=doc.numPages;n++){const rows=[];for(const i of(await(await doc.getPage(n)).getTextContent()).items){if(!i.str.trim())continue;const y=i.transform[5];let r=rows.find(r=>Math.abs(r.y-y)<=3);if(!r)rows.push(r={y,a:[]});r.a.push(i)}
   rows.sort((a,b)=>b.y-a.y).forEach(r=>lines.push(r.a.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str).join(' ')))}
  wb=null;sheet.hidden=true;table(pdfTable(lines));
 }else{wb=XLSX.read(await f.arrayBuffer());sheet.innerHTML=wb.SheetNames.map(n=>`<option>${esc(n)}</option>`).join('');sheet.hidden=wb.SheetNames.length<2;readSheet()}}
 catch(e){say('File nahi padhi gayi: '+e.message)}};
const readSheet=()=>table(XLSX.utils.sheet_to_json(wb.Sheets[sheet.value],{header:1,defval:''}));
sheet.onchange=readSheet;
function table(all){T=all.length?analyse(all):null;
 if(!T||T.best===undefined){map.hidden=false;items=[];prev.textContent='';pub.disabled=true;say('Is sheet/file mein rate nahi mile. Doosri sheet chunein. Scan wali PDF abhi nahi padhi jaati.');return}
 const sample=i=>T.rows.map(r=>num(r[i])).filter(v=>v>100).slice(0,2).map(v=>'₹'+v).join(', ');
 price.innerHTML=T.prices.map(i=>`<option value="${i}">${esc(T.head[i])}: ${sample(i)}</option>`).join('');price.value=T.best;
 name.innerHTML=T.head.map((h,i)=>`<option value="${i}">${esc(h)}</option>`).join('');name.value=T.name;map.hidden=false;say('');preview()}
function merged(){const old=D[sup.value]?.items||[];if(mode.value==='replace')return items;const m=new Map(old.map(i=>[key(i.size),i]));items.forEach(i=>m.set(i.searchKey,i));return[...m.values()]}
function preview(){if(!T)return;items=toItems(T,+name.value,+price.value);
 const old=new Map((D[sup.value]?.items||[]).map(i=>[key(i.size),i.invoice])),now=new Set(items.map(i=>i.searchKey));
 const changed=items.filter(i=>old.has(i.searchKey)&&old.get(i.searchKey)!==i.invoice),added=items.filter(i=>!old.has(i.searchKey)).length,gone=mode.value==='replace'?[...old.keys()].filter(k=>!now.has(k)).length:0;
 prev.innerHTML=`<p><b>${items.length} items mile.</b> ${changed.length} ke rate badlenge, ${added} naye, ${gone} hatenge.</p>`+items.slice(0,5).map(i=>`<div class="card"><div>${esc(i.size)}</div><b>₹${i.invoice}${old.has(i.searchKey)?`<small>pehle ₹${old.get(i.searchKey)}</small>`:''}</b></div>`).join('');pub.disabled=!items.length}
function pick(){title.value=D[sup.value]?.name||'';del.hidden=!D[sup.value];preview()}
sup.onchange=pick;price.onchange=name.onchange=mode.onchange=preview;
async function commit(change,text){pub.disabled=del.disabled=true;say('Save ho raha hai…');
 try{await load();change();const bytes=new TextEncoder().encode(JSON.stringify({suppliers:D},null,1));let b='';bytes.forEach(c=>b+=String.fromCharCode(c));
  await gh({method:'PUT',body:JSON.stringify({message:text,content:btoa(b),sha})});await load();say('Ho gaya. 1-2 minute mein rates page par dikhenge.')}
 catch(e){say(e.message)}pub.disabled=del.disabled=false}
pub.onclick=()=>{const n=title.value.trim();if(!n)return say('Supplier ka naam likhein.');
 const k=sup.value||key(n)||'s'+Date.now();if(!sup.value&&D[k])return say('Ye supplier pehle se hai, list se chunein.');
 if(!confirm(n+' ke rates publish karein?'))return;
 commit(()=>{D[k]={name:n,updated:new Date().toLocaleDateString('en-CA'),items:merged()};sup.add(new Option(n,k));sup.value=k},'Rates: '+n)};
del.onclick=()=>{const k=sup.value;if(confirm(D[k].name+' ko poora hata dein?'))commit(()=>delete D[k],'Remove '+k)};
start();
