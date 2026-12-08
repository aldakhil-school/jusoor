// إضافات المراحل القادمة في جسور. كل صفحة هنا لا تظهر إلا إذا وصل C.phase في config.js إلى مرحلتها:
// ٢ التخطيط: الاستطلاع التشاركي · ٣ التنفيذ: مكتبة الفيديوهات، شارك (نبض الأسبوع)، المسابقة، بنك الخبرات · ٤-٥: أثر جسور والقياس البعدي
// يُحمَّل قبل app.js، وapp.js يستدعي JUSOOR_EXT(api) ويمرّر له الأدوات المشتركة.
window.JUSOOR_EXT = api => {
const { C, $, $$, AR, esc, shuffle, store, send, studentBlock, fillSections, buildOpts, collect, restore, validate } = api;
const PH = C.phase || 1;
const family = () => store.get('family', null); // بيانات الطالب من آخر إرسال على هذا الجهاز
const famLine = f => `ولي أمر الطالب: <b>${esc(f.student)}</b> · ${esc(f.grade)}`;
// كتلة الطالب: إن كانت محفوظة تُعرض سطراً مع رابط «تغيير»، وإلا تُطلب
function studentArea(box, key) {
  const f = family();
  if (f && !box.dataset.edit) {
    box.innerHTML = `<div class="known">${famLine(f)} <button type="button" class="lnk">تغيير</button></div>`;
    box.querySelector('.lnk').onclick = () => { box.dataset.edit = 1; studentArea(box, key); };
  } else {
    box.innerHTML = `<div class="student">${studentBlock(key)}</div>`; const st = box.querySelector('.student'); fillSections(st);
    if (f) restore(st, f); else { const p = store.get('preset', null); if (p) restore(st, { grade: p.grade, section: String(p.section) }); }
  }
}
const stuOf = (box, form) => { const f = family(); if (f && !box.dataset.edit) return { student: f.student, grade: f.grade, section: f.section }; const n = collect(form); return { student: n.student, grade: n.grade, section: n.section }; };
const keepFam = s => { if (s.student && s.grade && s.section) store.set('family', s); };
const thanks = (el, h, p, extra = '') => { el.innerHTML = `<div class="card bar panel done"><div class="plank"></div><h1>${h}</h1><p>${p}</p>${extra}</div>`; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
const sendErr = el => { el.textContent = 'تعذّر الإرسال. تحقّق من الاتصال بالإنترنت ثم حاول مرة أخرى.'; };

/* ══════════ مكتبة الفيديوهات (المرحلة ٣) ══════════ */
const V = (C.videos || []).filter(v => v.file);
const LIB = store.get('lib', {}); const saveLib = () => store.set('lib', LIB);
const vs = id => (LIB[id] = LIB[id] || { watched: 0, ended: false, quiz: {}, sent: false });
function libList() {
  const box = $('#vlib'); if (!box) return;
  box.innerHTML = V.map(v => {
    const s = vs(v.id), st = !v.open ? ['قريباً', 'sd'] : s.sent ? ['✓ شاركت', ''] : (s.watched > 2 ? ['أكمل المشاهدة', 'bl'] : ['جديد', 'bl']);
    const tag = v.open ? 'a' : 'div';
    return `<${tag} class="card vcard${v.open ? '' : ' locked'}"${v.open ? ` href="#v-${v.id}"` : ''}>
      <div class="vthumb">${v.poster ? `<img src="${v.poster}" alt="" loading="lazy">` : ''}<span class="vn">${AR(V.indexOf(v) + 1)}</span>${v.open ? '<span class="vplay" data-ic="play"></span>' : ''}</div>
      <div class="vbody"><h3>${esc(v.title)}</h3><p>${esc(v.sub || '')}</p><span class="pill ${st[1]}">${st[0]}</span></div></${tag}>`;
  }).join('');
  box.querySelectorAll('[data-ic]').forEach(e => e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${api.IC[e.dataset.ic] || ''}</svg>`);
  myBridge();
  const n = sentN(), open = V.filter(v => v.open).length;
  $('#vlibStat').textContent = open ? `شاركت في ${AR(n)} من ${AR(open)} فيديو متاح` : 'تُفتح الفيديوهات تباعاً خلال الفصل الدراسي.';
}
/* جسرك الشخصي: قوس لكل فيديو، يكتمل حين يرسل ولي الأمر مشاركته فيه */
const sentN = () => V.filter(v => vs(v.id).sent).length;
const nextV = () => V.find(v => v.open && !vs(v.id).sent);
function bridgeSVG() {
  const T = V.length, x0 = 24, x1 = 576, deck = 96, span = (x1 - x0) / T, per = 5, cols = ['#3ecf8e', '#6ec6e6', '#e9b872'], gold = sentN() === T && T > 0;
  let h = '';
  V.forEach((v, i) => { // من اليمين إلى اليسار مثل اتجاه القراءة
    const b = x1 - i * span, a = b - span, on = vs(v.id).sent, c = gold ? '#e9b872' : cols[i % 3];
    h += `<path d="M${a + 4} ${deck}Q${(a + b) / 2} ${deck - 78} ${b - 4} ${deck}" fill="none" stroke="${on ? c : 'rgba(255,255,255,.22)'}" stroke-width="${on ? 5 : 3}" stroke-dasharray="${on ? '' : '5 6'}" stroke-linecap="round"/>`;
    for (let k = 0; k < per; k++) { const w = (span - 8) / per, px = b - 4 - (k + 1) * w; h += `<rect x="${px + 1}" y="${deck - 3}" width="${w - 2}" height="12" rx="3" fill="${on ? c : 'rgba(255,255,255,.05)'}" stroke="${on ? 'none' : 'rgba(255,255,255,.22)'}" stroke-dasharray="3 3"/>`; }
    h += `<text x="${(a + b) / 2}" y="${deck + 34}" text-anchor="middle" font-size="15" fill="${on ? '#fff' : '#9dbccb'}" font-family="Readex Pro, sans-serif">${on ? '✓ ' : ''}${AR(i + 1)}</text>`;
  });
  for (let i = 0; i <= T; i++) { const x = x0 + i * span; h += `<rect x="${x - 5}" y="${deck + 9}" width="10" height="18" rx="3" fill="rgba(255,255,255,.45)"/>`; }
  return `<svg viewBox="0 0 600 140" role="img" aria-label="جسرك الشخصي: ${AR(sentN())} من ${AR(T)} فيديو">${h}</svg>`;
}
function myBridge() {
  if (!V.length) return;
  const n = sentN(), T = V.length, gold = n === T;
  $$('.pbridge').forEach(el => { el.classList.toggle('gold', gold); el.innerHTML = `<div class="pb-h"><div><span class="eyebrow">جسرك الشخصي</span><h3>${gold ? 'اكتمل جسرك، أنت شريك جسور الذهبي' : n ? `بنيت ${AR(n)} من ${AR(T)} أقواس` : 'كل فيديو تكمله يبني قوساً في جسرك'}</h3></div><b class="big">${AR(n)}<small>/${AR(T)}</small></b></div>`
    + bridgeSVG()
    + (gold ? '<div class="cta"><a class="btn sm" href="#card">بطاقتك الذهبية</a></div>' : (nextV() ? `<div class="cta"><a class="btn sm" href="#v-${nextV().id}">${n ? 'الفيديو التالي' : 'ابدأ أول فيديو'}</a></div>` : '') + `<p class="muted pb-p">شاهد الفيديو وأجب عن أسئلته ثم أرسل مشاركتك، يكتمل قوسه. وحين تكتمل الأقواس كلها تصير بطاقتك «شريك جسور الذهبي».</p>`); });
}
let cur = null; // الفيديو المفتوح
function openVideo(id) {
  const v = V.find(x => x.id === id && x.open); if (!v) { location.hash = 'videos'; return; }
  const s = vs(v.id), one = $('#vone'); $('#vlibWrap').hidden = true; one.hidden = false;
  one.innerHTML = `<a class="back" href="#videos">→ كل الفيديوهات</a>
    <div class="form-head"><span class="eyebrow">فيديو ${AR(V.indexOf(v) + 1)} من ${AR(V.length)} · التوجيه الأسري</span><h1>${esc(v.title)}</h1><p class="lead">${esc(v.sub || '')}</p></div>
    <div class="player" id="lp"><video id="lv" src="${v.file}" ${v.poster ? `poster="${v.poster}"` : ''} controls playsinline preload="metadata"></video>
      <div class="vq" id="lq" hidden role="dialog" aria-live="polite"><span class="vq-n" id="lqN"></span><h3 id="lqQ"></h3><div class="vq-opts" id="lqO"></div><div class="vq-fb" id="lqF"></div></div></div>
    <div class="vstat"><span class="chip" id="lcW"><span>شاهد الفيديو</span></span><span class="chip" id="lcQ"><span></span></span></div>
    <p class="muted vhint">يتوقف الفيديو عند كل سؤال، وبعد إجابتك يكمل تلقائياً.</p>
    <form class="card bar c2 panel" id="lReg" novalidate hidden><h2>سجّل مشاركتك</h2><p class="muted" style="font-size:15px">تُحتسب مشاهدتك مشاركةً في تعلّم ابنك (المؤشر ١-٣-١-٢).</p><div id="lStu"></div>
      <div class="err" id="lErr"></div><div class="form-nav"><span></span><button class="btn" type="submit">إرسال المشاركة</button></div></form>
    <div id="lDone"></div>`;
  const vid = $('#lv'), QS = v.qs || []; let lastT = 0, asking = null, tick = 0;
  cur = vid;
  const nextQ = () => QS.find((q, i) => !(('q' + (i + 1)) in s.quiz) && true);
  const kOf = q => 'q' + (QS.indexOf(q) + 1);
  const answered = () => QS.filter(q => kOf(q) in s.quiz).length;
  const dur = () => vid.duration || v.dur || 120;
  const watchedOK = () => s.ended || s.watched / dur() >= 0.85;
  function upd() {
    $('#lcW').classList.toggle('ok', watchedOK()); $('#lcW span').textContent = watchedOK() ? '✓ شاهدت الفيديو' : `شاهدت ${AR(Math.min(99, Math.round(s.watched / dur() * 100)))}٪`;
    $('#lcQ').classList.toggle('ok', answered() === QS.length); $('#lcQ span').textContent = `الأسئلة ${AR(answered())} من ${AR(QS.length)}`;
    const ready = watchedOK() && answered() === QS.length;
    $('#lReg').hidden = !ready || s.sent;
    if (s.sent && !$('#lDone').innerHTML) { setTimeout(myBridge); } if (s.sent && !$('#lDone').innerHTML) $('#lDone').innerHTML = `<div class="card bar panel done"><div class="plank"></div><h1>وصلت مشاركتك</h1><p>شكراً لك.${QS.length ? ` نتيجتك ${AR(s.score ?? 0)} من ${AR(QS.length)}.` : ''}</p><div class="card bar pbridge" style="margin-top:18px;text-align:right"></div><div class="cta">${sentN() === V.length ? '<a class="btn" href="#card">بطاقتك الذهبية</a>' : '<a class="btn" href="#videos">فيديو آخر</a>'}<a class="btn ghost" href="#home">الجسر الحي</a></div></div>`;
  }
  vid.addEventListener('timeupdate', () => {
    const d = vid.currentTime - lastT; if (d > 0 && d < 1.5) s.watched += d; lastT = vid.currentTime;
    const q = nextQ(); if (q && !asking && vid.currentTime >= q.t) ask(q);
    if (++tick % 8 === 0) saveLib(); upd();
  });
  vid.addEventListener('seeking', () => { const q = nextQ(); if (q && vid.currentTime > q.t + 0.3) { vid.currentTime = Math.max(0, q.t - 0.4); } lastT = vid.currentTime; });
  vid.addEventListener('ended', () => { s.ended = true; saveLib(); upd(); });
  function ask(q) {
    asking = q; vid.pause();
    try { if (document.fullscreenElement) document.exitFullscreen(); if (vid.webkitDisplayingFullscreen) vid.webkitExitFullscreen(); } catch {}
    vid.controls = false; $('#lp').classList.add('asking'); $('#lq').hidden = false;
    $('#lqN').textContent = `سؤال ${AR(QS.indexOf(q) + 1)} من ${AR(QS.length)}`; $('#lqQ').textContent = q.q; $('#lqF').textContent = '';
    $('#lqO').innerHTML = shuffle(q.opts.map((o, i) => [o, i])).map(([o, i]) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('');
    $('#lqO button').focus({ preventScroll: true });
  }
  $('#lqO').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !asking) return;
    const q = asking, i = +b.dataset.i, ok = i === 0; s.quiz[kOf(q)] = q.opts[i]; saveLib();
    $$('#lqO button').forEach(x => { x.disabled = true; if (+x.dataset.i === 0) x.classList.add('ok'); }); if (!ok) b.classList.add('no');
    $('#lqF').textContent = ok ? 'إجابة صحيحة، أحسنت.' : `الإجابة الصحيحة: ${q.opts[0]}`; $('#lqF').className = 'vq-fb ' + (ok ? 'ok' : 'no'); upd();
    setTimeout(() => { $('#lq').hidden = true; $('#lp').classList.remove('asking'); vid.controls = true; asking = null; if (vid.currentTime < dur() - 0.5) vid.play().catch(() => {}); }, ok ? 1200 : 2300);
  });
  studentArea($('#lStu'), 'lv');
  $('#lReg').addEventListener('submit', async e => {
    e.preventDefault(); const f = $('#lReg'), box = $('#lStu');
    if (box.dataset.edit || !family()) { if (!validate(f, $('#lErr'))) return; }
    const stu = stuOf(box, f), score = QS.filter(q => s.quiz[kOf(q)] === q.opts[0]).length, btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    const pass = QS.length ? score >= Math.min(2, QS.length) : true; // فيديو بلا أسئلة (مثل الختامي) تكفي مشاهدته
    const row = { ...stu, video: v.id, score, passed: pass ? 'نعم' : 'لا', watched: Math.round(s.watched) };
    QS.forEach((q, i) => row['q' + (i + 1)] = s.quiz['q' + (i + 1)] || '');
    try { await send('tawjih', row); } catch { btn.disabled = false; return sendErr($('#lErr')); }
    keepFam(stu); s.sent = true; s.score = score; saveLib(); upd(); $('#lDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  upd(); window.scrollTo(0, 0);
}

/* ══════════ نبض الأسبوع (المرحلة ٣) ══════════ */
// سؤال الأسبوع يتغيّر وحده كل أحد بتوقيت الرياض، بدءاً من C.pulseStart (أحد الأسبوع الأول). C.pulseNow إن عُبّئ يثبّت سؤالاً بعينه.
function pulseWeek() {
  const L = C.pulse || []; if (C.pulseNow) return L.find(p => p.id === C.pulseNow);
  if (!C.pulseStart || !L.length) return null;
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Riyadh' })), d0 = new Date(C.pulseStart + 'T00:00:00');
  const i = Math.floor((now - d0) / 6048e5); return i < 0 ? null : L[Math.min(i, L.length - 1)];
}
const PULSE = pulseWeek();
async function pulseBox() {
  const box = $('#pulse'); if (!box) return;
  if (!PULSE) { box.innerHTML = '<p class="muted">يصل سؤال الأسبوع قريباً.</p>'; return; }
  const mine = store.get('pulse', {})[PULSE.id];
  box.innerHTML = `<h3>${esc(PULSE.q)}</h3><div class="pulse-opts">` + PULSE.opts.map(o => `<button type="button" class="${mine === o ? 'on' : ''}" ${mine ? 'disabled' : ''}>${esc(o)}</button>`).join('') + `</div><div class="pulse-res" id="pRes"></div>` + (PULSE.challenge ? `<div class="info" style="margin-top:16px"><b>تحدي البيت هذا الأسبوع:</b> ${esc(PULSE.challenge)}</div>` : '');
  if (mine) return pulseRes();
  box.querySelectorAll('.pulse-opts button').forEach(b => b.onclick = async () => {
    const a = b.textContent; box.querySelectorAll('.pulse-opts button').forEach(x => x.disabled = true); b.classList.add('on');
    const f = family(); try { await send('pulse', { id: PULSE.id, a, ...(f ? { grade: f.grade } : {}) }); } catch { box.querySelectorAll('.pulse-opts button').forEach(x => x.disabled = false); return; }
    const m = store.get('pulse', {}); m[PULSE.id] = a; store.set('pulse', m); pulseRes(a);
  });
}
async function pulseRes(justNow) {
  let s = null; try { s = await api.stats(true); } catch {}
  const cnt = Object.assign({}, (s?.pulse || {})[PULSE.id] || {}); if (justNow && s && !s.demo) cnt[justNow] = Math.max(cnt[justNow] || 0, 1);
  const tot = PULSE.opts.reduce((a, o) => a + (cnt[o] || 0), 0);
  $('#pRes').innerHTML = (tot ? PULSE.opts.map(o => { const p = Math.round((cnt[o] || 0) / tot * 100); return `<div class="pr"><span>${esc(o)}</span><div class="bar"><i style="width:${p}%"></i></div><b>${AR(p)}٪</b></div>`; }).join('') : '')
    + `<p class="muted" style="font-size:13px;margin-top:8px">شكراً لك. ${tot ? `النتيجة من ${AR(tot)} إجابة، وتتحدّث كل دقيقتين.` : 'تظهر النتيجة بعد أول الإجابات.'}</p>`;
}

/* ══════════ شهادة الشكر (تُرسم في جهاز ولي الأمر فور اكتمال رفع الفيديو، ولا تمرّ بأي خادم) ══════════ */
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function makeCert(c) {
  await Promise.all(['700 96px "Readex Pro"', '600 40px "Readex Pro"', '500 36px "IBM Plex Sans Arabic"', '400 30px "IBM Plex Sans Arabic"'].map(f => document.fonts.load(f).catch(() => {}))); await document.fonts.ready.catch(() => {});
  const W = 1754, H = 1240, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'); x.direction = 'rtl';
  const mom = c.relation === 'الأم', NAVY = '#0e3a4f', INK = '#23414f', GOLD = '#c8964f';
  x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, W, H);
  // زخرفة نقطية خفيفة وإطار مزدوج
  x.fillStyle = 'rgba(14,58,79,.045)'; for (let i = 30; i < W; i += 30) for (let j = 30; j < H; j += 30) { x.beginPath(); x.arc(i, j, 1.3, 0, 7); x.fill(); }
  x.strokeStyle = NAVY; x.lineWidth = 10; x.strokeRect(34, 34, W - 68, H - 68);
  x.strokeStyle = GOLD; x.lineWidth = 3; x.strokeRect(58, 58, W - 116, H - 116);
  [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]].forEach(([a, b]) => { x.fillStyle = GOLD; x.beginPath(); x.moveTo(a, b - 16); x.lineTo(a + 16, b); x.lineTo(a, b + 16); x.lineTo(a - 16, b); x.fill(); });
  let g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#e9b872'); g.addColorStop(.5, '#6ec6e6'); g.addColorStop(1, '#3ecf8e'); x.fillStyle = g; x.fillRect(W / 2 - 300, 58, 600, 8);
  // الهوية
  x.textAlign = 'right';
  try { const logo = await loadImg('assets/moe-logo.png'); const lh = 120, lw = lh * logo.width / logo.height; x.drawImage(logo, W - 130 - lw, 110, lw, lh);
    x.fillStyle = 'rgba(14,58,79,.25)'; x.fillRect(W - 130 - lw - 30, 115, 2, lh - 10);
    x.fillStyle = NAVY; x.font = '600 40px "Readex Pro"'; x.fillText(C.school || 'ثانوية عبدالرحمن الداخل', W - 130 - lw - 58, 166);
    x.fillStyle = '#5b7a88'; x.font = '400 28px "IBM Plex Sans Arabic"'; x.fillText('الإدارة العامة للتعليم بمحافظة جدة', W - 130 - lw - 58, 210); } catch {}
  x.textAlign = 'left'; x.fillStyle = NAVY; x.font = '600 34px "Readex Pro"'; x.fillText('مبادرة جسور', 130, 160);
  x.fillStyle = '#5b7a88'; x.font = '400 26px "IBM Plex Sans Arabic"'; x.fillText('نبني علاقات.. نصنع مستقبلاً', 130, 202);
  // العنوان
  x.textAlign = 'center';
  x.fillStyle = NAVY; x.font = '700 96px "Readex Pro"'; x.fillText('شهادة شكر وتقدير', W / 2, 375);
  x.fillStyle = GOLD; x.fillRect(W / 2 - 90, 422, 180, 4);
  // النص
  x.fillStyle = INK; x.font = '400 36px "IBM Plex Sans Arabic"';
  x.fillText('تتقدّم إدارة ' + (C.school || 'ثانوية عبدالرحمن الداخل') + ' بالشكر والتقدير إلى', W / 2, 490);
  x.fillStyle = '#5b7a88'; x.font = '500 34px "IBM Plex Sans Arabic"'; x.fillText(mom ? 'الأم الفاضلة' : c.relation === 'الأب' ? 'الأب الفاضل' : 'ولي الأمر الفاضل', W / 2, 565);
  let nf = 84; const name = String(c.parent || '').trim(); do { x.font = `700 ${nf}px "Readex Pro"`; nf -= 4; } while (x.measureText(name).width > W - 420 && nf > 44);
  g = x.createLinearGradient(W / 2 - 400, 0, W / 2 + 400, 0); g.addColorStop(0, '#0e6e74'); g.addColorStop(1, NAVY); x.fillStyle = g; x.fillText(name, W / 2, 665);
  x.fillStyle = INK; x.font = '500 36px "IBM Plex Sans Arabic"';
  x.fillText((mom ? 'والدة الطالب: ' : 'ولي أمر الطالب: ') + String(c.student || '').trim() + (c.grade ? ' – الصف ' + c.grade : ''), W / 2, 745);
  x.font = '400 36px "IBM Plex Sans Arabic"';
  x.fillText(`على ${mom ? 'مشاركتها' : 'مشاركته'} في مسابقة «استثمار لا يُقدّر بثمن» ضمن مبادرة جسور،`, W / 2, 815);
  x.fillText(`و${mom ? 'حرصها على دعم ابنها' : 'حرصه على دعم ابنه'} وتشجيعه، سائلين الله ${mom ? 'لها' : 'له'} التوفيق والسداد.`, W / 2, 870);
  // جسر صغير زخرفي
  const dk = 1010, x0 = W / 2 - 150, sp = 100; ['#3ecf8e', '#6ec6e6', '#e9b872'].forEach((col, k) => { x.strokeStyle = col; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0 + k * sp, dk); x.quadraticCurveTo(x0 + k * sp + sp / 2, dk - 70, x0 + (k + 1) * sp, dk); x.stroke(); });
  x.fillStyle = 'rgba(14,58,79,.35)'; x.fillRect(x0 - 10, dk, 320, 4);
  // التاريخ والتوقيع
  let date = ''; try { date = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { day: 'numeric', month: 'long', year: 'numeric' }).format(c.at || Date.now()); } catch {}
  x.textAlign = 'right'; x.fillStyle = '#5b7a88'; x.font = '400 28px "IBM Plex Sans Arabic"'; x.fillText('التاريخ', W - 170, 1060);
  x.fillStyle = INK; x.font = '500 32px "IBM Plex Sans Arabic"'; x.fillText(date, W - 170, 1110);
  x.textAlign = 'center'; x.fillStyle = '#5b7a88'; x.font = '400 28px "IBM Plex Sans Arabic"'; x.fillText('مدير المدرسة', 330, 1060);
  x.fillStyle = INK; x.font = '600 34px "Readex Pro"'; x.fillText('أ. خالد الرايقي', 330, 1112);
  return new Promise(r => cv.toBlob(r, 'image/png'));
}
async function showCert(c) {
  const box = $('#ctCert'); if (!box || !c || !c.parent) return;
  box.hidden = false; const img = $('#ctCertImg'); let blob = null;
  try { blob = await makeCert(c); } catch { box.hidden = true; return; }
  if (img.dataset.url) URL.revokeObjectURL(img.dataset.url); img.src = img.dataset.url = URL.createObjectURL(blob);
  const fname = 'شهادة-شكر-جسور.png';
  $('#ctCertSave').onclick = async () => {
    const file = new File([blob], fname, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'شهادة شكر – مبادرة جسور' }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = img.dataset.url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
  };
}

/* ══════════ المسابقة (المرحلة ٣) ══════════ */
function contestPage() {
  const f = $('#fContest'); if (!f || f.dataset.ready) return; f.dataset.ready = 1;
  const k = C.contest || {};
  $('#ctDeadline').textContent = k.deadline ? `آخر موعد للمشاركة: ${k.deadline}` : 'يُعلن آخر موعد للمشاركة قريباً.';
  $('#ctSubmit').innerHTML = esc(k.submit || 'تصلك طريقة إرسال الفيديو من المدرسة بعد التسجيل.');
  if (!k.open) { f.hidden = true; $('#ctClosed').hidden = false; return; }
  const UP = k.upload !== false, MAX = (k.maxMB || 100) * 1048576, fileIn = $('#ct-file');
  if (!UP) { $('#ctFileQ').remove(); $('#ctBtn').textContent = 'تسجيل المشاركة'; }
  else $('#ctDoneH').textContent = 'وصلت مشاركتك والفيديو';
  studentArea($('#ctStu'), 'ct'); buildOpts(f);
  $$('#p-contest [data-ic]').forEach(e => e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${api.IC[e.dataset.ic] || ''}</svg>`);
  const prev = store.get('contest', null); // من سجّل ولم يكتمل رفع الفيديو يرجع له النموذج
  if (prev && (prev.video || !UP)) { f.hidden = true; $('#ctDone').hidden = false; if (prev.video) showCert(prev.cert); }
  const mb = b => AR((b / 1048576).toFixed(1)).replace('.', '٫') + ' ميجا';
  fileIn?.addEventListener('change', () => {
    const fl = fileIn.files[0]; $('#ctFileQ').classList.remove('miss'); $('#ctErr').textContent = '';
    $('#ctFileName').textContent = fl ? fl.name : 'اضغط هنا لاختيار الفيديو من جوالك';
    $('#ctFileInfo').textContent = !fl ? '' : !/^video\//.test(fl.type) ? 'هذا الملف ليس فيديو، اختر ملف فيديو.' : fl.size > MAX ? `حجمه ${mb(fl.size)}، والحد ١٠٠ ميجا. صوّره بجودة أقل أو اختصره.` : `الحجم ${mb(fl.size)}، جاهز للإرسال ✓`;
  });
  // الإرسال بقراءة الرد (للحصول على رمز الرفع)، ثم الرفع على أجزاء مع استئناف عند الانقطاع
  const call = o => fetch(C.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o) }).then(r => r.json());
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = no; r.readAsDataURL(blob); });
  const prog = (p, t) => { $('#ctUp').hidden = false; $('#ctBar').style.width = Math.round(p * 100) + '%'; $('#ctUpTxt').textContent = t; };
  const ERR = { file: 'الملف ليس فيديو أو أكبر من ١٠٠ ميجا.', busy: 'وصل عدد الفيديوهات اليوم إلى الحد. حاول غداً، ومشاركتك محفوظة.', token: 'انتهت مهلة الرفع. أعد إرسال المشاركة.' };
  let up = null; // رمز الرفع بعد تسجيل المشاركة، يبقى للاستئناف
  async function uploadFile(fl) {
    if (!C.api) { for (let i = 1; i <= 20; i++) { await new Promise(r => setTimeout(r, 120)); prog(i / 20, `جارٍ رفع الفيديو… ${AR(i * 5)}٪ (تجربة)`); } return true; }
    const st = await call({ form: 'upload_start', up, size: fl.size, type: fl.type });
    if (!st.ok) throw new Error(st.err || 'drive');
    let off = st.offset || 0, tries = 0;
    while (off < fl.size) {
      prog(off / fl.size, `جارٍ رفع الفيديو… ${AR(Math.floor(off / fl.size * 100))}٪`);
      let r; try { r = await call({ form: 'upload_chunk', up, offset: off, data: await b64(fl.slice(off, off + st.chunk)) }); } catch { r = null; }
      if (r && r.ok) { tries = 0; if (r.done) break; off = r.offset; continue; }
      if (r && r.offset != null && r.err === 'order') { off = r.offset; continue; }
      if (++tries > 3) throw new Error(r && r.err || 'net');
      await new Promise(x => setTimeout(x, 1500 * tries));
    }
    prog(1, 'اكتمل رفع الفيديو ✓'); return true;
  }
  f.addEventListener('submit', async e => {
    e.preventDefault(); const box = $('#ctStu'), err = $('#ctErr'), btn = $('#ctBtn'), fl = UP ? fileIn.files[0] : null;
    if (!up && !validate(f, err)) return;
    if (UP && (!fl || !/^video\//.test(fl.type) || fl.size > MAX)) { $('#ctFileQ').classList.add('miss'); err.textContent = !fl ? 'أرفق ملف الفيديو.' : ERR.file; return; }
    const n = collect(f), stu = stuOf(box, f); btn.disabled = true; err.textContent = '';
    try {
      if (!up) {
        const row = { ...stu, parent: n.parent, relation: n.relation, aspects: n.aspects, title: n.title || '', consent: n.consent };
        if (!C.api || !UP) { await send('contest', row); up = 'demo'; }
        else { prog(0, 'جارٍ تسجيل المشاركة…'); const r = await call({ form: 'contest', at: new Date().toISOString(), ...row }); if (!r.ok || !r.up) throw new Error(r.busy ? 'busy' : 'reg'); up = r.up; }
        keepFam(stu); store.set('contest', { at: Date.now(), video: false });
      }
      const cert = { parent: n.parent, relation: n.relation, student: stu.student, grade: stu.grade, at: Date.now() };
      if (UP) { await uploadFile(fl); store.set('contest', { at: Date.now(), video: true, cert }); }
      f.hidden = true; $('#ctDone').hidden = false; $('#ctDone').scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (UP) showCert(cert);
    } catch (x) {
      btn.disabled = false;
      if (up) { btn.textContent = 'إكمال رفع الفيديو'; err.textContent = (ERR[x.message] || 'انقطع الاتصال أثناء الرفع.') + ' مشاركتك مسجّلة، اضغط «إكمال رفع الفيديو» ليكمل من حيث توقف.'; }
      else sendErr(err);
    }
  });
}

/* ══════════ بنك خبرات الآباء (المرحلة ٣) ══════════ */
function expertPage() {
  const f = $('#fExpert'); if (!f || f.dataset.ready) return; f.dataset.ready = 1; studentArea($('#exStu'), 'ex'); buildOpts(f);
  if (store.get('expert', null)) { f.hidden = true; $('#exDone').hidden = false; }
  f.addEventListener('submit', async e => {
    e.preventDefault(); const err = $('#exErr'); if (!validate(f, err)) return;
    const n = collect(f), phone = (n.phone || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
    if (phone && !/^05\d{8}$/.test(phone)) { err.textContent = 'رقم الجوال يبدأ بـ 05 ويتكون من ١٠ أرقام، أو اتركه فارغاً.'; return; }
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    const stu = stuOf($('#exStu'), f);
    try { await send('expert', { ...stu, name: n.name, field: n.field, job: n.job || '', types: n.types, times: n.times || '', phone }); } catch { btn.disabled = false; return sendErr(err); }
    keepFam(stu);
    store.set('expert', { at: Date.now() }); f.hidden = true; $('#exDone').hidden = false; $('#exDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/* ══════════ الاستطلاع التشاركي (المرحلة ٢) ══════════ */
function shuraPage() {
  const f = $('#fShura'); if (!f || f.dataset.ready) return; f.dataset.ready = 1;
  const S = C.shura || {};
  [['#shGoal', S.goals], ['#shVid', S.videos], ['#shProj', S.projects], ['#shName', S.names]].forEach(([id, l]) => { const e = $(id); e.dataset.opts = (l || []).join('|'); delete e.dataset.built; });
  buildOpts(f);
  if (store.get('shura', null)) { f.hidden = true; $('#shDone').hidden = false; }
  f.addEventListener('submit', async e => {
    e.preventDefault(); const err = $('#shErr'); if (!validate(f, err)) return;
    const n = collect(f);
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    try { await send('shura', { role: n.role, goal: n.goal, videos: n.videos, project: n.project, other: n.other || '', amn: n.amn, day: n.day, time: n.time, name: n.name, idea: n.idea || '' }); } catch { btn.disabled = false; return sendErr(err); }
    store.set('shura', { at: Date.now() }); f.hidden = true; $('#shDone').hidden = false; $('#shDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/* ══════════ استبانة بطاقة المجتمع المحلي (أداة رسمية، متاحة في كل المراحل) ══════════ */
// الخطوة ٠ بيانات المجيب، ثم خطوة لكل مؤشر، ثم التقييم العام. يُحفظ التقدّم على الجهاز حتى الإرسال.
async function communityPage() {
  const f = $('#fMujtama'), M = window.COMMUNITY; if (!f || !M || f.dataset.ready) return; f.dataset.ready = 1;
  const err = $('#mjErr'), nav = $('#mjNav'), prev = $('#mjPrev'), next = $('#mjNext');
  // السكربت القديم يرفض هذا النموذج دون أن يعرف الموقع (الإرسال no-cors)، فلا يُفتح إلا إذا أكّد السكربت أنه يعرفه
  if (C.api) {
    f.innerHTML = '<p class="muted">جارٍ التحميل…</p>'; nav.hidden = true;
    let s = null; try { s = await api.stats(); } catch {}
    if (!s || !('community' in s)) {
      f.innerHTML = `<h2>تُفتح الاستبانة قريباً</h2><p class="muted">نجهّز استقبال الإجابات، وتُفتح خلال أيام بإذن الله.</p>`;
      nav.hidden = true; $('#mjBar').hidden = true; delete f.dataset.ready; return;
    }
  }
  const opt = (name, o, multi) => `<div class="opts" data-name="${name}"${multi ? ' data-multi="1"' : ''} data-opts="${o.join('|')}"></div>`;
  const hint = it => it.t === 'multi' ? ' <span class="hint">(يمكن اختيار أكثر من إجابة)</span>' : '';
  let n = 0;
  const item = it => {
    if (it.t === 'text') return `<div class="q"><label for="mj-${it.id}">${esc(it.q)} <span class="hint">(اختياري)</span></label><textarea class="inp" id="mj-${it.id}" name="${it.id}" rows="3" maxlength="500"></textarea></div>`;
    const num = AR(++n);
    if (it.t === 'matrix') return `<div class="q mj-mx"><div class="ql"><b class="g">${num}.</b> ${esc(it.q)}</div>` +
      it.rows.map((r, i) => `<div class="mj-row" data-req="${it.id}_${i + 1}"><span>${esc(r)}</span>${opt(`${it.id}_${i + 1}`, it.cols)}</div>`).join('') + `</div>`;
    return `<div class="q" data-req="${it.id}"><div class="ql"><b class="g">${num}.</b> ${esc(it.q)}${hint(it)}</div>${opt(it.id, it.o, it.t === 'multi')}` +
      (it.other ? `<input class="inp mj-other" name="${it.id}o" maxlength="200" placeholder="إذا اخترت «أخرى» فحدّدها" hidden>` : '') + `</div>`;
  };
  const yrs = M.years, g = C.grades;
  const step0 = `<fieldset class="mj-step"><h2>معلومات عامة</h2><p class="muted" style="font-size:15px">${esc(C.school)} · المرحلة الثانوية · حكومي · تعليم جدة</p>
    <div class="q" data-req="role"><div class="ql">الفئة</div>${opt('role', M.roles)}</div>
    <div class="q mj-x" data-x="ولي أمر" data-k="kids" hidden><div class="ql">عدد الأبناء في المدرسة</div>${opt('kids', M.kids)}</div>
    <div class="q mj-x" data-x="معلم|إداري" data-k="years" hidden><div class="ql">سنوات الخبرة في المدرسة</div>${opt('years', yrs)}</div>
    <div class="q mj-x" data-x="طالب" data-k="grade" hidden><div class="ql">الصف الدراسي</div>${opt('grade', g)}</div>
    <div class="q mj-x" data-x="شريك مجتمعي" data-k="org" hidden><label for="mj-org">اسم الجهة</label><input class="inp" id="mj-org" name="org" maxlength="120"></div>
    <div class="q"><label for="mj-name">اسم المقيّم <span class="hint">(اختياري)</span></label><input class="inp" id="mj-name" name="name" maxlength="80" autocomplete="off"></div></fieldset>`;
  f.innerHTML = step0 + M.steps.map(s => `<fieldset class="mj-step" hidden><h2>${esc(s.title)}${s.code ? ` <span class="pill">${s.code}</span>` : ''}</h2>
    <p class="muted" style="font-size:15px">${esc(s.para)}</p>${s.items.map(item).join('')}</fieldset>`).join('');
  buildOpts(f); nav.hidden = false;
  const steps = [...f.querySelectorAll('.mj-step')], T = steps.length;
  $('#mjBar').innerHTML = steps.map(() => '<i></i>').join('');
  let st = 0;
  const role = () => (f.querySelector('[name=role]:checked') || {}).value || '';
  const sync = () => { // سؤال الفئة الخاص: يظهر ويُطلب لفئته فقط، و«أخرى» تُظهر خانة التحديد
    f.querySelectorAll('.mj-x').forEach(x => { const on = x.dataset.x.split('|').includes(role()); x.hidden = !on; on ? x.dataset.req = x.dataset.k : delete x.dataset.req; });
    f.querySelectorAll('.mj-other').forEach(i => { const on = !!f.querySelector(`[name="${i.name.slice(0, -1)}"][value="أخرى"]:checked`); i.hidden = !on; if (!on) i.value = ''; });
  };
  const put = a => f.querySelectorAll('[name]').forEach(el => { const v = a[el.name]; if (v == null) return; // الخيار الواحد قد يحوي «، » فيُقارن كاملاً
    if (el.type === 'radio') el.checked = v === el.value; else if (el.type === 'checkbox') el.checked = String(v).split('، ').includes(el.value); else el.value = v; });
  const draft = store.get('mj_draft', null); if (draft) { put(draft.a || {}); st = Math.min(T - 1, draft.st || 0); }
  const save = () => store.set('mj_draft', { st, a: collect(f) });
  const show = () => {
    sync(); steps.forEach((s, i) => s.hidden = i !== st);
    $$('#mjBar i').forEach((x, i) => x.classList.toggle('on', i <= st));
    $('#mjLbl').textContent = `الخطوة ${AR(st + 1)} من ${AR(T)}`;
    prev.style.visibility = st ? 'visible' : 'hidden'; next.textContent = st === T - 1 ? 'إرسال' : 'التالي'; err.textContent = '';
  };
  f.addEventListener('change', () => { sync(); save(); });
  f.addEventListener('input', save);
  prev.onclick = () => { if (st) { st--; save(); show(); f.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  next.onclick = async () => {
    if (!validate(steps[st], err)) return;
    if (st < T - 1) { st++; save(); show(); f.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const a = collect(f), r = a.role, row = { role: r, name: a.name || '' };
    if (r === 'ولي أمر') row.kids = a.kids; if (r === 'معلم' || r === 'إداري') row.years = a.years;
    if (r === 'طالب') row.grade = a.grade; if (r === 'شريك مجتمعي') row.org = a.org;
    M.steps.forEach(s => s.items.forEach(it => {
      if (it.t === 'matrix') it.rows.forEach((_, i) => { const k = `${it.id}_${i + 1}`; row[k] = a[k]; });
      else if (it.t === 'text') row[it.id] = a[it.id] || '';
      else { row[it.id] = a[it.id]; if (it.other) row[it.id + 'o'] = a[it.id + 'o'] || ''; }
    }));
    next.disabled = true;
    try { await send('community', row); } catch { next.disabled = false; return sendErr(err); }
    next.disabled = false; store.set('mj_draft', null); store.set('community', { at: Date.now() });
    f.hidden = nav.hidden = $('#mjBar').hidden = $('#mjLbl').hidden = true; $('#mjDone').hidden = false;
    $('#mjDone').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $('#mjAgain').onclick = () => { f.reset(); st = 0; save(); f.hidden = nav.hidden = $('#mjBar').hidden = $('#mjLbl').hidden = false; $('#mjDone').hidden = true; show(); f.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  show();
}

/* ══════════ أثر جسور (المرحلة ٤-٥) ══════════ */
async function atharPage() {
  const box = $('#athar'); if (!box) return;
  let s = null; try { s = await api.stats(); } catch {} if (!s) return;
  const fam = s.families || C.families, pct = n => AR(Math.round(Math.min(1, (n || 0) / fam) * 100)) + '٪';
  const t = s.tawjih || {}, items = [
    ['users', 'شاركت في رحلة جسور', pct(s.participants), `${AR(s.participants || 0)} أسرة من ${AR(fam)}`],
    ['chart', 'الرضا العام عن المناخ', s.sat_post != null && s.n_post ? AR(s.sat_post) + '٪' : AR(s.satisfaction || 0) + '٪', s.sat_post != null && s.n_post ? `القياس البعدي (القبلي ${AR(s.sat_pre ?? 0)}٪)` : 'القياس القبلي'],
    ['video', 'شاهدت فيديوهات التوجيه', pct(t.families), `${AR(t.views || 0)} مشاهدة مكتملة`],
    ['briefcase', 'بنك خبرات الآباء', AR(s.experts || 0), 'ولي أمر قدّم خبرته'],
    ['camera', 'مسابقة استثمار لا يُقدّر بثمن', AR(s.contest || 0), 'مشاركة'],
    ['pulse', 'نبض الأسبوع', AR(s.pulseTotal || 0), 'إجابة']
  ];
  box.innerHTML = items.map(([ic, h, big, p], i) => `<div class="card bar ${['', 'c2', 'c3'][i % 3]} astat"><span class="tile ${['', 't2', 't3'][i % 3]}" data-ic="${ic}"></span><div class="big">${big}</div><h3>${h}</h3><p>${p}</p></div>`).join('');
  box.querySelectorAll('[data-ic]').forEach(e => e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${api.IC[e.dataset.ic] || ''}</svg>`);
  const hon = C.honor || []; $('#honor').hidden = !hon.length || PH < 5;
  $('#honorList').innerHTML = hon.map(h => `<li><b>${esc(h[0])}</b><span>${esc(h[1] || '')}</span></li>`).join('');
}

/* ══════════ الرئيسية في المراحل اللاحقة ══════════ */
function home(s) {
  if (PH >= 3 && $('#m2t')) { // المؤشر ١-٣-١-٢: الأسر التي اطّلعت أو شاهدت فيديو توجيه
    const fam = s.families || C.families, n = Math.max(s.ittala || 0, (s.tawjih || {}).union || 0);
    $('#m2').style.width = Math.min(100, n / fam * 100) + '%'; $('#m2t').textContent = AR(n) + ' أسرة شاركت في التوجيه الأسري';
    $('#m3').style.width = Math.min(100, (s.experts || 0) / Math.max(1, fam * 0.3) * 100) + '%'; $('#m3t').textContent = AR(s.experts || 0) + ' في بنك خبرات الآباء';
  }
  if (PH >= 4 && s.n_post && $('#m1t')) { $('#m1').style.width = Math.min(100, s.sat_post) + '%'; $('#m1t').textContent = `القياس البعدي: رضا ${AR(s.sat_post)}٪ (القبلي ${AR(s.sat_pre ?? 0)}٪)`; }
}

return {
  onRoute(id, raw) {
    if (cur && raw.indexOf('v-') !== 0) { try { cur.pause(); } catch {} cur = null; }
    if (id === 'videos') { if (raw.indexOf('v-') === 0) openVideo(raw.slice(2)); else { $('#vone').hidden = true; $('#vone').innerHTML = ''; $('#vlibWrap').hidden = false; libList(); } }
    if (id === 'shariq') pulseBox();
    if (id === 'contest') contestPage();
    if (id === 'khibra') expertPage();
    if (id === 'shura') shuraPage();
    if (id === 'mujtama') communityPage();
    if (id === 'athar') atharPage();
    if (id === 'card') myBridge();
  },
  home,
  nextVideo: () => { const v = PH >= 3 ? nextV() : null; return v ? { id: v.id, title: v.title, k: V.indexOf(v) + 1, T: V.length } : null; },
  pulsePending: () => PH >= 3 && !!PULSE && !(PULSE.id in store.get('pulse', {})),
  // لبطاقة شريك جسور: كم فيديو اكتمل، وهل صارت ذهبية
  card: () => PH >= 3 && V.length ? { n: sentN(), T: V.length, gold: sentN() === V.length } : null
};
};
