"use strict";
{
const $ = i => document.getElementById(i), D = 864e5, H = 36e5, URL_ = window.CAL_URL || "";
// 캘린더를 더할 때는 아래 목록에 한 줄만 넣으면 버튼, 화면, 스와이프가 함께 늘어난다 (k 고유 이름, n 버튼 글자, src 원래 캘린더, p 색). 연결 프로그램의 SRC에도 한 줄.
const PV = ["--k", "--t", "--d", "--w", "--onk", "--m"];   // 색 순서: 진한 색, 카드, 글씨, 바탕, 진한 색 위 글씨, 달력 표시
const V = [
  {k: "tmck", n: "TMCK", src: "네이버웍스", p: ["#e81933", "#ffe0e3", "#8f0f20", "#fdf0f1", "#ffffff", "#e81933"]},
  {k: "me", n: "개인", src: "구글 캘린더", p: ["#f58220", "#ffe6cf", "#7a3b00", "#fef4ea", "#2e1500", "#e06a00"]},
  {k: "moh", n: "스튜디오 모흐", src: "구글 캘린더", p: ["#ffcf24", "#fff1b8", "#5f4700", "#fffae8", "#3a2c00", "#d19c00"]}];
// 밴쿠버가 있는 BC주는 2026년 11월부터 1년 내내 UTC-7. 그 전은 여름 시간만 따로 본다
const vanOff = u => { if (u >= Date.UTC(2026, 2, 8, 10)) return -7; const y = new Date(u).getUTCFullYear(), sun = (m, n) => { const d = new Date(Date.UTC(y, m, 1)).getUTCDay(); return Date.UTC(y, m, 1 + (7 - d) % 7 + 7 * (n - 1)); }; return u >= sun(2, 2) + 10 * H && u < sun(10, 1) + 9 * H ? -7 : -8; };
const Z = {kst: {n: "한국", o: () => 9}, van: {n: "밴쿠버", o: vanOff}};
const W = "일월화수목금토", p2 = n => String(n).padStart(2, "0"), esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const ls = {get(k) { try { return JSON.parse(localStorage.getItem("cal." + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem("cal." + k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem("cal." + k); } catch (e) {} }};
const ss = {get(k) { try { return sessionStorage.getItem("cal." + k); } catch (e) { return null; } }, set(k, v) { try { v === null ? sessionStorage.removeItem("cal." + k) : sessionStorage.setItem("cal." + k, v); } catch (e) {} }};

/* ---------- 날짜와 시각 ---------- */
let S = {mode: ls.get("mode") === "grid" ? "grid" : "list", full: 0, ad: 0, tz: ls.get("tz") || (new Date().getTimezoneOffset() > 300 ? "van" : "kst"), v: 0, sel: 0, m: 0};
if (!Z[S.tz]) S.tz = "kst";
const off = (u, z = S.tz) => Z[z].o(u) * H, loc = (u, z) => u + off(u, z), dayOf = (u, z) => Math.floor(loc(u, z) / D);
const real = w => { const u = w - off(w); return w - off(u); };   // 화면에 적힌 시각 → 실제 시각
const ymd = d => new Date(d * D), wd = d => ((d + 4) % 7 + 7) % 7, mon = d => { const x = ymd(d); return x.getUTCFullYear() * 12 + x.getUTCMonth(); }, today = () => dayOf(Date.now());
const hm = u => new Date(loc(u)).toISOString().slice(11, 16), ap = (u, z) => { const x = new Date(loc(u, z)), h = x.getUTCHours(); return [h < 12 ? "오전" : "오후", (h % 12 || 12) + ":" + p2(x.getUTCMinutes())]; }, aps = (u, z) => ap(u, z).join(" ");
const dl = d => { const x = ymd(d); return `${x.getUTCMonth() + 1}월 ${x.getUTCDate()}일 ${W[wd(d)]}요일`; }, md = d => { const x = ymd(d); return `${x.getUTCMonth() + 1}. ${x.getUTCDate()}. (${W[wd(d)]})`; };
const span = m => { const y = Math.floor(m / 12), mo = m % 12, f = Date.UTC(y, mo, 1) / D, s = f - wd(f), n = Math.ceil((wd(f) + Date.UTC(y, mo + 1, 1) / D - f) / 7) * 7; return {y, mo, s, n}; };

/* ---------- 연결 ---------- */
let KEY = null, DEMO = false;
const MSG = {
  net: "연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.", busy: "지금은 응답이 늦어요. 잠시 뒤 다시 해 주세요.", fail: "연결 프로그램에서 문제가 생겼어요. 잠시 뒤 다시 해 주세요.",
  worksLogin: "네이버웍스에 로그인해야 TMCK 일정을 볼 수 있어요.", worksKey: "네이버웍스 연결값이 아직 들어 있지 않아요.", worksState: "로그인 확인 시간이 지났어요. 다시 로그인해 주세요.",
  conflict: "다른 곳에서 먼저 바뀐 일정이에요. 새로 불러왔으니 확인하고 다시 고쳐 주세요.", gone: "이미 지워진 일정이에요. 새로 불러왔어요.", perm: "이 캘린더는 고칠 권한이 없어요.", refused: "원래 캘린더가 저장을 받아 주지 않았어요. 내용을 확인해 주세요.", bad: "내용을 다시 확인해 주세요.",
  repeat: "반복 일정이라 여기서는 고칠 수 없어요.", file: "첨부 파일이 있는 일정이라 여기서는 고칠 수 없어요.", pairOld: "연결 번호가 지났거나 이미 쓰였어요. 번호를 새로 만들어 주세요.", pairBad: "연결 번호가 맞지 않아요."};
const say = e => MSG[e && e.message] || MSG.fail, no = c => { throw new Error(c); };
async function api(q) {
  let r;
  if (DEMO) r = await window.demoApi(q);
  else {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 60000);
    try { r = JSON.parse(await (await fetch(URL_, {method: "POST", headers: {"content-type": "text/plain;charset=utf-8"}, body: JSON.stringify({...q, key: KEY || undefined}), credentials: "omit", cache: "no-store", redirect: "follow", signal: ctl.signal})).text()); }
    catch (e) { no("net"); } finally { clearTimeout(t); }
  }
  if (r && r.ok) return r;
  if (r && r.err === "auth") { wipe(); gate("이 휴대폰의 연결이 끊겨 있어요. 새 연결 번호로 다시 연결해 주세요."); }
  no(r && r.err || "fail");
}

/* ---------- 일정 보관 ---------- */
let C = {}, uid = 0;
const reset = () => { C = {}; V.forEach(v => C[v.k] = {m: {}, cals: [], warn: [], err: "", on: {}}); };
reset();
const first = e => e.all ? e.d : dayOf(e.s), last = e => e.all ? e.d2 : dayOf(Math.max(e.s, e.e - 1));
const got = (k, m) => C[k].m[m], evs = (k, m) => (got(k, m) || {ev: []}).ev;
async function load(k, m) {
  const c = C[k]; if (c.on[m]) return c.on[m];
  const {s, n} = span(m);
  return c.on[m] = (async () => {
    status();
    try {
      const r = await api({a: "list", c: k, from: (s - 1) * D, to: (s + n + 1) * D});
      if (C[k] !== c) return;
      r.ev.forEach(e => e.u = ++uid); c.m[m] = {ev: r.ev, at: Date.now()}; c.cals = r.cals; c.warn = r.warn; c.err = ""; keep();
    } catch (e) { if (C[k] !== c) return; c.err = e.message; }
    finally { delete c.on[m]; if (C[k] === c && !document.body.classList.contains("shut")) { draw(); status(); } }
  })();
}
// 지금 보는 달은 세 캘린더 모두, 앞뒤 달은 보고 있는 캘린더만 미리 부른다
async function refresh(old = 0) {
  const v = V[S.v].k, late = (k, m) => !got(k, m) || got(k, m).old || Date.now() - got(k, m).at > old, M = [...new Set([S.m, mon(S.sel)])];
  await Promise.all(V.slice().sort((a, b) => (b.k === v) - (a.k === v)).flatMap(x => M.filter(m => late(x.k, m)).map(m => load(x.k, m))));
  if (!C[v].err) for (const m of [S.m + 1, S.m - 1]) { const g = got(v, m); if (!g || g.old || Date.now() - g.at > 3e5) load(v, m); }
}
let kt; function keep() { if (DEMO) return; clearTimeout(kt); kt = setTimeout(async () => { if (!KEY) return; const o = {}; V.forEach(v => { const c = C[v.k], m = {}; [S.m, mon(today()), mon(today()) + 1].forEach(i => { if (c.m[i]) m[i] = c.m[i]; }); o[v.k] = {m, cals: c.cals}; }); const k = KEY, b = await Vault.keep(k, o); if (KEY === k) ls.set("cache", b); }, 1500); }
async function warm() { const b = ls.get("cache"), o = b && await Vault.kept(KEY, b); if (o) V.forEach(v => { if (o[v.k]) { C[v.k].m = o[v.k].m; C[v.k].cals = o[v.k].cals; for (const i in C[v.k].m) C[v.k].m[i].ev.forEach(e => e.u = ++uid); } }); }
function status() {
  const c = C[V[S.v].k], g = got(V[S.v].k, S.m); let t;
  if (DEMO) t = "예시 일정이에요"; else if (Object.keys(c.on).includes(String(S.m))) t = "불러오는 중"; else if (g && (c.err || g.old || Date.now() - g.at > 6e5)) t = aps(g.at) + " 기준"; else t = g ? "방금 불러옴" : "";
  $("st").textContent = t;
}

/* ---------- 그리기 ---------- */
const LK = '<svg class="lk" viewBox="0 0 16 16" aria-label="비공개"><path d="M8 1a4 4 0 0 0-4 4v2H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-1V5a4 4 0 0 0-4-4Zm-2 6V5a2 2 0 1 1 4 0v2Z"/></svg>';
const IC = {list: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 3h3M1 8h3M1 13h3M7 3h8M7 8h8M7 13h8" stroke="currentColor" stroke-width="2" fill="none"/></svg>', grid: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1.5h14M1 14.5h14" stroke="currentColor" stroke-width="1.6"/><path d="M2 4h6v5H2zM9.5 6H14v6H9.5z" fill="currentColor"/></svg>'};
const AR = d => `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${d < 0 ? "M12.5 4 6.5 10l6 6" : "M7.5 4l6 6-6 6"}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const name = e => (e.x ? LK : "") + esc(e.t);
const row = e => {
  const t = u => `<s>${ap(u).map(x => `<em>${x}</em>`).join("")}</s>`, far = first(e) !== last(e), sub = [far && md(first(e)) + " ~ " + md(last(e)), e.p].filter(Boolean).join(", ");
  return `<button class="e ${e.x ? "pv" : ""}" type="button" data-e="${e.u}" id="e-${e.u}"><time>${e.all ? "<q>종일</q>" : t(e.s) + t(e.e)}</time><i></i><span>${name(e)}${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`;
};
// 겹치는 일정은 묶음마다 칸을 나눠 나란히 놓기
function lanes(A) {
  const o = []; let g = [], end = -1, c = []; const shut = () => { g.forEach(x => x.n = c.length); g = []; c = []; };
  for (const e of A) {
    const a = Math.max(0, loc(e.s) / 6e4 - S.sel * 1440), z = Math.max(Math.min(1440, loc(e.e) / 6e4 - S.sel * 1440), a + 30);
    if (a >= end && g.length) shut(); let i = c.findIndex(x => x <= a); if (i < 0) i = c.length; c[i] = z; const x = {e, a, b: z, i}; g.push(x); o.push(x); end = g.length > 1 ? Math.max(end, z) : z;
  }
  shut(); return o;
}
const HH = 60;
function month(v) {
  const L = evs(v.k, S.m), {y, mo, s, n} = span(S.m), T = today(), cnt = {};
  L.forEach(e => { for (let d = Math.max(s, first(e)); d <= Math.min(s + n - 1, last(e)); d++) cnt[d] = (cnt[d] || 0) + 1; });
  let g = [...W].map(x => `<b>${x}</b>`).join("");
  for (let d = s; d < s + n; d++) { const c = cnt[d] || 0; g += `<button type="button" id="d-${v.k}-${d}" data-d="${d}" class="${mon(d) !== S.m ? "o" : ""} ${d === T ? "t" : ""}" aria-pressed="${d === S.sel}" aria-label="${dl(d)}${got(v.k, S.m) ? `, 일정 ${c}개` : ""}"><em>${ymd(d).getUTCDate()}</em><i>${"<s></s>".repeat(Math.min(c, 3))}</i></button>`; }
  return `<div class="mh"><h2><b>${mo + 1}월</b> <small>${y}년</small></h2><button type="button" class="now" id="now-${v.k}" data-m="0">오늘</button><button type="button" id="pv-${v.k}" data-m="-1" aria-label="이전 달">${AR(-1)}</button><button type="button" id="nx-${v.k}" data-m="1" aria-label="다음 달">${AR(1)}</button></div><div class="g">${g}</div>`;
}
function day(v) {
  const m = mon(S.sel), x = ymd(S.sel), A = evs(v.k, m).filter(e => first(e) <= S.sel && last(e) >= S.sel).sort((a, b) => (b.all | 0) - (a.all | 0) || (a.s || 0) - (b.s || 0));
  const head = `<div class="dh"><b>${x.getUTCDate()}</b><h3>${W[wd(S.sel)]}요일<small>${x.getUTCFullYear()}년 ${x.getUTCMonth() + 1}월</small></h3><div class="seg" role="group" aria-label="보기 방식">${[["list", "목록"], ["grid", "시간표"]].map(([k, n]) => `<button type="button" id="mo-${k}-${v.k}" data-mode="${k}" aria-pressed="${S.mode === k}">${IC[k]}${n}</button>`).join("")}</div></div>`;
  const none = got(v.k, m) ? "이날은 일정이 없어요." : C[v.k].err ? "아직 일정을 불러오지 못했어요." : "일정을 불러오는 중이에요.";
  if (S.mode === "list" || !got(v.k, m)) return head + (A.length ? A.map(row).join("") : `<p class="none">${none}</p>`);
  const F = A.filter(e => e.all), P = lanes(A.filter(e => !e.all)), many = F.length > 3, sh = many && !S.ad ? F.slice(0, 2) : F;
  const h0 = S.full ? 0 : Math.min(7, ...P.map(q => Math.floor(q.a / 60))), y = q => (q / 60 - h0) * HH; let u = "";
  for (let h = h0; h <= 24; h++) u += `<u style="top:${(h - h0) * HH}px"><span>${h === h0 && h < 12 ? "오전<br>" : h === 12 || h === 18 ? "오후<br>" : ""}${h === 24 ? "자정" : (h % 12 || 12) + "시"}</span></u>`;
  const nw = S.sel === today() ? loc(Date.now()) / 6e4 - S.sel * 1440 : -1;
  return `<div class="dt">${head}${F.length ? `<div class="ad">${sh.map(e => `<button type="button" class="${e.x ? "pv" : ""}" data-e="${e.u}" id="e-${e.u}">${name(e)}</button>`).join("")}${many ? `<button type="button" class="more" id="ad-${v.k}" data-ad="1">${S.ad ? "종일 일정 접기" : `종일 일정 ${F.length - 2}개 더 보기`}</button>` : ""}</div>` : ""}</div>
 ${h0 || S.full ? `<button type="button" class="early" id="ea-${v.k}" data-full="1">${S.full ? "새벽 시간 접기" : "새벽 시간 펼치기"}</button>` : ""}<div class="tg" style="height:${(24 - h0) * HH + 20}px">${u}<div class="bs">${P.map(q => { const h = (q.b - q.a) / 60 * HH; return `<button type="button" class="b ${q.e.x ? "pv" : ""}" data-e="${q.e.u}" id="e-${q.e.u}" style="top:${y(q.a)}px;height:${h}px;left:${q.i / q.n * 100}%;width:${100 / q.n}%" aria-label="${esc(q.e.t)}, ${aps(q.e.s)}부터 ${aps(q.e.e)}까지"><span>${name(q.e)}</span>${h >= 50 && q.e.p ? `<small>${esc(q.e.p)}</small>` : ""}</button>`; }).join("")}</div>${nw >= h0 * 60 ? `<div class="nw" style="top:${y(nw)}px"></div>` : ""}</div>`;
}
function notice(v) {
  const c = C[v.k]; let t = "", b = "다시", f = "retry";
  if (c.err) { t = say({message: c.err}); if (c.err === "worksLogin" || c.err === "worksState") { b = "로그인"; f = "works"; } }
  else if (c.warn.length) t = c.warn.join(", ") + " 캘린더는 읽지 못했어요.";
  return t ? `<div class="bn" role="alert"><span>${esc(t)}</span><button type="button" data-fix="${f}">${b}</button></div>` : "";
}
$("nav").innerHTML = V.map((v, i) => `<button type="button" role="tab" id="tab-${v.k}" data-v="${i}" aria-controls="p-${v.k}">${v.n}</button>`).join("");
$("sw").innerHTML = V.map(v => `<section class="p" role="tabpanel" id="p-${v.k}" aria-labelledby="tab-${v.k}"><div class="nb"></div><div class="m"></div><div class="a"></div></section>`).join("");
V.forEach(v => PV.forEach((x, i) => { $("p-" + v.k).style.setProperty(x, v.p[i]); $("tab-" + v.k).style.setProperty(x, v.p[i]); }));
function draw() {
  const f = document.activeElement && document.activeElement.id;
  V.forEach(v => { const p = $("p-" + v.k); p.dataset.mode = S.mode; p.children[0].innerHTML = notice(v); p.children[1].innerHTML = month(v); p.children[2].innerHTML = day(v); });
  $("tz").textContent = Z[S.tz].n + " 시간"; $("tz").setAttribute("aria-label", `지금 ${Z[S.tz].n} 시간으로 보는 중, 눌러서 바꾸기`);
  if (f && $(f) && f !== document.activeElement.id) $(f).focus({preventScroll: true});
}
function mark() {
  const v = V[S.v], root = document.documentElement.style; PV.forEach((x, i) => root.setProperty(x, v.p[i])); document.querySelector("meta[name=theme-color]").content = v.p[3];
  V.forEach((x, i) => { $("tab-" + x.k).setAttribute("aria-selected", i === S.v); $("p-" + x.k).inert = i !== S.v; });
  const n = $("nav"), b = $("tab-" + v.k); n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; status();
}
const calm = matchMedia("(prefers-reduced-motion:reduce)");
function go(i, quick) { i = Math.max(0, Math.min(V.length - 1, i)); $("sw").scrollTo({left: i * $("sw").clientWidth, behavior: quick || calm.matches ? "instant" : "smooth"}); if (quick) { S.v = i; mark(); } }
$("sw").addEventListener("scroll", () => { const w = $("sw").clientWidth; if (!w) return; const i = Math.round($("sw").scrollLeft / w); if (i !== S.v && V[i]) { S.v = i; ls.set("v", i); mark(); } }, {passive: true});
new ResizeObserver(() => $("sw").scrollTo({left: S.v * $("sw").clientWidth, behavior: "instant"})).observe($("sw"));
$("nav").onclick = e => { const b = e.target.closest("[data-v]"); if (b) go(+b.dataset.v); };
document.addEventListener("keydown", e => { if (document.body.classList.contains("shut") || document.querySelector("dialog[open]") || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); go(S.v + (e.key === "ArrowRight" ? 1 : -1)); });
const pick = d => { S.sel = d; S.m = mon(d); };
$("tz").onclick = () => { const t = S.sel === today(); S.tz = S.tz === "kst" ? "van" : "kst"; ls.set("tz", S.tz); if (t) pick(today()); draw(); refresh(6e5); };
$("sw").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const q = b.dataset;
  if (q.d) { pick(+q.d); draw(); for (const a of document.querySelectorAll(".a")) a.scrollTop = 0; refresh(6e5); }
  else if (q.mode) { S.mode = q.mode; ls.set("mode", S.mode); draw(); }
  else if (q.ad) { S.ad = S.ad ? 0 : 1; draw(); }
  else if (q.full) { S.full = S.full ? 0 : 1; draw(); }
  else if (q.m) { if (+q.m) S.m += +q.m; else pick(today()); draw(); status(); refresh(+q.m ? 6e5 : 6e4); }
  else if (q.fix === "works") works(b);
  else if (q.fix) refresh();
  else if (q.e) view(+q.e);
};

/* ---------- 일정 보기, 더하기, 고치기 ---------- */
const WHY = {private: "비공개라서 제목이 보이지 않아요.", invite: "다른 분이 만든 일정이라 원래 캘린더에서만 고칠 수 있어요.", repeat: "반복 일정이에요. 고치거나 지우는 건 네이버웍스에서 해 주세요.", file: "첨부 파일이 있는 일정이라 네이버웍스에서 고쳐 주세요.", read: "보기만 할 수 있는 캘린더예요.", special: "구글이 자동으로 넣은 일정이라 여기서는 고칠 수 없어요."};
let cur = null, ed = null, sure = 0, nid = "", gap = H, tm;
const cal = k => V.find(v => v.k === k), find = u => { for (const v of V) for (const i in C[v.k].m) { const e = C[v.k].m[i].ev.find(x => x.u === u); if (e) return {e, k: v.k}; } };
const toast = t => { $("toast").textContent = t; $("toast").hidden = false; clearTimeout(tm); tm = setTimeout(() => $("toast").hidden = true, 5000); };
function view(u) {
  cur = find(u); if (!cur) return; const {e, k} = cur, v = cal(k), c = C[k].cals.find(x => x.id === e.cal); sure = 0;
  $("dvc").textContent = v.n; $("dvt").textContent = e.x ? "비공개 일정" : e.t; $("del").hidden = $("edit").hidden = !!e.ro; $("del").textContent = "삭제"; $("del").className = ""; $("del").disabled = $("edit").disabled = false;
  const r = []; if (e.all) r.push(["날짜", dl(e.d) + (e.d2 > e.d ? `부터 ${dl(e.d2)}까지` : "") + ", 하루 종일"]);
  else for (const z of S.tz === "kst" ? ["kst", "van"] : ["van", "kst"]) { const a = dayOf(e.s, z), b = dayOf(Math.max(e.s, e.e - 1), z); r.push([Z[z].n, `${dl(a)} ${aps(e.s, z)} ~ ${b > a ? dl(b) + " " : ""}${aps(e.e, z)}`]); }
  if (e.p) r.push(["장소", e.p]); if (e.n) r.push(["참석자", e.n + "명"]); if (e.r) r.push(["반복", "되풀이되는 일정"]); if (e.m) r.push(["메모", e.m]); r.push(["원래 캘린더", v.src + (c ? ", " + c.n : "")]);
  $("dvl").innerHTML = r.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join(""); $("dvn").textContent = WHY[e.ro] || ""; $("dv").showModal();
}
const iso = d => ymd(d).toISOString().slice(0, 10), num = i => Date.parse($(i).value + "T00:00:00Z") / D, min = i => { const [a, b] = $(i).value.split(":"); return (+a * 60 + +b) * 6e4; };
function form(x) {
  ed = x || null; const k = x ? x.k : V[S.v].k, v = cal(k), e = x && x.e, L = C[k].cals.filter(c => c.w), now = Date.now();
  if (!x && !L.length) return toast(C[k].err ? say({message: C[k].err}) : "일정을 불러온 뒤에 더할 수 있어요.");
  nid = [...crypto.getRandomValues(new Uint8Array(16))].map(b => p2(b.toString(16))).join("");
  let s = e && !e.all ? e.s : real((e ? e.d : S.sel) * D + (!e && S.sel === today() ? Math.min(23, new Date(loc(now)).getUTCHours() + 1) : 10) * H), n = e && !e.all ? e.e : s + H;
  gap = n - s; $("dfc").textContent = v.n + " 캘린더에만 저장돼요"; $("dft").textContent = e ? "일정 수정" : "일정 추가"; $("f-title").value = e ? e.t : ""; $("f-place").value = e ? e.p : "";
  $("f-all").checked = !!(e && e.all); $("f-d").value = iso(e && e.all ? e.d : dayOf(s)); $("f-d2").value = iso(e && e.all ? e.d2 : dayOf(n)); $("f-s").value = hm(s); $("f-e").value = hm(n);
  $("calw").hidden = !!x || L.length < 2; const df = L.find(c => c.df) || L[0]; $("f-cal").innerHTML = L.map(c => `<option value="${esc(c.id)}"${c === df ? " selected" : ""}>${esc(c.n)}</option>`).join("");
  $("ls").textContent = `시작 (${Z[S.tz].n} 시간)`; $("dfn").textContent = [e && e.r && "반복 일정이에요. 이 날짜만 바뀌어요.", e && e.n && `참석자 ${e.n}명이 있어요. 바꿔도 알림은 가지 않아요.`].filter(Boolean).join(" ");
  $("err").hidden = true; busy(false); times(); $("df").showModal();
}
const times = () => { const a = $("f-all").checked; $("f-s").hidden = $("f-e").hidden = a; document.querySelectorAll(".dtm").forEach(x => x.classList.toggle("one", a)); };
const busy = b => { $("save").disabled = b; $("save").textContent = b ? "저장 중" : "저장"; };
$("f-all").onchange = times;
// 시작을 옮기면 종료도 같은 길이만큼 따라간다
const pull = () => { if (!$("f-d").value || !$("f-s").value) return; if ($("f-all").checked) { if (num("f-d2") < num("f-d")) $("f-d2").value = $("f-d").value; return; } const w = num("f-d") * D + min("f-s") + gap; $("f-d2").value = iso(Math.floor(w / D)); $("f-e").value = new Date(w).toISOString().slice(11, 16); };
$("f-d").onchange = $("f-s").onchange = pull;
$("f-d2").onchange = $("f-e").onchange = () => { if ($("f-all").checked || !$("f-d2").value || !$("f-e").value) return; let g = (num("f-d2") - num("f-d")) * D + min("f-e") - min("f-s"); if (g < 0 && $("f-d2").value === $("f-d").value) { $("f-d2").value = iso(num("f-d") + 1); g += D; } if (g >= 0) gap = g; };
$("form").onsubmit = async x => {
  x.preventDefault(); if ($("save").disabled) return; const bad = (m, i) => { $("err").textContent = m; $("err").hidden = false; if (i) $(i).focus(); };
  const f = {t: $("f-title").value.trim(), p: $("f-place").value.trim()}, all = $("f-all").checked;
  if (!f.t) return bad("제목을 적어 주세요.", "f-title"); if (!$("f-d").value) return bad("시작 날짜를 골라 주세요.", "f-d"); if (!$("f-d2").value) return bad("종료 날짜를 골라 주세요.", "f-d2");
  if (all) { f.all = 1; f.d = num("f-d"); f.d2 = num("f-d2"); if (f.d2 < f.d) return bad("종료 날짜가 시작보다 빨라요.", "f-d2"); }
  else { if (!$("f-s").value || !$("f-e").value) return bad("시작과 종료 시각을 적어 주세요.", "f-s"); f.s = real(num("f-d") * D + min("f-s")); f.e = real(num("f-d2") * D + min("f-e")); if (f.e < f.s) return bad("종료가 시작보다 빨라요.", "f-d2"); }
  const k = ed ? ed.k : V[S.v].k, e = ed && ed.e; busy(true); $("err").hidden = true;
  try { await api({a: "save", c: k, f, ...(e ? {id: e.id, cal: e.cal, rev: e.rev} : {cal: $("f-cal").value, nid})}); }
  catch (q) { busy(false); bad(say(q)); if (/conflict|gone/.test(q.message)) { stale(k); refresh(); if (ed) { $("df").close(); toast(say(q)); } } return; }
  $("df").close(); pick(all ? f.d : dayOf(f.s)); toast(DEMO ? "예시 화면에만 저장했어요." : cal(k).n + " 캘린더에 저장했어요."); stale(k); draw(); refresh(6e5);
};
// 고친 뒤에는 그 캘린더의 불러온 내용을 낡은 것으로 표시해 다시 부른다
const stale = k => { for (const i in C[k].m) C[k].m[i].old = 1; };
$("close").onclick = () => $("dv").close(); $("cancel").onclick = () => $("df").close(); $("add").onclick = () => form();
$("dv").addEventListener("click", e => { if (e.target === $("dv")) $("dv").close(); });
$("edit").onclick = () => { $("dv").close(); form(cur); };
$("del").onclick = async () => {
  const {e, k} = cur; if (!sure) { sure = 1; $("del").textContent = "정말 지우기"; $("del").className = "bad"; $("dvn").textContent = [e.r ? "이 날짜의 일정만 지워요." : cal(k).n + " 캘린더에서도 지워져요.", e.n && `참석자 ${e.n}명에게 알림은 가지 않아요.`].filter(Boolean).join(" "); return; }
  $("del").disabled = $("edit").disabled = true; $("del").textContent = "지우는 중";
  try { await api({a: "del", c: k, id: e.id, cal: e.cal, rev: e.rev}); } catch (q) { $("dv").close(); toast(say(q)); stale(k); refresh(); return; }
  $("dv").close(); for (const i in C[k].m) C[k].m[i].ev = C[k].m[i].ev.filter(x => !(x.id === e.id && x.cal === e.cal)); stale(k); draw(); toast(DEMO ? "예시 화면에서만 지웠어요." : "일정을 지웠어요."); refresh(6e5);
};

/* ---------- 네이버웍스 로그인 ---------- */
const HOME = location.origin + location.pathname.replace(/index\.html$/, "");
async function works(b) { if (b) b.disabled = true; try { const r = await api({a: "worksUrl", back: HOME}); if (!/^https:\/\/auth\.worksmobile\.com\//.test(r.url)) no("fail"); leave(r.url); } catch (e) { toast(say(e)); if (b) b.disabled = false; } }
const leave = u => (window.goTo || (x => location.assign(x)))(u);
const back = new URLSearchParams(location.search);
if (back.has("code") || back.has("error")) { ss.set("oauth", JSON.stringify({code: back.get("code"), state: back.get("state")})); history.replaceState(null, "", HOME); }
async function finish() { const o = JSON.parse(ss.get("oauth") || "null"); ss.set("oauth", null); if (!o) return; if (!o.code) return toast("네이버웍스 로그인이 취소됐어요."); try { await api({a: "worksCode", ...o}); toast("네이버웍스를 연결했어요."); } catch (e) { toast(say(e)); } }

/* ---------- 설정 ---------- */
let ask = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; });
const inApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
async function setup() {
  const v = V[S.v], L = C[v.k].cals, li = (a, t) => `<button type="button" class="li" data-s="${a}">${t}</button>`;
  $("dsb").innerHTML = (L.length > 1 ? `<h3>${v.n} 화면에 보일 캘린더</h3>` + L.map(c => `<label class="ck"><input type="checkbox" data-c="${esc(c.id)}"${c.on ? " checked" : ""}>${esc(c.n)}</label>`).join("") : "")
    + `<h3>앱</h3>` + li("re", "일정 새로 불러오기") + (ask ? li("in", "홈 화면에 앱으로 설치") : "")
    + (DEMO ? li("end", "둘러보기 끝내기") : (ls.get("finger") ? li("nof", "지문으로 열기 끄기") : await Vault.canFinger() ? li("fin", "지문으로 열기 켜기") : "") + li("lock", "지금 잠그기") + li("works", "네이버웍스 다시 로그인") + li("bye", "이 휴대폰 연결 끊기"))
    + (!ask && !inApp() ? `<p class="note">브라우저 메뉴에서 홈 화면에 추가를 누르면 앱처럼 열려요.</p>` : "") + `<p class="note">TMCK 일정은 네이버웍스 서비스를 이용해 불러와요.</p>`;
  if (!$("ds").open) $("ds").showModal();
}
$("gear").onclick = setup;
$("dsx").onclick = async () => {
  $("ds").close(); const v = V[S.v], B = [...$("dsb").querySelectorAll("[data-c]")]; if (!B.some(b => { const c = C[v.k].cals.find(x => x.id === b.dataset.c); return c && c.on !== b.checked; })) return;
  try { await api({a: "hide", c: v.k, ids: B.filter(b => !b.checked).map(b => b.dataset.c)}); C[v.k].m = {}; draw(); refresh(6e5); } catch (e) { toast(say(e)); }
};
let byeSure = 0;
$("dsb").onclick = async e => {
  const b = e.target.closest("[data-s]"); if (!b) return; const a = b.dataset.s;
  if (a === "bye" && !byeSure) { byeSure = 1; b.textContent = "정말 끊기 (다시 쓰려면 새 연결 번호가 필요해요)"; return; } byeSure = 0;
  if (a === "fin") { b.disabled = true; try { ls.set("finger", await Vault.finger({key: KEY})); toast("다음부터 지문으로 열려요."); } catch (x) { toast("지문을 켜지 못했어요. 비밀번호로 열 수 있어요."); } return setup(); }
  if (a === "nof") { ls.del("finger"); return setup(); }
  $("ds").close();
  if (a === "re") refresh(); if (a === "in" && ask) { ask.prompt(); ask = null; } if (a === "lock") shut(true); if (a === "works") works();
  if (a === "end") { DEMO = false; ss.set("demo", null); gate(); } if (a === "bye") { try { await api({a: "unpair"}); } catch (x) {} wipe(); gate("연결을 끊었어요."); }
};

/* ---------- 잠금 화면 ---------- */
const FP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M5 9.5a7.5 7.5 0 0 1 14 0M4.5 13.5c0-1 .1-1.8.3-2.5M19.5 12c.1 2.200-.1 4.200-.6 6M8 20c-.8-1.600-1.200-3.600-1.200-6.500a5.200 5.200 0 0 1 10.400 0c0 2.700-.3 4.900-1 7M12 13.500c0 3.200.300 5.200 1.100 7.500M9.400 13.500a2.600 2.600 0 0 1 5.200 0c0 1.700.1 3-.1 4.500M10.700 20.500c-.9-2-1.300-4-1.300-6.900"/></svg>';
function wipe() { KEY = null; clearTimeout(kt); ["vault", "finger", "cache"].forEach(ls.del); reset(); }
function shut(hand) { KEY = null; clearTimeout(kt); reset(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); gate("", hand); }
async function gate(note = "", hand) {
  const G = $("gate"), head = (t, p) => `<img src="icon-192.png" alt=""><h2>${t}</h2><p>${p}</p>`; document.body.classList.add("shut"); G.hidden = false;
  const er = t => { $("ge").textContent = t; }, vault = ls.get("vault"), demo = `<button type="button" class="ln" id="gd">예시 일정으로 둘러보기</button>`;
  if (!vault) {
    const ready = !!URL_ && window.isSecureContext !== false;
    G.innerHTML = head("임성윤 캘린더", ready ? "이 휴대폰을 처음 연결해요" : "아직 실제 캘린더와 연결하기 전이에요") + (ready ? `<form id="gf" novalidate><label>연결 번호 8자리<input type="text" id="gc" inputmode="numeric" autocomplete="off" maxlength="12"></label><label>앱을 열 비밀번호<input type="password" id="g1" autocomplete="new-password"></label><label>비밀번호 한 번 더<input type="password" id="g2" autocomplete="new-password"></label><p class="hint">6자 이상으로 정해 주세요. 이 휴대폰에서만 쓰여요.</p><button class="big" id="gb">연결하기</button></form>` : "") + `<p class="er" id="ge" role="alert">${esc(note)}</p>` + demo;
    if (ready) $("gf").onsubmit = async e => {
      e.preventDefault(); const code = $("gc").value.replace(/\D/g, ""), p = $("g1").value.trim(); if (code.length !== 8) return er("연결 번호 8자리를 적어 주세요."); if (p.length < 6) return er("비밀번호를 6자 이상으로 정해 주세요."); if (p !== $("g2").value.trim()) return er("비밀번호 두 개가 서로 달라요.");
      const b = $("gb"); b.disabled = true; b.textContent = "연결하는 중"; er("");
      try { const r = await api({a: "pair", code, name: /Android/.test(navigator.userAgent) ? "안드로이드" : /iPhone|iPad/.test(navigator.userAgent) ? "아이폰" : "컴퓨터"}); if (!ls.set("vault", await Vault.seal(p, {key: r.key}))) return er("이 브라우저에는 저장할 수 없어요. 크롬에서 열어 주세요."); KEY = r.key; await openApp(); if (await Vault.canFinger()) setup(); }
      catch (x) { er(say(x)); } finally { b.disabled = false; b.textContent = "연결하기"; }
    };
  } else {
    const fin = ls.get("finger"), pw = `<form id="gf" novalidate><label>비밀번호<input type="password" id="g1" autocomplete="current-password"></label><button class="big" id="gb">열기</button></form>`;
    G.innerHTML = head("임성윤 캘린더", fin ? "지문을 확인하면 열려요" : "비밀번호를 넣어 주세요") + (fin ? `<div class="bx"><button type="button" class="big fg" id="gfin">${FP}지문으로 열기</button><button type="button" class="ln" id="gp">비밀번호로 열기</button></div>` : pw) + `<p class="er" id="ge" role="alert">${esc(note)}</p>`;
    const bind = () => { $("gf").onsubmit = async e => { e.preventDefault(); const b = $("gb"); b.disabled = true; b.textContent = "확인하는 중"; const o = await Vault.unseal($("g1").value, vault); b.disabled = false; b.textContent = "열기"; if (!o) return er("비밀번호가 맞지 않아요."); KEY = o.key; openApp(); }; };
    if (!fin) bind(); else {
      let on = false; const touch = async auto => { if (on || KEY) return; on = true; er(""); try { const o = await Vault.byFinger(fin); KEY = o.key; } catch (x) { if (!auto || x.name !== "NotAllowedError") er("지문으로 열지 못했어요. 다시 하거나 비밀번호를 넣어 주세요."); } on = false; if (KEY) openApp(); };
      $("gfin").onclick = () => touch(); $("gp").onclick = () => { G.querySelector(".bx").outerHTML = pw; bind(); $("g1").focus(); }; if (!hand && !document.hidden) touch(true);
    }
  }
  if ($("gd")) $("gd").onclick = () => { DEMO = true; ss.set("demo", "1"); reset(); openApp(); };
}
async function openApp() {
  if (!DEMO) await warm(); $("gate").hidden = true; document.body.classList.remove("shut"); pick(today()); S.v = Math.min(ls.get("v") | 0, V.length - 1); draw(); go(S.v, 1);
  if (!DEMO) await finish(); await refresh(DEMO ? 0 : 3e4);
}
// 5분 넘게 다른 앱에 있다 오면 다시 잠근다. 돌아왔을 때 1분이 지났으면 새로 불러오고, 켜 둔 동안에는 5분마다 새로 불러온다
let away = 0;
document.addEventListener("visibilitychange", () => { if (document.hidden) { away = Date.now(); return; } if (!KEY && !DEMO) return; if (KEY && away && Date.now() - away > 3e5) return shut(); draw(); refresh(6e4); });
setInterval(() => { if (!document.hidden && (KEY || DEMO) && !document.querySelector("dialog[open]")) { status(); if (S.mode === "grid") draw(); refresh(3e5); } }, 6e4);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (ss.get("demo") && !ls.get("vault")) { DEMO = true; openApp(); } else gate();
}
