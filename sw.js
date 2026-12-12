/* Qitaa service worker — offline app shell */
var CACHE = 'qitaa-v50';
var ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './content.js',
  './manifest.webmanifest',
  './icon.svg',
  './content-ct.js',
  './content-rb.js',
  './content-t2.js',
  './content-np.js',
  './content-np-a.js',
  './figs-ct-g2-1.js',
  './figs-ct-g2-2.js',
  './figs-ct-g2-3.js',
  './figs-ct-g2-4.js',
  './figs-ct-g2-5.js',
  './figs-ct-g2-6.js',
  './figs-ct-g2-7.js',
  './figs-rb-g2-1.js',
  './figs-rb-g2-2.js',
  './figs-rb-g2-3.js',
  './figs-rb-g2-4.js',
  './figs-rb-g2-5.js',
  './figs-t2-g2-1.js',
  './figs-t2-g2-2.js',
  './figs-t2-g2-3.js',
  './figs-t2-g2-4.js',
  './figs-t2-g2-5.js',
  './figs-t2-g2-6.js',
  './figs-np-g2-1.js',
  './figs-np-g2-2.js',
  './figs-np-g2-3.js',
  './figs-np-g2-4.js',
  './figs-np-g2-5.js',
  './figs-np-g2-6.js',
  './figs-np-g2-7.js',
  './figs-np-g2-8.js',
  './figs-np-g2-9.js',
  './figs-np-g2-10.js',
  './figs-np-g2-11.js',
  './figs-np-g2-12.js',
  './figs-np-g2-13.js',
  './figs-np-g2-14.js',
  './figs-np-g2-15.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-7.js',
  './figs-t2-g2-8.js',
  './figs-t2-g2-9.js',
  './figs-t2-g2-10.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-11.js',
  './figs-t2-g2-12.js',
  './figs-t2-g2-13.js',
  './figs-t2-g2-14.js',
  './figs-t2-g2-15.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-16.js',
  './figs-t2-g2-17.js',
  './figs-t2-g2-18.js',
  './figs-t2-g2-19.js',
  './figs-t2-g2-20.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-21.js',
  './figs-t2-g2-22.js',
  './figs-t2-g2-23.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-24.js',
  './figs-t2-g2-25.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-26.js',
  './figs-t2-g2-27.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-28.js',
  './figs-t2-g2-29.js',
  './figs-t2-g2-30.js',
  './figs-t2-g2-31.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-32.js',
  './figs-t2-g2-33.js',
  './figs-t2-g2-34.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-35.js',
  './figs-t2-g2-36.js',
  './figs-t2-g2-37.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './content-t2-a.js',
  './figs-t2-g2-38.js',
  './figs-t2-g2-39.js',
  './figs-t2-g2-40.js',
  './figs-t2-g2-41.js',
  './figs-t2-g2-42.js',
  './figs-t2-g2-43.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-44.js',
  './figs-t2-g2-45.js',
  './figs-t2-g2-46.js',
  './figs-t2-g2-47.js',
  './figs-t2-g2-48.js',
  './figs-t2-g2-49.js',
  './figs-t2-g2-50.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-51.js',
  './figs-t2-g2-52.js',
  './figs-t2-g2-53.js',
  './figs-t2-g2-54.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-55.js',
  './figs-t2-g2-56.js',
  './figs-t2-g2-57.js',
  './figs-t2-g2-58.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-59.js',
  './figs-t2-g2-60.js',
  './figs-t2-g2-61.js',
  './figs-t2-g2-62.js',
  './figs-t2-g2-63.js',
  './figs-t2-g2-64.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './figs-t2-g2-65.js',
  './figs-t2-g2-66.js',
  './figs-t2-g2-67.js',
  './figs-t2-g2-68.js',
  './figs-t2-g2-69.js',
  './figs-t2-g2-70.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './content-t2-b.js',
  './figs-t2-g2-71.js',
  './figs-t2-g2-72.js',
  './figs-t2-g2-73.js',
  './figs-t2-g2-74.js',
  './figs-t2-g2-75.js',
  './figs-t2-g2-76.js',
  './index.html',
  './index.html',
  './',
  './index.html',
  './content-ph.js',
  './content-ph-a.js',
  './figs-ph-g2-1.js',
  './figs-ph-g2-2.js',
  './figs-ph-g2-3.js',
  './figs-ph-g2-4.js',
  './figs-ph-g2-5.js',
  './figs-ph-g2-6.js',
  './figs-ph-g2-7.js',
  './figs-ph-g2-8.js',
  './figs-ph-g2-9.js',
  './figs-ph-g2-10.js',
  './figs-ph-g2-11.js',
  './figs-ph-g2-12.js',
  './figs-ph-g2-13.js',
  './figs-ph-g2-14.js',
  './figs-ph-g2-15.js',
  './figs-ph-g2-16.js',
  './figs-ph-g2-17.js',
  './figs-ph-g2-18.js',
  './figs-ph-g2-19.js',
  './figs-ph-g2-20.js',
  './figs-ph-g2-21.js',
  './figs-ph-g2-22.js',
  './figs-ph-g2-23.js',
  './figs-ph-g2-24.js',
  './figs-ph-g2-25.js',
  './figs-ph-g2-26.js',
  './figs-ph-g2-27.js',
  './figs-ph-g2-28.js',
  './figs-ph-g2-29.js',
  './figs-ph-g2-30.js',
  './figs-ph-g2-31.js',
  './figs-ph-g2-32.js',
  './figs-ph-g2-33.js',
  './figs-ph-g2-34.js',
  './figs-ph-g2-35.js',
  './figs-ph-g2-36.js',
  './figs-ph-g2-37.js',
  './figs-ph-g2-38.js',
  './figs-ph-g2-39.js',
  './figs-ph-g2-40.js',
  './figs-ph-g2-41.js',
  './figs-ph-g2-42.js',
  './figs-ph-g2-43.js',
  './figs-ph-g2-44.js',
  './figs-ph-g2-45.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) {
        return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { if (k !== CACHE) return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    /* network first, so a new deploy is picked up on the next online load */
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) { return hit || caches.match('./'); });
      })
    );
    return;
  }

  /* network first so a deploy shows up immediately; cache is the offline fallback */
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    })
  );
});
