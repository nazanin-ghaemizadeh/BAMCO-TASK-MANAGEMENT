(()=>{'use strict';
const q=(s,r=document)=>r?.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),fa=v=>String(v??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]),money=v=>fa(window.BamcoMoney.format(v??'0')),bucket='petty-cash-private';
// Expense factors in the accounting system's display order. Saved legacy
// categories remain available when editing their original entries.
const categories=Object.freeze([
 'کرایه حمل',
 'ایاب و ذهاب',
 'اثاثه و ملزومات مصرفی',
 'آب، برق، گاز و سوخت مصرفی',
 'تلفن، پست و تلگراف',
 'آبدارخانه، مراسم و تشریفات',
 'مطبوعات',
 'حق‌الزحمه مشاوران و کارشناسان',
 'هزینه تحقیقات و آزمایشگاه',
 'هزینه‌های شارژ ساختمان',
 'کمک به سازمان‌ها و مراکز دولتی',
 'حق عضویت در سازمان‌ها',
 'ثبتی، محضری و حقوقی',
 'فضای سبز',
 'سیستم‌ها و کامپیوتر',
 'تست و محیط زیست و اخذ ISO',
 'اجاره محل',
 'ورزشی',
 'سفر و مأموریت',
 'هزینه‌های خودرو',
 'خدمات غیرتولیدی',
 'هزینه‌های گمرکی و ترخیص',
 'هزینه حسابرسی',
 'هزینه بیمه',
 'مالیات‌های متفرقه',
 'هزینه مالی فروش',
 'هزینه‌های پرسنلی',
 'مواد مصرفی تولید',
 'هزینه تعمیرات و نگهداری وسایل نقلیه',
 'مالیات',
 'کارمزد بانکی',
 'خدمات فروش',
 'حقوق',
 'نمایندگی‌ها',
 'هزینه تعمیرات و نگهداری ساختمان',
 'هزینه تعمیرات و نگهداری اثاثه',
 'تنخواه',
 'خدمات پلاک و کارت هوشمند',
 'هزینه تعمیرات و نگهداری ماشین‌آلات',
 'انتقالی (بانک)',
 'اموال',
 'تعمیرات و نگهداری تأسیسات',
 'حساب‌های دریافتنی از کارکنان',
 'دشارژ'
]);
const categoryAliases=Object.freeze({
 'ایاب ذهاب':'ایاب و ذهاب',
 'آبدارخانه، مراسم تشریفات':'آبدارخانه، مراسم و تشریفات',
 'حق الزحمه مشاوران و کارشناسان':'حق‌الزحمه مشاوران و کارشناسان',
 'هزینه های شارژ ساختمان':'هزینه‌های شارژ ساختمان',
 'کمک به سازمانها و مراکز دولتی':'کمک به سازمان‌ها و مراکز دولتی',
 'حق عضویت در سازمانها':'حق عضویت در سازمان‌ها',
 'ثبتی و محضری حقوقی':'ثبتی، محضری و حقوقی',
 'سیستمها و کامپیوتر':'سیستم‌ها و کامپیوتر',
 'سفر و ماموریت':'سفر و مأموریت',
 'هزینه های خودرو':'هزینه‌های خودرو',
 'هزینه های گمرکی و ترخیص':'هزینه‌های گمرکی و ترخیص',
 'مالیاتهای متفرقه':'مالیات‌های متفرقه',
 'هزینه های پرسنلی':'هزینه‌های پرسنلی',
 'هزینه تعمیرات و نگهداری وسائط نقلیه':'هزینه تعمیرات و نگهداری وسایل نقلیه',
 'نمایندگیها':'نمایندگی‌ها',
 'خدمات پلاک-کارت هوشمند':'خدمات پلاک و کارت هوشمند',
 'هزینه تعمیرات و نگهداری ماشین آلات':'هزینه تعمیرات و نگهداری ماشین‌آلات',
 'انتقالی(بانک)':'انتقالی (بانک)',
 'تعمیرات نگهداری تاسیسات':'تعمیرات و نگهداری تأسیسات',
 'حسابهای دریافتنی ازکارکنان':'حساب‌های دریافتنی از کارکنان'
});
const categoryLabel=value=>Object.hasOwn(categoryAliases,value)?categoryAliases[value]:String(value||'');
function setCategoryOptions(field,type,savedCategory){
 if(type==='receipt'){
  field.replaceChildren(new Option('واریز تنخواه','واریز تنخواه',true,true));
  return;
 }
 const current=categoryLabel(savedCategory);
 // Preserve a historical value for an unchanged edit, without adding it to
 // the fixed list presented to users.
 const legacy=current&&!categories.includes(current)?`<option value="${esc(current)}" data-legacy hidden>${esc(current)}</option>`:'';
 field.innerHTML='<option value="">انتخاب دسته‌بندی</option>'+legacy+categories.map(value=>`<option value="${esc(value)}">${esc(value)}</option>`).join('');
 field.value=current;
}
function categoryPicker(field,dialog){
 dialog._cashCategoryCleanup?.();
 const wrapper=field.parentElement;
 wrapper.className='cash-category-picker';
 field.className='cash-category-native';
 field.tabIndex=-1;
 field.setAttribute('aria-hidden','true');
 const trigger=document.createElement('button'),menu=document.createElement('div');
 trigger.type='button';trigger.className='cash-category-trigger';trigger.id='cashCategoryTrigger';
 trigger.setAttribute('role','combobox');trigger.setAttribute('aria-haspopup','listbox');
 trigger.setAttribute('aria-labelledby','cashCategoryLabel');trigger.setAttribute('aria-expanded','false');
 trigger.setAttribute('aria-controls','cashCategoryMenu');trigger.setAttribute('aria-autocomplete','none');
 trigger.setAttribute('aria-required','true');
 menu.id='cashCategoryMenu';menu.className='cash-category-menu';menu.hidden=true;
 menu.setAttribute('role','listbox');menu.setAttribute('aria-labelledby','cashCategoryLabel');
 wrapper.append(trigger,menu);
 let options=[],active=-1,typed='',typedAt=0;
 const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');trigger.removeAttribute('aria-activedescendant')};
 const position=()=>{
  if(menu.hidden)return;
  const rect=trigger.getBoundingClientRect(),box=dialog.getBoundingClientRect();
  const top=Math.max(0,box.top)+10,bottom=Math.min(window.innerHeight,box.bottom)-10;
  const above=Math.max(0,rect.top-top-6),below=Math.max(0,bottom-rect.bottom-6);
  const upward=below<180&&above>below;
  menu.classList.toggle('opens-up',upward);
  menu.style.maxHeight=`${Math.min(260,upward?above:below)}px`;
 };
 const activate=index=>{
  active=Math.max(0,Math.min(options.length-1,index));
  [...menu.children].forEach((item,i)=>item.classList.toggle('is-active',i===active));
  const item=menu.children[active];if(!item)return;
  trigger.setAttribute('aria-activedescendant',item.id);
  if(item.offsetTop<menu.scrollTop)menu.scrollTop=item.offsetTop;
  else if(item.offsetTop+item.offsetHeight>menu.scrollTop+menu.clientHeight)menu.scrollTop=item.offsetTop+item.offsetHeight-menu.clientHeight;
 };
 const refresh=()=>{
  close();
  options=[...field.options].filter(option=>option.value&&!option.hasAttribute('data-legacy'));
  trigger.textContent=field.selectedOptions[0]?.textContent||'انتخاب دسته‌بندی';
  trigger.classList.toggle('is-placeholder',!field.value);
  trigger.disabled=options.length===1;
  menu.innerHTML=options.map((option,i)=>`<div id="cashCategoryOption${i}" role="option" tabindex="-1" aria-selected="${option.value===field.value}" data-category-index="${i}">${esc(option.textContent)}</div>`).join('');
 };
 const open=()=>{
  if(trigger.disabled)return;
  menu.hidden=false;trigger.setAttribute('aria-expanded','true');position();
  activate(Math.max(0,options.findIndex(option=>option.value===field.value)));
 };
 const choose=index=>{
  if(!options[index])return;
  field.value=options[index].value;
  field.dispatchEvent(new Event('input',{bubbles:true}));
  field.dispatchEvent(new Event('change',{bubbles:true}));
  trigger.focus();
 };
 trigger.onclick=()=>menu.hidden?open():close();
 trigger.onkeydown=event=>{
  const {key}=event;
  if(key==='Escape'&&!menu.hidden){event.preventDefault();event.stopPropagation();close();return}
  if(key==='Tab'){close();return}
  if(['ArrowDown','ArrowUp','Home','End','Enter',' '].includes(key)){
   event.preventDefault();
   if(menu.hidden){open();if(key==='End')activate(options.length-1);return}
   if(key==='Enter'||key===' ')choose(active);
   else activate(key==='Home'?0:key==='End'?options.length-1:active+(key==='ArrowDown'?1:-1));
  }else if(key.length===1&&!event.ctrlKey&&!event.altKey&&!event.metaKey){
   event.preventDefault();if(menu.hidden)open();
   typed=Date.now()-typedAt<700?typed+key:key;typedAt=Date.now();
   const index=options.findIndex(option=>option.textContent.startsWith(typed));if(index>=0)activate(index);
  }
 };
 menu.onmousedown=event=>{if(event.target.closest('[data-category-index]'))event.preventDefault()};
 menu.onclick=event=>{const option=event.target.closest('[data-category-index]');if(option)choose(Number(option.dataset.categoryIndex))};
 const outside=event=>{if(!wrapper.contains(event.target))close()};
 const scroll=event=>{if(!menu.contains(event.target))close()};
 const invalid=event=>{event.preventDefault();trigger.focus();open()};
 const cancel=event=>{if(!menu.hidden){event.preventDefault();close()}};
 const cleanup=()=>{
  close();document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside);
  document.removeEventListener('scroll',scroll,true);window.removeEventListener('resize',position);
  dialog.removeEventListener('cancel',cancel);dialog.removeEventListener('close',cleanup);
  field.removeEventListener('change',refresh);field.removeEventListener('invalid',invalid);
 };
 document.addEventListener('pointerdown',outside);document.addEventListener('focusin',outside);
 document.addEventListener('scroll',scroll,true);window.addEventListener('resize',position);
 dialog.addEventListener('cancel',cancel);dialog.addEventListener('close',cleanup);
 field.addEventListener('change',refresh);field.addEventListener('invalid',invalid);
 dialog._cashCategoryCleanup=cleanup;
 return {refresh};
}
let entries=[],attachments=[],loaded=false,busy=false,loadPending=null;const signed=e=>e.status==='void'?'0':e.entry_type==='receipt'?String(e.amount||'0'):window.BamcoMoney.subtract('0',e.amount||'0');
const has=action=>window.BamcoAccess?.can?.('pettyCash',action||'view')===true;
const denied=action=>window.BamcoAccess?.denied?.('pettyCash',action||'view');
async function ensureAccess(action='view'){const access=window.BamcoAccess;if(state?.token&&!access?.isReady?.())await access?.refresh?.();return !!state?.token&&has(action)}
async function load(){if(loadPending)return loadPending;if(!await ensureAccess())return;if(loadPending)return loadPending;busy=true;loadPending=(async()=>{try{[entries,attachments]=await Promise.all([selectAll('petty_cash_entries','select=id,entry_no,event_date,entry_type,amount::text,category,counterparty,responsible_id,description,document_no,payment_method,cost_center,notes,status,void_reason,created_by,updated_by,created_at,updated_at,version&order=event_date.asc,entry_no.asc'),selectAll('petty_cash_attachments','select=*&order=created_at.desc')]);loaded=true;render()}catch(e){const error=q('#pettyCashError');if(error)error.textContent=e.message}finally{busy=false;loadPending=null}})();return loadPending}
const orderedEntries=()=>entries.filter(e=>e.status!=='void').sort((a,b)=>String(a.event_date||'').localeCompare(String(b.event_date||''))||Number(a.entry_no||0)-Number(b.entry_no||0)||String(a.id).localeCompare(String(b.id)));
const validEntry=e=>e.status!=='void';
const activeExpense=e=>validEntry(e)&&e.entry_type==='expense';
const attachmentCount=e=>attachments.filter(a=>String(a.entry_id)===String(e.id)).length;
// Compute each historical balance oldest first, then present newest first.
function reportEntries(){
 let balance='0';
 const ordered=orderedEntries();
 for(const [index,e] of ordered.entries()){balance=window.BamcoMoney.add(balance,signed(e));e._balance=balance;e._rowNumber=index+1}
 return ordered.reverse();
}
function render(){
 let balance='0',received='0',spent='0';
 const ordered=reportEntries();
 for(const e of ordered){
  balance=window.BamcoMoney.add(balance,signed(e));
  if(e.entry_type==='receipt')received=window.BamcoMoney.add(received,e.amount);
  else spent=window.BamcoMoney.add(spent,e.amount);
 }
 q('#pettyCashSummary').innerHTML=`<article><small>مانده تنخواه</small><strong>${money(balance)} ریال</strong></article><article><small>جمع دریافت</small><strong>${money(received)} ریال</strong></article><article><small>جمع هزینه</small><strong>${money(spent)} ریال</strong></article><article><small>تعداد رویداد</small><strong>${fa(ordered.length)}</strong></article>`;
 q('#pettyCashBody').innerHTML=ordered.map(e=>`<tr class="${e.status==='void'?'void':''}" data-entry="${e.id}"><td>${fa(e._rowNumber)}</td><td>${jalaliText(e.event_date)}</td><td><span class="cash-type ${e.entry_type}">${e.entry_type==='receipt'?'دریافت':'هزینه'}</span></td><td>${money(e.amount)}</td><td>${money(e._balance)}</td><td>${esc(categoryLabel(e.category))}</td><td>${esc(profileLabel(e.responsible_id))}</td><td>${esc(e.payment_method||'—')}</td><td>${esc(e.description||'')}</td><td>${fa(attachmentCount(e))}</td><td><button class="ghost" data-detail="${e.id}">مشاهده</button></td></tr>`).join('')||'<tr><td colspan="11">هنوز رویداد مالی ثبت نشده است.</td></tr>';
 window.bamcoReferenceTable?.refresh?.(q('#pettyCashView .cash-table table'),{filters:true});
}
const profileOptions=()=>[...(state.profiles||[]),state.profile].filter((p,i,a)=>p&&p.active!==false&&a.findIndex(x=>x.id===p.id)===i).map(p=>`<option value="${p.id}">${esc(p.display_name||p.full_name)}</option>`).join('');
function form(row){let committedPayload=null;const uploadedFiles=new Set(),action=row?'edit':'create';if(!has(action))return denied(action);let d=q('#pettyCashDialog');if(!d){d=document.createElement('dialog');d.id='pettyCashDialog';d.className='modal cash-dialog';document.body.append(d)}d.innerHTML=`<form><div class="modal-head"><div><h3>${row?'ویرایش رویداد':'ثبت رویداد مالی'}</h3><p>مبالغ به ریال ثبت می‌شوند.</p></div><button type="button" data-close>×</button></div><div class="cash-form"><label>نوع<select name="entry_type"><option value="expense">هزینه</option><option value="receipt">دریافت</option></select></label><label>تاریخ<input type="date" name="event_date" required></label><label>مبلغ (ریال)<input type="text" inputmode="decimal" name="amount" data-money-input data-money-digits="fa" data-money-min="1" data-money-scale="0" data-money-integer-digits="18" required></label><label>متولی<select name="responsible_id" required>${profileOptions()}</select></label><div class="cash-category-field"><span id="cashCategoryLabel">دسته‌بندی</span><div><select name="category" aria-label="دسته‌بندی" required></select></div></div><label>روش پرداخت<select name="payment_method"><option>کارت</option><option>نقدی</option><option>انتقال بانکی</option><option>چک</option><option>سایر</option></select></label><label class="wide">شرح رویداد (اختیاری)<textarea name="description" maxlength="1500"></textarea></label><label class="wide">ضمیمه‌ها<input type="file" name="files" multiple accept=".pdf,.docx,.xlsx,.png,.jpg,.jpeg"><small>هر فایل حداکثر ۲۵ مگابایت</small></label></div><p class="form-error"></p><div class="modal-actions"><button type="button" class="ghost" data-close>انصراف</button><button class="primary" type="submit">ذخیره</button></div></form>`;const f=d.querySelector('form'),set=(n,v)=>{if(f.elements[n])f.elements[n].value=v??''};if(row)['entry_type','event_date','amount','responsible_id','payment_method','description'].forEach(n=>set(n,row[n]));else{set('event_date',new Date().toISOString().slice(0,10));set('responsible_id',state.profile.id)}
 const {entry_type,category}=f.elements;
 const picker=categoryPicker(category,d);
 const refreshCategories=()=>{setCategoryOptions(category,entry_type.value,row?.entry_type==='expense'?row.category:'');picker.refresh()};
 refreshCategories();
 entry_type.onchange=refreshCategories;
 window.BamcoMoney.bind(f);d.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>d.close());f.onsubmit=async ev=>{ev.preventDefault();if(!has(action))return denied(action);const button=f.querySelector('[type=submit]');if(button.disabled)return;button.disabled=true;try{for(const file of f.elements.files.files)if(file.size>25*1024*1024)throw Error(`حجم «${file.name}» بیش از ۲۵ مگابایت است.`);const data=Object.fromEntries(new FormData(f));delete data.files;delete data.event_date_text;if(data.entry_type==='receipt')data.category='واریز تنخواه';else if(!categories.includes(data.category)&&!(row?.entry_type==='expense'&&data.category===row.category))throw Error('دسته‌بندی را از فهرست ثابت انتخاب کنید.');data.amount=window.BamcoMoney.raw(f.elements.amount);data.updated_by=state.profile.id;const signature=JSON.stringify(data);let saved;if(row&&signature===committedPayload)saved=row;else if(row){if(!has('edit'))throw Error('اجازهٔ ویرایش رویداد ثبت‌شده را ندارید.');data.version=row.version+1;saved=(await update('petty_cash_entries',`id=eq.${row.id}&version=eq.${row.version}`,data))[0];if(!saved)throw Error('رویداد هم‌زمان تغییر کرده؛ تازه‌سازی کنید.')}else saved=(await insert('petty_cash_entries',{...data,created_by:state.profile.id}))[0];if(!saved)throw Error('ثبت رویداد تأیید نشد؛ تازه‌سازی کنید.');row=saved;committedPayload=signature;for(const file of f.elements.files.files){if(uploadedFiles.has(file))continue;await upload(saved.id,file);uploadedFiles.add(file)}d.close();toast('رویداد مالی ذخیره شد.');await load()}catch(e){f.querySelector('.form-error').textContent=committedPayload?`رویداد مالی ذخیره شده است؛ ${e.message} برای تکمیل ضمیمه‌های باقی‌مانده دوباره ذخیره کنید.`:e.message}finally{button.disabled=false}};d.showModal()}
