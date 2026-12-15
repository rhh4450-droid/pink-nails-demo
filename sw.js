// انتقل التطبيق: ينظف المحفوظ القديم ويلغي نفسه
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const ks = await caches.keys();
  await Promise.all(ks.filter(k => k.startsWith('pn-')).map(k => caches.delete(k)));
  await self.registration.unregister();
  const ws = await self.clients.matchAll({type: 'window'});
  ws.forEach(w => w.navigate(w.url).catch(() => {}));
})()));
