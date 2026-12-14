// sw.js - Service Worker for GSSSL Portal PWA

const CACHE_NAME = 'gsssl-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/login.html',
  '/css/styles.css',
  '/js/app.js',
  '/js/firebase.js',
  '/js/questions-loader.js',
  '/js/test-engine.js',
  '/data/chapters.json',
  '/logo.jpg',
  '/manifest.json'
];

// Install Event
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).catch(err => console.warn("Cache addAll error:", err))
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Event - Network First, fallback to cache
self.addEventListener('fetch', (event) => {
  // Firebase और external API को छोड़कर बाकी सब कैश करें
  if (event.request.url.includes('firebase') || event.request.url.includes('googleapis') || event.request.url.includes('qrserver')) {
    return;
  }
  
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // सफल रिस्पॉन्स को कैश में सेव करें
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // नेटवर्क फेल होने पर कैश से लाएँ
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          // अगर HTML पेज है तो index.html दिखाएँ
          if (event.request.headers.get('accept').includes('text/html')) {
            return caches.match('/index.html');
          }
        });
      })
  );
});