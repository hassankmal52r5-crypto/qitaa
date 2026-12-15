/* Qitaa service worker - the app opens offline, cold, with no online-first step.

   Why this version exists:
   1. activate() deleted EVERY cache in this origin, not just its own. All four study apps live
      under the same github.io origin, so every Qitaa deploy wiped my-3go's, Ayat Study's and Jino
      Study's offline copies as well - which is why they then asked to be opened online first.
      It now deletes only caches whose name starts with "qitaa-", and only once the new cache
      really holds the shell.
   2. content.js - the file that defines the app's whole data model, loaded directly by index.html -
      was missing from the precache list, so an open that did not already have it cached failed the
      boot screen with "The app did not start. Try again."
   3. The shell was network first, so a cold start waited on the network before it could render.
      It is now cache first with a quiet background refresh: the app paints from cache immediately,
      and a new build still lands because BUILD names the cache (a deploy installs a new worker,
      which fills a new cache and takes control).
   Cache lookups fall back to the same path with the query string ignored, so a file cached under
   one ?v= is still served when the page asks for another.
*/
var BUILD = '2026-12-15T1130';
var CACHE = 'qitaa-' + BUILD;
var PREFIX = 'qitaa-';
var ASSETS = [
'./',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icon.svg',
  './content-cl-a.js',
  './content-cl-b.js',
  './content-cl-c.js',
  './content-cl.js',
  './content.js',
  './content-ct.js',
  './content-mri.js',
  './content-np-a.js',
  './content-np.js',
  './content-ph-a.js',
  './content-ph.js',
  './content-rb.js',
  './content-t2-a.js',
  './content-t2-b.js',
  './content-t2.js',
  './figs-cl-g2-1.js',
  './figs-cl-g2-10.js',
  './figs-cl-g2-100.js',
  './figs-cl-g2-101.js',
  './figs-cl-g2-102.js',
  './figs-cl-g2-103.js',
  './figs-cl-g2-104.js',
  './figs-cl-g2-105.js',
  './figs-cl-g2-106.js',
  './figs-cl-g2-107.js',
  './figs-cl-g2-108.js',
  './figs-cl-g2-109.js',
  './figs-cl-g2-11.js',
  './figs-cl-g2-110.js',
  './figs-cl-g2-111.js',
  './figs-cl-g2-112.js',
  './figs-cl-g2-113.js',
  './figs-cl-g2-114.js',
  './figs-cl-g2-115.js',
  './figs-cl-g2-116.js',
  './figs-cl-g2-117.js',
  './figs-cl-g2-118.js',
  './figs-cl-g2-119.js',
  './figs-cl-g2-12.js',
  './figs-cl-g2-120.js',
  './figs-cl-g2-121.js',
  './figs-cl-g2-122.js',
  './figs-cl-g2-123.js',
  './figs-cl-g2-124.js',
  './figs-cl-g2-125.js',
  './figs-cl-g2-126.js',
  './figs-cl-g2-127.js',
  './figs-cl-g2-128.js',
  './figs-cl-g2-129.js',
  './figs-cl-g2-13.js',
  './figs-cl-g2-130.js',
  './figs-cl-g2-131.js',
  './figs-cl-g2-132.js',
  './figs-cl-g2-133.js',
  './figs-cl-g2-14.js',
  './figs-cl-g2-15.js',
  './figs-cl-g2-16.js',
  './figs-cl-g2-17.js',
  './figs-cl-g2-18.js',
  './figs-cl-g2-19.js',
  './figs-cl-g2-2.js',
  './figs-cl-g2-20.js',
  './figs-cl-g2-21.js',
  './figs-cl-g2-22.js',
  './figs-cl-g2-23.js',
  './figs-cl-g2-24.js',
  './figs-cl-g2-25.js',
  './figs-cl-g2-26.js',
  './figs-cl-g2-27.js',
  './figs-cl-g2-28.js',
  './figs-cl-g2-29.js',
  './figs-cl-g2-3.js',
  './figs-cl-g2-30.js',
  './figs-cl-g2-31.js',
  './figs-cl-g2-32.js',
  './figs-cl-g2-33.js',
  './figs-cl-g2-34.js',
  './figs-cl-g2-35.js',
  './figs-cl-g2-36.js',
  './figs-cl-g2-37.js',
  './figs-cl-g2-38.js',
  './figs-cl-g2-39.js',
  './figs-cl-g2-4.js',
  './figs-cl-g2-40.js',
  './figs-cl-g2-41.js',
  './figs-cl-g2-42.js',
  './figs-cl-g2-43.js',
  './figs-cl-g2-44.js',
  './figs-cl-g2-45.js',
  './figs-cl-g2-46.js',
  './figs-cl-g2-47.js',
  './figs-cl-g2-48.js',
  './figs-cl-g2-49.js',
  './figs-cl-g2-5.js',
  './figs-cl-g2-50.js',
  './figs-cl-g2-51.js',
  './figs-cl-g2-52.js',
  './figs-cl-g2-53.js',
  './figs-cl-g2-54.js',
  './figs-cl-g2-55.js',
  './figs-cl-g2-56.js',
  './figs-cl-g2-57.js',
  './figs-cl-g2-58.js',
  './figs-cl-g2-59.js',
  './figs-cl-g2-6.js',
  './figs-cl-g2-60.js',
  './figs-cl-g2-61.js',
  './figs-cl-g2-62.js',
  './figs-cl-g2-63.js',
  './figs-cl-g2-64.js',
  './figs-cl-g2-65.js',
  './figs-cl-g2-66.js',
  './figs-cl-g2-67.js',
  './figs-cl-g2-68.js',
  './figs-cl-g2-69.js',
  './figs-cl-g2-7.js',
  './figs-cl-g2-70.js',
  './figs-cl-g2-71.js',
  './figs-cl-g2-72.js',
  './figs-cl-g2-73.js',
  './figs-cl-g2-74.js',
  './figs-cl-g2-75.js',
  './figs-cl-g2-76.js',
  './figs-cl-g2-77.js',
  './figs-cl-g2-78.js',
  './figs-cl-g2-79.js',
  './figs-cl-g2-8.js',
  './figs-cl-g2-80.js',
  './figs-cl-g2-81.js',
  './figs-cl-g2-82.js',
  './figs-cl-g2-83.js',
  './figs-cl-g2-84.js',
  './figs-cl-g2-85.js',
  './figs-cl-g2-86.js',
  './figs-cl-g2-87.js',
  './figs-cl-g2-88.js',
  './figs-cl-g2-89.js',
  './figs-cl-g2-9.js',
  './figs-cl-g2-90.js',
  './figs-cl-g2-91.js',
  './figs-cl-g2-92.js',
  './figs-cl-g2-93.js',
  './figs-cl-g2-94.js',
  './figs-cl-g2-95.js',
  './figs-cl-g2-96.js',
  './figs-cl-g2-97.js',
  './figs-cl-g2-98.js',
  './figs-cl-g2-99.js',
  './figs-ct-5.js',
  './figs-ct-6.js',
  './figs-ct-g2-1.js',
  './figs-ct-g2-2.js',
  './figs-ct-g2-3.js',
  './figs-ct-g2-4.js',
  './figs-ct-g2-5.js',
  './figs-ct-g2-6.js',
  './figs-ct-g2-7.js',
  './figs-ct-g2-8.js',
  './figs-ct-g2-9.js',
  './figs-mri-g2-1.js',
  './figs-np-1.js',
  './figs-np-2.js',
  './figs-np-3.js',
  './figs-np-4.js',
  './figs-np-5.js',
  './figs-np-g2-1.js',
  './figs-np-g2-10.js',
  './figs-np-g2-11.js',
  './figs-np-g2-12.js',
  './figs-np-g2-13.js',
  './figs-np-g2-14.js',
  './figs-np-g2-15.js',
  './figs-np-g2-2.js',
  './figs-np-g2-3.js',
  './figs-np-g2-4.js',
  './figs-np-g2-5.js',
  './figs-np-g2-6.js',
  './figs-np-g2-7.js',
  './figs-np-g2-8.js',
  './figs-np-g2-9.js',
  './figs-ph-g2-1.js',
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
  './figs-ph-g2-2.js',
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
  './figs-ph-g2-3.js',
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
  './figs-ph-g2-4.js',
  './figs-ph-g2-40.js',
  './figs-ph-g2-41.js',
  './figs-ph-g2-42.js',
  './figs-ph-g2-43.js',
  './figs-ph-g2-44.js',
  './figs-ph-g2-45.js',
  './figs-ph-g2-46.js',
  './figs-ph-g2-47.js',
  './figs-ph-g2-48.js',
  './figs-ph-g2-49.js',
  './figs-ph-g2-5.js',
  './figs-ph-g2-50.js',
  './figs-ph-g2-51.js',
  './figs-ph-g2-52.js',
  './figs-ph-g2-53.js',
  './figs-ph-g2-54.js',
  './figs-ph-g2-55.js',
  './figs-ph-g2-56.js',
  './figs-ph-g2-57.js',
  './figs-ph-g2-6.js',
  './figs-ph-g2-7.js',
  './figs-ph-g2-8.js',
  './figs-ph-g2-9.js',
  './figs-rb-1.js',
  './figs-rb-2.js',
  './figs-rb-3.js',
  './figs-rb-g2-1.js',
  './figs-rb-g2-2.js',
  './figs-rb-g2-3.js',
  './figs-rb-g2-4.js',
  './figs-rb-g2-5.js',
  './figs-t2-g2-1.js',
  './figs-t2-g2-10.js',
  './figs-t2-g2-11.js',
  './figs-t2-g2-12.js',
  './figs-t2-g2-13.js',
  './figs-t2-g2-14.js',
  './figs-t2-g2-15.js',
  './figs-t2-g2-16.js',
  './figs-t2-g2-17.js',
  './figs-t2-g2-18.js',
  './figs-t2-g2-19.js',
  './figs-t2-g2-2.js',
  './figs-t2-g2-20.js',
  './figs-t2-g2-21.js',
  './figs-t2-g2-22.js',
  './figs-t2-g2-23.js',
  './figs-t2-g2-24.js',
  './figs-t2-g2-25.js',
  './figs-t2-g2-26.js',
  './figs-t2-g2-27.js',
  './figs-t2-g2-28.js',
  './figs-t2-g2-29.js',
  './figs-t2-g2-3.js',
  './figs-t2-g2-30.js',
  './figs-t2-g2-31.js',
  './figs-t2-g2-32.js',
  './figs-t2-g2-33.js',
  './figs-t2-g2-34.js',
  './figs-t2-g2-35.js',
  './figs-t2-g2-36.js',
  './figs-t2-g2-37.js',
  './figs-t2-g2-38.js',
  './figs-t2-g2-39.js',
  './figs-t2-g2-4.js',
  './figs-t2-g2-40.js',
  './figs-t2-g2-41.js',
  './figs-t2-g2-42.js',
  './figs-t2-g2-43.js',
  './figs-t2-g2-44.js',
  './figs-t2-g2-45.js',
  './figs-t2-g2-46.js',
  './figs-t2-g2-47.js',
  './figs-t2-g2-48.js',
  './figs-t2-g2-49.js',
  './figs-t2-g2-5.js',
  './figs-t2-g2-50.js',
  './figs-t2-g2-51.js',
  './figs-t2-g2-52.js',
  './figs-t2-g2-53.js',
  './figs-t2-g2-54.js',
  './figs-t2-g2-55.js',
  './figs-t2-g2-56.js',
  './figs-t2-g2-57.js',
  './figs-t2-g2-58.js',
  './figs-t2-g2-59.js',
  './figs-t2-g2-6.js',
  './figs-t2-g2-60.js',
  './figs-t2-g2-61.js',
  './figs-t2-g2-62.js',
  './figs-t2-g2-63.js',
  './figs-t2-g2-64.js',
  './figs-t2-g2-65.js',
  './figs-t2-g2-66.js',
  './figs-t2-g2-67.js',
  './figs-t2-g2-68.js',
  './figs-t2-g2-69.js',
  './figs-t2-g2-7.js',
  './figs-t2-g2-70.js',
  './figs-t2-g2-71.js',
  './figs-t2-g2-72.js',
  './figs-t2-g2-73.js',
  './figs-t2-g2-74.js',
  './figs-t2-g2-75.js',
  './figs-t2-g2-76.js',
  './figs-t2-g2-8.js',
  './figs-t2-g2-9.js'
];

