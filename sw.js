/* แอปใบงานหน้างาน · เก็บหน้าแอปไว้ในเครื่องให้เปิดได้ตอนไม่มีสัญญาณ (ข้อมูลใบงานยังอยู่ที่ระบบหลัก ไม่ได้เก็บที่นี่) */
var CACHE = 'nila-app-v67-1';
var SHELL = ['./', './index.html', './app.css', './app.js', './config.js', './manifest.webmanifest'], EXTRA = ['./road.html', './icons/logo.png', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL).then(function () { return Promise.all(EXTRA.map(function (u) { return c.add(u).catch(function () { }); })); }); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;                                  // คำสั่งไปหลังบ้าน (POST) ไม่ผ่านแคช
  if (u.origin === location.origin) {                              // หน้าแอป: ใช้ของใหม่ก่อน ถ้าไม่มีสัญญาณใช้ของที่เก็บไว้
    e.respondWith(fetch(r).then(function (res) { var c = res.clone(); caches.open(CACHE).then(function (ca) { ca.put(r, c); }); return res; }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match('./index.html'); }); }));
  } else if (/fonts\.(googleapis|gstatic)\.com|static\.line-scdn\.net/.test(u.host)) {   // ฟอนต์ และ LIFF SDK
    e.respondWith(caches.match(r).then(function (m) { var f = fetch(r).then(function (res) { var c = res.clone(); caches.open(CACHE).then(function (ca) { ca.put(r, c); }); return res; }).catch(function () { return m; }); return m || f; }));
  }
});
