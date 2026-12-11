// بطل المعرفة: عامل الخدمة. يجلب من الشبكة أولًا، ويرجع للنسخة المحفوظة عند انقطاع النت.
// غيّر رقم الإصدار عند كل تحديث كبير للموقع.
const CACHE = 'batal-v22';
const SHELL = ['./', 'index.html', 'style.css?v=22', 'config.js?v=22', 'bank.js?v=22',
  'api.js?v=22', 'admin.js?v=22', 'app.js?v=22', 'offline.html',
  'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  // لا نتدخل في Firebase أو الخطوط أو أي طلب من خارج الموقع
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      if (req.mode === 'navigate') return (await caches.match('index.html')) || caches.match('offline.html');
      return Response.error();
    })
  );
});
