var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var AF = {}, TOKEN = null, ME = null, INFO = null, HOME = null, FILTER = 'all', PROJ = '', UPD = null, PHOTOS = [], TYPE = '', SIDE = '', STATUS = 'กำลังดำเนินงาน', BUSY = false;
var I_OUT = '<svg class="ic" style="vertical-align:-6px;margin-right:6px" aria-hidden="true"><use href="#i-out"/></svg>';
var UMAP = { 'SQ.M.': ['area', 'ตร.ม.'], 'CU.M.': ['qty', 'ลบ.ม.'], 'TON': ['qty', 'ตัน'], 'M.': ['qty', 'ม.'], 'EACH': ['qty', 'แห่ง'], 'L.S.': ['qty', 'เหมา'], 'P.S.': ['qty', 'เหมา'] };
var SIDE_LABEL = { 'ฝั่งซ้าย (LT)': 'ซ้าย (LT)', 'ฝั่งขวา (RT)': 'ขวา (RT)', 'ทั้งสองฝั่ง (RT+LT)': 'ทั้งสองฝั่ง' };
/* ---- ติดตั้งลงหน้าจอ: manifest แบบฝังในหน้า (ไอคอนวาดด้วยโค้ด) ---- */
(function () { try {
  var c = document.createElement('canvas'); c.width = c.height = 192; var g = c.getContext('2d'); g.fillStyle = '#1E2327'; g.fillRect(0, 0, 192, 192); g.fillStyle = '#F5B800'; for (var i = 0; i < 4; i++) g.fillRect(92, 18 + i * 44, 8, 26); g.fillStyle = '#fff'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.fillText('WO', 96, 112);
  var icon = c.toDataURL('image/png'), m = { name: 'ใบงานหน้างาน', short_name: 'ใบงาน', display: 'standalone', background_color: '#1E2327', theme_color: '#1E2327', start_url: location.href.split('#')[0], icons: [{ src: icon, sizes: '192x192', type: 'image/png' }] };
  var l = document.createElement('link'); l.rel = 'manifest'; l.href = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/manifest+json' })); document.head.appendChild(l);
  var a = document.createElement('link'); a.rel = 'apple-touch-icon'; a.href = icon; document.head.appendChild(a);
} catch (e) { } })();
/* ---- API (ใช้ตัวเดียวกับหน้าเว็บหลัก) ---- */
/* v63 · ใช้ได้ 2 ที่: ใน Apps Script (google.script.run) และบน GitHub Pages / LIFF ใน LINE (fetch ไปที่ APP_CONFIG.apiUrl) */
var APPCFG = window.APP_CONFIG || null;
/* v68 · ตัดคำขอที่ค้างเกิน 25 วินาที (เดิมรอไม่สิ้นสุด) · คำสั่งอ่านข้อมูลลองซ้ำให้อีก 1 ครั้ง */
var FETCH_MS = window.__FETCH_MS || 25000, READ_FN_ = { whoami: 1, appHome: 1, formInfo: 1, formList: 1, roadInfo: 1, orthoMidGet: 1, evidInfo: 1, evidGet: 1, formPhotoGet: 1, dailyGet: 1 };
function runFetch_(fn, args, tries) {
  var ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(function () { ac.abort(); }, FETCH_MS) : null;
  var isRead = fn === 'api' && READ_FN_[args && args[0]];
  return fetch(APPCFG.apiUrl, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }), signal: ac ? ac.signal : undefined })
    .then(function (r) { clearTimeout(tm); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }, function (e) { clearTimeout(tm); var slow = e && e.name === 'AbortError';
      if (isRead && !tries) return runFetch_(fn, args, 1).then(function (o) { throw { __done: o }; });
      throw { error: slow ? 'ระบบตอบช้าเกินไป ลองใหม่อีกครั้ง' : 'เชื่อมต่อระบบไม่ได้ ตรวจสอบสัญญาณอินเทอร์เน็ต', offline: true, timeout: slow }; })
    .then(function (t) { var o; try { o = JSON.parse(t); } catch (e) { throw { error: 'ตอบกลับไม่ถูกต้อง' }; } if (o.ok === false) throw o; return o; }, function (e) { if (e && e.__done) return e.__done; throw e && e.error ? e : { error: e && e.message ? e.message : String(e) }; });
}
function run0_(fn, args) { if (APPCFG && APPCFG.apiUrl) return runFetch_(fn, args); return new Promise(function (ok, no) { var r = google.script.run.withSuccessHandler(function (s) { var o; try { o = JSON.parse(s); } catch (e) { return no({ error: 'ตอบกลับไม่ถูกต้อง' }); } if (o.ok === false) no(o); else ok(o); }).withFailureHandler(function (e) { no({ error: e && e.message ? e.message : String(e) }); }); r[fn].apply(r, args); }); }
/* v64 · ตัวบอกว่ากำลังโหลด: ทุกคำขอไปหลังบ้านจะขึ้นแถบวิ่งด้านบน */
var NET = 0;
function run_(fn, args) { NET++; $('#pbar').classList.add('on'); function off() { NET = Math.max(0, NET - 1); if (!NET) $('#pbar').classList.remove('on'); } return run0_(fn, args).then(function (r) { off(); return r; }, function (e) { off(); throw e; }); }
var BOOT_T = null;
function bootShow(t) { $('#bootTxt').textContent = t || 'กำลังโหลดข้อมูล…'; $('#bootSlow').classList.add('hidden'); $('#boot').classList.remove('hidden'); clearTimeout(BOOT_T); BOOT_T = setTimeout(function () { $('#bootSlow').classList.remove('hidden'); }, 7000); }
function bootHide() { clearTimeout(BOOT_T); $('#boot').classList.add('hidden'); }
var WAIT_N = 0, WAIT_T = null, WAIT_S = null;
/* หน้าต่างรอแบบบัง: ขึ้นเมื่อรอเกิน 0.2 วินาที (กันกระพริบ) และบอก "สัญญาณช้า" เมื่อเกิน 7 วินาที */
function wait_(p, msg) {
  WAIT_N++; clearTimeout(WAIT_T); clearTimeout(WAIT_S);
  WAIT_T = setTimeout(function () { $('#busyTxt').textContent = msg || 'กำลังโหลด…'; $('#busySlow').classList.add('hidden'); $('#busy').classList.remove('hidden'); WAIT_S = setTimeout(function () { $('#busySlow').classList.remove('hidden'); }, 7000); }, 200);
  function done() { WAIT_N = Math.max(0, WAIT_N - 1); if (!WAIT_N) { clearTimeout(WAIT_T); clearTimeout(WAIT_S); $('#busy').classList.add('hidden'); } }
  return p.then(function (r) { done(); return r; }, function (e) { done(); throw e; });
}
/* v65 · ลิงก์ลัดจาก Rich Menu ใน LINE: ?go=new เปิดฟอร์มสร้างใบงาน · ?go=mine กรอง "ของฉัน" (ทำครั้งเดียวต่อการเปิดแอป) */
var GO_DONE = false;
function goDeep_() { if (GO_DONE) return; GO_DONE = true; var g = (/[?&]go=(new|mine|road)\b/.exec(location.search + '&' + decodeURIComponent((/[?&]liff\.state=([^&]*)/.exec(location.search) || [])[1] || '')) || [])[1]; if (!g || !HOME || !HOME.projects.length) return; if (g === 'new') openForm(null); else if (g === 'road') openRoad(PROJ); else { FILTER = 'mine'; renderOrders(); var c = document.getElementById('chips'); if (c) c.scrollIntoView({ block: 'start' }); } }
/* ---------- v66 · แผนที่ Road Project ในแอป (64ก ทุกบทบาท · 65ก รูปหลักฐานจาก PDF ตามสิทธิ์โครงการ) ----------
   ใช้หน้า Road เดียวกับเว็บ (Road.html) ใน iframe · หน้าแอปทำหน้าที่ "หน้าหลัก" แทนเว็บ: ส่งข้อมูล โหลดรูป สลับโครงการ */
