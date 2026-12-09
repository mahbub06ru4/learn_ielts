/* SkillDev IELTS offline support. Pages and scripts: network first, cache as fallback. Audio clips: cache first, with Range support for Safari. */
const VERSION = 'v1'; const SHELL = `shell-${VERSION}`; const AUDIO = 'audio-v1';
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(['./', 'index.html', 'skilldev-icon.png', 'manifest.webmanifest']).catch(() => undefined)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('shell-') && k !== SHELL).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
async function audio(req) {
  const c = await caches.open(AUDIO); const url = req.url; let res = await c.match(url);
  if (!res) { try { const net = await fetch(url); if (net.ok) { await c.put(url, net.clone()); res = net; } else return net; } catch { return new Response('', { status: 504 }); } }
  const range = req.headers.get('range'); if (!range) return res;
  const buf = await res.arrayBuffer(); const m = /bytes=(\d*)-(\d*)/.exec(range); const start = m && m[1] ? Number(m[1]) : 0; const end = m && m[2] ? Math.min(Number(m[2]), buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': 'audio/mp4', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return; const u = new URL(req.url); if (u.origin !== location.origin) return;
  if (u.pathname.includes('/audio/')) { e.respondWith(audio(req)); return; }
  e.respondWith(fetch(req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(SHELL).then((c) => c.put(req, copy)); } return r; }).catch(() => caches.match(req).then((r) => r || caches.match('index.html'))));
});