async function upload(entryId,file){if(!has('edit')&&!has('create'))throw Error('اجازهٔ بارگذاری ضمیمه را ندارید.');if(file.size>25*1024*1024)throw Error(`حجم «${file.name}» بیش از ۲۵ مگابایت است.`);const ext=file.name.split('.').pop().toLowerCase(),path=`${entryId}/${crypto.randomUUID()}.${ext}`,encoded=path.split('/').map(encodeURIComponent).join('/'),r=await fetch(`${SB_URL}/storage/v1/object/${bucket}/${encoded}`,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+state.token,'Content-Type':file.type},body:file});if(!r.ok)throw Error('بارگذاری ضمیمه انجام نشد.');try{await insert('petty_cash_attachments',{entry_id:entryId,storage_path:path,file_name:file.name,mime_type:file.type,file_size:file.size,uploaded_by:state.profile.id})}catch(e){await fetch(`${SB_URL}/storage/v1/object/${bucket}`,{method:'DELETE',headers:{apikey:SB_KEY,Authorization:'Bearer '+state.token,'Content-Type':'application/json'},body:JSON.stringify({prefixes:[path]})});throw e}}
function detail(id){const e=entries.find(x=>x.id===id);if(!e)return;let d=q('#pettyCashDetail');if(!d){d=document.createElement('dialog');d.id='pettyCashDetail';d.className='modal cash-detail';document.body.append(d)}const files=attachments.filter(a=>a.entry_id===id);d.innerHTML=`<div class="modal-head"><div><h3>رویداد ردیف ${fa(e._rowNumber)}</h3><p>${e.status==='void'?'باطل‌شده':e.entry_type==='receipt'?'دریافت':'هزینه'}</p></div><button data-close>×</button></div><dl>${[['تاریخ',jalaliText(e.event_date)],['مبلغ',money(e.amount)+' ریال'],['دسته‌بندی',categoryLabel(e.category)],['روش پرداخت',e.payment_method],['شرح',e.description]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b||'—')}</dd></div>`).join('')}</dl><h4>ضمیمه‌ها</h4><div class="cash-files">${files.map(a=>`<button class="ghost" data-file="${a.id}"${has('export')?'':' disabled'}>${esc(a.file_name)}</button>`).join('')||'ضمیمه‌ای ندارد.'}</div><div class="modal-actions">${has('edit')?'<button class="ghost" data-edit>ویرایش</button>':''}${e.status==='active'&&has('delete')?'<button class="danger" data-delete>حذف رویداد</button>':''}<button class="ghost" data-close>بستن</button></div>`;d.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>d.close());d.querySelector('[data-edit]')?.addEventListener('click',()=>{d.close();form(e)});d.querySelector('[data-delete]')?.addEventListener('click',async event=>{if(!has('delete'))return denied('delete');const button=event.currentTarget;if(!await window.bamcoConfirm('این رویداد از گزارش تنخواه و خروجی اکسل حذف شود؟'))return;if(button.disabled)return;button.disabled=true;try{const saved=await update('petty_cash_entries',`id=eq.${e.id}&version=eq.${e.version}`,{status:'void',void_reason:'حذف رویداد توسط کاربر',version:e.version+1,updated_by:state.profile.id});if(!saved?.length)throw Error('رویداد هم‌زمان تغییر کرده؛ تازه‌سازی کنید.');d.close();await load();toast('رویداد حذف شد.')}catch(error){toast(error.message,true)}finally{button.disabled=false}});d.onclick=async ev=>{const b=ev.target.closest('[data-file]');if(!b)return;if(!has('export'))return denied('export');const a=files.find(x=>x.id===b.dataset.file),path=a.storage_path.split('/').map(encodeURIComponent).join('/'),r=await fetch(`${SB_URL}/storage/v1/object/authenticated/${bucket}/${path}`,{headers:{apikey:SB_KEY,Authorization:'Bearer '+state.token}});if(!r.ok)return toast('دریافت ضمیمه انجام نشد.',true);const url=URL.createObjectURL(await r.blob()),x=document.createElement('a');x.href=url;x.download=a.file_name;x.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};d.showModal()}
// Monetary values are kept exact. Excel receives numeric cells only within
// JavaScript's safe integer range; larger rial values remain lossless text.
const excelRials=value=>{
 const digits=String(value??'0').trim();
 const number=Number(digits);
 return Number.isSafeInteger(number)?number:digits;
};
// Financial weeks follow Tehran's calendar: Saturday through Friday.
function currentCashWeek(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Tehran',calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const value=type=>parts.find(part=>part.type===type).value;
 const start=new Date(Date.UTC(Number(value('year')),Number(value('month'))-1,Number(value('day'))));
 start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+1)%7);
 const end=new Date(start);end.setUTCDate(end.getUTCDate()+6);
 return {start:start.toISOString().slice(0,10),end:end.toISOString().slice(0,10)};
}
function validateCashRange(range){
 const valid=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
 if(!valid(range?.start)||!valid(range?.end))throw Error('از تاریخ و تا تاریخ را انتخاب کنید.');
 if(range.start>range.end)throw Error('تاریخ پایان نباید قبل از تاریخ شروع باشد.');
}
function openCashReport(){
 if(!has('export'))return denied('export');
 let dialog=q('#cashReportDialog');
 if(!dialog){dialog=document.createElement('dialog');dialog.id='cashReportDialog';dialog.className='modal small';dialog.setAttribute('aria-labelledby','cashReportTitle');document.body.append(dialog)}
 dialog.innerHTML=`<form><div class="modal-head"><h3 id="cashReportTitle">گزارش هفتگی تنخواه</h3><button type="button" data-close aria-label="بستن">×</button></div><div class="form-grid"><label>از تاریخ<input type="date" name="from_date" data-cash-date-label="از تاریخ" required></label><label>تا تاریخ<input type="date" name="to_date" data-cash-date-label="تا تاریخ" required></label></div><p class="form-error" role="alert"></p><div class="modal-actions"><button class="primary" type="submit">دریافت گزارش اکسل</button><button class="ghost" type="button" data-close>انصراف</button></div></form>`;
 const form=dialog.querySelector('form'),week=currentCashWeek();
 form.elements.from_date.value=week.start;form.elements.to_date.value=week.end;
 prepareCashDate(form);
 dialog.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>dialog.close());
 form.onsubmit=async event=>{
  event.preventDefault();if(!has('export'))return denied('export');
  const button=form.querySelector('[type=submit]'),error=form.querySelector('.form-error');
  if(button.disabled)return;
  error.textContent='';button.disabled=true;
  try{const range={start:form.elements.from_date.value,end:form.elements.to_date.value};validateCashRange(range);await exportExcel({range});dialog.close()}
  catch(e){error.textContent=e.message}
  finally{button.disabled=false}
 };
 dialog.showModal();
}
async function exportExcel({range=null}={}){
 if(!has('export'))return denied('export');
 if(range)validateCashRange(range);
 if(!loaded||loadPending)await load();
 if(!loaded)throw new Error('گزارش تنخواه بارگذاری نشده است؛ ابتدا تازه‌سازی کنید.');
 const XLSX=await window.ensureBamcoXLSX();
 const week=range;
 const all=reportEntries(),ordered=week?all.filter(e=>e.event_date>=week.start&&e.event_date<=week.end):all,categoryTotals=new Map();
 let balance='0',received='0',spent='0',expenseCount=0;
 // Retain the opening balance so weekly balances agree with the ledger.
 if(week)for(const e of all)if(e.event_date<week.start)balance=window.BamcoMoney.add(balance,signed(e));
 const headers=['ردیف','تاریخ','نوع','مبلغ (ریال)','مانده (ریال)','دسته‌بندی','متولی','روش پرداخت','شرح','ضمیمه'];
 const detailed=ordered.map((e,index)=>{
  balance=window.BamcoMoney.add(balance,signed(e));
  if(validEntry(e)){
   if(e.entry_type==='receipt')received=window.BamcoMoney.add(received,e.amount);
   else{
    spent=window.BamcoMoney.add(spent,e.amount);
    expenseCount++;
    const category=categoryLabel(e.category||'بدون دسته‌بندی').trim()||'بدون دسته‌بندی';
    const group=categoryTotals.get(category)||{count:0,total:'0'};
    group.count++;
    group.total=window.BamcoMoney.add(group.total,e.amount);
    categoryTotals.set(category,group);
   }
  }
  return [e._rowNumber,e.event_date?jalaliText(e.event_date):'',e.entry_type==='receipt'?'دریافت':'هزینه',
   excelRials(e.amount),excelRials(e._balance),categoryLabel(e.category),profileLabel(e.responsible_id),
   e.payment_method||'—',e.description||'',attachmentCount(e)];
 });
 const categories=[...categoryTotals.entries()].sort(([a],[b])=>a.localeCompare(b,'fa'));
 const categoryHeaders=['ردیف','دسته‌بندی','تعداد هزینه','جمع هزینه (ریال)'];
 const summary=categories.map(([category,value],index)=>[index+1,category,value.count,excelRials(value.total)]);
 summary.push(['','جمع کل هزینه‌ها',expenseCount,excelRials(spent)]);
 summary.push(['','جمع دریافت‌ها','',excelRials(received)]);
 summary.push(['','مانده تنخواه','',excelRials(balance)]);
 summary.push(['','توضیح','', 'رویدادهای حذف‌شده در گزارش منظور نشده‌اند. ریز رویدادها از جدید به قدیم مرتب شده و مانده هر سطر پس از همان رویداد محاسبه شده است.']);
 const detailSheet=XLSX.utils.aoa_to_sheet([headers,...detailed]);
 detailSheet['!cols']=[9,16,12,23,23,25,27,18,45,12].map(wch=>({wch}));
 detailSheet['!views']=[{rightToLeft:true}];
 detailSheet['!freeze']={xSplit:0,ySplit:1,topLeftCell:'A2',activePane:'bottomLeft',state:'frozen'};
 const summarySheet=XLSX.utils.aoa_to_sheet([categoryHeaders,...summary]);
 summarySheet['!cols']=[9,31,18,29].map(wch=>({wch}));
 summarySheet['!views']=[{rightToLeft:true}];
 summarySheet['!freeze']={xSplit:0,ySplit:1,topLeftCell:'A2',activePane:'bottomLeft',state:'frozen'};
 const wb=XLSX.utils.book_new();
 wb.Workbook={Views:[{RTL:true}]};
 XLSX.utils.book_append_sheet(wb,detailSheet,'ریز تنخواه');
 XLSX.utils.book_append_sheet(wb,summarySheet,'جمع‌بندی دسته‌بندی');
 const date=typeof jalaliText==='function'?jalaliText(new Date().toISOString().slice(0,10)).replaceAll('/','-'):new Date().toISOString().slice(0,10);
 const filename=week?`گزارش هفتگی تنخواه_${jalaliText(week.start).replaceAll('/','-')}_${jalaliText(week.end).replaceAll('/','-')}.xlsx`:`گزارش تنخواه_${date}.xlsx`;
 XLSX.writeFile(wb,filename,{compression:true});
 toast(week?'فایل اکسل گزارش هفتگی تنخواه تهیه شد.':'فایل اکسل ریز تنخواه و جمع‌بندی دسته‌بندی تهیه شد.');
}
function init(){const v=q('#pettyCashView');if(!v)return;v.innerHTML=`<section class="cash-panel"><header class="register-heading"><h3>گزارش تنخواه</h3></header><div class="cash-toolbar"><button class="content-back ghost" type="button">بازگشت به خانه</button><button class="primary" id="addCashEntry">ثبت رویداد</button><button class="ghost" id="refreshCash">تازه‌سازی</button><button class="ghost" id="exportCash">خروجی اکسل</button><button class="ghost" id="exportWeeklyCash" title="انتخاب بازه تاریخ و دریافت گزارش اکسل">گزارش هفتگی</button><button class="ghost hidden" id="pettyCashAccess" data-feature-access-control="local">مدیریت دسترسی</button><button class="ghost" id="cashDashboardToggle">نمایش داشبورد</button></div><p id="pettyCashError" class="form-error"></p><div id="pettyCashSummary" class="cash-summary hidden"></div><div class="table-wrap cash-table"><table data-table-suite="off" data-no-pagination="true"><thead><tr><th>ردیف</th><th>تاریخ</th><th>نوع</th><th>مبلغ (ریال)</th><th>مانده (ریال)</th><th>دسته‌بندی</th><th>متولی</th><th>روش پرداخت</th><th>شرح</th><th>ضمیمه</th><th>عملیات</th></tr></thead><tbody id="pettyCashBody"></tbody></table></div></section>`;try{titles.pettyCash='گزارش تنخواه'}catch{}const sync=()=>{q('#addCashEntry').disabled=!has('create');q('#exportCash').disabled=!has('export');q('#exportWeeklyCash').disabled=!has('export');q('#pettyCashAccess').classList.toggle('hidden',!has('manage_access'));q('#pettyCashError').textContent='';render()};q('#addCashEntry').onclick=()=>form();q('#refreshCash').onclick=load;q('#exportCash').onclick=()=>{void exportExcel().catch(error=>toast(error.message,true))};q('#exportWeeklyCash').onclick=openCashReport;q('#pettyCashAccess').onclick=()=>window.bamcoAccessEditor?.open?.({featureKey:'pettyCash',title:'دسترسی به گزارش تنخواه'});q('#cashDashboardToggle').onclick=e=>{const box=q('#pettyCashSummary'),show=box.classList.toggle('hidden');e.currentTarget.textContent=show?'نمایش داشبورد':'پنهان‌کردن داشبورد'};q('.content-back',v).onclick=()=>window.bamcoShowHome?.();v.onclick=e=>{const b=e.target.closest('[data-detail]');if(b)detail(b.dataset.detail)};new MutationObserver(()=>{if(!v.classList.contains('hidden')&&!loaded)void load()}).observe(v,{attributes:true,attributeFilter:['class']});const app=q('#appView');if(app)new MutationObserver(()=>{if(!app.classList.contains('hidden'))void ensureAccess().then(sync)}).observe(app,{attributes:true,attributeFilter:['class']});window.addEventListener('bamco:feature-access-changed',()=>{void ensureAccess().then(sync)});void ensureAccess().then(sync)}

let cashDateField=null;
function prepareCashDate(form=q('#pettyCashDialog form')){for(const iso of form?.querySelectorAll('input[type=date]')||[]){if(iso.dataset.jalaliReady)continue;iso.dataset.jalaliReady='1';iso.type='hidden';const wrap=document.createElement('span');wrap.className='cash-date-field';wrap.innerHTML=`<input class="jalali-input" name="${iso.name}_text" readonly required><button type="button" class="ghost bamco-icon-button" data-cash-calendar aria-label="انتخاب تاریخ">▦</button>`;iso.before(wrap);const visible=wrap.querySelector('input');visible.setAttribute('aria-label',iso.dataset.cashDateLabel||'تاریخ رویداد مالی');visible.value=iso.value&&typeof jalaliText==='function'?jalaliText(iso.value):'';wrap.onclick=e=>{if(!e.target.closest('input,button'))return;cashDateField={visible,iso};const p=iso.value&&typeof persianParts==='function'?persianParts(iso.value):currentJalali(),now=currentJalali();q('#calendarLabel').textContent=iso.dataset.cashDateLabel||'تاریخ رویداد مالی';q('#calYear').innerHTML=Array.from({length:16},(_,i)=>now.y-5+i).map(y=>`<option value="${y}">${fa(y)}</option>`).join('');q('#calMonth').innerHTML=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'].map((n,i)=>`<option value="${i+1}">${n}</option>`).join('');q('#calYear').value=String(p.y);q('#calMonth').value=String(p.m);fillCalendarDays();q('#calDay').value=String(p.d);q('#calendarDialog').showModal()}}}
function prepareCashFiles(){const form=q('#pettyCashDialog form'),input=form?.elements?.files;if(!input||input.dataset.pickerReady)return;input.dataset.pickerReady='1';const label=input.closest('label');label.classList.add('cash-file-picker');const choice=document.createElement('span');choice.className='cash-file-choice';choice.innerHTML='<span class="ghost">انتخاب فایل</span><b data-cash-file-name>فایلی انتخاب نشده است</b>';input.after(choice);input.addEventListener('change',()=>{const files=[...input.files],name=q('[data-cash-file-name]',label);name.textContent=!files.length?'فایلی انتخاب نشده است':files.length===1?files[0].name:`${fa(files.length)} فایل انتخاب شد`})}
function prepareCashDialog(){prepareCashDate();prepareCashFiles()}
new MutationObserver(prepareCashDialog).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{if(!cashDateField)return;if(e.target.closest('#setDateBtn')){e.preventDefault();e.stopImmediatePropagation();const iso=jalaliToISO(q('#calYear').value,q('#calMonth').value,q('#calDay').value);if(!iso)return toast('تاریخ انتخاب‌شده معتبر نیست.',true);cashDateField.iso.value=iso;cashDateField.visible.value=jalaliText(iso);cashDateField=null;q('#calendarDialog').close()}else if(e.target.closest('#clearDateBtn')){e.preventDefault();e.stopImmediatePropagation();cashDateField.iso.value='';cashDateField.visible.value='';cashDateField=null;q('#calendarDialog').close()}},true);
function registerNavigation(){
  window.BamcoNavigation?.configure?.({state,titles:{pettyCash:'گزارش تنخواه'}});
  try{window.BamcoNavigation?.registerView?.('pettyCash',{activate:()=>{if(!loaded&&!loadPending)void load()}})}catch{}
}
registerNavigation();
window.bamcoPettyCash={load,refresh:load};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();