var ROADA = null, ROADA_BUSY = false, RTPL = null, REV = {};
function roadTplA() {
  if (RTPL) return Promise.resolve(RTPL);
  var el = document.getElementById('roadTpl');
  if (el && el.textContent.indexOf('<?') < 0) { var raw = el.textContent.trim(); RTPL = /^[A-Za-z0-9+\/=\s]+$/.test(raw) ? new TextDecoder('utf-8').decode(Uint8Array.from(atob(raw.replace(/\s+/g, '')), function (c) { return c.charCodeAt(0); })) : raw; return Promise.resolve(RTPL); }
  return fetch((APPCFG.roadUrl || 'road.html') + '?v=' + encodeURIComponent(APPCFG.ver || '')).then(function (r) { if (!r.ok) throw { error: 'โหลดหน้าแผนที่ไม่สำเร็จ (' + r.status + ')' }; return r.text(); }).then(function (t) { RTPL = t; return t; });
}
function rj(x) { return JSON.stringify(x).replace(/</g, '\\u003c'); }
function rMsg(t, err) { var m = $('#rMsg'); if (!t) { m.classList.add('hidden'); return; } m.querySelector('span').textContent = t; m.classList.toggle('err', !!err); m.classList.remove('hidden'); }
function openRoad(code) { $('#home').classList.add('hidden'); $('#road').classList.remove('hidden'); if (!ROADA || (code && ROADA.project !== code) || !$('#roadFrame').srcdoc) loadRoadA(code || PROJ); }
function closeRoad() { $('#road').classList.add('hidden'); $('#home').classList.remove('hidden'); }
function loadRoadA(code, quiet) {
  if (ROADA_BUSY) return; ROADA_BUSY = true;
  if (!quiet || !ROADA) rMsg('กำลังโหลดแผนที่…');
  var t0 = setTimeout(function () { if (ROADA_BUSY) rMsg('กำลังโหลดแผนที่… สัญญาณช้า ระบบยังทำงานอยู่'); }, 7000);
  Promise.all([roadTplA(), call('roadInfo', { project: code || '' })]).then(function (a) {
    clearTimeout(t0); ROADA_BUSY = false; var tpl = a[0], r = a[1]; ROADA = r; REV = {};
    var name = (r.projects.filter(function (p) { return p.code === r.project; })[0] || {}).name || r.project || '';
    $('#rProj').textContent = name;
    var html = tpl.replace('__REPORT_DATA__', function () { return rj(r.rows); })
      .replace('__ROAD_CTX__', function () { return rj({ project: r.project, name: name, projects: r.projects, sets: r.sets, skipped: r.skipped, alignment: r.alignment || null, alignInfo: r.alignInfo || null }); });
    html = html.replace('<head>', '<head><script>window.__rerr=[];addEventListener("error",function(e){__rerr.push((e.message||"ผิดพลาด")+(e.lineno?" (บรรทัด "+e.lineno+")":""))});</script>');
    var f = $('#roadFrame'); f.onload = function () { var w = f.contentWindow, d = f.contentDocument, er = (w && w.__rerr) || [], mp = d && d.getElementById('map');
      if (er.length || !mp) rMsg('แผนที่เปิดไม่สำเร็จ (' + (APPCFG.ver || '') + '): ' + (er[0] || 'หน้าแผนที่ว่าง ' + tpl.length + ' ตัวอักษร') + ' · ส่งภาพหน้าจอนี้ให้ทีม NILA', true); else rMsg(''); }; f.srcdoc = html;
    if (quiet) toast('โหลดข้อมูลล่าสุดแล้ว · ' + r.rows.length + ' รายการ');
  }).catch(function (e) { clearTimeout(t0); ROADA_BUSY = false; rMsg('โหลดแผนที่ไม่สำเร็จ: ' + ((e && e.error) || e), true); });
}
function rPost(o) { var f = $('#roadFrame'); try { f.contentWindow.postMessage(o, '*'); } catch (e) { } }
function rEvid(fileId) {
  var send = function (o) { REV[fileId] = o; rPost(Object.assign({ rp: 1, type: 'evid', fileId: fileId }, o)); };
  if (REV[fileId] && REV[fileId].state !== 'error') { send(REV[fileId]); if (REV[fileId].state !== 'loading') return; }
  if (/^FORM:/.test(fileId)) {
    var ids = fileId.slice(5).split(',').filter(Boolean), items = [], chain = Promise.resolve();
    send({ state: 'loading', items: [], msg: 'กำลังโหลดรูปจากหน้างาน…' });
    ids.forEach(function (id, i) { chain = chain.then(function () { return call('formPhotoGet', { id: id, kind: 'full' }); }).then(function (g) { if (g && g.url) { items.push({ url: g.url, page: 1, idx: i + 1, form: true }); send({ state: 'ok', items: items.slice(), form: true }); } }, function () { }); });
    chain.then(function () { if (!items.length) send({ state: 'none', items: [], msg: 'ไม่มีรูปจากหน้างาน' }); });
    return;
  }
  send({ state: 'loading', items: [], msg: 'กำลังโหลดรูปถ่าย…' });
  call('evidInfo', { fileId: fileId }).then(function (r) {
    if (r.status === 'none') return send({ state: 'none', items: [] });
    if (r.status !== 'ok' || !r.items.length) return send({ state: 'none', items: [], msg: 'ยังไม่มีรูปถ่ายของรายงานนี้ในระบบ · ทีม NILA ดึงรูปจาก PDF ได้ที่หน้าเว็บ' });
    var cur = r.items.map(function (it) { return { id: it.id, url: it.thumb || '', page: it.page, idx: it.idx, thumb: !!it.thumb }; });
    var pub = function () { var v = cur.filter(function (x) { return x.url; }).map(function (x) { return { url: x.url, page: x.page, idx: x.idx, thumb: x.thumb }; }); if (v.length) send({ state: 'ok', items: v }); };
    pub(); var chain = Promise.resolve();
    cur.forEach(function (x, i) { chain = chain.then(function () { if (!cur.some(function (y) { return y.url; })) send({ state: 'loading', items: [], msg: 'กำลังโหลดรูปถ่าย ' + (i + 1) + '/' + cur.length + '…' }); return call('evidGet', { id: x.id }); }).then(function (g) { x.url = g.url; x.thumb = false; pub(); }, function () { }); });
    return chain.then(function () { if (!cur.some(function (y) { return y.url; })) send({ state: 'error', items: [], msg: 'โหลดรูปไม่สำเร็จ' }); });
  }).catch(function (e) { send({ state: 'error', items: [], msg: (e && e.error) || 'โหลดรูปไม่สำเร็จ' }); });
}
window.addEventListener('message', function (e) {
  var d = e.data, f = $('#roadFrame'); if (!d || d.rp !== 1 || !f || e.source !== f.contentWindow) return;
  if (d.type === 'project') loadRoadA(d.code);
  if (d.type === 'refresh') loadRoadA(d.code, true);
  if (d.type === 'evid' && d.fileId) rEvid(d.fileId);
  if (d.type === 'orthoMid' && d.id) { var mid = d.id; (APP_MID[mid] = APP_MID[mid] || call('orthoMidGet', { id: mid })).then(function (r) { rPost({ rp: 1, type: 'orthoMid', id: mid, url: r.url }); }, function (er) { delete APP_MID[mid]; rPost({ rp: 1, type: 'orthoMid', id: mid, error: er && er.error ? er.error : String(er) }); }); }
  if (d.type === 'photo' && d.id) call('formPhotoGet', { id: d.id, kind: d.kind === 'thumb' ? 'thumb' : 'full' }).then(function (g) { rPost({ rpPhoto: 1, id: d.id, kind: d.kind, url: g.url || '' }); }, function () { rPost({ rpPhoto: 1, id: d.id, kind: d.kind, url: '' }); });
  // evidPrefetch: ไม่โหลดล่วงหน้าบนมือถือ (ประหยัดเน็ต) · โหลดเมื่อแตะดูเท่านั้น
});
$('#mapBtn').onclick = function () { openRoad(PROJ); };
$('#rClose').onclick = closeRoad;
function skel(n) { var h = ''; for (var i = 0; i < (n || 3); i++) h += '<div class="skel" aria-hidden="true"><i></i><i></i><i></i></div>'; return h; }
function tokGet() { try { var o = JSON.parse(localStorage.getItem('ocr_auth') || 'null'); if (o && o.token && o.exp > Date.now()) return o.token; } catch (e) { } return null; }
function tokSet(t, exp) { TOKEN = t || null; try { if (t) localStorage.setItem('ocr_auth', JSON.stringify({ token: t, exp: exp })); else { localStorage.removeItem('ocr_auth'); cacheClear_(); } } catch (e) { } }
/* v68 · เปิดแอปซ้ำแล้วขึ้นทันที: เก็บหน้าสรุปล่าสุดไว้ในเครื่อง แสดงก่อน แล้วอัปเดตจากระบบตามมา (ล้างเมื่อออกจากระบบ/หมดเวลา) */
var CACHE_K = 'app_home_cache_v1';
function cacheGet_() { try { var c = JSON.parse(localStorage.getItem(CACHE_K) || 'null'); if (c && c.me && c.home && c.at && Date.now() - c.at < 7 * 864e5) return c; } catch (e) { } return null; }
function cachePut_() { try { if (ME && HOME && !HOME.filtered) localStorage.setItem(CACHE_K, JSON.stringify({ at: Date.now(), me: ME, home: HOME })); } catch (e) { } }
function cacheClear_() { try { localStorage.removeItem(CACHE_K); } catch (e) { } }
function lastEmail_() { var c = cacheGet_(); if (c && c.me && c.me.email) return c.me.email; try { return localStorage.getItem('ocr_email') || ''; } catch (e) { return ''; } }
function staleShow_(at) { var el = $('#staleTxt'); if (!el) return; if (!at) { el.classList.add('hidden'); return; } var d = new Date(at), n = new Date(), sameDay = d.toDateString() === n.toDateString();
  el.textContent = 'ข้อมูลเมื่อ ' + (sameDay ? '' : d.getDate() + '/' + (d.getMonth() + 1) + '/' + (d.getFullYear() + 543) + ' ') + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' น. · กำลังอัปเดต…'; el.classList.remove('hidden'); }
