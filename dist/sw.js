'use strict';
const CACHE='archievers-guardian-v9';
const FILES=['./','./index.html','./style.css','./themes.css','./themes.js','./page-layouts.js','./lessons.js','./scenarios.js','./scenario-ui.js','./app.js','./manifest.webmanifest','./icon.svg','./assets/labubu-pink.png','./assets/pink-study.jfif','./assets/lilac-desk.jfif','./assets/study-mood.jfif','./assets/girl-desk.jpeg','./assets/girl-classroom.jpeg','./assets/boy-headphones.jpeg','./assets/boy-books.jpeg','./assets/boy-library.jpeg','./assets/boy-desk.jpeg','./assets/boy-reading.jpeg','./fonts/nunito-regular.ttf','./fonts/nunito-bold.ttf','./fonts/caveat-bold.ttf'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('archievers-guardian-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));});

