'use strict';
let storageDB, revision=0, writes=Promise.resolve(), previous=[], protectedData=false, backupHandle;
let reportDate=today, incomeMonth=month, statementWallet='', fromDate='', untilDate='';
const stamp=()=>new Date().toISOString();
function requestValue(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function finished(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=tx.onerror=()=>reject(tx.error||Error('Sổ đang được thay đổi ở cửa sổ khác.'))})}
function validDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&iso(new Date(s+'T12:00:00'))===s}
function validateBook(x){
  const positive=n=>Number.isSafeInteger(n)&&n>0;
  const validEntry=t=>t&&positive(t.amount)&&validDate(t.date)&&typeof t.cat==='string'&&x.wallets.includes(t.wallet)&&['Thu','Chi','Chuyển'].includes(t.type)&&(t.type!=='Chuyển'||(x.wallets.includes(t.to)&&t.to!==t.wallet));
  if(!x||!['wallets','cats'].every(k=>Array.isArray(x[k])&&x[k].length&&x[k].every(v=>typeof v==='string'&&v.length))||new Set(x.wallets).size!==x.wallets.length||!Array.isArray(x.tx)||!x.tx.every(validEntry)||!Array.isArray(x.bills)||!x.bills.every(b=>b&&positive(b.amount)&&validDate(b.date))||!Array.isArray(x.goals)||!x.goals.every(g=>g&&positive(g.target)&&Number.isSafeInteger(g.saved)&&g.saved>=0)||!x.budgets||!Object.values(x.budgets).every(positive)||!['₫','VND'].includes(x.unit)||!(x.start>=1&&x.start<=28))throw Error('Sổ không hợp lệ');
  const ids=x.tx.map(t=>t.id).filter(Boolean);
  if(ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length||x.tx.some(t=>t.createdAt&&typeof t.createdAt!=='string'))throw Error('Mã giao dịch không hợp lệ');
  if(x.audit&&(!Array.isArray(x.audit)||!x.audit.every(e=>e&&typeof e.action==='string'&&typeof e.at==='string')))throw Error('Nhật ký không hợp lệ');
  if(x.salary&&(!positive(x.salary.amount)||!Number.isInteger(x.salary.day)||x.salary.day<1||x.salary.day>31||!x.wallets.includes(x.salary.wallet)))throw Error('Thiết lập lương không hợp lệ');
  if(x.openings&&!Object.values(x.openings).every(o=>o&&Number.isSafeInteger(o.openingBalance)&&o.openingBalance>=0&&validDate(o.date)))throw Error('Số dư gốc không hợp lệ');
  if(x.schedules&&!x.schedules.every(r=>validEntry(r.transaction)&&validDate(r.next)&&r.anchor>=1&&r.anchor<=31))throw Error('Lịch không hợp lệ');
}
function upgrade(x,existing){
  if(!x.version && x.tx.some(t=>t.demo)){
    const k=x.tx.find(t=>t.demo).date.slice(0,7)+'|*';if(x.budgets[k]===6000000)x.demoBudget=k;
  }
  if(!x.version){for(const c of ['Thưởng','Làm thêm','Khác'])if(!x.cats.includes(c))x.cats.push(c)}
  if(x.version!==3 && hasSamples(x))x.setup=false;
  x.version=3;x.setup??=existing;x.openings??={};x.audit??=[];x.started??=stamp();x.backupDays??=7;
  for(const w of x.wallets)if(!Object.hasOwn(x.openings,w))Object.defineProperty(x.openings,w,{value:{openingBalance:0,date:today},enumerable:true,writable:true,configurable:true});
  for(const t of x.tx){t.id ||= crypto.randomUUID();t.createdAt ||=stamp();t.updatedAt ||=t.createdAt}
  return x;
}
function delta(t,w){
  if(!w)return t.type==='Chuyển'?0:t.amount*(t.type==='Thu'?1:-1);
  if(t.type==='Chuyển'&&t.to===w)return t.amount;
  return t.wallet===w?t.amount*(t.type==='Thu'?1:-1):0;
}
function base(w){return w?(db.openings[w]?.openingBalance||0):db.wallets.reduce((s,n)=>s+base(n),0)}
function balance(w,date=today,exclude){return db.tx.reduce((s,t)=>s+(t.date<=date&&t!==exclude?delta(t,w):0),base(w))}
function daySummary(date){
  const a=db.tx.filter(t=>t.date===date),income=total(a,'Thu'),expense=total(a,'Chi'),closing=balance('',date);
  return {opening:closing-income+expense,income,expense,closing};
}
function dailyIndex(){
  const dates=new Set([today,...db.tx.map(t=>t.date),...Object.values(db.openings).map(o=>o.date)]);
  const days={},ordered=[...dates].sort();let running=base();const flows=new Map();
  for(const t of db.tx)flows.set(t.date,(flows.get(t.date)||0)+delta(t));
  const cursor=new Date(ordered[0]+'T12:00:00');
  for(let d=iso(cursor);d<=ordered.at(-1);cursor.setDate(cursor.getDate()+1),d=iso(cursor)){days[d]={opening:running,closing:running+(flows.get(d)||0)};running=days[d].closing}
  return days;
}
function auditChanges(){
  const old=new Map(previous.map(t=>[t.id,t])),at=stamp();
  for(const t of db.tx){
    const before=old.get(t.id);old.delete(t.id);
    if(JSON.stringify(before)===JSON.stringify(t))continue;
    t.updatedAt=at;db.audit.push({action:before?'Sửa':'Thêm',at,before:before||null,after:structuredClone(t)});
  }
  for(const before of old.values())db.audit.push({action:'Xóa',at,before,after:null});
  previous=structuredClone(db.tx);
}
function save(){
  upgrade(db,true);auditChanges();db.daily=dailyIndex();const snapshot=structuredClone(db);
  const operation=writes.then(async()=>{
    const tx=storageDB.transaction('books','readwrite'),done=finished(tx),store=tx.objectStore('books'),read=store.get('revision');
    read.onsuccess=()=>{if((read.result||0)!==revision){tx.abort();return}store.put(snapshot,'current');store.put(revision+1,'revision')};
    await done;revision++;
    if(backupHandle)try{const stream=await backupHandle.createWritable();await stream.write(JSON.stringify(snapshot));await stream.close();db.lastBackup=stamp();const meta=storageDB.transaction('books','readwrite');meta.objectStore('books').put(db.lastBackup,'fileBackupAt');await finished(meta)}catch{backupHandle=null;notify('Hãy chọn lại tệp sao lưu tự động.')}
    return true;
  });
  writes=operation.catch(()=>{document.body.inert=true;alert('Chưa lưu được thay đổi. Hãy mở lại sổ để đọc phiên bản đã lưu.');return false});return writes;
}
async function storeRecovery(){await writes;const tx=storageDB.transaction('books','readwrite');tx.objectStore('books').put(structuredClone(db),'beforeRestore');await finished(tx)}
async function startBook(){
  try{
    const req=indexedDB.open('SoftRedFinance',1);req.onupgradeneeded=()=>req.result.createObjectStore('books');storageDB=await requestValue(req);
    const store=storageDB.transaction('books').objectStore('books');
    const [stored,rev,handle,fileBackupAt]=await Promise.all(['current','revision','backupHandle','fileBackupAt'].map(k=>requestValue(store.get(k))));
    revision=rev||0;const legacy=stored?null:localStorage.getItem(key);
    const book=stored||(legacy?JSON.parse(legacy):db);validateBook(book);db=upgrade(book,Boolean(stored||legacy));
    if(fileBackupAt&&(!db.lastBackup||fileBackupAt>db.lastBackup))db.lastBackup=fileBackupAt;
    previous=stored?structuredClone(db.tx):[];const calculated=dailyIndex();const mismatch=stored?.daily&&Object.entries(stored.daily).some(([d,v])=>calculated[d]?.opening!==v.opening||calculated[d]?.closing!==v.closing);
    if(handle&&await handle.queryPermission({mode:'readwrite'})==='granted')backupHandle=handle;
    if(mismatch)alert('Số dư theo ngày cần cập nhật. Sổ sẽ tính lại từ các giao dịch.');
    runSchedules();if(!await save())return;
    render();if(!db.setup)openingForm();
    navigator.storage?.persist?.().then(v=>{protectedData=v;if(page===7)render()}).catch(()=>{});
  }catch{app.textContent='Không thể mở sổ. Kiểm tra quyền lưu trữ của trình duyệt rồi tải lại trang.';document.querySelector('header').inert=true}
}
function hasSamples(book){
  return Boolean(book.demoBudget||['tx','goals','bills'].some(k=>book[k].some(item=>item.demo)));
}
function removeSamples(){
  for(const k of ['tx','goals','bills'])db[k]=db[k].filter(item=>!item.demo);
  if(db.demoBudget)delete db.budgets[db.demoBudget];
  delete db.demoBudget;
}
function openingForm(){
  const samples=hasSamples(db);

  const fields=db.wallets.map((w,i)=>amountField(esc(w),'w'+i)).join('')+field('Thêm ví (tùy chọn)','newWallet','<@ maxlength="80">')+amountField('Số dư ví mới','newBalance');
  form('Thiết lập sổ của tôi',(samples?'<p>Khi lưu, sổ sẽ bỏ dữ liệu mẫu và giữ các giao dịch bạn tự ghi.</p>':'')+'<p>Nhập số dư ban đầu của từng ví. Sổ sẽ cộng thu và trừ chi đã ghi từ số tiền này.</p>'+fields,d=>{
    const amounts=db.wallets.map((w,i)=>Number(d['w'+i].replaceAll('.','')));
    const name=d.newWallet.trim(),extra=Number(d.newBalance.replaceAll('.',''));
    if(![...amounts,extra].every(n=>Number.isSafeInteger(n)&&n>=0)||(!name&&extra)||(name&&db.wallets.includes(name))){notify('Kiểm tra lại tên ví và số dư.');return false}
    if(db.setup&&!confirm('Lưu thay đổi số dư ban đầu cho các ví?'))return false;
    if(samples)removeSamples();
    if(name){db.wallets.push(name);amounts.push(extra)}
    db.openings=Object.fromEntries(db.wallets.map((w,i)=>[w,{openingBalance:amounts[i],date:today}]));db.setup=true;
  },'Lưu số dư ban đầu');
  db.wallets.forEach((w,i)=>formArea.querySelector('[name=w'+i+']').value=fmt(base(w)));formArea.querySelector('[name=newBalance]').value='0';
  if(!db.setup){dlg.querySelector('.close').hidden=true;dlg.oncancel=e=>e.preventDefault();dlg.addEventListener('close',()=>{dlg.querySelector('.close').hidden=false;dlg.oncancel=null},{once:true})}
  if(!db.setup&&!db.tx.length&&!db.goals.length&&!db.bills.length&&!Object.keys(db.budgets).length)formArea.insertAdjacentHTML('beforeend',btn('Dùng dữ liệu mẫu để xem thử','useDemo()'));
}
async function useDemo(){demo();db.demoBudget=month+'|*';db.setup=true;dlg.close();if(await save())render()}
const isSalary=t=>t.type==='Thu'&&(t.salary===true||t.cat==='Lương');
function allowEntry(t,old){
  if(t.date>today){notify('Chọn ngày hôm nay hoặc ngày đã qua.');return false}
  if(t.type!=='Thu'&&t.amount>balance(t.wallet,t.date,old)&&!confirm('Khoản này vượt số dư ví. Bạn vẫn muốn lưu?'))return false;
  if(isSalary(t)&&db.tx.some(x=>x!==old&&isSalary(x)&&(x.salaryPeriod||x.date.slice(0,7))===(t.salaryPeriod||t.date.slice(0,7)))&&!confirm('Tháng này đã có lương. Ghi thêm một khoản riêng?'))return false;
  return true;
}
function receipt(t){const salary=isSalary(t);return {message:(salary?'Đã nhận lương ':t.type==='Chi'?'Đã chi ':'Đã thu ')+money(t.amount)+(t.type==='Chi'?' · Số dư còn ':' · Số dư hiện tại ')+money(balance())}}
function salaryFields(){return amountField()+sel('Ví nhận','wallet',db.wallets)}
function salaryForm(reminderPeriod=''){
  form('Nhận lương',salaryFields()+dateField()+field('Ghi chú','note','<@ maxlength="160">'),d=>{
    const t={...d,type:'Thu',cat:'Lương',salary:true,salaryPeriod:reminderPeriod||d.date.slice(0,7)};if(!allowEntry(t))return false;db.tx.push(t);return receipt(t)
  },'Xác nhận nhận lương');prefillSalary();
}
function prefillSalary(){if(db.salary){formArea.querySelector('[name=amount]').value=fmt(db.salary.amount);formArea.querySelector('[name=wallet]').value=db.salary.wallet}}
function salarySetup(){form('Thiết lập lương',salaryFields()+field('Ngày nhận hằng tháng','day','<@ type="number" required min="1" max="31" value="'+(db.salary?.day||1)+'">'),d=>{db.salary={...d,day:+d.day,from:db.salary?.from||month}});prefillSalary()}
function skipSalary(period){db.skippedSalary ||= [];db.skippedSalary.push(period);save();render()}
function reminders(){
  let html='';
  if(db.salary){
    const cursor=new Date((db.salary.from||month)+'-01T12:00:00');
    const received=new Set(db.tx.filter(isSalary).map(t=>t.salaryPeriod||t.date.slice(0,7)));
    for(;iso(cursor).slice(0,7)<=month;cursor.setMonth(cursor.getMonth()+1)){
      const period=iso(cursor).slice(0,7),lastDay=new Date(cursor.getFullYear(),cursor.getMonth()+1,0).getDate();
      const due=period+'-'+String(Math.min(db.salary.day,lastDay)).padStart(2,'0');
      if(due>today||received.has(period)||db.skippedSalary?.includes(period))continue;
      html+=box(due===today?'Hôm nay là ngày nhận lương, bạn đã nhận chưa?':'Bạn đã nhận lương tháng '+period+' chưa?',money(db.salary.amount)+btn('Xác nhận',"salaryForm('"+period+"')")+btn('Tháng này không có',"skipSalary('"+period+"')"));
      break;
    }
  }
  if(db.backupDays&&Date.now()-Date.parse(db.lastBackup||db.started)>=db.backupDays*864e5)html+=box('Đã đến lúc sao lưu sổ',btn('Tải JSON','downloadData(true)'));
  return html;
}
function dayPanel(d,list){
  const s=daySummary(d),a=db.tx.filter(t=>t.date===d);
  const numbers=Object.entries({'Đầu ngày':s.opening,'Tổng thu':s.income,'Tổng chi':s.expense,'Cuối ngày':s.closing}).map(([k,v])=>'<div class="row">'+k+'<b>'+money(v)+'</b></div>').join('');
  const days=Math.round((Date.parse(today)-Date.parse(range('Tháng')[0]))/864e5)+1;
  const avg=Math.round(total(transactions('Tháng').filter(t=>t.date<=today),'Chi')/days);
  return box(list?'Hôm nay':'Số dư ngày '+esc(d),numbers+(list?'<p>Trung bình mỗi ngày từ đầu kỳ: '+money(avg)+' · Chênh lệch hôm nay: '+money(s.expense-avg)+'</p>'+rows(a):''));
}
function reportControls(){const a=db.tx.filter(t=>t.date.startsWith(incomeMonth)&&t.type==='Thu');return (period==='Ngày'?'<label>Ngày báo cáo<input type="date" value="'+reportDate+'" onchange="if(this.value){reportDate=this.value;render()}"></label>'+dayPanel(reportDate,false):'')+box('Thu nhập theo tháng','<input aria-label="Tháng thu nhập" type="month" value="'+incomeMonth+'" onchange="if(this.value){incomeMonth=this.value;render()}"><p>Lương: '+money(sum(a.filter(isSalary)))+' · Tổng thu: '+money(sum(a))+'</p>')}
function entryActions(t){const i=db.tx.indexOf(t);return '<span>'+btn('Sửa','editEntry('+i+')')+btn('Xóa','deleteEntry('+i+')')+'</span>'}
function editEntry(i){
  const t=db.tx[i],transfer=t.type==='Chuyển';
  form('Sửa giao dịch',amountField()+sel('Ví','wallet',db.wallets)+(transfer?sel('Ví đến','to',db.wallets):sel('Loại','type',['Thu','Chi'])+sel('Danh mục','cat',[...new Set([...db.cats,t.cat])]))+dateField()+field('Ghi chú','note','<@ maxlength="160">'),d=>{
    const updated={...t,...d,salary:d.type==='Thu'&&d.cat==='Lương'};
    if(transfer&&updated.wallet===updated.to){notify('Chọn hai ví khác nhau');return false}
    if(!allowEntry(updated,t)||!confirm('Lưu thay đổi giao dịch?'))return false;Object.assign(t,updated,{demo:false});
  });
  for(const input of formArea.querySelector('form').elements)if(input.name)input.value=input.name==='amount'?fmt(t.amount):t[input.name]||'';
}
async function deleteEntry(i){if(confirm('Xóa giao dịch này và tính lại số dư?')){db.tx.splice(i,1);if(await save()){render();notify('Đã xóa giao dịch')}}}
function statement(){
  const ordered=[...db.tx].sort((a,b)=>a.date.localeCompare(b.date)||a.createdAt.localeCompare(b.createdAt));
  let running=base(statementWallet);const lines=[];
  for(const t of ordered){if(statementWallet&&t.wallet!==statementWallet&&t.to!==statementWallet)continue;
    running+=delta(t,statementWallet);if((fromDate&&t.date<fromDate)||(untilDate&&t.date>untilDate))continue;
    lines.push('<tr><td>'+esc(t.date)+'</td><td>'+esc(t.type)+' · '+esc(t.wallet)+(t.to?' → '+esc(t.to):'')+'</td><td>'+money(t.amount)+'</td><td>'+money(running)+'</td></tr>');
  }
  return box('Sao kê','<div class="filters"><label>Ví<select onchange="statementWallet=this.value;render()"><option value="">Tất cả</option>'+db.wallets.map(w=>'<option '+(w===statementWallet?'selected':'')+'>'+esc(w)+'</option>').join('')+'</select></label>'+['Từ ngày','Đến ngày'].map((l,i)=>'<label>'+l+'<input type="date" value="'+(i?untilDate:fromDate)+'" onchange="'+(i?'untilDate':'fromDate')+'=this.value;render()"></label>').join('')+'</div><div class="tableWrap"><table><tr><th>Ngày</th><th>Giao dịch</th><th>Số tiền</th><th>Số dư sau giao dịch</th></tr>'+lines.join('')+'</table></div>'+(lines.length?'':showSticker('empty')));
}
async function chooseBackup(){try{const h=await showSaveFilePicker({suggestedName:'soft-red.json'});const tx=storageDB.transaction('books','readwrite');tx.objectStore('books').put(h,'backupHandle');await finished(tx);backupHandle=h;db.lastBackup=stamp();await save();render()}catch(e){if(e.name!=='AbortError')notify('Chưa ghi được tệp. Hãy tải JSON thủ công.')}}
function ledgerSettings(){
  return box('Sổ tài chính',btn('Sửa số dư ban đầu','openingForm()')+btn('Thiết lập lương','salarySetup()'))+
    box('Sao lưu sổ','<p>Dữ liệu nằm trong trình duyệt và thiết bị này. Xóa dữ liệu duyệt web, dùng chế độ ẩn danh hoặc đổi máy có thể làm mất sổ. Hãy sao lưu định kỳ.</p><p>'+(protectedData?'Dữ liệu đã được bảo vệ':'Chưa được bảo vệ')+'</p><p>Lần sao lưu gần nhất: '+(db.lastBackup?new Date(db.lastBackup).toLocaleString('vi-VN'):'Chưa sao lưu')+'</p><label>Nhắc sao lưu<select onchange="db.backupDays=+this.value;save();render()">'+[1,7,30,0].map(n=>'<option value="'+n+'" '+(db.backupDays===n?'selected':'')+'>'+(n?n+' ngày':'Tắt')+'</option>').join('')+'</select></label>'+('showSaveFilePicker'in window?btn('Chọn tệp sao lưu tự động','chooseBackup()'):''))+
    box('Xem thử sticker',Object.entries(stickerNames).map(([k,n])=>'<div class="row">'+showSticker(k)+esc(n)+'</div>').join(''))+
    box('Nhật ký thay đổi','<details><summary>Xem lịch sử ('+db.audit.length+')</summary>'+db.audit.slice().reverse().map(e=>'<details><summary>'+esc(e.action)+' · '+esc(e.at)+'</summary><pre>'+esc(JSON.stringify(e.before,null,2))+' → '+esc(JSON.stringify(e.after,null,2))+'</pre></details>').join('')+'</details>');
}
startBook();
