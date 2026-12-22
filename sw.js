/* แอปใบงานหน้างาน · เก็บหน้าแอปไว้ในเครื่องให้เปิดได้ตอนไม่มีสัญญาณ (ข้อมูลใบงานยังอยู่ที่ระบบหลัก ไม่ได้เก็บที่นี่) */
var CACHE = 'nila-app-v91-1';
var SHELL = ['./', './index.html', './app.css', './app.js', './config.js', './manifest.webmanifest'], EXTRA = ['./road.html', './icons/logo.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () { return Promise.all(EXTRA.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () { }); })); }); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                                  // คำสั่งไปหลังบ้าน (POST) ไม่ผ่านแคช
  if (u.origin === location.origin) {                              // v68 · หน้าแอป: ใช้ของที่เก็บไว้ทันที แล้วอัปเดตเบื้องหลัง (รุ่นใหม่มีผลเมื่อเปิดครั้งถัดไป)
    var key = u.searchParams.has('v') || u.search.indexOf('liff.state') >= 0 || u.search.indexOf('go=') >= 0 ? r.url.split('?')[0] : r;
    e.respondWith(caches.open(CACHE).then(function (ca) { return ca.match(key, { ignoreSearch: true }).then(function (m) {
      var f = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) { if (res && res.ok) ca.put(key, res.clone()); return res; }).catch(function () { return m || ca.match('./index.html'); });
      if (m) { e.waitUntil(f.catch(function () { })); return m; } return f; }); }));
  } else if (/fonts\.(googleapis|gstatic)\.com|static\.line-scdn\.net/.test(u.host)) {   // ฟอนต์ และ LIFF SDK
    e.respondWith(caches.match(r).then(function (m) { var f = fetch(r).then(function (res) { var c = res.clone(); caches.open(CACHE).then(function (ca) { ca.put(r, c); }); return res; }).catch(function () { return m; }); return m || f; }));
  }
});
