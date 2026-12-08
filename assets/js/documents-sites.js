/* BAMCO documents library + secure work sites. Uses the existing SPA/Auth/Supabase runtime. */
(()=>{
'use strict';
const PERMITS_CATEGORY='مجوزها';
const isPermitsRoot=category=>category.title===PERMITS_CATEGORY&&!category.parent_id;
const DOC_BUCKET='documents-private';
const DOC_MIMES={
  'application/pdf':'PDF','image/png':'تصویر','image/jpeg':'تصویر','image/webp':'تصویر','image/gif':'تصویر','text/plain':'متن','text/csv':'CSV',
  'application/vnd.ms-excel':'Excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'Excel',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'Word'
};
function safeHttpUrl(value){try{const u=new URL(String(value||'').trim());return (u.protocol==='http:'||u.protocol==='https:')&&!u.username&&!u.password&&!!u.hostname}catch{return false}}
if(typeof module!=='undefined'&&module.exports)module.exports={safeHttpUrl};
if(typeof document==='undefined')return;
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=v=>String(v??'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const fmtBytes=n=>{n=Number(n)||0;if(n<1024)return fa(n)+' بایت';if(n<1048576)return fa((n/1024).toFixed(1))+' کیلوبایت';return fa((n/1048576).toFixed(1))+' مگابایت'};
const fmtDate=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('fa-IR'):'—';
const canFeature=(featureKey,action='view')=>window.BamcoAccess?.can?.(featureKey,action)===true;
const denyFeature=(featureKey,action='view')=>window.BamcoAccess?.denied?.(featureKey,action);
const canDocuments=(action='view')=>canFeature('documents',action);
const canSites=(action='view')=>canFeature('sitesAccess',action);
const canManageSites=()=>canSites('manage_access');
const isSystemManager=()=>window.BamcoAccess?.isSystemManager?.()===true;
function requireFeature(featureKey,action='view'){if(canFeature(featureKey,action))return true;denyFeature(featureKey,action);return false}
async function ensureFeature(featureKey,action='view'){
 const access=window.BamcoAccess;
 if(!state?.token)return false;
 if(!access?.isReady?.())try{await access?.refresh?.()}catch{}
 return canFeature(featureKey,action);
}
const notice=(m,error=false,options={})=>{try{return window.bamcoToast?window.bamcoToast(m,error,options):toast(m,error)}catch{return window.bamcoNotice?.(m,{error})}};
const ask=async m=>window.bamcoConfirm?window.bamcoConfirm(m):window.confirm(m);
const encodePath=p=>String(p||'').split('/').filter(Boolean).map(encodeURIComponent).join('/');
const feature={categories:[],documents:[],docQuery:'',permitsQuery:'',docScope:'',sites:[],assignments:[],assignmentUsers:[],assignmentsReady:false,credentials:new Map(),siteQuery:'',siteFilter:'all',docLoading:false,docLoaded:false,docPending:null,docError:'',siteLoading:false,siteLoaded:false,sitePending:null,preview:{doc:null,mime:'',nativeUrl:'',workbook:null}};
function setBusy(button,on,label='در حال انجام…'){if(!button)return;button.disabled=!!on;if(on){button.dataset.oldText=button.textContent;button.textContent=label}else if(button.dataset.oldText){button.textContent=button.dataset.oldText;delete button.dataset.oldText}}
async function edgeJson(slug,body){const res=await fetch(`${SB_URL}/functions/v1/${slug}`,{method:'POST',headers:{apikey:SB_KEY,Authorization:`Bearer ${state.token}`,'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(body)});const text=await res.text();let data={};try{data=text?JSON.parse(text):{}}catch{data={error:text}}if(!res.ok)throw Error(data?.error||data?.message||`خطای سرور (${res.status})`);return data}
async function edgeForm(slug,form){
 const controller=new AbortController();let timer;
 try{return await Promise.race([(async()=>{const res=await fetch(`${SB_URL}/functions/v1/${slug}`,{method:'POST',headers:{apikey:SB_KEY,Authorization:`Bearer ${state.token}`},cache:'no-store',body:form,signal:controller.signal});const text=await res.text();let data={};try{data=text?JSON.parse(text):{}}catch{data={error:text}}if(!res.ok)throw Error(data?.error||data?.message||`خطای سرور (${res.status})`);return data})(),new Promise((_,reject)=>{timer=setTimeout(()=>{reject(Error('پاسخ سرور به‌موقع نرسید. وضعیت ذخیره فایل مشخص نیست؛ ابتدا تازه‌سازی کنید و نسخه راهنما را بررسی کنید.'));controller.abort()},120000)})])}finally{clearTimeout(timer)}
}
function storageError(status,data,fallback='دریافت فایل انجام نشد.'){const server=data?.message||data?.error;if(status===401)return'نشست شما منقضی شده یا احراز هویت معتبر نیست.';if(status===403)return'مجوز مشاهده این فایل را ندارید.';if(status===404)return'فایل در فضای ذخیره‌سازی پیدا نشد.';return server||fallback}
async function privateFile(path){if(!requireFeature('documents','view'))throw Error('دسترسی مشاهده مستندات فعال نیست.');const res=await fetch(`${SB_URL}/storage/v1/object/authenticated/${DOC_BUCKET}/${encodePath(path)}`,{headers:{apikey:SB_KEY,Authorization:`Bearer ${state.token}`},cache:'no-store'});if(!res.ok){let data={};try{data=await res.json()}catch{}throw Error(storageError(res.status,data))}return res.blob()}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name||'download';a.rel='noopener';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function copyText(value,label){return navigator.clipboard.writeText(String(value??'')).then(()=>notice(`${label} کپی شد.`)).catch(()=>{const t=document.createElement('textarea');t.value=String(value??'');t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();document.execCommand('copy');t.remove();notice(`${label} کپی شد.`)})}
function domain(url){try{return new URL(url).hostname}catch{return url}}
function iconFor(site){const raw=String(site.icon||'').trim();if(raw&&raw.length<=4)return esc(raw);return esc((site.title||'س').trim().slice(0,1))}
function ensureDialogs(){if(q('#bamcoFeatureDialogs'))return;const wrap=document.createElement('div');wrap.id='bamcoFeatureDialogs';wrap.innerHTML=`
<dialog id="docCategoryDialog" class="modal small"><form id="docCategoryForm"><div class="modal-head"><div><h3 id="docCategoryTitle">دسته‌بندی</h3><p>دسته‌بندی مستندات را مدیریت کنید.</p></div><button type="button" data-feature-close="docCategoryDialog">×</button></div><input name="id" type="hidden"><label>عنوان<input name="title" maxlength="160" required></label><label class="category-parent-field"><span dir="rtl">دسته مادر</span><select name="parent_id"></select></label><label>توضیحات<textarea name="description" rows="3" maxlength="2000"></textarea></label><div class="modal-actions"><button type="button" class="ghost" data-feature-close="docCategoryDialog">انصراف</button><button class="primary" type="submit">ذخیره</button></div></form></dialog>
<dialog id="documentDialog" class="modal"><form id="documentForm"><div class="modal-head"><div><h3 id="documentDialogTitle">بارگذاری سند</h3><p id="documentDialogHint"></p></div><button type="button" data-feature-close="documentDialog">×</button></div><input name="id" type="hidden"><input name="mode" type="hidden"><div class="form-grid"><label>دسته‌بندی<select name="category_id" required></select></label><label>عنوان<input name="title" maxlength="220" required></label><label class="span-2">توضیحات<textarea name="description" rows="3" maxlength="4000"></textarea></label><label class="span-2 document-file-picker" data-document-file-wrap><span>فایل راهنما یا سند</span><input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.txt,.csv,.xls,.xlsx,.docx"><span class="document-file-choice"><span class="ghost">انتخاب فایل</span><b data-file-name>فایلی انتخاب نشده است</b></span><small data-file-detail>حداکثر حجم فایل: ۲۵ مگابایت</small></label></div><p id="documentUploadStatus" role="status" aria-live="polite" hidden></p><div class="modal-actions"><button type="button" class="ghost" data-feature-close="documentDialog">انصراف</button><button class="primary" type="submit">ذخیره</button></div></form></dialog>
<dialog id="documentPreviewDialog" class="modal feature-preview-modal"><div class="modal-head"><div><h3 id="documentPreviewTitle">پیش‌نمایش سند</h3><p id="documentPreviewMeta"></p></div><button type="button" data-feature-close="documentPreviewDialog" aria-label="بستن">×</button></div><div class="feature-preview-toolbar"><button type="button" class="ghost" id="documentPreviewOpenTab" disabled>باز کردن در تب جدید</button><button type="button" class="ghost" id="documentPreviewDownload" disabled>دانلود</button></div><div id="documentPreviewBody" class="feature-preview-body" aria-live="polite"><div class="feature-preview-state">فایلی انتخاب نشده است.</div></div></dialog>
<dialog id="siteDialog" class="modal"><form id="siteForm"><div class="modal-head"><div><h3 id="siteDialogTitle">سایت کاری</h3><p id="siteDialogHint"></p></div><button type="button" data-feature-close="siteDialog">×</button></div><input name="id" type="hidden"><input name="kind" type="hidden"><div class="form-grid"><label>نام سایت<input name="title" maxlength="200" required></label><label>URL<input name="url" class="english" type="url" placeholder="https://example.com" required></label><label>دسته‌بندی<input name="category" maxlength="120"></label><label>آیکن / ایموجی<input name="icon" maxlength="4" placeholder="◈"></label><label class="span-2">توضیحات<textarea name="description" rows="3" maxlength="2000"></textarea></label><label data-org-only>دامنه نمایش<select name="scope"><option value="all">همه کاربران</option><option value="selected">کاربران مشخص</option></select></label><label data-org-only class="feature-checkline"><input name="active" type="checkbox" checked> فعال</label><div data-assignment-box class="span-2 feature-assignment-box hidden"><b>کاربران مجاز</b><div id="siteAssignmentUsers" class="feature-user-checks"></div></div><label data-personal-new>Username<input name="initial_username" class="english" autocomplete="off"></label><label data-personal-new>Password<input name="initial_password" class="english" type="password" autocomplete="new-password"></label></div><p class="feature-form-error" id="siteFormError"></p><div class="modal-actions"><button type="button" class="ghost" data-feature-close="siteDialog">انصراف</button><button class="primary" type="submit">ذخیره</button></div></form></dialog>
<dialog id="credentialDialog" class="modal small"><form id="credentialForm"><div class="modal-head"><div><h3>اطلاعات ورود</h3><p id="credentialSiteName"></p></div><button type="button" data-feature-close="credentialDialog">×</button></div><input name="site_id" type="hidden"><label>Username<input name="username" class="english" autocomplete="off"></label><label>Password<input name="password" class="english" type="password" autocomplete="new-password" placeholder="برای حفظ رمز فعلی خالی بگذارید"></label><label>یادداشت<textarea name="notes" rows="3" maxlength="2000"></textarea></label><div class="modal-actions"><button type="button" class="ghost" data-feature-close="credentialDialog">انصراف</button><button class="primary" type="submit">ذخیره امن</button></div></form></dialog>
<dialog id="credentialRevealDialog" class="modal small"><div class="modal-head"><div><h3>نمایش رمز عبور</h3><p id="credentialRevealSite"></p></div><button type="button" data-feature-close="credentialRevealDialog">×</button></div><label>Username<div class="feature-secret-line"><input id="revealedUsername" class="english" readonly><button type="button" class="ghost" data-copy-revealed="username">کپی</button></div></label><label>Password<div class="feature-secret-line"><input id="revealedPassword" class="english" type="password" readonly><button type="button" class="ghost" id="toggleRevealedPassword">نمایش</button><button type="button" class="ghost" data-copy-revealed="password">کپی</button></div></label><div class="modal-actions"><button type="button" class="primary" data-feature-close="credentialRevealDialog">بستن</button></div></dialog>`;document.body.append(wrap);
  qa('[data-feature-close]').forEach(b=>b.addEventListener('click',()=>{const d=q('#'+b.dataset.featureClose);if(d?.id==='credentialRevealDialog')clearReveal();d?.close()}));q('#documentPreviewDialog')?.addEventListener('close',resetDocumentPreview);q('#documentPreviewOpenTab')?.addEventListener('click',()=>{if(feature.preview.nativeUrl)window.open(feature.preview.nativeUrl,'_blank','noopener,noreferrer')});q('#documentPreviewDownload')?.addEventListener('click',e=>{if(feature.preview.doc)void downloadDocument(feature.preview.doc.id,e.currentTarget)});
}
function assignmentProfiles(){
 const rows=feature.assignmentUsers.length?feature.assignmentUsers:(window.BamcoProfiles?.list?.()||state.profiles||[]);
 return rows.filter(profile=>profile?.active!==false);
}
const personLabel=profile=>window.BamcoProfiles?.label?.(profile?.id,profile?.display_name||profile?.full_name||profile?.email||'کاربر')||profile?.display_name||profile?.full_name||profile?.email||'کاربر';
function categoryTree(){
 const byId=new Map(feature.categories.map(category=>[String(category.id),category]));
 const ancestors=category=>{
  const chain=[],seen=new Set([String(category.id)]);
  let parent=byId.get(String(category.parent_id));
  while(parent&&!seen.has(String(parent.id))){
   chain.push(parent);seen.add(String(parent.id));parent=byId.get(String(parent.parent_id));
  }
  return chain;
 };
 const isPermit=category=>isPermitsRoot(category)||ancestors(category).some(isPermitsRoot);
 return {byId,ancestors,isPermit};
}
function populateCategorySelect(value=''){
 const select=q('#documentForm [name=category_id]'),{byId,isPermit}=categoryTree();
 const category=byId.get(String(value)),permits=category?isPermit(category):false;
 const categories=feature.categories.filter(c=>isPermit(c)===permits&&(!isPermitsRoot(c)||c===category));
 select.innerHTML=categories.map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join('');
 if(value)select.value=String(value);
}
function documentMatches(doc,cat,query){const needle=query.trim().toLowerCase();return !needle||[doc.title,doc.description,doc.original_file_name,cat?.title,DOC_MIMES[doc.mime_type],doc.version].some(v=>String(v??'').toLowerCase().includes(needle))}
function renderDocuments(){
 renderDocumentLibrary(false);
 renderDocumentLibrary(true);
}
function renderDocumentLibrary(permits){
 const host=q(permits?'#permitsFeatureBody':'#documentsFeatureBody');if(!host)return;
 const query=permits?feature.permitsQuery:feature.docQuery;
 const {isPermit}=categoryTree();
 const categories=feature.categories.filter(category=>isPermit(category)===permits&&(!isPermitsRoot(category)||feature.documents.some(doc=>String(doc.category_id)===String(category.id))));
 if(window.BamcoAccess?.isReady?.()&&!canDocuments('view')){host.innerHTML='<div class="feature-empty">دسترسی شما به مستندات فعال نیست.</div>';return}
 if(!feature.docLoaded&&feature.docError){host.innerHTML=`<div class="feature-empty">${esc(feature.docError)}</div>`;return}
 if(!feature.docLoaded){host.innerHTML='<div class="documents-loading-shell" aria-live="polite"><span class="workspace-loading">در حال دریافت مستندات…</span></div>'}else{
  const byCat=new Map(categories.map(c=>[String(c.id),[]]));for(const doc of feature.documents)byCat.get(String(doc.category_id))?.push(doc);
  const canCreate=canDocuments('create'),canEdit=canDocuments('edit'),canDelete=canDocuments('delete');
  const blocks=categories.map(category=>{
   const siblings=categories.filter(item=>item.parent_id===category.parent_id&&!isPermitsRoot(item));
   const index=siblings.indexOf(category);
   const docs=(byCat.get(String(category.id))||[]).filter(doc=>documentMatches(doc,category,query));
   if(query&&!docs.length&&!String(category.title).toLowerCase().includes(query.toLowerCase()))return'';
   const managed=!isPermitsRoot(category);
   const categoryActions=[
    canCreate&&managed?`<button class="ghost" data-add-subcategory="${category.id}">زیر‌دسته جدید</button>`:'',
    canCreate?`<button class="ghost" data-doc-upload="${category.id}">بارگذاری فایل</button>`:'',
    canEdit&&managed?`<button class="ghost" data-cat-edit="${category.id}">ویرایش</button><button class="ghost" data-cat-move="${category.id}" data-dir="up" ${index===0?'disabled':''}>↑</button><button class="ghost" data-cat-move="${category.id}" data-dir="down" ${index===siblings.length-1?'disabled':''}>↓</button>`:'',
    canDelete&&managed?`<button class="danger" data-cat-delete="${category.id}">حذف</button>`:''
   ].join('');
   const rows=docs.length?docs.map(doc=>{
    const documentActions=[
     canEdit?`<button class="ghost" data-doc-edit="${doc.id}">ویرایش</button><button class="ghost" data-doc-replace="${doc.id}">جایگزینی نسخه</button>`:'',
     canDelete?`<button class="danger" data-doc-delete="${doc.id}">حذف</button>`:''
    ].join('');
    return `<div class="feature-document-row" data-document-id="${doc.id}"><div class="feature-file-icon">${esc((doc.original_file_name.split('.').pop()||'FILE').toUpperCase().slice(0,5))}</div><div class="feature-file-main"><b>${esc(doc.title)}</b><small>${esc(doc.original_file_name)} · ${fmtBytes(doc.file_size)} · نسخه ${fa(doc.version)} · ${fmtDate(doc.updated_at)}</small>${doc.description?`<p>${esc(doc.description)}</p>`:''}</div><div class="feature-row-actions"><button class="ghost" data-doc-preview="${doc.id}">نمایش</button><button class="ghost" data-doc-download="${doc.id}">دانلود</button>${documentActions}</div></div>`;
   }).join(''):`<div class="feature-empty">${query?'موردی مطابق جست‌وجو پیدا نشد.':'هنوز سندی در این دسته‌بندی ثبت نشده است.'}</div>`;
   return `<article class="feature-category" data-category-id="${category.id}" data-parent-id="${category.parent_id||''}"><header><div><h3>${esc(category.title)}</h3><p>${esc(category.description||'بدون توضیح')} · ${fa((byCat.get(String(category.id))||[]).length)} فایل</p></div>${categoryActions?`<div class="feature-row-actions">${categoryActions}</div>`:''}</header><div class="feature-document-list">${rows}</div></article>`;
  }).join('');
  host.innerHTML=blocks||`<div class="feature-empty">${query?'مستندی مطابق جست‌وجو پیدا نشد.':permits?'هنوز مجوزی ثبت نشده است.':'هنوز دسته‌بندی مستندات ایجاد نشده است.'}</div>`;
 }
}
async function loadDocuments(force=false){
 if(!state?.token||!await ensureFeature('documents','view')){renderDocuments();renderGuide();return}
 const scope=String(state.user?.id||'');
 if(feature.docScope!==scope){
  feature.docScope=scope;feature.docPending=null;feature.docLoaded=false;feature.categories=[];feature.documents=[];
 }
 if(feature.docPending)return feature.docPending;
 if(feature.docLoaded&&!force)return;
 feature.docLoading=true;feature.docError='';
 if(!feature.docLoaded)renderDocuments();
 const pending=(async()=>{try{const [categories,docs]=await Promise.all([selectAll('document_categories','select=*&order=sort_order.asc,id.asc'),selectAll('documents','select=*&order=updated_at.desc')]);if(!state?.token||!canDocuments('view')||feature.docPending!==pending)return;feature.categories=categories;feature.documents=docs;feature.docLoaded=true}catch(error){if(feature.docPending!==pending)return;feature.docError=error?.message||'دریافت مستندات انجام نشد.';throw error}finally{if(feature.docPending===pending){feature.docLoading=false;feature.docPending=null;renderDocuments();renderGuide()}}})();
 feature.docPending=pending;return pending;
}
function openCategory(permits,id=null,parentId=null){
 if(!requireFeature('documents',id?'edit':'create'))return;
 const form=q('#docCategoryForm'),{byId,ancestors,isPermit}=categoryTree(),category=byId.get(String(id));
 const candidates=feature.categories.filter(item=>!isPermitsRoot(item)&&isPermit(item)===permits&&item!==category&&!ancestors(item).includes(category));
 form.reset();
 form.dataset.permits=String(permits);
 form.elements.id.value=category?.id||'';
 form.elements.title.value=category?.title||'';
 form.elements.description.value=category?.description||'';
 form.elements.parent_id.innerHTML='<option value="">بدون دسته مادر</option>'+candidates.map(item=>{
  const level=ancestors(item).filter(ancestor=>!isPermitsRoot(ancestor)).length;
  return `<option value="${item.id}">${'— '.repeat(level)}${esc(item.title)}</option>`;
 }).join('');
 const parent=parentId||category?.parent_id;
 form.elements.parent_id.value=candidates.some(item=>String(item.id)===String(parent))?String(parent):'';
 q('#docCategoryTitle').textContent=category?'ویرایش دسته‌بندی':'دسته‌بندی جدید';
 q('#docCategoryDialog').showModal();
}
async function permitsParent(){
 let root=feature.categories.find(isPermitsRoot);
 if(root)return root.id;
 const rows=await selectAll('document_categories',`select=*&title=eq.${encodeURIComponent(PERMITS_CATEGORY)}&parent_id=is.null&order=id.asc`);
 root=rows[0];
 if(!root)[root]=await insert('document_categories',{title:PERMITS_CATEGORY,sort_order:feature.categories.length,created_by:state.user.id});
 if(!root)throw Error('ایجاد بخش مجوزها انجام نشد.');
 if(!feature.categories.some(category=>category.id===root.id))feature.categories.push(root);
 return root.id;
}
async function saveCategory(event){
 event.preventDefault();
 const form=event.currentTarget,button=q('[type=submit]',form),id=form.elements.id.value,title=form.elements.title.value.trim(),permits=form.dataset.permits==='true';
 if(button.disabled||!title||!requireFeature('documents',id?'edit':'create'))return;
 const parent=Number(form.elements.parent_id.value)||null;
 if(!permits&&!parent&&title===PERMITS_CATEGORY)return notice('«مجوزها» عنوان بخش مجزا است.',true);
 setBusy(button,true);
 try{
  const payload={title,description:form.elements.description.value.trim()||null,parent_id:parent||(permits?await permitsParent():null)};
  if(id)await update('document_categories',`id=eq.${encodeURIComponent(id)}`,payload);
  else await insert('document_categories',{...payload,sort_order:feature.categories.length,created_by:state.user.id});
  q('#docCategoryDialog').close();notice('دسته‌بندی ذخیره شد.');await loadDocuments(true);
 }catch(error){notice(error.message,true)}finally{setBusy(button,false)}
}
async function moveCategory(id,dir){
 if(!requireFeature('documents','edit'))return;
 const rows=[...feature.categories],{byId}=categoryTree(),category=byId.get(String(id));
 if(!category||isPermitsRoot(category))return;
 const visible=rows.filter(item=>!isPermitsRoot(item)&&item.parent_id===category.parent_id);
 const position=visible.indexOf(category),neighbor=visible[position+(dir==='up'?-1:1)];
 if(!neighbor)return;
 const index=rows.indexOf(category),target=rows.indexOf(neighbor);
 [rows[index],rows[target]]=[rows[target],rows[index]];
 try{await rpc('reorder_document_categories',{p_ids:rows.map(item=>Number(item.id))});feature.categories=rows;renderDocuments();notice('ترتیب دسته‌بندی‌ها ذخیره شد.')}catch(error){notice(error.message,true)}
}
async function deleteCategory(id,button){if(!requireFeature('documents','delete'))return;const category=feature.categories.find(item=>String(item.id)===String(id)),count=feature.documents.filter(doc=>String(doc.category_id)===String(id)).length;if(!category||isPermitsRoot(category))return;if(feature.categories.some(item=>String(item.parent_id)===String(id)))return notice('ابتدا زیردسته‌های این دسته‌بندی را جابه‌جا یا حذف کنید.',true);if(!await ask(count?`دسته‌بندی «${category.title}» شامل ${fa(count)} فایل است. همه فایل‌ها و اطلاعات آن حذف شوند؟`:`دسته‌بندی «${category.title}» حذف شود؟`))return;setBusy(button,true,'در حال حذف…');try{const form=new FormData();form.set('action','delete_category');form.set('category_id',String(id));await edgeForm('document-library',form);notice('دسته‌بندی حذف شد.');await loadDocuments(true)}catch(error){notice(error.message,true)}finally{setBusy(button,false)}}
function openDocumentForm(categoryId,doc=null,mode='upload'){const action=mode==='upload'?'create':'edit';if(!requireFeature('documents',action))return;const form=q('#documentForm');if(form.dataset.saving==='true')return;form.reset();q('#documentDialog').classList.remove('guide-upload-dialog');q('[data-file-name]',form).textContent='فایلی انتخاب نشده است';q('[data-file-detail]',form).textContent='حداکثر حجم فایل: ۲۵ مگابایت';q('#documentUploadStatus').hidden=true;form.elements.category_id.closest('label').hidden=false;populateCategorySelect(categoryId||doc?.category_id);form.elements.id.value=doc?.id||'';form.elements.mode.value=mode;form.elements.title.value=doc?.title||'';form.elements.description.value=doc?.description||'';const fileWrap=q('[data-document-file-wrap]',form),file=form.elements.file;fileWrap.classList.toggle('hidden',mode==='edit');file.required=mode!=='edit';q('#documentDialogTitle').textContent=mode==='upload'?'بارگذاری سند':mode==='replace'?'جایگزینی نسخه سند':'ویرایش مشخصات سند';q('#documentDialogHint').textContent=mode==='replace'?'فایل جدید با مسیر جدا ذخیره می‌شود و پس از ثبت موفق، نسخه قبلی حذف خواهد شد.':mode==='edit'?'عنوان، توضیح یا دسته‌بندی را ویرایش کنید.':'فایل در فضای خصوصی Supabase نگهداری می‌شود.';q('#documentDialog').showModal()}
async function saveDocument(event){event.preventDefault();const form=event.currentTarget;if(form.dataset.saving==='true')return;const button=form.querySelector('button[type=submit]'),mode=form.elements.mode.value,id=form.elements.id.value,action=mode==='upload'?'create':'edit',data=new FormData(),file=form.elements.file.files[0];if(!requireFeature('documents',action))return;if(mode!=='edit'&&(!file||file.size<=0||file.size>25*1024*1024))return notice('یک فایل با حجم حداکثر ۲۵ مگابایت انتخاب کنید.',true);data.set('action',mode==='edit'?'update':mode);if(id)data.set('document_id',id);data.set('category_id',form.elements.category_id.value);data.set('title',form.elements.title.value.trim());data.set('description',form.elements.description.value.trim());if(mode!=='edit'&&file)data.set('file',file);form.dataset.saving='true';const status=q('#documentUploadStatus');status.hidden=false;status.textContent='در حال ارسال فایل و دریافت تأیید ذخیره…';const slow=setTimeout(()=>{status.textContent='پاسخ سرور هنوز نرسیده است. پس از تأیید ذخیره، فایل بلافاصله نمایش داده می‌شود.'},10000);setBusy(button,true,'در حال ذخیره…');try{const result=await edgeForm('document-library',data);if(result.document){feature.documents=feature.documents.filter(doc=>String(doc.id)!==String(result.document.id));feature.documents.unshift(result.document);renderDocuments();renderGuide()}q('#documentDialog').close();notice(mode==='upload'?'سند بارگذاری شد.':'سند به‌روزرسانی شد.');status.hidden=true;if(!result.document)void loadDocuments(true).catch(error=>notice(error.message,true))}catch(error){status.textContent=error.message;notice(error.message,true)}finally{clearTimeout(slow);delete form.dataset.saving;setBusy(button,false)}}
async function deleteDocument(id,button){if(!requireFeature('documents','delete'))return;const doc=feature.documents.find(item=>String(item.id)===String(id));if(!doc||!await ask(`سند «${doc.title}» حذف شود؟ فایل ذخیره‌شده نیز حذف خواهد شد.`))return;setBusy(button,true,'در حال حذف…');try{const form=new FormData();form.set('action','delete');form.set('document_id',String(id));await edgeForm('document-library',form);notice('سند حذف شد.');await loadDocuments(true)}catch(error){notice(error.message,true)}finally{setBusy(button,false)}}
const EXT_MIME={pdf:'application/pdf',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',txt:'text/plain',csv:'text/csv',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
function documentMime(doc){const stored=String(doc?.mime_type||'').trim().toLowerCase();if(stored&&stored!=='application/octet-stream'&&stored!=='binary/octet-stream')return stored;const ext=String(doc?.original_file_name||doc?.storage_path||'').split('.').pop().toLowerCase();return EXT_MIME[ext]||stored||'application/octet-stream'}
let documentPreviewVersion=0;
function releaseDocumentPreview(){const url=feature.preview.nativeUrl;if(url?.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(url),120000)}
function resetDocumentPreview(){documentPreviewVersion++;releaseDocumentPreview();feature.preview={doc:null,mime:'',nativeUrl:'',workbook:null};const body=q('#documentPreviewBody');if(body)body.innerHTML='<div class="feature-preview-state">فایلی انتخاب نشده است.</div>';const open=q('#documentPreviewOpenTab'),download=q('#documentPreviewDownload');if(open)open.disabled=true;if(download)download.disabled=true}
function previewError(message){const body=q('#documentPreviewBody');if(body)body.innerHTML=`<div class="feature-preview-state feature-preview-error"><b>پیش‌نمایش فایل انجام نشد.</b><span>${esc(message||'خطای ناشناخته')}</span></div>`}
async function signedDocumentUrl(path){if(!requireFeature('documents','view'))throw Error('دسترسی مشاهده مستندات فعال نیست.');const res=await fetch(`${SB_URL}/storage/v1/object/sign/${DOC_BUCKET}/${encodePath(path)}`,{method:'POST',headers:{apikey:SB_KEY,Authorization:`Bearer ${state.token}`,'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({expiresIn:300})});const text=await res.text();let data={};try{data=text?JSON.parse(text):{}}catch{data={error:text}}if(!res.ok)throw Error(storageError(res.status,data,'لینک امن پیش‌نمایش دریافت نشد.'));const raw=data?.signedURL||data?.signedUrl||data?.signed_url;if(!raw)throw Error('لینک امن پیش‌نمایش دریافت نشد.');if(/^https?:\/\//i.test(raw))return raw;return `${SB_URL}/storage/v1${raw.startsWith('/')?'':'/'}${raw}`}
function renderSheet(workbook,name){const host=q('#documentPreviewSheetHost'),XLSX=window.__bamcoPreviewXLSX;if(!host||!XLSX)return;const rows=XLSX.utils.sheet_to_json(workbook.Sheets[name],{header:1,defval:''}).slice(0,500),cols=Math.min(80,Math.max(1,...rows.map(r=>r.length)));host.innerHTML=rows.length?`<table class="feature-preview-table"><tbody>${rows.map((row,i)=>`<tr>${Array.from({length:cols},(_,j)=>`<${i===0?'th':'td'}>${esc(row[j]??'')}</${i===0?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table>`:'<div class="feature-preview-state">این Sheet داده‌ای برای نمایش ندارد.</div>'}
// Use the same top-level Chrome PDF flow as vehicle previewForm.
async function previewPdfInBrowser(doc,button){
 const viewer=window.open('about:blank','_blank');
 if(!viewer){notice('مرورگر تب پیش‌نمایش را مسدود کرده است؛ اجازه باز شدن تب جدید را فعال کنید.',true);return}
 viewer.opener=null;setBusy(button,true,'در حال دریافت…');
 try{
  viewer.document.title='در حال دریافت PDF…';
  viewer.document.body.textContent='در حال دریافت فایل…';
  const blob=await privateFile(doc.storage_path);
  const header=new TextDecoder('ascii').decode(await blob.slice(0,1024).arrayBuffer());
  if(!header.includes('%PDF-'))throw Error('فایل ذخیره‌شده PDF معتبر نیست؛ نسخه صحیح فایل را جایگزین کنید.');
  if(viewer.closed)return;
  const url=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));
  viewer.location.href=url;
  setTimeout(()=>URL.revokeObjectURL(url),120000);
 }catch(error){viewer.close();notice(error?.message||String(error),true)}
 finally{setBusy(button,false)}
}
let docxViewerPromise=null;
function ensureDocxViewer(){
 if(window.docx?.renderAsync)return Promise.resolve();
 if(docxViewerPromise)return docxViewerPromise;
 const script=src=>new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=src;let timer;const finish=error=>{clearTimeout(timer);el.onload=el.onerror=null;if(error){el.remove();reject(error)}else resolve()};el.onload=()=>finish();el.onerror=()=>finish(Error('دریافت نمایشگر سند انجام نشد؛ دوباره تلاش کنید.'));timer=setTimeout(()=>finish(Error('دریافت نمایشگر سند بیش از حد طول کشید.')),15000);document.head.append(el)});
 docxViewerPromise=(async()=>{if(!window.JSZip)await script('assets/vendor/jszip.min.js?v=3.10.1');await script('assets/vendor/docx-preview.min.js?v=0.3.6');if(!window.docx?.renderAsync)throw Error('نمایشگر سند آماده نشد.');})().catch(error=>{docxViewerPromise=null;throw error});
 return docxViewerPromise;
}
async function previewDocument(id,button){const doc=feature.documents.find(d=>String(d.id)===String(id));if(!doc)return;if(documentMime(doc)==='application/pdf'){await previewPdfInBrowser(doc,button);return}const dialog=q('#documentPreviewDialog'),body=q('#documentPreviewBody'),open=q('#documentPreviewOpenTab'),download=q('#documentPreviewDownload'),mime=documentMime(doc),previewVersion=++documentPreviewVersion;releaseDocumentPreview();feature.preview={doc,mime,nativeUrl:'',workbook:null};q('#documentPreviewTitle').textContent=doc.title||doc.original_file_name||'پیش‌نمایش سند';q('#documentPreviewMeta').textContent=`${doc.original_file_name||'—'} · ${DOC_MIMES[mime]||mime} · ${fmtBytes(doc.file_size)}`;body.innerHTML='<div class="feature-preview-state feature-preview-loading">در حال آماده‌سازی پیش‌نمایش…</div>';open.disabled=true;download.disabled=false;if(!dialog.open)dialog.showModal();setBusy(button,true,'در حال دریافت…');try{if(mime.startsWith('image/')){const url=await signedDocumentUrl(doc.storage_path);feature.preview.nativeUrl=url;open.disabled=false;body.innerHTML=`<img class="feature-image-preview" alt="${esc(doc.title||doc.original_file_name)}" src="${esc(url)}">`;body.querySelector('img')?.addEventListener('error',()=>previewError('تصویر از فضای ذخیره‌سازی دریافت نشد.'),{once:true});return}if(mime==='text/plain'||mime==='text/csv'){const blob=await privateFile(doc.storage_path),textBody=await blob.text();feature.preview.nativeUrl=await signedDocumentUrl(doc.storage_path).catch(()=>'');open.disabled=!feature.preview.nativeUrl;const pre=document.createElement('pre');pre.className='feature-text-preview';pre.textContent=textBody;body.replaceChildren(pre);return}if(mime==='application/vnd.openxmlformats-officedocument.wordprocessingml.document'){const [blob]=await Promise.all([privateFile(doc.storage_path),ensureDocxViewer()]);if(previewVersion!==documentPreviewVersion||!dialog.open)return;if(!window.docx?.renderAsync)throw Error('نمایشگر محلی DOCX بارگذاری نشده است.');body.innerHTML='<div id="documentDocxHost" class="feature-docx-preview"></div>';await window.docx.renderAsync(await blob.arrayBuffer(),q('#documentDocxHost'),null,{className:'docx',inWrapper:true,ignoreWidth:false,ignoreHeight:false,breakPages:true,renderHeaders:true,renderFooters:true});return}if(mime==='application/vnd.ms-excel'||mime==='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'){const blob=await privateFile(doc.storage_path),XLSX=await window.ensureBamcoXLSX(),workbook=XLSX.read(await blob.arrayBuffer(),{type:'array'});window.__bamcoPreviewXLSX=XLSX;feature.preview.workbook=workbook;body.innerHTML=`<div class="feature-sheet-switcher"><label>Sheet<select id="documentPreviewSheet">${workbook.SheetNames.map(name=>`<option value="${esc(name)}">${esc(name)}</option>`).join('')}</select></label><span>حداکثر ۵۰۰ ردیف و ۸۰ ستون در پیش‌نمایش</span></div><div id="documentPreviewSheetHost" class="feature-sheet-scroll"></div>`;const select=q('#documentPreviewSheet');renderSheet(workbook,select.value);select.addEventListener('change',()=>renderSheet(workbook,select.value));return}body.innerHTML='<div class="feature-preview-state">پیش‌نمایش این نوع فایل در مرورگر پشتیبانی نمی‌شود.</div>'}catch(error){if(previewVersion===documentPreviewVersion&&dialog.open)previewError(error?.message||String(error))}finally{setBusy(button,false)}}
async function downloadDocument(id,button,guide=false){const doc=feature.documents.find(d=>String(d.id)===String(id));if(!doc)return;setBusy(button,true,'دریافت…');try{downloadBlob(await privateFile(doc.storage_path),doc.original_file_name);if(guide)notice('راهنمای سامانه دانلود شد.',false,{kind:'download',icon:'↓'});else notice('دانلود آماده شد.')}catch(e){notice(e.message,true)}finally{setBusy(button,false)}}
function siteMatches(site){const n=feature.siteQuery.trim().toLowerCase();if(feature.siteFilter==='organization'&&site.kind!=='organization')return false;if(feature.siteFilter==='personal'&&site.kind!=='personal')return false;return !n||[site.title,site.url,site.description,site.category,domain(site.url)].some(v=>String(v??'').toLowerCase().includes(n))}
function renderSites(){
 const host=q('#sitesFeatureBody');if(!host)return;
 if(window.BamcoAccess?.isReady?.()&&!canSites('view')){host.innerHTML='<div class="feature-empty">دسترسی شما به سایت‌ها و دسترسی‌ها فعال نیست.</div>';return}
 if(!feature.siteLoaded&&!feature.sites.length){host.innerHTML='<div class="documents-loading-shell" aria-live="polite"><span class="workspace-loading">در حال دریافت سایت‌ها…</span></div>'}else{
  const rows=feature.sites.filter(siteMatches),canEdit=canSites('edit'),canDelete=canSites('delete'),canManage=canManageSites();
  host.innerHTML=rows.length?`<div class="feature-site-grid">${rows.map(site=>{
   const credential=feature.credentials.get(String(site.id)),mine=site.kind==='personal'&&String(site.owner_user_id)===String(state.user?.id);
   const canEditSite=site.kind==='organization'?canManage:(mine&&canEdit),canDeleteSite=site.kind==='organization'?canManage:(mine&&canDelete);
   const credentialsAction=canEdit?`<button class="ghost" data-site-credential="${site.id}">${credential?'ویرایش ورود':'ثبت اطلاعات ورود'}</button>`:'';
   const editAction=canEditSite?`<button class="ghost" data-site-edit="${site.id}">ویرایش</button>`:'';
   const deleteAction=canDeleteSite?`<button class="danger" data-site-delete="${site.id}">حذف</button>`:'';
   return `<article class="feature-site-card" data-site-id="${site.id}"><div class="feature-site-head"><div class="feature-site-icon">${iconFor(site)}</div><div><h3>${esc(site.title)}</h3><p>${esc(domain(site.url))}</p></div><span class="feature-badge ${site.kind}">${site.kind==='organization'?'سازمانی':'شخصی'}</span></div>${site.description?`<p class="feature-site-description">${esc(site.description)}</p>`:''}<dl><div><dt>Username</dt><dd class="${credential?.username?'english':'fa-text'}">${esc(credential?.username||'ثبت نشده')}</dd></div><div><dt>وضعیت ورود</dt><dd>${credential?.has_password?'اطلاعات ورود ثبت شده':'اطلاعات ورود کامل نیست'}</dd></div>${site.category?`<div><dt>دسته‌بندی</dt><dd>${esc(site.category)}</dd></div>`:''}</dl><div class="feature-site-actions"><button class="primary" data-site-open="${site.id}">ورود به سایت</button><button class="ghost" data-site-copy-user="${site.id}" ${credential?.username?'':'disabled'}>کپی نام کاربری</button><button class="ghost" data-site-copy-pass="${site.id}" ${credential?.has_password?'':'disabled'}>کپی رمز عبور</button><button class="ghost" data-site-reveal="${site.id}" ${credential?.has_password?'':'disabled'}>نمایش رمز</button>${credentialsAction}${editAction}${deleteAction}</div></article>`;
  }).join('')}</div>`:`<div class="feature-empty">${feature.siteQuery?'سایتی مطابق جست‌وجو پیدا نشد.':'هنوز سایتی برای این حساب ثبت نشده است.'}</div>`;
 }
 const old=host.querySelector('[data-site-loading-overlay]');if(feature.siteLoading&&feature.siteLoaded){if(!old)host.insertAdjacentHTML('beforeend','<div class="documents-refresh-mask" data-site-loading-overlay role="status">در حال تازه‌سازی…</div>')}else old?.remove();
}
async function loadSiteAssignments(){
 if(!canManageSites())return{rows:[],users:[],ready:false};
 try{
  const snapshot=await rpc('feature_access_manage_snapshot',{p_feature_key:'sitesAccess'}),grants=Array.isArray(snapshot?.grants)?snapshot.grants:[];
  const users=Array.isArray(snapshot?.users)?snapshot.users.filter(user=>user?.active!==false):[];
  const canonical=window.BamcoProfiles?.upsert?.(users,{source:'site-access-directory'})||users;
  return{rows:grants.filter(grant=>grant?.effect!=='deny'&&grant?.resource_type==='site'&&grant?.resource_id&&grant?.user_id).map(grant=>({site_id:String(grant.resource_id),user_id:grant.user_id})),users:canonical,ready:true};
 }catch(error){console.warn('Site access directory',error?.message||error);return{rows:[],users:[],ready:false}}
}
async function loadSites(force=false){
 if(!state?.token||!await ensureFeature('sitesAccess','view')){renderSites();return}
 if(feature.sitePending)return feature.sitePending;
 if(feature.siteLoaded&&!force){renderSites();return}
 feature.siteLoading=true;renderSites();
 const pending=(async()=>{try{
  const assignments=canManageSites()?loadSiteAssignments():Promise.resolve({rows:[],users:[],ready:false});
  const [sites,credentials,assignmentData]=await Promise.all([selectAll('site_definitions','select=*&order=kind.asc,title.asc'),edgeJson('credential-vault',{action:'list'}),assignments]);
  if(!state?.token||!canSites('view'))return;feature.sites=sites||[];feature.credentials=new Map((credentials?.items||[]).map(item=>[String(item.site_id),item]));feature.assignments=assignmentData.rows;feature.assignmentUsers=assignmentData.users;feature.assignmentsReady=assignmentData.ready;feature.siteLoaded=true;
 }finally{feature.siteLoading=false;feature.sitePending=null;renderSites()}})();
 feature.sitePending=pending;return pending;
}
function fillAssignmentUsers(selected=[]){const set=new Set(selected.map(String)),host=q('#siteAssignmentUsers');host.innerHTML=assignmentProfiles().map(profile=>`<label><input type="checkbox" value="${esc(profile.id)}" ${set.has(String(profile.id))?'checked':''}><span>${esc(personLabel(profile))}</span></label>`).join('')||'<span>کاربر فعالی برای انتخاب وجود ندارد.</span>'}
function syncSiteScope(){const form=q('#siteForm'),kind=form.elements.kind.value,scope=form.elements.scope.value;q('[data-assignment-box]',form).classList.toggle('hidden',kind!=='organization'||scope!=='selected')}
function openSite(site=null,kind='personal'){
 const selectedKind=site?.kind||kind,action=selectedKind==='organization'?'manage_access':site?'edit':'create';
 if(!requireFeature('sitesAccess',action))return;
 if(selectedKind==='organization'&&site?.scope==='selected'&&!feature.assignmentsReady){notice('فهرست کاربران مجاز این سایت دریافت نشد؛ برای جلوگیری از بازنویسی دسترسی‌ها ابتدا تازه‌سازی کنید.',true);return}
 const form=q('#siteForm');form.reset();form.elements.id.value=site?.id||'';form.elements.kind.value=selectedKind;form.elements.title.value=site?.title||'';form.elements.url.value=site?.url||'';form.elements.description.value=site?.description||'';form.elements.category.value=site?.category||'';form.elements.icon.value=site?.icon||'';form.elements.scope.value=site?.scope||'all';form.elements.active.checked=site?.active!==false;qa('[data-org-only]',form).forEach(node=>node.classList.toggle('hidden',selectedKind!=='organization'));qa('[data-personal-new]',form).forEach(node=>node.classList.toggle('hidden',selectedKind!=='personal'||!!site));
 if(selectedKind==='organization'){const selected=feature.assignments.filter(assignment=>String(assignment.site_id)===String(site?.id)).map(assignment=>assignment.user_id);fillAssignmentUsers(selected)}
 syncSiteScope();q('#siteDialogTitle').textContent=site?'ویرایش سایت':selectedKind==='organization'?'سایت سازمانی جدید':'سایت شخصی جدید';q('#siteDialogHint').textContent=selectedKind==='organization'?'سایت توسط کاربر دارای مجوز مدیریت دسترسی تعریف می‌شود و هر کاربر اطلاعات ورود خودش را جداگانه ثبت می‌کند.':'این سایت فقط برای حساب شما قابل مشاهده است.';q('#siteFormError').textContent='';q('#siteDialog').showModal();
}
async function deleteRest(table,filter){return api(`/rest/v1/${table}?${filter}`,{method:'DELETE',prefer:'return=minimal'})}
async function saveSite(event){event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type=submit]'),id=form.elements.id.value,kind=form.elements.kind.value,action=kind==='organization'?'manage_access':id?'edit':'create',title=form.elements.title.value.trim(),url=form.elements.url.value.trim(),description=form.elements.description.value.trim(),category=form.elements.category.value.trim(),icon=form.elements.icon.value.trim(),errorBox=q('#siteFormError');errorBox.textContent='';if(!requireFeature('sitesAccess',action))return;if(!safeHttpUrl(url)){errorBox.textContent='فقط URL معتبر HTTP/HTTPS بدون نام کاربری یا رمز در آدرس مجاز است.';return}setBusy(button,true);let createdId=null;try{if(kind==='organization'){const payload={title,url,description:description||null,category:category||null,icon:icon||null,scope:form.elements.scope.value,active:form.elements.active.checked};if(id){await update('site_definitions',`id=eq.${encodeURIComponent(id)}`,payload);createdId=Number(id)}else{const rows=await insert('site_definitions',{...payload,kind:'organization',owner_user_id:null,created_by:state.user.id});createdId=Number(rows?.[0]?.id)}const selected=form.elements.scope.value==='selected'?qa('#siteAssignmentUsers input:checked').map(node=>node.value):[];await rpc('set_site_assignments',{p_site_id:createdId,p_user_ids:selected})}else{const payload={title,url,description:description||null,category:category||null,icon:icon||null,scope:'owner',active:true,owner_user_id:state.user.id};if(id){await update('site_definitions',`id=eq.${encodeURIComponent(id)}`,payload);createdId=Number(id)}else{const rows=await insert('site_definitions',{...payload,kind:'personal',created_by:state.user.id});createdId=Number(rows?.[0]?.id);const username=form.elements.initial_username.value,password=form.elements.initial_password.value;if(username||password){try{await edgeJson('credential-vault',{action:'save',site_id:createdId,username,password,notes:''})}catch(cause){await deleteRest('site_definitions',`id=eq.${createdId}`);throw cause}}}}q('#siteDialog').close();notice('سایت ذخیره شد.');await loadSites(true)}catch(cause){errorBox.textContent=cause.message||'ذخیره سایت انجام نشد.'}finally{setBusy(button,false)}}
async function deleteSite(id,button){const site=feature.sites.find(item=>String(item.id)===String(id)),action=site?.kind==='organization'?'manage_access':'delete';if(!site||!requireFeature('sitesAccess',action)||!await ask(`سایت «${site.title}» حذف شود؟ اطلاعات ورود وابسته نیز حذف خواهد شد.`))return;setBusy(button,true,'در حال حذف…');try{if(site.kind==='personal')await edgeJson('credential-vault',{action:'delete',site_id:Number(id)}).catch(()=>{});await deleteRest('site_definitions',`id=eq.${encodeURIComponent(id)}`);notice('سایت حذف شد.');await loadSites(true)}catch(error){notice(error.message,true)}finally{setBusy(button,false)}}
function openCredential(id){if(!requireFeature('sitesAccess','edit'))return;const site=feature.sites.find(item=>String(item.id)===String(id)),credential=feature.credentials.get(String(id));if(!site)return;const form=q('#credentialForm');form.reset();form.elements.site_id.value=id;form.elements.username.value=credential?.username||'';form.elements.notes.value=credential?.notes||'';q('#credentialSiteName').textContent=site.title;q('#credentialDialog').showModal()}
async function saveCredential(event){event.preventDefault();if(!requireFeature('sitesAccess','edit'))return;const form=event.currentTarget,button=form.querySelector('button[type=submit]'),siteId=Number(form.elements.site_id.value);setBusy(button,true,'در حال رمزنگاری…');try{await edgeJson('credential-vault',{action:'save',site_id:siteId,username:form.elements.username.value,password:form.elements.password.value||undefined,notes:form.elements.notes.value});form.elements.password.value='';q('#credentialDialog').close();notice('اطلاعات ورود به‌صورت امن ذخیره شد.');await loadSites(true)}catch(error){notice(error.message,true)}finally{setBusy(button,false)}}
function clearReveal(){q('#revealedUsername').value='';q('#revealedPassword').value='';q('#revealedPassword').type='password';q('#toggleRevealedPassword').textContent='نمایش'}
async function revealCredential(id,button){if(!requireFeature('sitesAccess','view'))return;const site=feature.sites.find(item=>String(item.id)===String(id));if(!site)return;setBusy(button,true,'دریافت…');try{const data=await edgeJson('credential-vault',{action:'reveal',site_id:Number(id),purpose:'reveal'});clearReveal();q('#credentialRevealSite').textContent=site.title;q('#revealedUsername').value=data.username||'';q('#revealedPassword').value=data.password||'';q('#credentialRevealDialog').showModal()}catch(error){notice(error.message,true)}finally{setBusy(button,false)}}
async function copyPassword(id,button){if(!requireFeature('sitesAccess','view'))return;setBusy(button,true,'دریافت…');let data=null;try{data=await edgeJson('credential-vault',{action:'reveal',site_id:Number(id),purpose:'copy_password'});await copyText(data.password||'','رمز عبور')}catch(error){notice(error.message,true)}finally{if(data)data.password='';setBusy(button,false)}}
function openExternal(id){if(!requireFeature('sitesAccess','view'))return;const site=feature.sites.find(item=>String(item.id)===String(id));if(!site||!safeHttpUrl(site.url))return notice('URL سایت معتبر نیست.',true);window.open(site.url,'_blank','noopener,noreferrer')}
async function exportRows(manager=false,button){
 if(manager&&!isSystemManager()){notice('خروجی محرمانهٔ اطلاعات ورود فقط برای مدیر سامانه در دسترس است.',true);return}
 if(!manager&&!requireFeature('sitesAccess','view'))return;
 if(manager&&!await ask('این خروجی شامل Username و Password واقعی کاربران است. فایل را فقط در محل امن نگهداری کنید. ادامه می‌دهید؟'))return;
 setBusy(button,true,'در حال آماده‌سازی…');let rows=[];try{const data=await edgeJson('credential-vault',{action:manager?'export_manager':'export_self'});rows=data.rows||[];const XLSX=await window.ensureBamcoXLSX();const mapped=manager?rows.map(row=>({'نام کاربر':row.user_name,'ایمیل / شناسه':row.user_email||row.user_id,'عنوان سایت':row.title,'URL':row.url,'Username':row.username,'Password':row.password,'توضیحات':row.notes,'آخرین ویرایش':fmtDate(row.updated_at)})):rows.map(row=>({'عنوان سایت':row.title,'URL':row.url,'Username':row.username,'Password':row.password,'توضیحات':row.notes}));const ws=XLSX.utils.json_to_sheet(mapped),wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,manager?'Confidential Access':'My Access');XLSX.writeFile(wb,manager?'BAMCO-Confidential-Access.xlsx':'BAMCO-My-Sites.xlsx');for(const row of rows){row.password='';row.username=''}notice('فایل Excel آماده شد.')}catch(error){notice(error.message,true)}finally{for(const row of rows){if(row){row.password='';row.username=''}}setBusy(button,false)}}
function syncAccessControls(){
 for(const id of ['addDocumentCategory','addPermitCategory'])q('#'+id)?.classList.toggle('hidden',!canDocuments('create'));
 q('#addPersonalSite')?.classList.toggle('hidden',!canSites('create'));
 q('#addOrganizationSite')?.classList.toggle('hidden',!canManageSites());
 q('#sitesExcel')?.classList.toggle('hidden',!canSites('view'));
 // Exporting every user's secrets is intentionally stronger than a feature grant.
 q('#sitesManagerExcel')?.classList.toggle('hidden',!isSystemManager());
}
function installViews(){try{titles.documents='فرم‌ها و مستندات';titles.sitesAccess='سایت‌ها و دسترسی‌ها';titles.userGuide='راهنمای استفاده سامانه'}catch{}syncAccessControls()}
const GUIDE_CATEGORY='راهنمای استفاده سامانه';
function latestGuide(){const categories=new Set(feature.categories.filter(c=>c.title===GUIDE_CATEGORY).map(c=>String(c.id)));return feature.documents.filter(d=>categories.has(String(d.category_id))).sort((a,b)=>(Date.parse(b.updated_at)||0)-(Date.parse(a.updated_at)||0)||Number(b.version)-Number(a.version)||Number(b.id)-Number(a.id))[0]}
function renderGuide(){const view=q('#userGuideView');if(!view)return;const doc=latestGuide(),uploadAction=doc?'edit':'create';view.innerHTML=`<div class="panel"><div class="panel-head"><h3>راهنمای استفاده سامانه</h3></div><div class="manager-toolbar"><button class="ghost content-back" type="button" data-guide-home>بازگشت به خانه</button><button class="ghost" type="button" data-guide-refresh>تازه‌سازی</button>${canDocuments(uploadAction)?'<button class="primary" type="button" data-guide-upload>بارگذاری آخرین نسخه راهنما</button>':''}</div><div class="feature-document-list">${doc?`<article class="guide-document-card"><div class="guide-file-symbol" aria-hidden="true">▤</div><div class="feature-file-main"><b>${esc(doc.title)}</b><p>آخرین نسخه راهنما · نسخه ${fa(doc.version)} · ${fmtDate(doc.updated_at)}</p><small><bdi dir="ltr">${esc(doc.original_file_name)}</bdi> · ${fmtBytes(doc.file_size)}</small></div><div class="feature-row-actions"><button class="ghost" data-guide-preview="${doc.id}">مشاهده راهنما</button><button class="primary" data-guide-download="${doc.id}">دانلود آخرین نسخه</button></div></article>`:`<p class="feature-empty">${feature.docLoading?'در حال دریافت راهنما…':'هنوز فایل راهنمای سامانه بارگذاری نشده است.'}</p>`}</div></div>`}
async function uploadGuide(button){
 const initial=latestGuide(),initialAction=initial?'edit':'create';if(!requireFeature('documents',initialAction))return;
 setBusy(button,true);try{if(!feature.categories.length)await loadDocuments();let category=feature.categories.find(item=>item.title===GUIDE_CATEGORY);if(!category){if(!requireFeature('documents','create'))return;const rows=await insert('document_categories',{title:GUIDE_CATEGORY,description:'آخرین نسخه راهنمای استفاده سامانه',sort_order:feature.categories.length,created_by:state.user.id});category=rows?.[0];if(!category)throw Error('ایجاد بخش راهنما تأیید نشد.');feature.categories.push(category)}const doc=latestGuide(),action=doc?'edit':'create';if(!requireFeature('documents',action))return;openDocumentForm(category.id,doc||null,doc?'replace':'upload');if(!q('#documentDialog')?.open)return;const form=q('#documentForm');q('#documentDialog').classList.add('guide-upload-dialog');form.elements.category_id.closest('label').hidden=true;form.elements.title.value=doc?.title||GUIDE_CATEGORY;q('#documentDialogTitle').textContent='بارگذاری آخرین نسخه راهنما';q('#documentDialogHint').textContent='پس از ثبت موفق، آخرین نسخه برای همه کاربران قابل مشاهده و دانلود است.';}catch(error){notice(error.message,true)}finally{setBusy(button,false)}}
function installGuide(){
 if(!q('#userGuideView'))return;
 q('#userGuideView').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-guide-home'))window.bamcoShowHome?.();else if(b.hasAttribute('data-guide-upload'))void uploadGuide(b);else if(b.hasAttribute('data-guide-refresh'))void loadDocuments(true).catch(error=>notice(error.message,true));else if(b.dataset.guidePreview)void previewDocument(b.dataset.guidePreview,b);else if(b.dataset.guideDownload)void downloadDocument(b.dataset.guideDownload,b,true)});
 renderGuide();
}
function wire(){
 q('#documentForm [name=file]')?.addEventListener('change',event=>{const file=event.target.files[0],form=event.target.form;q('[data-file-name]',form).textContent=file?.name||'فایلی انتخاب نشده است';q('[data-file-detail]',form).textContent=file?fmtBytes(file.size):'حداکثر حجم فایل: ۲۵ مگابایت'});
 q('#documentsSearch')?.addEventListener('input',event=>{feature.docQuery=event.target.value;renderDocuments()});
 q('#permitsSearch')?.addEventListener('input',event=>{feature.permitsQuery=event.target.value;renderDocumentLibrary(true)});
 q('#permitsRefresh')?.addEventListener('click',()=>void loadDocuments(true).catch(error=>notice(error.message,true)));
 q('#documentsRefresh')?.addEventListener('click',()=>void loadDocuments(true).catch(error=>notice(error.message,true)));
 q('#addDocumentCategory')?.addEventListener('click',()=>openCategory(false));
 q('#addPermitCategory')?.addEventListener('click',()=>openCategory(true));
 q('#sitesSearch')?.addEventListener('input',event=>{feature.siteQuery=event.target.value;renderSites()});
 q('#sitesFilter')?.addEventListener('change',event=>{feature.siteFilter=event.target.value;renderSites()});
 q('#sitesRefresh')?.addEventListener('click',()=>void loadSites(true).catch(error=>notice(error.message,true)));
 q('#addPersonalSite')?.addEventListener('click',()=>openSite(null,'personal'));
 q('#addOrganizationSite')?.addEventListener('click',()=>openSite(null,'organization'));
 q('#sitesExcel')?.addEventListener('click',event=>void exportRows(false,event.currentTarget));
 q('#sitesManagerExcel')?.addEventListener('click',event=>void exportRows(true,event.currentTarget));
 q('#docCategoryForm')?.addEventListener('submit',saveCategory);
 q('#documentForm')?.addEventListener('submit',saveDocument);
 q('#siteForm')?.addEventListener('submit',saveSite);
 q('#siteForm [name=scope]')?.addEventListener('change',syncSiteScope);
 q('#credentialForm')?.addEventListener('submit',saveCredential);
 q('#toggleRevealedPassword')?.addEventListener('click',()=>{const password=q('#revealedPassword'),show=password.type==='password';password.type=show?'text':'password';q('#toggleRevealedPassword').textContent=show?'پنهان':'نمایش'});
 q('#documentPreviewOpenTab')?.addEventListener('click',event=>{if(canDocuments('view'))return;event.preventDefault();event.stopImmediatePropagation();denyFeature('documents','view')},true);
 qa('[data-copy-revealed]').forEach(button=>button.addEventListener('click',()=>{if(!requireFeature('sitesAccess','view'))return;copyText(button.dataset.copyRevealed==='password'?q('#revealedPassword').value:q('#revealedUsername').value,button.dataset.copyRevealed==='password'?'رمز عبور':'نام کاربری')}));
 q('#credentialRevealDialog')?.addEventListener('close',clearReveal);
 qa('#documentsView,#permitsView').forEach(view=>view.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;const permits=view.id==='permitsView';if(button.dataset.addSubcategory)openCategory(permits,null,button.dataset.addSubcategory);else if(button.dataset.catEdit)openCategory(permits,button.dataset.catEdit);else if(button.dataset.catMove)void moveCategory(button.dataset.catMove,button.dataset.dir);else if(button.dataset.catDelete)void deleteCategory(button.dataset.catDelete,button);else if(button.dataset.docUpload)openDocumentForm(button.dataset.docUpload,null,'upload');else if(button.dataset.docPreview)void previewDocument(button.dataset.docPreview,button);else if(button.dataset.docDownload)void downloadDocument(button.dataset.docDownload,button);else if(button.dataset.docEdit){const doc=feature.documents.find(item=>String(item.id)===String(button.dataset.docEdit));if(doc)openDocumentForm(doc.category_id,doc,'edit')}else if(button.dataset.docReplace){const doc=feature.documents.find(item=>String(item.id)===String(button.dataset.docReplace));if(doc)openDocumentForm(doc.category_id,doc,'replace')}else if(button.dataset.docDelete)void deleteDocument(button.dataset.docDelete,button)}));
 q('#sitesAccessView')?.addEventListener('click',event=>{const button=event.target.closest('button');if(!button)return;if(button.dataset.siteOpen)openExternal(button.dataset.siteOpen);else if(button.dataset.siteCopyUser){if(!requireFeature('sitesAccess','view'))return;const credential=feature.credentials.get(String(button.dataset.siteCopyUser));if(credential?.username)copyText(credential.username,'نام کاربری')}else if(button.dataset.siteCopyPass)void copyPassword(button.dataset.siteCopyPass,button);else if(button.dataset.siteReveal)void revealCredential(button.dataset.siteReveal,button);else if(button.dataset.siteCredential)openCredential(button.dataset.siteCredential);else if(button.dataset.siteEdit){const site=feature.sites.find(item=>String(item.id)===String(button.dataset.siteEdit));if(site)openSite(site,site.kind)}else if(button.dataset.siteDelete)void deleteSite(button.dataset.siteDelete,button)});
 q('#nav')?.addEventListener('click',event=>{const button=event.target.closest('button[data-view]');if(!button)return;if(button.dataset.view==='userGuide'){if(!canFeature('userGuide','view'))return denyFeature('userGuide','view');renderGuide();void loadDocuments().catch(error=>notice(error.message,true))}else if(button.dataset.view==='sitesAccess'){setTimeout(()=>{syncAccessControls();void loadSites(false).catch(error=>notice(error.message,true))},0)}});
}
function init(){installViews();ensureDialogs();installGuide();wire();renderDocuments();renderSites()}
init();
for(const route of ['documents','permits'])window.BamcoNavigation?.registerView?.(route,{activate:()=>void loadDocuments().catch(error=>notice(error.message,true))});
let documentAccess='';
window.addEventListener('bamco:feature-access-changed',()=>{
 syncAccessControls();
 const nextDocumentAccess=state?.token&&canDocuments('view')?JSON.stringify([state.user?.id,...['create','edit','delete'].map(action=>canDocuments(action))]):'';
 if(nextDocumentAccess!==documentAccess){
  documentAccess=nextDocumentAccess;
  if(!nextDocumentAccess){
   feature.docPending=null;feature.docLoading=false;
   feature.categories=[];feature.documents=[];feature.docLoaded=false;feature.docError='';resetDocumentPreview();q('#documentDialog')?.close();q('#docCategoryDialog')?.close();
  }else void loadDocuments().catch(error=>notice(error.message,true));
  renderDocuments();renderGuide();
 }
 if(!canSites('view')){
  feature.sites=[];feature.assignments=[];feature.assignmentUsers=[];feature.assignmentsReady=false;feature.credentials.clear();feature.siteLoaded=false;clearReveal();q('#siteDialog')?.close();q('#credentialDialog')?.close();q('#credentialRevealDialog')?.close();
 } else void loadSites(true).catch(error=>notice(error.message,true));
 renderSites();
});
window.bamcoDocumentsSites={refreshDocuments:loadDocuments,refreshSites:loadSites,safeHttpUrl};
})();
