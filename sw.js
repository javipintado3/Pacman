// Service worker: keeps the game on the device so it opens fast and works without a connection.
// Bump CACHE_VERSION when the list of files below changes.

const CACHE_VERSION = 'pacman-v3';
const SHELL = [
    './',
    'index.html',
    'style.css',
    'manifest.webmanifest',
    'assets/favicon.svg',
    'assets/icon-192.png',
    'assets/icon-512.png',
    'assets/apple-touch-icon.png',
    'assets/fonts/press-start-2p.woff2',
    'js/config.js',
    'js/controls.js',
    'js/game.js',
    'js/i18n.js',
    'js/mazes.js',
    'js/menu-scene-hd.js',
    'js/menu-scene.js',
    'js/pixel-sprites.js',
    'js/records.js',
    'js/render.js',
    'js/sound.js',
    'js/stats.js',
    'js/ui.js',
    'js/unlocks.js',
];

self.addEventListener('install', (event) => {
    event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
            .then(() => self.clients.claim()),
    );
});

// Serve from the cache at once and refresh it in the background, so a new version arrives on the next visit.
// Google Fonts are cached the same way the first time they are downloaded.
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);
    const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
    if (request.method !== 'GET' || (url.origin !== location.origin && !isFont)) {
        return;
    }
    event.respondWith(
        caches.open(CACHE_VERSION).then(async (cache) => {
            const cached = await cache.match(request, { ignoreSearch: !isFont });
            const refresh = fetch(request)
                .then((response) => {
                    if (response.ok || response.type === 'opaque') {
                        cache.put(request, response.clone());
                    }
                    return response;
                })
                .catch(() => cached);
            return cached ?? refresh;
        }),
    );
});
