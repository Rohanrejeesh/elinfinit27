const C='quiz-v9';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','sync.js','bg.jpg','firebase-config.js']))));
// Network first, so new questions reach students; cache is the offline backup
self.addEventListener('fetch',e=>e.request.method==='GET'&&e.respondWith(fetch(e.request).then(r=>{const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request))));
