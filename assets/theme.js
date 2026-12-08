/* المظهر: تلقائي (حسب إعداد الجهاز) أو فاتح أو داكن. يُحمَّل في رأس الصفحة قبل الرسم حتى لا تومض الألوان */
(function () {
  const KEY = 'jusoor_theme', root = document.documentElement;
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
  const NAMES = { auto: 'تلقائي', light: 'فاتح', dark: 'داكن' };
  const ORDER = ['auto', 'light', 'dark'];
  const ICONS = {
    auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor" stroke="none"/>',
    light: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    dark: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/>'
  };
  const pref = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return ORDER.includes(v) ? v : 'auto'; } catch { return 'auto'; } };
  const resolved = p => p === 'auto' ? (mq && mq.matches ? 'light' : 'dark') : p;

  function apply() {
    const p = pref(), t = resolved(p);
    root.dataset.theme = t;
    root.dataset.themePref = p;
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t === 'light' ? '#f4f9fb' : '#08222f';
    document.querySelectorAll('.theme-btn').forEach(b => {
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[p]}</svg>`;
      b.setAttribute('aria-label', `المظهر: ${NAMES[p]}. اضغط للتغيير`);
      b.title = `المظهر: ${NAMES[p]}`;
    });
    document.querySelectorAll('.theme-seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === p));
  }
  function set(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} apply(); }

  apply();
  if (mq) (mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply));
  window.addEventListener('storage', e => { if (e.key === KEY) apply(); });

  document.addEventListener('DOMContentLoaded', () => {
    // زر في الشريط العلوي يدور بين: تلقائي ← فاتح ← داكن
    const bar = document.querySelector('.top .wrap'), nav = bar && bar.querySelector('.nav');
    if (bar) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'theme-btn';
      b.addEventListener('click', () => set(ORDER[(ORDER.indexOf(pref()) + 1) % ORDER.length]));
      nav ? nav.after(b) : bar.append(b);
    }
    // خيار واضح في صفحة «المزيد»
    const list = document.querySelector('#p-more .more-list');
    if (list) {
      const box = document.createElement('div');
      box.className = 'card theme-card';
      box.innerHTML = `<div><b>المظهر</b><small>«تلقائي» يتبع إعداد جوالك أو جهازك</small></div>
        <div class="theme-seg" role="group" aria-label="اختر المظهر">${ORDER.map(k =>
          `<button type="button" data-t="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${NAMES[k]}</button>`).join('')}</div>`;
      box.querySelectorAll('button').forEach(x => x.addEventListener('click', () => set(x.dataset.t)));
      list.after(box);
    }
    apply();
  });
})();