function keep(cache, url) {
  return fetch(new Request(url, { cache: 'reload' })).then(function (r) {
    if (r && r.ok) return cache.put(url, r).catch(function () {});
    return null;
  }).catch(function () { return null; });
}

function pool(items, fn) {
  var i = 0;
  function run() {
    if (i >= items.length) return Promise.resolve();
    var item = items[i++];
    return Promise.resolve(fn(item)).catch(function () {}).then(run);
  }
  var lanes = [];
  for (var n = 0; n < Math.min(6, items.length); n++) lanes.push(run());
  return Promise.all(lanes);
}

async function fill(cache) {
  var urls = ASSETS.slice();
  try {
    var r = await fetch('index.html?b=' + BUILD, { cache: 'no-store' });
    if (r && r.ok) {
      var html = await r.text();
      var page = new Response(html, { headers: r.headers });
      await cache.put('./index.html', page.clone()).catch(function () {});
      await cache.put('./', page).catch(function () {});
      var re = /<(?:script|link)[^>]*(?:src|href)=["']([^"'#]+)["']/gi, m;
      while ((m = re.exec(html))) {
        var u = m[1];
        if (/^https?:|^\/\//.test(u)) continue;
        urls.push(u);
      }
    }
  } catch (e) {}
  var seen = {}, list = [];
  for (var i = 0; i < urls.length; i++) { if (!seen[urls[i]]) { seen[urls[i]] = 1; list.push(urls[i]); } }
  await pool(list, function (u) { return keep(cache, u); });
}

async function lookup(key) {
  try {
    var cur = await caches.open(CACHE);
    var hit = await cur.match(key);
    if (hit) return hit;
    hit = await cur.match(key, { ignoreSearch: true });
    if (hit) return hit;
  } catch (e) {}
  try {
    var keys = await caches.keys();
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] === CACHE || keys[i].indexOf(PREFIX) !== 0) continue;
      var c = await caches.open(keys[i]);
      var h = await c.match(key);
      if (!h) h = await c.match(key, { ignoreSearch: true });
      if (h) return h;
    }
  } catch (e) {}
  return null;
}

