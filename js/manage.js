'use strict';
function emptyBlock(message,label,action){return showSticker('empty')+'<p>'+message+'</p>'+btn(label,action,'link')}
function manageButtons(kind,index,paused){
  const args="'"+kind+"',"+index;
  return '<div>'+btn('Sửa','manageItem('+args+')')+(paused!==undefined||['bills','schedules'].includes(kind)?btn(paused?'Tiếp tục':'Dừng','pauseItem('+args+')'):'')+btn('Xóa','eraseItem('+args+')')+'</div>';
}
function budgetList(){
  const keys=Object.keys(db.budgets);
  return keys.length?box('Các hạn mức đã đặt',keys.map((k,i)=>'<div class="row"><div>'+esc(k.slice(0,7))+' · '+esc(k.slice(8)==='*'?'Tất cả':k.slice(8))+'</div>'+money(db.budgets[k])+manageButtons('budgets',i)+'</div>').join('')):'';
}
function renameWallet(i,name){
  const old=db.wallets[i];name=name.trim();
  if(!name||db.wallets.includes(name)&&name!==old){notify('Chọn tên ví khác.');return false}
  db.wallets[i]=name;
  db.openings=Object.fromEntries(Object.entries(db.openings).map(([k,v])=>[k===old?name:k,v]));
  for(const t of [...db.tx,...db.schedules.map(r=>r.transaction)]){
    if(t.wallet===old)t.wallet=name;
    if(t.to===old){t.to=name;if(t.note==='Đến '+old)t.note='Đến '+name}
  }
  if(db.salary?.wallet===old)db.salary.wallet=name;
  if(statementWallet===old)statementWallet=name;
  if(filter.wallet===old)filter.wallet=name;
}
function manageItem(kind,i){
  const item=db[kind][i],budgetKey=Object.keys(db.budgets)[i];
  let fields,values;
  if(kind==='wallets'){fields=nameField();values={name:item}}
  if(kind==='budgets'){fields=amountField('Hạn mức');values={amount:db.budgets[budgetKey]}}
  if(kind==='goals'){fields=nameField()+amountField('Số cần đạt','target')+amountField('Số đã có','saved');values=item}
  if(kind==='bills'){fields=nameField()+amountField()+dateField();values=item}
  if(kind==='schedules'){fields=amountField()+dateField();values={amount:item.transaction.amount,date:item.next}}
  form('Sửa thông tin',fields,d=>{
    if(!confirm('Lưu các thay đổi này?'))return false;
    if(kind==='wallets')return renameWallet(i,d.name);
    if(kind==='budgets'){db.budgets[budgetKey]=d.amount;if(db.demoBudget===budgetKey)delete db.demoBudget;return}
    if(kind==='goals'){d.saved=Number(d.saved.replaceAll('.',''));if(!Number.isSafeInteger(d.saved)||d.saved<0)return false}
    if(kind==='schedules'){item.transaction.amount=d.amount;item.next=d.date;item.anchor=Number(d.date.slice(8));runSchedules()}
    else Object.assign(item,d);
    delete item.demo;
  });
  for(const el of formArea.querySelector('form').elements)if(el.name)el.value=typeof values[el.name]==='number'?fmt(values[el.name]):values[el.name];
}
function withdraw(i){form('Rút bớt tiền mục tiêu',amountField(),d=>{
  if(d.amount>db.goals[i].saved){notify('Số tiền rút vượt số đã có.');return false}
  if(!confirm('Rút số tiền này khỏi mục tiêu?'))return false;
  db.goals[i].saved-=d.amount;delete db.goals[i].demo;
})}
async function eraseItem(kind,i){
  if(kind==='wallets'){
    const w=db.wallets[i];
    if(db.wallets.length===1||base(w)||db.salary?.wallet===w||[...db.tx,...db.schedules.map(r=>r.transaction)].some(t=>t.wallet===w||t.to===w)){
      notify('Cần ít nhất một ví. Ví có số dư gốc, giao dịch hoặc lịch liên kết cần được giữ lại.');return;
    }
  }
  if(!confirm('Xóa mục này khỏi sổ?'))return;
  if(kind==='budgets'){const k=Object.keys(db.budgets)[i];delete db.budgets[k];if(db.demoBudget===k)delete db.demoBudget}
  else{if(kind==='wallets')delete db.openings[db.wallets[i]];db[kind].splice(i,1)}
  if(await save())render();
}
async function pauseItem(kind,i){
  const item=db[kind][i];
  if(!confirm(item.paused?'Tiếp tục lịch này?':'Dừng lịch này?'))return;
  if(kind==='schedules'&&item.paused)while(item.next<today)item.next=nextMonth(item.next,item.anchor);
  item.paused=!item.paused;
  if(await save())render();
}
function reviewBook(){
  formArea.innerHTML='<h2>Chọn dữ liệu muốn giữ</h2><p>Các mục chưa rõ nguồn gốc sẽ được giữ. Bạn có thể kiểm tra và xóa từng mục sau. Sổ sẽ tải một bản JSON trước khi thay đổi.</p>'+btn('Xóa dữ liệu mẫu, giữ lại những gì tôi tự nhập','finishReview(true)','primary')+btn('Đặt lại toàn bộ về 0','resetBook()')+btn('Giữ nguyên','finishReview(false)');
  dlg.showModal();dlg.oncancel=e=>e.preventDefault();dlg.querySelector('.close').hidden=true;
}
function closeReview(){dlg.oncancel=null;dlg.querySelector('.close').hidden=false;if(dlg.open)dlg.close()}
async function finishReview(clean){
  if(clean){downloadData(true,false);removeSamples()}
  db.pendingReview=false;runSchedules();
  if(await save()){closeReview();render();if(!db.setup)openingForm()}
}
async function resetBook(){
  if(prompt('Tải bản sao lưu JSON và đặt lại toàn bộ sổ? Gõ XOA để xác nhận.')!=='XOA')return;
  await writes;downloadData(true,false);
  backupHandle=null;
  const tx=storageDB.transaction('books','readwrite'),store=tx.objectStore('books');
  for(const k of ['backupHandle','fileBackupAt','beforeRestore'])store.delete(k);
  await finished(tx);
  db=defaultState();previous=[];filter={};statementWallet=fromDate=untilDate='';
  if(await save()){localStorage.removeItem(key);closeReview();go(0);openingForm()}
}
async function clearSalary(){
  if(confirm('Xóa lịch nhắc lương? Các khoản thu đã ghi vẫn được giữ.')){
    db.salary=null;delete db.skippedSalary;if(await save())render();
  }
}
startBook();
