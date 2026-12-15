// عامل الخدمة لـ Pink Nails: يخلي الصفحة تفتح بدون نت، ويستقبل الإشعارات
const VERSION = 'pn-v15';
const CORE = ['./', './index.html', './welcome-sm.webp', './welcome.webp', './hand-short.webp', './hand-red.webp', './try-des-flower.webp', './try-long-almond.webp', './mask-long-almond.png', './btn-book.webp', './btn-hand.webp', './btn-eye.webp', './nav-home.webp', './nav-nails.webp', './nav-lashes.webp', './nav-book.webp', './nav-mine.webp', './lash-classic.webp', './lash-cat-icon.webp', './lash-weekly-icon.webp', './lash-classic-icon.webp', './lash-hybrid-icon.webp', './lash-volume-icon.webp', './manifest.webmanifest', './icon-192.png?v=2', './icon-512.png?v=2', './icon-maskable-512.png?v=2', './apple-touch-icon.png?v=2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// قاعدة البيانات والخدمات الخارجية ما تنحفظ أبد
const isBackend = u => /supabase\.co|supabase\.in/.test(u.hostname) || u.pathname.includes('/rest/v1/') || u.pathname.includes('/auth/v1/') || u.pathname.includes('/storage/v1/');
self.addEventListener('fetch', e => {
 const r = e.request; if (r.method !== 'GET') return;
 const u = new URL(r.url);
 if (isBackend(u)) return;
 if (r.mode === 'navigate') { // الصفحة: من النت أول، وإذا ماكو نت من المحفوظ
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html').then(m => m || caches.match('./'))));
  return;
 }
 if (u.origin === location.origin && /\.(webp|png|jpg|jpeg|webmanifest)$/.test(u.pathname)) {
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); } return res; })));
  return;
 }
 if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(r, cp)); return res; })));
 }
});
// الإشعار يوصل من قاعدة البيانات بهذا الشكل: {"title": "...", "body": "...", "url": "./?booking=ID#mine"}
self.addEventListener('push', e => {
 let d = {};
 try { d = e.data ? e.data.json() : {}; } catch (x) { d = {body: e.data ? e.data.text() : ''}; }
 const url = typeof d.url === 'string' && d.url.startsWith('./') ? d.url : './';
 e.waitUntil(self.registration.showNotification(d.title || 'Pink Nails', {body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', data: {url}, lang: 'ar', dir: 'rtl'}));
});
self.addEventListener('notificationclick', e => {
 e.notification.close();
 const raw = (e.notification.data && e.notification.data.url) || './';
 const url = new URL(raw, self.registration.scope);
 if (url.origin !== location.origin) return;
 e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(list => {
  const w = list.find(c => c.url.startsWith(self.registration.scope));
  if (w) { w.postMessage({type: 'open', url: url.href}); return w.focus(); }
  return self.clients.openWindow(url.href);
 }));
});