function call(a, p) { return run_('api', [a, JSON.stringify(p || {}), TOKEN]).catch(function (e) { if (e && e.needLogin) { tokSet(null); showLogin('หมดเวลาการเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่'); } throw e; }); }
function isOffline(e) { return !e || e.ok !== false || e.needLogin; }
function toast(t, ms) { var el = $('#toast'); el.textContent = t; el.classList.remove('hidden'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.add('hidden'); }, ms || 3200); }
function thaiDay(iso) { try { return new Date(iso + 'T00:00:00').toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; } }
/* ---- เข้าสู่ระบบ ---- */
var LG_EMAIL = '';
function showLogin(msg) { bootHide(); ME = null; HOME = null; $('#home').classList.add('hidden'); $('#form').classList.add('hidden'); $('#login').classList.remove('hidden'); lgMsg(msg || '', !!msg); $('#lg1').classList.remove('hidden'); $('#lg2').classList.add('hidden'); try { $('#lgEmail').value = localStorage.getItem('ocr_email') || ''; } catch (e) { } }
function lgMsg(t, bad) { var m = $('#lgMsg'); m.textContent = t; m.classList.toggle('bad', !!bad); }
$('#lg1').onsubmit = function (ev) { ev.preventDefault(); var b = $('#lgSend'); b.disabled = true; lgMsg('กำลังส่งรหัส…'); run_('requestOtp', [$('#lgEmail').value]).then(function (r) { LG_EMAIL = r.email; try { localStorage.setItem('ocr_email', r.email); } catch (e) { } $('#lgTo').textContent = r.email; $('#lg1').classList.add('hidden'); $('#lg2').classList.remove('hidden'); $('#lgCode').value = ''; lgMsg('ส่งรหัสแล้ว'); $('#lgCode').focus(); }).catch(function (e) { lgMsg(e.error, true); }).then(function () { b.disabled = false; }); };
$('#lgCode').oninput = function () { this.value = this.value.replace(/\D/g, '').slice(0, 6); };
$('#lg2').onsubmit = function (ev) { ev.preventDefault(); var b = $('#lgVerify'); b.disabled = true; lgMsg('กำลังตรวจรหัส…'); run_('verifyOtp', [LG_EMAIL, $('#lgCode').value]).then(function (r) { tokSet(r.token, r.exp); lgMsg(''); return boot('เข้าสู่ระบบแล้ว กำลังโหลดข้อมูล…'); }).catch(function (e) { lgMsg(e.error, true); }).then(function () { b.disabled = false; }); };
$('#lgBack').onclick = function () { lgMsg(''); $('#lg1').classList.remove('hidden'); $('#lg2').classList.add('hidden'); };
/* ---- เริ่มระบบ ---- */
function applyMe_(r) { ME = r; $('#login').classList.add('hidden'); $('#home').classList.remove('hidden'); $('#meBtn').textContent = String(r.name || r.email || '?').trim().charAt(0).toUpperCase(); }
/* v68 · เริ่มระบบเร็วขึ้น: (1) มีข้อมูลเดิมในเครื่อง → แสดงทันที (2) ถามสิทธิ์ (whoami) และโหลดหน้าสรุป (appHome) พร้อมกัน ไม่ต่อคิวกัน */
function boot(msg) {
  var c = msg ? null : cacheGet_(), last = lastEmail_(), early = null;
  $('#bootRetry').classList.add('hidden');
  if (c) { applyMe_(c.me); HOME = c.home; PROJ = c.home.project || ''; renderHome(); bootHide(); staleShow_(c.at); goDeep_(); }
  else bootShow(msg);
  if (last) { try { if (!PROJ) PROJ = localStorage.getItem('app_proj_' + last) || ''; } catch (e) { } early = loadHome(true); }
  return call('whoami').then(function (r) {
    var same = last === r.email; applyMe_(r);   // อีเมลตรงกับที่คาด → ใช้ผล appHome ที่ยิงไปพร้อมกันได้เลย
    if (!same || !early) { if (!same) { try { PROJ = localStorage.getItem('app_proj_' + r.email) || ''; } catch (e) { } } return loadHome(); }
    return early.then(function (ok) { return ok ? ok : loadHome(); });
  }).then(function (ok) {
    if (!ok && !HOME) throw { error: 'โหลดข้อมูลไม่สำเร็จ' };
    if (ok) cachePut_(); bootHide(); staleShow_(ok ? 0 : (c && c.at)); if (!ok && c) toast('ยังอัปเดตข้อมูลไม่ได้ · แสดงข้อมูลเมื่อ ' + $('#staleTxt').textContent.replace(/^ข้อมูลเมื่อ | · .*$/g, ''), 5000);
    sendDrafts(); goDeep_();
  }).catch(function (e) {
    if (e && e.needLogin) return;
    if (e && e.denied) { cacheClear_(); showLogin(e.error || ''); return; }   // ถูกระงับ / ไม่มีสิทธิ์แล้ว → ลบข้อมูลในเครื่อง ไม่แสดงของเดิมต่อ
    if (c) { staleShow_(c.at); $('#staleTxt').textContent = $('#staleTxt').textContent.replace('กำลังอัปเดต…', 'ยังอัปเดตไม่ได้'); toast(e && e.error ? e.error : 'อัปเดตข้อมูลไม่ได้', 5000); return; }
    $('#bootTxt').textContent = (e && e.error) || 'เชื่อมต่อระบบไม่ได้'; $('#bootSlow').classList.add('hidden'); $('#bootRetry').classList.remove('hidden'); clearTimeout(BOOT_T);   // เน็ตหลุด/ระบบช้า → ปุ่มลองใหม่
  });
}
$('#bootRetry').onclick = function () { boot(); };
/* ---- หน้าสรุป ---- */
function loadHome(quiet) {
  return call('appHome', { project: PROJ, f: AF, limit: fOn_() ? 300 : 80 }).then(function (r) {
    if (r.project && r.project !== PROJ) { PROJ = r.project; }
    HOME = r; var em = (ME && ME.email) || lastEmail_(); try { if (PROJ && em) localStorage.setItem('app_proj_' + em, PROJ); } catch (e) { }
    renderHome(); if (ME) cachePut_(); staleShow_(0);
    return true;
  }).catch(function (e) { if (e && e.error && !e.needLogin) { if (/ไม่พบโครงการ|เฉพาะโครงการ/.test(e.error)) { PROJ = ''; return loadHome(quiet); } if (quiet) return false; toast(e.error, 5000); if (!HOME) $('#ordList').innerHTML = '<div class="empty">โหลดข้อมูลไม่สำเร็จ · เลือกโครงการอีกครั้ง หรือปิดแล้วเปิดแอปใหม่</div>'; } return false; });
}
function filterOf(o, f) { var p = f.split(':'); if (p[0] === 'all') return true; if (p[0] === 'today') return o.today && (!p[1] || o.k === p[1]); if (p[0] === 'open') return o.k !== 'done'; if (p[0] === 'mine') return o.mine || o.src === 'form' && o.canUpdate && o.k !== 'done'; return true; }
function renderHome() {
  var h = HOME; if (!h) return;
  $('#todayTxt').textContent = thaiDay(h.today); $('#noProj').classList.toggle('hidden', !!h.projects.length); $('#fab').classList.toggle('hidden', !h.projects.length); $('#daySec').classList.toggle('hidden', !h.projects.length);
  var pj = (h.projects || []).filter(function (x) { return x.code === h.project; })[0]; document.getElementById('projName').textContent = pj ? pj.name : 'ไม่มีโครงการ';
  if (!h.projects.length) { $('#mineSec').classList.add('hidden'); $('#ordList').innerHTML = ''; return; }
  var c = h.counts.today; $('#cDone').textContent = c.done; $('#cDoing').textContent = c.doing; $('#cNone').textContent = c.none;
  var tot = c.done + c.doing + c.none;
  $('#alerts').innerHTML = (h.overdue ? '<span class="pill late">เกินกำหนด ' + h.overdue + '</span>' : '') + (h.pending ? '<span class="pill wait">รอ NILA ตรวจ ' + h.pending + '</span>' : '') + (!tot ? '<span class="pill">วันนี้ยังไม่มีการรายงานงาน</span>' : '');
  $('#mineSec').classList.toggle('hidden', !h.mine.length); $('#mineN').textContent = h.mine.length ? '(' + h.mine.length + ')' : '';
  $('#mineList').innerHTML = h.mine.map(function (o, i) { return card(o, i, 'm', true); }).join('');
  renderOrders();
}
function stLab(k) { return k === 'done' ? 'เสร็จสิ้น' : k === 'none' ? 'ไม่มีการดำเนินงาน' : 'กำลังดำเนินงาน'; }
function stIc(k) { return ''; }
function staS(t) { return String(t == null ? '' : t).replace(/\.0+$/, ''); }
function card(o, i, pre, act) {
  var late = o.overdue && o.k !== 'done';
  return '<div class="wo k-' + o.k + (late ? ' late' : '') + (o.mine && o.k !== 'done' ? ' mine' : '') + '"><button class="card" data-o="' + pre + i + '"><div class="r1"><span class="t">' + esc(o.work) + '</span><span class="tag ' + o.k + '">' + stIc(o.k) + stLab(o.k) + '</span></div>' +
    '<span class="m sta-l">STA ' + esc(staS(o.from)) + ' → ' + esc(staS(o.to)) + '</span>' +
    '<span class="m">' + esc(o.layer) + ' · ' + esc(o.side) + '</span>' +
    '<span class="m">' + esc(o.date) + ' · ครั้งที่ ' + esc(o.round) + (o.assigneeName ? ' · ผู้อัปเดต ' + esc(o.assigneeName) : '') + '</span>' +
    (late ? '<span style="display:flex;gap:6px;flex-wrap:wrap"><span class="pill late">' + 'เกินกำหนด ' + o.idle + ' วัน</span></span>' : '') + '</button>' +
    (act && o.canUpdate ? '<div style="padding:0 14px 12px 16px"><button class="act" data-u="' + pre + i + '">' + stIc('plus').replace('#i-plus', '#i-plus') + 'อัปเดตงานนี้</button></div>' : '') + '</div>';
}
function list_() { var h = HOME; return h.orders.filter(function (o) { return filterOf(o, FILTER); }); }
function renderOrders() {
  var l = list_(); $('#ordN').textContent = '(' + l.length + (HOME.total > HOME.orders.length ? ' จาก ' + HOME.total : '') + (HOME.filtered ? ' · ทั้งโครงการ ' + HOME.all : '') + ')';
  $('#ordList').innerHTML = l.length ? l.map(function (o, i) { return card(o, i, 'o', false); }).join('') : '<div class="empty">' + (HOME.filtered ? 'ไม่พบใบงานตามที่ค้นหา · ลองเปลี่ยนตัวกรอง' : 'ไม่มีใบงานตามเงื่อนไขนี้') + '</div>'; fRender_();
  $$('#chips .chip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === FILTER ? 'true' : 'false'); });
}
/* v77 · ค้นหา + ตัวกรอง: ส่งเงื่อนไขไปกรองที่ระบบหลัก (ไม่จำกัดเฉพาะ 80 ใบล่าสุด) */
var FQ_T = null;
var F_K = { done: 'เสร็จสิ้น', doing: 'กำลังดำเนินงาน', none: 'ไม่มีการดำเนินงาน' };
function fOn_() { return Object.keys(AF).length > 0; }
function fDate_(iso) { var p = String(iso || '').split('-'); return p.length === 3 ? +p[2] + '/' + +p[1] + '/' + (+p[0] + 543) : iso; }
function fApply_(nf) { AF = {}; Object.keys(nf).forEach(function (k) { if (nf[k]) AF[k] = nf[k]; }); FILTER = 'all'; wait_(loadHome(), 'กำลังค้นหา…'); }
function fRender_() {
  var n = Object.keys(AF).filter(function (k) { return k !== 'q'; }).length, c = $('#fCnt'); c.textContent = n; c.classList.toggle('hidden', !n); $('#fBtn').setAttribute('aria-pressed', n ? 'true' : 'false');
  if ($('#fQ') !== document.activeElement) $('#fQ').value = AF.q || '';
  var t = [];
  if (AF.from || AF.to) t.push(['d', 'วันที่ ' + (AF.from ? fDate_(AF.from) : '…') + ' – ' + (AF.to ? fDate_(AF.to) : '…')]);
  if (AF.k) t.push(['k', F_K[AF.k]]); if (AF.who) t.push(['who', AF.who]); if (AF.type) t.push(['type', 'ประเภท ' + AF.type]); if (AF.q) t.push(['q', '"' + AF.q + '"']);
  var a = $('#fActive'); a.classList.toggle('hidden', !t.length);
  a.innerHTML = t.map(function (x) { return '<span class="fchip">' + esc(x[1]) + '<button type="button" data-fx="' + x[0] + '" aria-label="เอาเงื่อนไข ' + esc(x[1]) + ' ออก"><svg class="ic" aria-hidden="true"><use href="#i-x"/></svg></button></span>'; }).join('') + (t.length > 1 ? '<button type="button" class="fclr" data-fx="all">ล้างทั้งหมด</button>' : '');
}
$('#fActive').onclick = function (ev) { var b = ev.target.closest('[data-fx]'); if (!b) return; var k = b.dataset.fx, nf = Object.assign({}, AF); if (k === 'all') nf = {}; else if (k === 'd') { delete nf.from; delete nf.to; } else delete nf[k]; fApply_(nf); };
$('#fBar').onsubmit = function (ev) { ev.preventDefault(); clearTimeout(FQ_T); $('#fQ').blur(); fApply_(Object.assign({}, AF, { q: $('#fQ').value.trim() })); };
$('#fQ').addEventListener('input', function () { clearTimeout(FQ_T); var v = this.value.trim(); FQ_T = setTimeout(function () { if (v !== (AF.q || '')) fApply_(Object.assign({}, AF, { q: v })); }, 700); });
$('#fBtn').onclick = function () {
  if (!HOME) return; var o = HOME.opts || { types: [], people: [] }, d = Object.assign({}, AF), today = HOME.today;
  var opt = function (list, v, all) { return '<option value="">' + all + '</option>' + list.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join(''); };
  sheet('<div class="fsheet"><h2>ตัวกรองใบงาน</h2>' +
    '<div class="ff"><span>วันที่</span><div class="ff2"><label><small>ตั้งแต่</small><input type="date" id="fFrom" value="' + esc(d.from || '') + '" max="' + today + '"></label><label><small>ถึง</small><input type="date" id="fTo" value="' + esc(d.to || '') + '" max="' + today + '"></label></div>' +
    '<div class="fquick"><button type="button" data-fd="0">วันนี้</button><button type="button" data-fd="6">7 วัน</button><button type="button" data-fd="29">30 วัน</button><button type="button" data-fd="">ทุกวัน</button></div></div>' +
    '<div class="ff"><span id="fKL">สถานะงาน</span><div class="fseg" role="group" aria-labelledby="fKL"><button type="button" data-fk="">ทั้งหมด</button><button type="button" data-fk="done">เสร็จสิ้น</button><button type="button" data-fk="doing">กำลังดำเนินงาน</button><button type="button" data-fk="none">ไม่มีการดำเนินงาน</button></div></div>' +
    '<label class="ff"><span>ชื่อคนที่อัปเดตงานหรือสร้างงาน</span><select id="fWho">' + opt(o.people || [], d.who, 'ทุกคน') + '</select></label>' +
    '<label class="ff"><span>ประเภทงาน</span><select id="fType">' + opt(o.types || [], d.type, 'ทุกประเภท') + '</select></label>' +
    '<div class="facts"><button type="button" class="ghost" id="fReset">ล้างตัวกรอง</button><button type="button" class="go" id="fGo">แสดงผล</button></div></div>');
  var k = d.k || '', segSync = function () { $$('.fsheet [data-fk]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.fk === k ? 'true' : 'false'); }); }; segSync();
  $$('.fsheet [data-fk]').forEach(function (b) { b.onclick = function () { k = b.dataset.fk; segSync(); }; });
  $$('.fsheet [data-fd]').forEach(function (b) { b.onclick = function () { if (b.dataset.fd === '') { $('#fFrom').value = $('#fTo').value = ''; return; } var t = new Date(today + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() - +b.dataset.fd); $('#fFrom').value = t.toISOString().slice(0, 10); $('#fTo').value = today; }; });
  $('#fReset').onclick = function () { closeSheet(); fApply_(AF.q ? { q: AF.q } : {}); };
  $('#fGo').onclick = function () { var f = $('#fFrom').value, t = $('#fTo').value; if (f && t && f > t) { toast('วันที่เริ่มต้องไม่หลังวันที่สิ้นสุด'); return; } var nf = { from: f, to: t, k: k, who: $('#fWho').value, type: $('#fType').value, q: AF.q }; closeSheet(); fApply_(nf); };
};
$('#chips').onclick = function (ev) { var b = ev.target.closest('.chip'); if (!b) return; FILTER = b.dataset.f; renderOrders(); };
$$('.day .st').forEach(function (b) { b.onclick = function () { FILTER = b.dataset.f; renderOrders(); $('#ordList').scrollIntoView({ block: 'start', behavior: 'smooth' }); }; });
function pickOrder(ref) { var m = /^([mo])(\d+)$/.exec(ref); if (!m) return null; return m[1] === 'm' ? HOME.mine[+m[2]] : list_()[+m[2]]; }
document.addEventListener('click', function (ev) {
  var u = ev.target.closest('[data-u]'); if (u) { var o = pickOrder(u.dataset.u); if (o) openForm(o); return; }
  var d = ev.target.closest('[data-o]'); if (d) { var o2 = pickOrder(d.dataset.o); if (o2) openDetail(o2); }
});
/* ---- แผ่นล่าง ---- */
function sheet(html) { closeSheet(); var ov = $('#overlay'); ov.innerHTML = '<div class="scrim" id="scrim"></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div>'; $('#scrim').onclick = closeSheet; }
function closeSheet() { $('#overlay').innerHTML = ''; }
function openDetail(o) {
  var lab = o.k === 'done' ? 'เสร็จสิ้น' : o.k === 'none' ? 'ไม่มีการดำเนินงาน' : 'กำลังดำเนินงาน';
  sheet('<h2>' + esc(o.work) + '</h2><span class="tag ' + o.k + '">' + lab + '</span>' +
    '<dl class="kv"><dt>เลขรายงาน</dt><dd>' + esc(o.id) + ' (ครั้งที่ ' + esc(o.round) + ')</dd><dt>ประเภทงาน</dt><dd>' + esc(o.type || '-') + '</dd><dt>ชั้นถนน</dt><dd>' + esc(o.layer || '-') + '</dd><dt>ฝั่ง</dt><dd>' + esc(o.side || '-') + '</dd><dt>STA</dt><dd>' + esc(staS(o.from)) + ' → ' + esc(staS(o.to)) + '</dd><dt>วันที่</dt><dd>' + esc(o.date) + '</dd><dt>ผู้รายงาน</dt><dd>' + esc(o.by || '-') + '</dd>' +
    '<dt>ผู้อัปเดต</dt><dd>' + esc(o.assigneeName || (o.src === 'line' ? 'ข้อมูลจาก LINE' : 'ทุกคนในโครงการ')) + '</dd><dt>รูป</dt><dd>' + (o.photos ? o.photos + ' รูป' : '-') + '</dd><dt>การตรวจ</dt><dd>' + (o.unconfirmed ? 'รอ NILA ตรวจ' : 'เข้าระบบแล้ว') + '</dd></dl>' +
    (o.canUpdate && o.k !== 'done' && o.src === 'form' ? '<button class="btn" id="shUpd">อัปเดตงานนี้</button>' : (!o.canUpdate && o.assigneeName && o.k !== 'done' ? '<div class="notice">ใบงานนี้ให้ ' + esc(o.assigneeName) + ' เป็นผู้อัปเดต</div>' : '')) +
    (o.canAssign && o.assignee && o.k !== 'done' ? '<button class="btn alt" id="shAsg">เปลี่ยนผู้อัปเดต</button>' : '') + '<button class="btn alt" id="shClose">ปิด</button>');
  $('#shClose').onclick = closeSheet; if ($('#shUpd')) $('#shUpd').onclick = function () { closeSheet(); openForm(o); }; if ($('#shAsg')) $('#shAsg').onclick = function () { openAssign(o); };
}
function openAssign(o) {
  var m = (INFO && INFO.members) || [], me = ME.email;
  wait_(call('formInfo', { project: PROJ }), 'กำลังโหลดรายชื่อ…').then(function (r) { INFO = r; m = r.members; draw(); }).catch(draw);
  function draw() {
    m = (INFO && INFO.members) || [];
    sheet('<h2>เปลี่ยนผู้อัปเดต</h2><p class="m" style="margin:0 0 10px;color:var(--muted)">' + esc(o.work) + '</p>' + m.map(function (x, i) { return '<button class="opt" role="radio" aria-checked="' + (x.email === o.assignee) + '" data-i="' + i + '">' + esc(x.name) + (x.email === INFO.me ? ' (ฉัน)' : '') + '</button>'; }).join('') + '<button class="btn alt" id="asgNo">ยกเลิก</button>');
    $('#asgNo').onclick = closeSheet;
    $$('#overlay .opt').forEach(function (b) { b.onclick = function () { var x = m[+b.dataset.i]; wait_(call('formAssign', { project: PROJ, id: o.id, assignee: x.email }), 'กำลังบันทึก…').then(function (r) { closeSheet(); toast(r.unchanged ? 'ผู้อัปเดตคนเดิม' : 'เปลี่ยนผู้อัปเดตเป็น ' + r.assigneeName + ' แล้ว'); loadHome(); }).catch(function (e) { toast(e.error || 'ไม่สำเร็จ', 5000); }); }; });
  }
}
$('#projBtn').onclick = function () {
  if (!HOME || !HOME.projects.length) return;
  sheet('<h2>เลือกโครงการ</h2>' + HOME.projects.map(function (p, i) { return '<button class="opt" role="radio" aria-checked="' + (p.code === HOME.project) + '" data-i="' + i + '"><span>' + esc(p.name) + '</span></button>'; }).join('') + '<p class="m" style="color:var(--muted);font-size:14px;margin:6px 0 0">เห็นเฉพาะโครงการที่ NILA กำหนดสิทธิ์ให้บัญชีนี้</p>');
  $$('#overlay .opt').forEach(function (b) { b.onclick = function () { PROJ = HOME.projects[+b.dataset.i].code; $('#projName').textContent = HOME.projects[+b.dataset.i].name; $('#ordN').textContent = ''; $('#mineSec').classList.add('hidden'); FILTER = 'all'; AF = {}; INFO = null; closeSheet(); HOME = null; $('#mineList').innerHTML = ''; $('#ordList').innerHTML = skel(3); $('#cDone').textContent = $('#cDoing').textContent = $('#cNone').textContent = '–'; $('#alerts').innerHTML = ''; wait_(loadHome(), 'กำลังโหลดโครงการ…'); }; });
};
$('#meBtn').onclick = function () {
  sheet('<h2>' + esc(ME.name || ME.email) + '</h2><dl class="kv"><dt>อีเมล</dt><dd>' + esc(ME.email) + '</dd><dt>บทบาท</dt><dd>' + esc(ME.role || '') + '</dd></dl><div class="notice" style="margin-bottom:8px">ติดตั้งลงหน้าจอ: iPhone กด "แชร์" › "เพิ่มลงหน้าจอโฮม" · Android กดเมนู ⋮ › "ติดตั้งแอป"</div><button class="btn" id="lo">'+I_OUT+'ออกจากระบบ</button><button class="btn alt" id="shClose">ปิด</button>');
  $('#shClose').onclick = closeSheet; $('#lo').onclick = function () { var t = TOKEN; tokSet(null); run_('logout', [t]).catch(function () { }); closeSheet(); INFO = null; HOME = null; showLogin('ออกจากระบบแล้ว'); };
};
/* ---- ฟอร์ม ---- */
function seg(el, items, get, on) { el.innerHTML = items.map(function (x) { return '<button type="button" role="radio" aria-checked="false" data-v="' + esc(x.v) + '"' + (x.s ? ' data-s="' + x.s + '"' : '') + '>' + esc(x.t) + '</button>'; }).join(''); $$('button', el).forEach(function (b) { b.onclick = function () { on(b.dataset.v); }; }); }
function segSet(el, v) { $$('button', el).forEach(function (b) { var on = b.dataset.v === v; b.setAttribute('aria-checked', on ? 'true' : 'false'); var c = b.querySelector('.ic'); if (c) c.remove(); }); }
function opts(sel, list, blank) { sel.innerHTML = (blank ? '<option value="">' + esc(blank) + '</option>' : '') + list.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join(''); }
function needPlant() { return TYPE === (INFO.plantType || 'ยาง') && /^4\.3/.test(workVal()) && STATUS !== 'ไม่มีการดำเนินงาน'; }
function workVal() { return $('#fWork').value.trim() || (/^__/.test($('#fWorkSel').value) ? '' : $('#fWorkSel').value); }
function setType(v) { TYPE = v || ''; segSet($('#typeSeg'), TYPE); var a = TYPE === (INFO.plantType || 'ยาง'); $('#fldPlant').hidden = !a; if (!a) { $('#fPlant').value = ''; $('#fPlantTon').value = ''; } plantReq(); }
function plantReq() { $('#lbPlant').classList.toggle('req', needPlant()); }
function setWorks() {
  var gv = $('#fGroup').value, cat = INFO.catalog || [], g = cat.filter(function (x) { return x.g === gv; })[0], seen = {}, sel = $('#fWorkSel');
  $('#fWork').classList.add('hidden'); $('#fWork').value = ''; $('#unitHint').textContent = '';
  if (!gv) { sel.innerHTML = '<option value="">เลือกหมวดงานก่อน</option>'; sel.disabled = true; return; } sel.disabled = false;
  var h = '<option value="">เลือกรายการงาน…</option>';
  if (g) h += '<optgroup label="หมวด ' + esc(g.g + ' ' + g.n) + '">' + g.items.map(function (it) { var v = it[0] + ' ' + it[1]; seen[v] = 1; return '<option value="' + esc(v) + '">' + esc(v) + '</option>'; }).join('') + '</optgroup>';
  var hist = (INFO.works || []).filter(function (x) { return !seen[x]; }); if (hist.length) h += '<optgroup label="เคยใช้ในโครงการนี้">' + hist.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('') + '</optgroup>';
  sel.innerHTML = h + '<option value="__other__">อื่นๆ (พิมพ์เอง)</option>'; if (!g) { sel.value = '__other__'; $('#fWork').classList.remove('hidden'); }
}
$('#fGroup').onchange = function () { setWorks(); plantReq(); };
$('#fWork').addEventListener('input', plantReq);
$('#fWorkSel').onchange = function () {
  var v = this.value; $('#unitHint').textContent = '';
  if (v === '__other__') { $('#fWork').classList.remove('hidden'); $('#fWork').value = ''; $('#fWork').focus(); return; }
  $('#fWork').classList.add('hidden'); $('#fWork').value = ''; plantReq(); if (!v) return;
  var code = v.split(' ')[0], it = null; (INFO.catalog || []).forEach(function (g) { g.items.forEach(function (x) { if (x[0] === code) it = x; }); });
  if (it) { if (!TYPE && /^4\.3/.test(it[0])) setType(INFO.plantType || 'ยาง'); $('#unitHint').textContent = 'หน่วยตามแบบ: ' + it[2]; var m = UMAP[it[2]], bu = INFO.units && INFO.units.boq && INFO.units.boq[it[2]]; if (m && bu) m = [m[0], bu]; if (m) { var s = m[0] === 'area' ? $('#fAreaU') : $('#fQtyU'); if ([].some.call(s.options, function (o) { return o.value === m[1]; })) s.value = m[1]; } }
};
$('#fLayerSel').onchange = function () { var o = this.value === '__other__'; $('#fLayer').classList.toggle('hidden', !o); if (o) $('#fLayer').focus(); };
function layerVal() { return $('#fLayerSel').value === '__other__' ? $('#fLayer').value.trim() : $('#fLayerSel').value; }
function staVal(w) { var km = $('#f' + w + 'Km').value.trim(), m = $('#f' + w + 'M').value.trim(); return (km !== '' || m !== '') ? km + '+' + (m === '' ? '0' : m) : ''; }
function staSplit(w, t) { var m = /^(\d+)\+(.+)$/.exec(String(t || '')); $('#f' + w + 'Km').value = m ? m[1] : ''; $('#f' + w + 'M').value = m ? m[2] : ''; }
function setStatus(v) { STATUS = v; segSet($('#statusSeg'), v); plantReq(); }
function asgSync() { var v = $('#fAssign').value; $('#asgHint').textContent = !v ? 'ไม่เลือก = บันทึกว่างานนี้ "เสร็จสิ้น" แล้ว' : (v === INFO.me ? 'เปิดเป็นใบงานรออัปเดต · คุณกลับมากดอัปเดตผลภายหลัง' : 'เปิดเป็นใบงานรออัปเดต · ผู้ที่ถูกมอบหมายจะเห็นในหน้า "รอฉันอัปเดต"'); STATUS = v ? 'กำลังดำเนินงาน' : 'เสร็จสิ้น'; plantReq(); }
$('#fAssign').onchange = asgSync;
/* v71 · 76ก ความกว้าง → พื้นที่ (ตร.ม.) = ระยะ STA × ความกว้างที่ทำ · แก้พื้นที่เองได้ (ระบบหยุดคำนวณจนกว่าจะล้างช่องพื้นที่) */
function wcStaLen_(ids) { var f = ids.map(function (s) { return String($(s).value || '').replace(/,/g, '').trim(); }); if (f.some(function (x) { return x === '' || isNaN(+x); })) return null; return Math.abs((+f[2] * 1000 + +f[3]) - (+f[0] * 1000 + +f[1])); }
function wcNum_(x) { return Number(x).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
function wcCalc_(o) {
  var t = String($(o.w).value || '').replace(/,/g, '').trim(), w = t === '' ? null : +t, len = wcStaLen_(o.sta), h = $(o.hint);
  if (w === null || isNaN(w) || w <= 0) { h.textContent = t && (isNaN(w) || w <= 0) ? 'ความกว้างต้องเป็นตัวเลขมากกว่า 0' : ''; if (o.st.auto) { $(o.area).value = ''; o.st.auto = false; } return; }
  if (w > 200) { h.textContent = 'ความกว้างเกิน 200 ม. · ตรวจหน่วย (ใส่เป็นเมตร)'; return; }
  if (len === null || !(len > 0)) { h.textContent = 'ใส่ STA เริ่ม–จบ แล้วระบบคำนวณพื้นที่ให้'; return; }
  if (o.st.manual && $(o.area).value.trim()) { h.textContent = 'แก้พื้นที่เองแล้ว · ล้างช่องพื้นที่ถ้าต้องการให้ระบบคำนวณ (' + wcNum_(len) + ' × ' + w + ' = ' + wcNum_(len * w) + ' ตร.ม.)'; return; }
  var a = Math.round(len * w * 100) / 100; $(o.area).value = a; o.st.auto = true; o.st.manual = false;
  var sel = $(o.unit), op = [].slice.call(sel.options).filter(function (x) { return window.WC_SQM ? x.value === window.WC_SQM : /ตร\.?ม/.test(x.value) && !/วา/.test(x.value); })[0]; if (op) sel.value = op.value;
  h.textContent = 'คำนวณให้: ระยะ STA ' + wcNum_(len) + ' ม. × กว้าง ' + w + ' ม. = ' + wcNum_(a) + ' ตร.ม.';
}
function wcBind_(o) {
  o.st = { auto: false, manual: false };
  var go = function () { wcCalc_(o); };
  [o.w].concat(o.sta).forEach(function (s) { $(s).addEventListener('input', go); });
  $(o.area).addEventListener('input', function () { o.st.manual = !!this.value.trim(); o.st.auto = false; if (!this.value.trim()) go(); });
  o.reset = function () { $(o.w).value = ''; $(o.hint).textContent = ''; o.st.auto = false; o.st.manual = false; };
  return o;
}
var F_WC = null, APP_MID = {};
function fillInfo() {
  var r = INFO; seg($('#typeSeg'), r.types.map(function (t) { return { v: t, t: t }; }), 0, setType);
  seg($('#sideSeg'), r.sides.map(function (s) { return { v: s, t: SIDE_LABEL[s] || s }; }), 0, function (v) { SIDE = v; segSet($('#sideSeg'), v); });
  seg($('#statusSeg'), [{ v: 'กำลังดำเนินงาน', t: 'กำลังดำเนินงาน', s: 'doing' }, { v: 'ไม่มีการดำเนินงาน', t: 'ไม่มีการดำเนินงาน', s: 'none' }, { v: 'เสร็จสิ้น', t: 'เสร็จสิ้น', s: 'done' }], 0, setStatus);
  $('#fGroup').innerHTML = '<option value="">เลือกหมวดงาน</option>' + (r.catalog || []).map(function (g) { return '<option value="' + esc(g.g) + '">' + esc(g.g + ' ' + g.n) + '</option>'; }).join('') + '<option value="x">อื่นๆ (นอกหมวดตามแบบ)</option>';
  $('#fLayerSel').innerHTML = '<option value="">เลือกชั้นถนน</option>' + r.layers.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '<option value="__other__">อื่นๆ (พิมพ์เอง)</option>';
  if (!F_WC) F_WC = wcBind_({ w: '#fWidth', area: '#fArea', unit: '#fAreaU', hint: '#fWHint', sta: ['#fFromKm', '#fFromM', '#fToKm', '#fToM'] });
  window.WC_SQM = r.units.def && r.units.def.area || '';
  opts($('#fAreaU'), r.units.area); opts($('#fThickU'), r.units.thick); opts($('#fQtyU'), r.units.qty, 'หน่วย');
  $('#plantList').innerHTML = (r.plants || []).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('');
  var mem = (r.members || []).filter(function (x) { return x.email !== r.me; });
  $('#fAssign').innerHTML = '<option value="">ไม่มอบหมาย — งานนี้เสร็จแล้ว</option><option value="' + esc(r.me) + '">ฉันเอง — จะกลับมาอัปเดต</option>' + mem.map(function (x) { return '<option value="' + esc(x.email) + '">' + esc(x.name) + '</option>'; }).join('');
  $('#selfNote').classList.toggle('hidden', !r.selfConfirm); $('#fDate').max = $('#fDate2').max = r.today;
}
function openForm(order) {
  wait_(call('formInfo', { project: PROJ }), order ? 'กำลังเปิดใบงาน…' : 'กำลังเปิดฟอร์ม…').then(function (r) {
    INFO = r; UPD = order || null; PHOTOS = []; renderPhotos(); fillInfo(); $('#dupBox').classList.add('hidden'); fMsg('');
    ['#fWork', '#fLayer', '#fPlant', '#fPlantTon', '#fFromKm', '#fFromM', '#fToKm', '#fToM', '#fArea', '#fThick', '#fQty', '#fNote'].forEach(function (s) { $(s).value = ''; }); if (window.F_WC) F_WC.reset();
    $('#fGroup').value = ''; setWorks(); TYPE = ''; SIDE = ''; segSet($('#typeSeg'), ''); segSet($('#sideSeg'), ''); setType(''); $('#fAssign').value = ''; asgSync(); $$('.fld.bad').forEach(function (e) { e.classList.remove('bad'); });
    $('#fDate').value = $('#fDate2').value = r.today; $('#fLayerSel').value = ''; $('#fLayer').classList.add('hidden');
    var upd = !!UPD; $('#secWork').hidden = $('#secWhere').hidden = upd; $('#secAssign').hidden = upd; $('#fldDate').hidden = upd; $('#secStatus').hidden = !upd; $('#fLocked').classList.toggle('hidden', !upd);
    $('#fTitle').textContent = upd ? 'อัปเดตใบงาน' : 'สร้างใบงาน'; $('#fSend').textContent = upd ? 'ส่งอัปเดตครั้งที่ ' + UPD.next : 'ส่งใบงาน';
    if (upd) {
      $('#fLocked').innerHTML = '<div class="locked"><b>' + esc(UPD.work) + '</b>' + esc(UPD.layer) + ' · ' + esc(UPD.side) + '<br>STA ' + esc(UPD.from) + ' – ' + esc(UPD.to) + '<br>ใบงาน ' + esc(UPD.id) + ' · ล่าสุดครั้งที่ ' + esc(UPD.round) + '</div>';
      TYPE = UPD.type || ''; $('#fWork').value = UPD.work; setStatus('กำลังดำเนินงาน'); $('#fldPlant').hidden = TYPE !== (INFO.plantType || 'ยาง'); plantReq();
    } else setType('');
    $('#home').classList.add('hidden'); $('#form').classList.remove('hidden'); $('#form').scrollTop = 0;
  }).catch(function (e) { toast(e.error || 'เปิดฟอร์มไม่สำเร็จ', 5000); });
}
function closeForm() { $('#form').classList.add('hidden'); $('#home').classList.remove('hidden'); UPD = null; }
$('#fClose').onclick = function () { closeForm(); };
$('#fab').onclick = function () { openForm(null); };
function fMsg(t, bad) { var m = $('#fMsg'); m.textContent = t; m.classList.toggle('bad', !!bad); }
$('#form').addEventListener('click', function (ev) { var f = ev.target.closest('.fld.bad'); if (f) f.classList.remove('bad'); if (!ev.target.closest('.sendbar') && $('#fMsg').classList.contains('bad') && f) fMsg(''); });
$('#form').addEventListener('change', function (ev) { var f = ev.target.closest('.fld.bad'); if (f) f.classList.remove('bad'); });
$('#form').addEventListener('input', function (ev) { var f = ev.target.closest('.fld.bad'); if (f) f.classList.remove('bad'); var m = $('#fMsg'); if (m.classList.contains('bad')) fMsg(''); });
function payload() {
  var upd = !!UPD, asg = upd ? '' : $('#fAssign').value;
  return { project: PROJ, date: upd ? $('#fDate').value : $('#fDate2').value, work: upd ? UPD.work : workVal(), layer: upd ? UPD.layer : layerVal(), side: upd ? UPD.side : SIDE, staFrom: upd ? UPD.from : staVal('From'), staTo: upd ? UPD.to : staVal('To'),
    status: upd ? STATUS : (asg ? 'กำลังดำเนินงาน' : 'เสร็จสิ้น'), assignee: asg, type: TYPE, plant: $('#fPlant').value, plantTon: $('#fPlantTon').value, area: $('#fArea').value, areaUnit: $('#fAreaU').value, thick: $('#fThick').value, thickUnit: $('#fThickU').value, qty: $('#fQty').value, qtyUnit: $('#fQtyU').value, note: $('#fNote').value };
}
function check(p) {
  $$('.fld.bad').forEach(function (e) { e.classList.remove('bad'); });
  function bad(id, msg) { var e = $(id); if (e) { e.classList.add('bad'); var x = e.querySelector(':scope > .err'); if (!x) { x = document.createElement('div'); x.className = 'err'; x.setAttribute('role', 'alert'); e.appendChild(x); } x.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#i-warn"/></svg><span></span>'; x.lastChild.textContent = msg; e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } return msg; }
  if (!p.project) return 'ยังไม่ได้เลือกโครงการ'; if (!p.date) return 'กรุณาเลือกวันที่';
  if (!UPD) {
    if (!p.type) return bad('#fldType', 'กรุณาเลือกประเภทงาน (ยาง / ตรวจสอบ / อื่นๆ)'); if (!p.work) return bad('#fldWork', 'กรุณาระบุรายละเอียดงาน'); if (!p.layer) return bad('#fldLayer', 'กรุณาระบุชั้นถนน'); if (!p.side) return bad('#fldSide', 'กรุณาเลือกฝั่งถนน');
    if (!p.staFrom) return bad('#fldFrom', 'กรุณาระบุ STA เริ่ม'); if (!p.staTo) return bad('#fldTo', 'กรุณาระบุ STA จบ');
  }
  if (p.plantTon && !p.plant.trim()) return bad('#fldPlant', 'ระบุชื่อโรงผสม Hot Mix ด้วย');
  if (!p.plant.trim() && TYPE === (INFO.plantType || 'ยาง') && /^4\.3/.test(p.work) && p.status !== 'ไม่มีการดำเนินงาน') return bad('#fldPlant', 'กรุณาระบุโรงผสม Hot Mix (งานแอสฟัลต์คอนกรีต 4.3)');
  if (p.qty && !p.qtyUnit) return 'ปริมาณวัสดุต้องเลือกหน่วย'; return '';
}
function uuid() { return 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
$('#fSend').onclick = function () {
  if (BUSY) return; var p = payload(), b = check(p); if (b) { fMsg(b, true); return; }
  $('#dupBox').classList.add('hidden');
  if (UPD) { doSend(p); return; }
  BUSY = true; var sb = $('#fSend'), sbH = sb.innerHTML; sb.disabled = true; sb.innerHTML = '<svg class="ic spin" style="vertical-align:-6px;margin-right:8px" aria-hidden="true"><use href="#i-spin"/></svg>กำลังตรวจข้อมูล…'; fMsg('กำลังตรวจว่ามีใบงานซ้ำหรือไม่…');
  call('formCheck', p).then(function (c) { BUSY = false; sb.disabled = false; sb.innerHTML = sbH; if (c.openMatches && c.openMatches.length) { fMsg(''); showDup(c, p); } else doSend(p); })
    .catch(function (e) { BUSY = false; sb.disabled = false; sb.innerHTML = sbH; if (isOffline(e)) doSend(p); else fMsg(e.error || 'ตรวจข้อมูลไม่สำเร็จ', true); });
};
function showDup(c, p) {
  var box = $('#dupBox'); box.classList.remove('hidden');
  box.innerHTML = '<div class="dup"><b>พบใบงานที่ยังไม่เสร็จ ซึ่งน่าจะเป็นงานเดียวกัน</b>' + c.openMatches.map(function (o, i) { return '<div>' + esc(o.work) + ' · STA ' + esc(o.from) + '–' + esc(o.to) + ' · ล่าสุดครั้งที่ ' + esc(o.round) + (o.canUpdate ? '<button class="btn" data-d="' + i + '">อัปเดตใบงานนี้ (ครั้งที่ ' + esc(o.next) + ')</button>' : '<div class="help">ใบงานนี้ให้ ' + esc(o.assigneeName) + ' เป็นผู้อัปเดต</div>') + '</div>'; }).join('') + '<button class="btn alt" id="dupNew">ไม่ใช่งานเดียวกัน · ส่งเป็นใบงานใหม่</button></div>';
  box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  $$('[data-d]', box).forEach(function (bt) { bt.onclick = function () { var o = c.openMatches[+bt.dataset.d]; closeForm(); openForm(o); }; });
  $('#dupNew').onclick = function () { box.classList.add('hidden'); doSend(p); };
}
function doSend(p) {
  p.clientId = uuid(); if (UPD) p.parentId = UPD.id; BUSY = true; $('#fSend').disabled = true; $('#fSend').innerHTML = '<svg class="ic spin" style="vertical-align:-6px;margin-right:8px" aria-hidden="true"><use href="#i-spin"/></svg>กำลังส่ง…'; fMsg(PHOTOS.length ? 'กำลังอัปโหลดรูปและส่ง…' : 'กำลังส่ง…');
  uploadPhotos().then(function (ids) { p.photos = ids; return call('formSubmit', p); }).then(function (r) {
    var wasUpd = !!UPD; closeForm(); PHOTOS = []; var t = 'ส่งแล้ว · เลขรายงาน ' + r.id + (r.selfConfirmed ? ' · เข้าระบบแล้ว' : ' · รอ NILA ตรวจ');
    if (!wasUpd && r.mode === 'open' && r.assignee && r.assignee !== INFO.me) t += ' · ผู้อัปเดต: ' + ((((INFO.members || []).filter(function (x) { return x.email === r.assignee; })[0]) || {}).name || '');
    try { navigator.vibrate && navigator.vibrate(25); } catch (e) { } toast(t, 4500); if (r.warnings && r.warnings.length) setTimeout(function () { toast('พบรายการใกล้เคียงที่มีอยู่แล้ว (' + r.warnings.map(function (x) { return x.id; }).join(', ') + ') NILA จะตรวจซ้ำให้', 7000); }, 4700); loadHome();
  }).catch(function (e) {
    if (e && e.upload) { fMsg('อัปโหลดรูปไม่สำเร็จ · ข้อมูลและรูปยังอยู่ กดส่งอีกครั้งเมื่อมีสัญญาณ', true); return; }
    if (isOffline(e)) { var a = drafts(); a.push({ clientId: p.clientId, payload: p, at: Date.now() }); saveDrafts(a); PHOTOS = []; closeForm(); renderDrafts(); toast('ยังไม่มีสัญญาณ · เก็บเป็นร่างในเครื่องแล้ว จะส่งให้อัตโนมัติ', 5000); }
    else fMsg(e.error || 'ส่งไม่สำเร็จ', true);
  }).then(function () { BUSY = false; $('#fSend').disabled = false; $('#fSend').textContent = UPD ? 'ส่งอัปเดตครั้งที่ ' + UPD.next : 'ส่งใบงาน'; });
}
/* ---- รูป ---- */
function shrink(img, max, q) { var k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q); }
function addPhoto(f) { return new Promise(function (ok) { var rd = new FileReader(); rd.onerror = function () { ok(false); }; rd.onload = function () { var im = new Image(); im.onerror = function () { ok(false); }; im.onload = function () { PHOTOS.push({ data: shrink(im, 1280, .82), thumb: shrink(im, 240, .7), id: '' }); ok(true); }; im.src = rd.result; }; rd.readAsDataURL(f); }); }
function renderPhotos() { var max = (INFO && INFO.maxPhotos) || 10; $('#phList').innerHTML = PHOTOS.map(function (x, i) { return '<div class="th"><img src="' + x.thumb + '" alt="รูปที่ ' + (i + 1) + '"><button type="button" data-pd="' + i + '" aria-label="ลบรูปที่ ' + (i + 1) + '"><svg class="ic" style="width:14px;height:14px" aria-hidden="true"><use href="#i-x"/></svg></button></div>'; }).join(''); $$('[data-pd]', $('#phList')).forEach(function (b) { b.onclick = function () { PHOTOS.splice(+b.dataset.pd, 1); renderPhotos(); }; }); $('#phHint').textContent = PHOTOS.length ? '(' + PHOTOS.length + ' / ' + max + ' รูป)' : '(ไม่บังคับ · ไม่เกิน ' + max + ' รูป)'; }
$('#phIn').onchange = function () { var max = (INFO && INFO.maxPhotos) || 10, files = [].slice.call(this.files || []), self = this; if (files.length > max - PHOTOS.length) toast('แนบได้อีก ' + Math.max(max - PHOTOS.length, 0) + ' รูป'); files = files.slice(0, Math.max(max - PHOTOS.length, 0)); files.reduce(function (p, f) { return p.then(function () { return addPhoto(f); }); }, Promise.resolve()).then(function () { renderPhotos(); self.value = ''; }); };
function uploadPhotos() { return PHOTOS.reduce(function (p, ph) { return p.then(function () { if (ph.id) return; return call('formPhotoPut', { project: PROJ, data: ph.data, thumb: ph.thumb }).then(function (r) { ph.id = r.id; }).catch(function (e) { throw { upload: true, e: e }; }); }); }, Promise.resolve()).then(function () { return PHOTOS.map(function (x) { return x.id; }); }); }
/* ---- ร่างออฟไลน์ ---- */
var MEM = {}; function dk() { return 'app_drafts_' + (ME ? ME.email : ''); }
function drafts() { try { var a = JSON.parse(localStorage.getItem(dk()) || 'null'); if (Array.isArray(a)) return a; } catch (e) { } return MEM[dk()] || []; }
function saveDrafts(a) { MEM[dk()] = a; try { localStorage.setItem(dk(), JSON.stringify(a)); } catch (e) { } }
function renderDrafts() { var a = drafts(), b = $('#draftBox'); b.classList.toggle('hidden', !a.length); if (a.length) { b.innerHTML = '<span>ร่างที่ยังไม่ได้ส่ง ' + a.length + ' รายการ (เก็บในเครื่องนี้)</span><button id="retry">ส่งตอนนี้</button>'; $('#retry').onclick = function () { sendDrafts(false); }; } }
var SENDING = false;
function sendDrafts(quiet) { renderDrafts(); if (SENDING || !ME) return; var a = drafts().filter(function (d) { return !d.err; }); if (!a.length) return; SENDING = true; var n = 0; (function next(i) { if (i >= a.length) { SENDING = false; renderDrafts(); if (n && !quiet) { toast('ส่งร่างแล้ว ' + n + ' รายการ'); loadHome(); } return; } call('formSubmit', Object.assign({ clientId: a[i].clientId }, a[i].payload)).then(function () { n++; saveDrafts(drafts().filter(function (d) { return d.clientId !== a[i].clientId; })); next(i + 1); }).catch(function (e) { if (isOffline(e)) { SENDING = false; renderDrafts(); return; } saveDrafts(drafts().map(function (d) { if (d.clientId === a[i].clientId) d.err = e.error || 'ถูกปฏิเสธ'; return d; })); next(i + 1); }); })(0); }
window.addEventListener('online', function () { sendDrafts(false); });
document.addEventListener('visibilitychange', function () { if (!document.hidden && ME && !$('#home').classList.contains('hidden')) loadHome(); });
function start_() { TOKEN = tokGet(); if (TOKEN) boot(); else showLogin(''); }
/* v63 · เปิดผ่าน LIFF ใน LINE: init ก่อนเริ่ม (ไม่บังคับ ถ้าโหลด SDK ไม่ได้ก็ใช้ต่อแบบหน้าเว็บปกติ) */
/* v68 · ไม่รอ LIFF ก่อนเริ่ม (เดิมรอโหลด SDK + init ก่อน จึงช้า) · ยกเว้นเปิดจาก Rich Menu (liff.state) ที่ LIFF อาจพาไปหน้าใหม่ ต้องรอ init ก่อน */
function liffLoad_() { return new Promise(function (ok, no) { if (window.liff) return ok(); var sc = document.createElement('script'); sc.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js'; sc.charset = 'utf-8'; sc.async = true; sc.onload = function () { ok(); }; sc.onerror = no; document.head.appendChild(sc); }); }
(function () {
  if (!(APPCFG && APPCFG.liffId)) { start_(); return; }
  var started = false, go = function () { if (!started) { started = true; start_(); } };
  var init = function () { return liffLoad_().then(function () { return liff.init({ liffId: APPCFG.liffId }); }); };
  var ls = /[?&]liff\.state=([^&]*)/.exec(location.search);
  if (ls) {   // ลิงก์ลัดจาก Rich Menu: อ่าน ?go=… เอง แล้วล้าง liff.state ออกจากลิงก์ LIFF จึงไม่ต้องพาไปโหลดหน้าใหม่อีกรอบ
    var st = ''; try { st = decodeURIComponent(ls[1]); } catch (e) { }
    var q = st.indexOf('?') >= 0 ? st.slice(st.indexOf('?')) : '';
    try { history.replaceState(null, '', location.pathname + q + location.hash); } catch (e) { }
  }
  var later = function () { setTimeout(function () { init().catch(function () { }); }, 300); };   // โหลด LINE SDK หลังหน้าโหลดเสร็จ ไม่ให้แถบโหลดของ LINE ค้าง
  if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
  go();
})();
