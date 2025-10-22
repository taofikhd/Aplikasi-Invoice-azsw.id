const CACHE_NAME = 'azsw-invoice-v1';
// Daftar aset penting yang perlu di-cache
const urlsToCache = [
    'index.html',
    'manifest.json',
    // Library eksternal
    'https://cdn.tailwindcss.com',
    'https://placehold.co/150x50/000000/FFFFFF/png?text=AZ+SPORTS+WEAR', // Logo Placeholder
    'https://placehold.co/192x192/1f2937/ffffff?text=AZ', // Icon Placeholder
];

// Event: Install (Mencache semua aset saat Service Worker diinstal)
self.addEventListener('install', (event) => {
    console.log('[Service Worker] Menginstal Service Worker. Mencache aset...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(urlsToCache).catch(error => {
                    console.error('Gagal caching aset:', error);
                });
            })
    );
});

// Event: Activate (Mengelola cache lama)
self.addEventListener('activate', (event) => {
    console.log('[Service Worker] Service Worker aktif.');
    const cacheWhitelist = [CACHE_NAME];
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        return caches.delete(cacheName); // Hapus cache lama
                    }
                })
            );
        })
    );
});

// Event: Fetch (Menyajikan aset dari cache jika tersedia, jika tidak, fetch dari jaringan)
self.addEventListener('fetch', (event) => {
    // Abaikan permintaan non-HTTP/HTTPS
    if (!event.request.url.startsWith('http')) return;

    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // Jika ditemukan di cache, kembalikan response cache
                if (response) {
                    return response;
                }
                // Jika tidak, fetch dari jaringan
                return fetch(event.request);
            })
    );
});
