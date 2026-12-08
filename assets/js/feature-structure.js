(() => {
  'use strict';
  const q = (s, r = document) => r?.querySelector(s);
  const qa = (s, r = document) => [...(r?.querySelectorAll(s) || [])];
  const openSites = new Set(), openCategories = new Set();
  let frame = 0, inboxFrame = 0;

  function disclosure(kind, id, open) {
    return `<button type="button" class="feature-disclosure" data-${kind}-toggle="${id}" aria-expanded="${open}" aria-label="${open ? 'بستن' : 'باز کردن'}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 7.5 4.5 4.5 4.5-4.5"/></svg></button>`;
  }
  function enhanceSites() {
    qa('#sitesFeatureBody .feature-site-card').forEach(card => {
      const id = card.dataset.siteId, head = q('.feature-site-head', card), open = openSites.has(id);
      if (!head) return;
      if (!q('[data-site-toggle]', head)) head.insertAdjacentHTML('afterbegin', disclosure('site', id, open));
      card.classList.toggle('feature-collapsed', !open);
      q('[data-site-toggle]', head)?.setAttribute('aria-expanded', String(open));
    });
  }
  function enhanceCategoryHost(host) {
    const current = qa(':scope > .feature-category', host);
    const cards = new Map(current.map(card => [card.dataset.categoryId, card]));
    const children = new Map();
    for (const card of current) {
      const parent = cards.has(card.dataset.parentId) ? card.dataset.parentId : '';
      if (!children.has(parent)) children.set(parent, []);
      children.get(parent).push(card);
    }
    const ordered = [], seen = new Set();
    function visit(card, depth) {
      if (seen.has(card)) return;
      seen.add(card); ordered.push(card);
      const id = card.dataset.categoryId, head = q(':scope > header', card), open = openCategories.has(id);
      if (head) {
        if (!q('[data-category-toggle]', head)) head.insertAdjacentHTML('afterbegin', disclosure('category', id, open));
        card.classList.toggle('feature-collapsed', !open);
        card.style.setProperty('--category-depth', String(depth));
        const toggle = q('[data-category-toggle]', head);
        toggle?.setAttribute('aria-expanded', String(open));
        toggle?.setAttribute('aria-label', open ? 'بستن' : 'باز کردن');
      }
      (children.get(id) || []).forEach(child => visit(child, depth + 1));
    }
    (children.get('') || []).forEach(card => visit(card, 0));
    current.forEach(card => visit(card, 0));
    if (ordered.some((card, index) => current[index] !== card)) {
      ordered.forEach(card => host.append(card));
    }
  }
  function enhanceCategories() {
    qa('#documentsFeatureBody,#permitsFeatureBody').forEach(enhanceCategoryHost);
  }
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      enhanceSites();
      enhanceCategories();
    });
  }

  const latinDigits = value => String(value ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const persianDigits = value => String(value ?? '').replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
  function normalizeInboxTaskIds() {
    const tasks = typeof state !== 'undefined' && Array.isArray(state.tasks) ? state.tasks : [];
    if (!tasks.length) return;
    const publicByInternal = new Map(tasks.map(task => [String(task.id), String(task.legacy_id ?? task.id)]));
    qa('#messageList .message-notification h4').forEach(title => {
      const text = title.textContent || '', match = text.match(/^وظیفه\s+([۰-۹0-9]+)/);
      if (!match) return;
      const internal = latinDigits(match[1]), publicId = publicByInternal.get(internal);
      if (!publicId || publicId === internal) return;
      const next = text.replace(/^وظیفه\s+[۰-۹0-9]+/, `وظیفه ${persianDigits(publicId)}`);
      if (next !== text) title.textContent = next;
    });
  }
  function scheduleInboxNormalization() {
    if (inboxFrame) return;
    inboxFrame = requestAnimationFrame(() => { inboxFrame = 0; normalizeInboxTaskIds(); });
  }
  async function openCashDashboard(mileage = false) {
    const report = mileage ? window.bamcoMileageCosts : window.bamcoPettyCash;
    if (report?.load) await report.load();
    const id = mileage ? 'mileageDashboardDialog' : 'cashDashboardDialog';
    let dialog = q('#' + id);
    if (!dialog) { dialog = document.createElement('dialog'); dialog.id = id; dialog.className = 'modal cash-dashboard-dialog'; document.body.append(dialog); }
    const source = q(mileage ? '#mileageCostsSummary' : '#pettyCashSummary');
    dialog.innerHTML = `<div class="modal-head"><div><h3>${mileage ? 'داشبورد هزینه‌های پیمایش' : 'داشبورد تنخواه'}</h3><p>خلاصه لحظه‌ای رویدادهای مالی</p></div><button type="button" data-close>×</button></div><div class="cash-summary">${source?.innerHTML || ''}</div><div class="modal-actions"><button class="primary" data-close>بستن</button></div>`;
    qa('[data-close]', dialog).forEach(button => button.onclick = () => dialog.close()); dialog.showModal();
  }
  document.addEventListener('click', event => {
    const site = event.target.closest('[data-site-toggle]');
    if (site) { event.preventDefault(); event.stopPropagation(); const id = site.dataset.siteToggle; openSites.has(id) ? openSites.delete(id) : openSites.add(id); enhanceSites(); return; }
    const category = event.target.closest('[data-category-toggle]');
    if (category) { event.preventDefault(); event.stopPropagation(); const id = category.dataset.categoryToggle; openCategories.has(id) ? openCategories.delete(id) : openCategories.add(id); enhanceCategories(); return; }
    if (event.target.closest('#cashDashboardToggle, #mileageDashboardToggle')) { event.preventDefault(); event.stopImmediatePropagation(); void openCashDashboard(!!event.target.closest('#mileageDashboardToggle')); }
  }, true);
  const sites = q('#sitesFeatureBody'), inbox = q('#messageList');
  for(const documents of qa('#documentsFeatureBody,#permitsFeatureBody')) {
    new MutationObserver(schedule).observe(documents, { childList: true, subtree: true });
  }
  if (sites) new MutationObserver(schedule).observe(sites, { childList: true, subtree: true });
  if (inbox) new MutationObserver(scheduleInboxNormalization).observe(inbox, { childList: true, subtree: true });
  document.addEventListener('bamco-inbox-updated', scheduleInboxNormalization);
  window.addEventListener('focus', () => { schedule(); scheduleInboxNormalization(); });
  window.bamcoFeatureStructure = { schedule };
  schedule(); scheduleInboxNormalization();
})();
