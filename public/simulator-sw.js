// Each simulator registers this worker with a different /apps/<id> scope.
const start = new URL(self.registration.scope);
const cacheName = "eazytool-simulator-v1:" + start.pathname;
const staticAsset = url => url.origin === start.origin && url.pathname.startsWith("/_next/static/");

async function prepare() {
  const cache = await caches.open(cacheName);
  const page = await fetch(start.href, {cache:"no-cache"});
  if (!page.ok || page.redirected) return;
  const html = await page.clone().text();
  const urls = new Set();
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = new URL(match[1].replaceAll("&amp;", "&"), start);
    if (staticAsset(url)) urls.add(url.href);
  }
  // Save the launch document only after its matching scripts and styles are ready.
  if (!urls.size) return;
  await Promise.all([...urls].map(async url=>{
    if (!await cache.match(url,{ignoreVary:true})) await cache.add(url);
  }));
  await cache.put(start.href,page);
  const previous = await cache.keys();
  await Promise.all(previous.filter(req=>staticAsset(new URL(req.url)) && !urls.has(req.url) &&
    !req.url.includes("/static/media/")).map(req=>cache.delete(req)));
}

self.addEventListener("install", event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event=>event.waitUntil(self.clients.claim()));
self.addEventListener("message",event=>{
  if (event.data==="prepare") event.waitUntil(prepare().catch(()=>{}));
});

self.addEventListener("notificationclick", event => {
  if (!event.notification.data?.openSimulator) return;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const simulator = windows.find(client => new URL(client.url).pathname === start.pathname);
    if (simulator) await simulator.focus();
    else await self.clients.openWindow(start.href);
  })());
});

async function launch(request) {
  const cached = await caches.open(cacheName)
    .then(cache => cache.match(start.href, { ignoreVary: true }))
    .catch(() => undefined);
  if (!cached) return fetch(request);

  const controller = new AbortController();
  let timeout;
  const deadline = new Promise(resolve => {
    timeout = setTimeout(() => {
      resolve(cached);
      controller.abort();
    }, 2000);
  });
  try {
    return await Promise.race([
      fetch(request, { signal: controller.signal }).then(response => response.status >= 500 ? cached : response),
      deadline,
    ]);
  } catch {
    return cached;
  } finally {
    clearTimeout(timeout);
  }
}

self.addEventListener("fetch",event=>{
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode==="navigate" && url.origin===start.origin && url.pathname===start.pathname) {
    event.respondWith(launch(request));
  } else if (staticAsset(url)) {
    event.respondWith((async()=>{
      const cache=await caches.open(cacheName);
      const hit=await cache.match(request,{ignoreVary:true});
      if(hit) return hit;
      const response=await fetch(request);
      if(response.ok) await cache.put(request,response.clone()).catch(()=>{});
      return response;
    })());
  }
});
