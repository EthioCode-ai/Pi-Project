const CACHE_NAME = 'pi-vip-rideshare-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  console.log('Pi VIP PWA: Service Worker installing...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Pi VIP PWA: Opened cache');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.log('Pi VIP PWA: Cache installation failed:', error);
      })
  );
});

// Fetch Event
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        return fetch(event.request)
          .then((response) => {
            // Don't cache non-successful responses
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          });
      })
  );
});

// Activate Event
self.addEventListener('activate', (event) => {
  console.log('Pi VIP PWA: Service Worker activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Pi VIP PWA: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Background Sync for ride requests (when online)
self.addEventListener('sync', (event) => {
  if (event.tag === 'ride-request') {
    console.log('Pi VIP PWA: Background sync for ride request');
    event.waitUntil(
      // Add logic here to sync pending ride requests when back online
      fetch('/api/sync-pending-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      }).catch((error) => {
        console.log('Pi VIP PWA: Background sync failed:', error);
      })
    );
  }
});

// Push notifications for ride updates
self.addEventListener('push', (event) => {
  console.log('Pi VIP PWA: Push notification received');
  
  let data = {};
  if (event.data) {
    data = event.data.json();
  }

  const options = {
    body: data.body || 'You have a new ride update!',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    vibrate: [200, 100, 200],
    data: {
      url: data.url || '/'
    },
    actions: [
      {
        action: 'open',
        title: 'View Ride',
        icon: '/icons/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Dismiss'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title || 'Pi VIP Rideshare', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('Pi VIP PWA: Notification clicked');
  
  event.notification.close();
  
  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow(event.notification.data.url || '/')
    );
  }
});