function refresh(req) {
  fetch(req.url, { cache: 'no-cache' }).then(function (r) {
    if (!r || !r.ok) return;
    caches.open(CACHE).then(function (c) { c.put(req, r.clone()).catch(function () {}); }).catch(function () {});
  }).catch(function () {});
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return fill(c); }).catch(function () {}).then(function () {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (err) {}
    return self.skipWaiting();
  }).catch(function () {}));
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      var c = await caches.open(CACHE);
      var shell = await c.match('./index.html') || await c.match('./');
      /* only this app's caches, and only once the new one can serve the shell */
      if (shell) {
        var keys = await caches.keys();
        var mine = keys.filter(function (k) { return k !== CACHE && k.indexOf(PREFIX) === 0; });
        await Promise.all(mine.map(function (k) { return caches.delete(k); }));
      }
    } catch (err) {}
    try { await self.clients.claim(); } catch (err) {}
  })());
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      var hit = await lookup('./index.html') || await lookup('./');
      if (hit) {
        fetch('index.html?b=' + BUILD, { cache: 'no-store' }).then(function (r) {
          if (!r || !r.ok) return;
          caches.open(CACHE).then(function (c) {
            var copy = r.clone();
            c.put('./index.html', copy).catch(function () {});
            c.put('./', r).catch(function () {});
          }).catch(function () {});
        }).catch(function () {});
        return hit;
      }
      try {
        var res = await fetch(req);
        if (res && res.ok) {
          var c = await caches.open(CACHE);
          c.put('./index.html', res.clone()).catch(function () {});
        }
        return res;
      } catch (err) {
        var shell = await lookup('./');
        return shell || Response.error();
      }
    })());
    return;
  }

  e.respondWith((async function () {
    var hit = await lookup(req);
    if (hit) {
      if (/\.(?:js|css|json|webmanifest)$/i.test(url.pathname)) refresh(req);
      return hit;
    }
    try {
      var res = await fetch(req);
      if (res && res.ok) {
        var c = await caches.open(CACHE);
        c.put(req, res.clone()).catch(function () {});
      }
      return res;
    } catch (err) {
      var shell = await lookup('./index.html');
      return shell || Response.error();
    }
  })());
});
