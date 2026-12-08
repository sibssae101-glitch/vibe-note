/* 버딕트 노트 — 오프라인 캐시. 파일을 고치면 CACHE 이름의 숫자를 올린다. */
var CACHE = "vibe-note-v20";
var ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(ASSETS).catch(function () {});
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE) return caches.delete(k);
        return null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  /* 브리핑 자료는 자주 바뀐다 — 캐시에 가두지 않고 그때그때 받는다(화면은 네트워크 우선). */
  if (url.pathname.indexOf("/data/briefings/") > -1) {
    e.respondWith(
      fetch(req).catch(function () {
        return caches.match(req, { ignoreSearch: true });
      })
    );
    return;
  }

  /* 화면(index.html·/)은 **네트워크 우선** — 고친 화면이 바로 보이게.
     인터넷이 없을 때만 저장해 둔 화면으로 연다. */
  var isDoc = req.mode === "navigate" ||
    url.pathname === "/vibe-note/" || url.pathname === "/vibe-note/index.html";
  if (isDoc) {
    e.respondWith(
      fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put("./index.html", copy); });
        }
        return res;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});

/* ── 웹 푸시(VAPID) — 서버가 보낸 알림을 화면에 띄운다 ───────── */
self.addEventListener("push", function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; } catch (err) {
    try { data = { body: e.data ? e.data.text() : "" }; } catch (e2) { data = {}; }
  }
  var title = data.title || "버딕트 노트";
  var body = data.body || "";
  var opts = {
    body: body,
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    tag: data.tag || "vn-note",
    data: { url: data.url || "./" }
  };
  e.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(self.registration.scope) === 0) { try { list[i].focus(); } catch (e2) {} return; }
    }
    return clients.openWindow(url);
  }));
});
