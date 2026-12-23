// Clean-up worker. Do not delete this file.
//
// The first version of this site installed an offline service worker at /sw.js,
// which keeps serving its saved copy of the old page. Browsers that still have
// it re-check this address, pick up this file instead, and it removes the saved
// copy, uninstalls itself and reloads any open page. New visitors never load it.
// Saved settings and shot logs (localStorage) are not touched.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const pages = await self.clients.matchAll({ type: "window" });
      // Not awaited: the reload can itself wait for this activation to finish.
      pages.forEach((page) => page.navigate(page.url).catch(() => {}));
    })()
  );
});
