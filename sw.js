/* 임성윤 캘린더: 화면 파일은 언제나 새로 받고, 연결이 안 될 때만 마지막에 받은 것을 쓴다.
   여기에 남는 것은 누구나 받을 수 있는 화면 파일뿐이다. 일정과 열쇠는 이 파일을 거치지 않는다. */
const CACHE = "cal-shell", WAIT = 8000;
const KEEP = ["./", "style.css", "config.js", "vault.js", "mail.js", "holidays.js", "demo.js", "app.js", "manifest.webmanifest", "SUIT-Variable.woff2", "icon-192.png"].map(p => new URL(p, self.registration.scope).href);
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const keyOf = r => { const u = new URL(r.url); u.search = u.hash = ""; return u.href.replace(/\/index\.html$/, "/"); };
async function answer(req) {
  const key = keyOf(req), c = await caches.open(CACHE), old = await c.match(key);
  if (old && /woff2$/.test(key)) return old;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), WAIT);
  try {
    const r = await fetch(key, {cache: "no-cache", signal: ctl.signal});
    if (!r.ok) throw new Error(r.status);
    const body = await r.arrayBuffer(), h = {"content-type": r.headers.get("content-type") || ""};
    await c.put(key, new Response(body, {headers: h})).catch(() => {});
    return new Response(body, {headers: h});
  } catch (x) { if (old) return old; throw x; } finally { clearTimeout(t); }
}
self.addEventListener("fetch", e => { if (e.request.method === "GET" && KEEP.includes(keyOf(e.request))) e.respondWith(answer(e.request)); });
