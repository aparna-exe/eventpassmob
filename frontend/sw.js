// EventPass Service Worker v1.0
const CACHE = 'eventpass-v1';

const STATIC_ASSETS = [
  '/login.html',
  '/signup.html',
  '/dashboard.html',
  '/organizer.html',
  '/organizer_details.html',
  '/event_details.html',
  '/profile.html',
  '/css/mobile.css',
  '/js/auth.js',
  '/js/organizer.js',
  '/js/toast.js',
  '/manifest.json',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
];

// Install — cache all static assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate — clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch — network first for API, cache first for static
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Always go network-first for API calls
  if (url.pathname.startsWith('/login') && event.request.method === 'POST' ||
      url.pathname.startsWith('/signup') ||
      url.pathname.startsWith('/create_event') ||
      url.pathname.startsWith('/get_events') ||
      url.pathname.startsWith('/register_event') ||
      url.pathname.startsWith('/get_user_registrations') ||
      url.pathname.startsWith('/get_attendees')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // Cache-first for static assets
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => caches.match('/login.html'));
    })
  );
});
