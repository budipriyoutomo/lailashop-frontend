self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip all API calls
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/finances/')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Cache-first strategy for static assets
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});
