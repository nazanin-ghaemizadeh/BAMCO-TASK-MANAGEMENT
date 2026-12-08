const test = require('node:test');
const assert = require('node:assert/strict');
const { fixture, until } = require('./helpers/app-fixture.cjs');

test('people access matrix mirrors aliases and saves through the canonical access RPC', async () => {
  const effective = new Map();
  const f = await fixture({ fetchResult: async ({ endpoint, body }) => {
    if (endpoint === 'feature_access_manage_snapshot') {
      const enabled = effective.get(body.p_feature_key) === true;
      return {
        users: [
          { id: 'test-manager', full_name: 'مدیر آزمایشی', email: 'manager@example.test', active: true },
          { id: 'test-owner', full_name: 'متولی آزمایشی', email: 'owner@example.test', active: true }
        ],
        grants: [],
        effective_grants: [{ user_id: 'test-owner', can_view: enabled }]
      };
    }
    if (endpoint === 'set_feature_access') {
      const ownerGrant = body.p_grants.find(row => row.user_id === 'test-owner');
      if (ownerGrant) effective.set(body.p_feature_key, ownerGrant.can_view === true);
      return true;
    }
    return undefined;
  }});
  try {
    await f.open('accessMatrix');
    await until(() => f.d.querySelector('.access-matrix-table'));
    const expectedTabs = [
      'افراد', 'ساختار سازمانی', 'نشست‌های فعال', 'ورود و خروج',
      'پیام‌ها', 'ارسال پیام', 'پیام‌های ارسال‌شده', 'مدیریت استیکرها',
      'داشبورد', 'گزارش عملکرد',
      'وضعیت‌ها و اولویت‌ها', 'تنظیمات کاربری',
      'کانبان', 'آرشیو', 'تقویم و گانت', 'پروژه‌ها', 'تأیید درخواست‌ها', 'سوابق درخواست‌ها',
      'گزارش تنخواه', 'هزینه‌های پیمایش', 'صورتحساب‌ها و تعهدات مالی',
      'تحویل دائم خودرو', 'تحویل موقت خودرو', 'مدیریت قطعات', 'مدیریت ابزار',
      'گفت‌وگوی عمومی و گروه‌ها', 'گفت‌وگوی خصوصی', 'گفت‌وگوی مرتبط با وظیفه',
      'فرم‌ها و مستندات', 'مجوزها', 'گزارش آزمون', 'سایت‌ها و دسترسی‌ها', 'راهنمای استفاده سامانه', 'نامه‌های ورودی', 'نامه‌های خروجی', 'نامه‌های مدیریت عامل', 'دفتر تلفن', 'تحلیل دمای کوره', 'کنترل آماری فرایند', 'اشک و لبخند', 'تعیین گرید آلایندگی و مصرف سوخت و انرژی', 'یادداشت‌ها', 'دستیار هوشمند'
    ];
    const actualTabs = [...f.d.querySelectorAll('.access-matrix-route > th > span')].map(cell => cell.textContent.trim());
    assert.equal(actualTabs.length, expectedTabs.length, 'ماتریس همهٔ تب‌های قابل‌واگذاری را دارد و دسترسی مدیر سامانه را فهرست نمی‌کند');
    assert.deepEqual(actualTabs, expectedTabs, 'عنوان و ترتیب تب‌های قابل‌واگذاری دقیقاً با صفحهٔ اصلی یکسان است');
    assert.equal(actualTabs.includes('دسترسی‌ها'), false, 'تب دسترسی مدیر سامانه داخل ماتریس قابل‌واگذاری نیست');
    assert.equal(f.d.querySelector('.access-matrix-table').textContent.includes('قالب‌ها'), false);
    assert.equal(f.d.querySelector('.access-matrix-table').textContent.includes('تنظیمات هشدار'), false);
    assert.equal(f.d.querySelector('.access-matrix-table').textContent.includes('تنظیمات پست الکترونیک'), false);
    assert.equal(f.d.querySelector('#accessMatrixFeatureRoot > .feature-toolbar h3').textContent.trim(), 'دسترسی‌ها');
    assert.equal(f.d.querySelector('#accessMatrixFeatureRoot .feature-toolbar small'), null, 'توضیح اضافی سربرگ نمایش داده نمی‌شود');
    assert.equal(f.d.querySelector('[data-access-matrix-search]').classList.contains('search'), true, 'جست‌وجو از استایل استاندارد سامانه استفاده می‌کند');
    assert.equal(f.d.querySelector('#accessMatrixView').textContent.includes('مدیریت یکپارچهٔ دسترسی افراد به کارت‌ها و تب‌های سامانه'), false);
    assert.equal(f.d.querySelectorAll('#accessMatrixView [data-home-action],#accessMatrixView .content-back').length, 1, 'فقط یک بازگشت به خانه نمایش داده می‌شود');
    assert.equal(f.d.querySelector('.access-matrix-table').hasAttribute('data-no-pagination'), true);
    assert.equal(f.d.querySelector('.access-matrix-table').textContent.includes('example.test'), false, 'ایمیل زیر نام افراد نمایش داده نمی‌شود');
    assert.match([...f.d.querySelectorAll('.access-matrix-table thead th')].map(cell => cell.textContent.trim()).join('|'), /آزمایشی/);
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(f.d.querySelector('#accessMatrixView .table-pagination'), null, 'همهٔ ردیف‌ها در یک صفحه می‌مانند');

    const tableBeforeAccessRefresh = f.d.querySelector('.access-matrix-table');
    f.w.dispatchEvent(new f.w.CustomEvent('bamco:feature-access-changed'));
    await new Promise(resolve => setTimeout(resolve, 0));
    assert.equal(f.d.querySelector('.access-matrix-table'), tableBeforeAccessRefresh, 'تازه‌سازی نشست، جدول در حال کار را دوباره بارگذاری نمی‌کند');
    assert.equal(f.d.querySelector('#accessMatrixView .access-matrix-status'), null);

    const documentCells = [...f.d.querySelectorAll('[data-access-feature="documents"][data-access-user="test-owner"]')];
    assert.equal(documentCells.length, 3, 'فرم‌ها، مجوزها و گزارش آزمون دسترسی مشترک مستندات دارند');
    documentCells[0].click();
    assert.ok([...f.d.querySelectorAll('[data-access-feature="documents"][data-access-user="test-owner"]')].every(button => button.getAttribute('aria-pressed') === 'true'));

    const letterCells = [...f.d.querySelectorAll('[data-access-feature="letters"][data-access-user="test-owner"]')];
    assert.equal(letterCells.length, 3, 'هر سه بخش مکاتبات یک منبع دسترسی مشترک دارند');
    const tableBeforeToggle = f.d.querySelector('.access-matrix-table');
    letterCells[0].click();
    assert.equal(f.d.querySelector('.access-matrix-table'), tableBeforeToggle, 'تغییر تیک جدول را بازسازی و اسکرول را صفر نمی‌کند');
    assert.ok([...f.d.querySelectorAll('[data-access-feature="letters"][data-access-user="test-owner"]')].every(button => button.getAttribute('aria-pressed') === 'true'));

    const scroll = f.d.querySelector('.access-matrix-scroll');
    scroll.scrollTop = 620; scroll.scrollLeft = -180;
    letterCells[0].focus({ preventScroll: true });
    const callsBeforeNotifications = f.calls.filter(call => call.endpoint === 'feature_access_manage_snapshot').length;
    f.d.dispatchEvent(new f.w.CustomEvent('bamco:profiles-updated'));
    f.w.dispatchEvent(new f.w.CustomEvent('bamco:organization-directory'));
    await new Promise(resolve => setTimeout(resolve, 100));
    assert.equal(f.d.querySelector('.access-matrix-table'), tableBeforeToggle, 'background updates retain the active table');
    assert.equal(scroll.scrollTop, 620);
    assert.equal(scroll.scrollLeft, -180);
    assert.equal(f.d.activeElement, letterCells[0]);
    assert.equal(f.w.bamcoAccessMatrix.state.values.get('letters:test-owner'), true, 'pending edits survive notifications');
    assert.equal(f.calls.filter(call => call.endpoint === 'feature_access_manage_snapshot').length, callsBeforeNotifications);
    assert.equal(f.d.querySelector('#accessMatrixView .suite-table-options,.access-matrix-table .suite-filters'), null, 'generic table decorators do not rewrite the matrix');

    f.d.querySelector('[data-access-feature="fuelEconomyGrade"][data-access-user="test-owner"]').click();
    f.d.querySelector('[data-access-feature="projects"][data-access-user="test-owner"]').click();
    f.d.querySelector('[data-access-matrix-save]').click();
    await until(() => f.calls.some(call => call.endpoint === 'set_feature_access' && call.body.p_feature_key === 'projects'));
    await until(() => f.calls.some(call => call.endpoint === 'set_feature_access' && call.body.p_feature_key === 'fuelEconomyGrade'));
    assert.equal(effective.get('fuelEconomyGrade'), true);
    const saved = f.calls.find(call => call.endpoint === 'set_feature_access' && call.body.p_feature_key === 'projects').body.p_grants[0];
    assert.deepEqual({ view: saved.can_view, create: saved.can_create, edit: saved.can_edit, delete: saved.can_delete, export: saved.can_export }, { view: true, create: true, edit: true, delete: true, export: true });
  } finally {
    await f.dispose();
  }
});
