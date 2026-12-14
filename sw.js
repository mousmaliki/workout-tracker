const CACHE_PREFIX = 'my-muscle-progress-';
importScripts('./exercise-media.js');
const CACHE_NAME = `${CACHE_PREFIX}v54`;
const APP_FILES = [
  './',
  './index.html',
  './styles.css',
  './exercise-catalog.js',
  './exercise-media.js',
  './exercise-guides.js',
  './premade-workouts.js',
  './training-programs.js',
  './core.js',
  './app.js',
  './assets/home-workout-hero.png',
  './manifest.webmanifest',
  './icons/app-icon-192.png',
  './icons/app-icon-512.png',
  './icons/app-icon.svg',
  './assets/muscle-groups/back.png',
  './assets/muscle-groups/biceps.png',
  './assets/muscle-groups/chest.png',
  './assets/muscle-groups/core.png',
  './assets/muscle-groups/full-body.png',
  './assets/muscle-groups/legs.png',
  './assets/muscle-groups/shoulders.png',
  './assets/muscle-groups/triceps.png',
  ...Object.values(self.LiftLabExerciseThumbnails).map(path => `./${path}`)
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
  );
});

self.addEventListener('message', event => { if(event.data?.type==='ACTIVATE_UPDATE') self.skipWaiting(); });

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Keep a running release coherent. A new worker precaches its own release and
  // waits for the explicit update action instead of mixing new JS with old HTML.
  event.respondWith((async()=>{
    const cached=await caches.match(request.mode==='navigate'?'./index.html':request);
    if(cached)return cached;
    const response=await fetch(request);
    if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put(request,response.clone())}
    return response;
  })());
});
