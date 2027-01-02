"use strict";
{
const $ = i => document.getElementById(i), D = 864e5, H = 36e5, URL_ = window.CAL_URL || "";
// two: 내 일정과 다른 사람 일정을 나눠 부르고 나눠 보여 준다
// 캘린더를 더할 때는 아래 목록에 한 줄만 넣으면 버튼과 화면이 함께 늘어난다 (k 고유 이름, n 버튼 글자, src 원래 캘린더, p 색, hol 쉬는 날을 보일 나라. 없으면 한국만). 연결 프로그램의 SRC에도 한 줄.
const PV = ["--k", "--t", "--d", "--w", "--onk", "--m"];   // 색 순서: 진한 색, 카드, 글씨, 바탕, 진한 색 위 글씨, 달력 표시
const V = [
  {k: "tmck", n: "TMCK", src: "네이버웍스", two: 1, p: ["#e81933", "#ffe0e3", "#8f0f20", "#fdf0f1", "#ffffff", "#e81933"]},
  {k: "me", n: "개인", src: "구글 캘린더", hol: ["kr", "ca"], p: ["#f58220", "#ffe6cf", "#7a3b00", "#fef4ea", "#2e1500", "#e06a00"]},
  {k: "moh", n: "스튜디오 모흐", src: "구글 캘린더", p: ["#ffcf24", "#fff1b8", "#5f4700", "#fffae8", "#3a2c00", "#d19c00"]}];
// 밴쿠버가 있는 BC주는 2026년 11월부터 1년 내내 UTC-7. 그 전은 여름 시간만 따로 본다
const vanOff = u => { if (u >= Date.UTC(2026, 2, 8, 10)) return -7; const y = new Date(u).getUTCFullYear(), sun = (m, n) => { const d = new Date(Date.UTC(y, m, 1)).getUTCDay(); return Date.UTC(y, m, 1 + (7 - d) % 7 + 7 * (n - 1)); }; return u >= sun(2, 2) + 10 * H && u < sun(10, 1) + 9 * H ? -7 : -8; };
const Z = {kst: {n: "한국", o: () => 9}, van: {n: "밴쿠버", o: vanOff}};
const W = "일월화수목금토", p2 = n => String(n).padStart(2, "0"), esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const ls = {get(k) { try { return JSON.parse(localStorage.getItem("cal." + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem("cal." + k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem("cal." + k); } catch (e) {} }};
const ss = {get(k) { try { return sessionStorage.getItem("cal." + k); } catch (e) { return null; } }, set(k, v) { try { v === null ? sessionStorage.removeItem("cal." + k) : sessionStorage.setItem("cal." + k, v); } catch (e) {} }};

/* ---------- 날짜와 시각 ---------- */
let S = {mode: "cal", full: 0, ad: 0, shutO: ls.get("shutO") ? 1 : 0, tz: ls.get("tz") || (new Date().getTimezoneOffset() > 300 ? "van" : "kst"), v: 0, sel: 0, m: 0};
if (!Z[S.tz]) S.tz = "kst";
const off = (u, z = S.tz) => Z[z].o(u) * H, loc = (u, z) => u + off(u, z), dayOf = (u, z) => Math.floor(loc(u, z) / D);
const real = w => { const u = w - off(w); return w - off(u); };   // 화면에 적힌 시각 → 실제 시각
const ymd = d => new Date(d * D), wd = d => ((d + 4) % 7 + 7) % 7, mon = d => { const x = ymd(d); return x.getUTCFullYear() * 12 + x.getUTCMonth(); }, today = () => dayOf(Date.now());
const hm = u => new Date(loc(u)).toISOString().slice(11, 16), ap = (u, z) => { const x = new Date(loc(u, z)), h = x.getUTCHours(); return [h < 12 ? "오전" : "오후", (h % 12 || 12) + ":" + p2(x.getUTCMinutes())]; }, aps = (u, z) => ap(u, z).join(" ");
const dl = d => { const x = ymd(d); return `${x.getUTCMonth() + 1}월 ${x.getUTCDate()}일 ${W[wd(d)]}요일`; }, md = d => { const x = ymd(d); return `${x.getUTCMonth() + 1}. ${x.getUTCDate()}. (${W[wd(d)]})`; }, mdy = d => (ymd(d).getUTCFullYear() === ymd(today()).getUTCFullYear() ? "" : ymd(d).getUTCFullYear() + ". ") + md(d);
const span = m => { const y = Math.floor(m / 12), mo = m % 12, f = Date.UTC(y, mo, 1) / D, s = f - wd(f), n = Math.ceil((wd(f) + Date.UTC(y, mo + 1, 1) / D - f) / 7) * 7; return {y, mo, s, n}; };

/* ---------- 연결 ---------- */
let KEY = null, DEMO = false;
const MSG = {
  net: "연결하지 못했어요. 인터넷을 확인하고 다시 해 주세요.", busy: "지금은 응답이 늦어요. 잠시 뒤 다시 해 주세요.", fail: "연결 프로그램에서 문제가 생겼어요. 잠시 뒤 다시 해 주세요.",
  taskLogin: "할 일도 보려면 네이버웍스에 한 번 더 로그인해 주세요.", worksLogin: "네이버웍스에 로그인해야 TMCK 일정을 볼 수 있어요.", worksKey: "네이버웍스 연결값이 아직 들어 있지 않아요.", worksState: "로그인 확인 시간이 지났어요. 다시 로그인해 주세요.",
  conflict: "다른 곳에서 먼저 바뀐 일정이에요. 새로 불러왔으니 확인하고 다시 고쳐 주세요.", gone: "이미 지워진 일정이에요. 새로 불러왔어요.", perm: "이 캘린더는 고칠 권한이 없어요.", refused: "원래 캘린더가 저장을 받아 주지 않았어요. 내용을 확인해 주세요.", bad: "내용을 다시 확인해 주세요.",
  mailLogin: "메일 읽기를 아직 허용하지 않으셨어요.", mailPerm: "네이버웍스가 메일 읽기를 허락하지 않았어요. 앱 권한에 mail.read가 있는지 확인해 주세요.", mailBox: "받은메일함을 찾지 못했어요.", mailGone: "지워졌거나 찾을 수 없는 메일이에요.",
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
  if (r && r.err === "auth") { wipe(); gate("이 기기의 연결이 끊겨 있어요. 새 연결 번호로 다시 연결해 주세요."); }
  no(r && r.err || "fail");
}

/* ---------- 일정 보관 ---------- */
let C = {}, uid = 0;
const reset = () => { C = {}; V.forEach(v => C[v.k] = {m: {}, cals: [], warn: [], wp: {}, err: "", on: {}, t: {L: [], lists: [], at: 0, err: "", on: null}}); };
reset();
const first = e => e.all ? e.d : dayOf(e.s), last = e => e.all ? e.d2 : dayOf(Math.max(e.s, e.e - 1));
const got = (k, m) => C[k].m[m], evs = (k, m) => (got(k, m) || {ev: []}).ev;
// 나눠 부른 조각(A: 내 일정, B0·B1: 다른 사람 일정)을 하나로 모은다. 같은 회의가 여러 사람 캘린더에 있으면 하나만 남기고 누구 것인지 w에 적는다
const same = e => e.id + "|" + (e.all ? e.d : e.s);
function blend(g) {
  const M = new Map();
  for (const q of ["A", "B0", "B1"]) for (const e of (g.p[q] || []).slice().sort((a, b) => (a.x | 0) - (b.x | 0))) { const f = M.get(same(e)); if (f) { if (!f.w.includes(e.cal)) f.w.push(e.cal); if (e.mine) f.mine = 1; } else { e.w = [e.cal]; M.set(same(e), e); } }
  g.ev = [...M.values()];
}
const part = (m, d) => d < span(m).s + 30 ? "B0" : "B1";   // 그 날짜의 다른 사람 일정이 들어 있는 조각
// lite: 앞뒤 달을 미리 부를 때 내 일정만. fresh: 당겨서 새로고침
function load(k, m, {lite, fresh} = {}) {
  const c = C[k], v = V.find(x => x.k === k); if (c.on[m]) return c.on[m];
  const {s, n} = span(m), a = s - 1, z = s + n + 1; let bad = "";
  const get = async (q, f, t) => {
    try {
      const r = await api({a: "list", c: k, from: f * D, to: t * D, ...(v.two && {part: q === "A" ? 1 : 2}), ...(fresh && {fresh: 1})}); if (C[k] !== c) return;
      const g = c.m[m] || (c.m[m] = {ev: [], at: 0}); r.ev.forEach(e => e.u = ++uid); if (v.two) { g.p = g.p || {}; g.p[q] = r.ev; blend(g); } else g.ev = r.ev;
      c.cals = r.cals; c.wp[q] = r.warn; c.warn = [...new Set(Object.values(c.wp).flat())];
    } catch (e) { if (!/^works/.test(bad)) bad = e.message; }
    if (C[k] === c) { if (!bad) c.err = ""; if (!document.body.classList.contains("shut")) draw(); }
  };
  const done = () => { if (C[k] !== c) return; c.err = bad; const g = c.m[m]; if (g && !bad) { g.at = Date.now(); g.old = 0; g.lite = lite ? 1 : 0; } if (g) keep(); };
  const cut = Math.min(z, a + 31), B = [["B0", a, cut], ["B1", cut, z]].filter(x => x[2] > x[1]); if (part(m, S.sel) === "B1") B.reverse();
  // 내 일정과 고른 날짜가 든 조각을 먼저 함께 부르고, 나머지 날짜는 뒤에서 이어 부른다
  const pa = v.two ? c.a = get("A", a, z) : null, one = (!v.two ? get("", a, z) : lite ? pa : Promise.all([pa, get(...B[0])])).then(done);
  c.on[m] = one; status();
  c.bg = one.then(async () => { if (v.two && !lite && B[1] && !bad && C[k] === c) { await get(...B[1]); done(); } }).finally(() => { delete c.on[m]; if (C[k] === c && !document.body.classList.contains("shut")) { draw(); status(); } });
  return one;
}
// 할 일은 달과 상관없이 끝나지 않은 것을 모두 부른다. 방금 끝낸 것은 되돌릴 수 있게 10분 동안 줄을 그어 남겨 둔다
function loadT(k, old = 0) {
  const c = C[k], T = c.t; if (T.on) return T.on; if (T.at && !T.err && Date.now() - T.at <= old) return Promise.resolve();
  return T.on = (async () => {
    try {
      if (cal(k).two && !DEMO) await c.a;   // 네이버웍스는 한꺼번에 많이 부르지 못해서 내 일정 다음에 부른다
      const t0 = Date.now(), r = await api({a: "tasks", c: k}); if (C[k] !== c) return;
      const keepD = T.L.filter(x => x.done && t0 - x.done < 6e5 && !r.t.some(y => y.id === x.id)), wait = T.L.filter(x => x.wait || x.done && t0 - x.done < 6e4);
      T.L = r.t.map(x => wait.find(y => y.id === x.id) || {...x, u: ++uid}).concat(keepD); T.lists = r.lists; T.at = Date.now(); T.err = ""; keep();
    } catch (e) { T.err = e.message; }
  })().finally(() => { T.on = null; if (C[k] === c && !document.body.classList.contains("shut")) { draw(); drawT(); } });
}
// 지금 보는 달은 세 캘린더 모두, 앞뒤 달은 보고 있는 캘린더만 미리 부른다
async function refresh(old = 0) {
  const v = V[S.v].k, c = C[v], late = (k, m) => { const g = got(k, m); return !g || g.old || g.lite || Date.now() - g.at > old; }, M = [...new Set([S.m, mon(S.sel)])];
  await Promise.all(V.slice().sort((a, b) => (b.k === v) - (a.k === v)).flatMap(x => { const L = M.filter(m => late(x.k, m)).map(m => load(x.k, m)); return L.concat(loadT(x.k, old)); }));
  await c.bg; if (C[v] !== c || c.err) return;
  for (const m of [S.m + 1, S.m - 1]) { const g = got(v, m); if (!g || g.old || Date.now() - g.at > 3e5) await load(v, m, {lite: 1}); }
}
let kt; function keep() { if (DEMO) return; clearTimeout(kt); kt = setTimeout(async () => { if (!KEY) return; const o = {}; V.forEach(v => { const c = C[v.k], m = {}; [S.m, mon(today()), mon(today()) + 1].forEach(i => { const g = c.m[i]; if (g) m[i] = g.p ? {p: g.p, at: g.at, lite: g.lite} : {ev: g.ev, at: g.at}; }); o[v.k] = {m, cals: c.cals, t: {L: c.t.L.filter(x => !x.done), lists: c.t.lists, at: c.t.at}}; }); const k = KEY, b = await Vault.keep(k, o); if (KEY === k) ls.set("cache", b); }, 1500); }
async function warm() { const b = ls.get("cache"), o = b && await Vault.kept(KEY, b); if (o) V.forEach(v => { if (!o[v.k]) return; const c = C[v.k], t = o[v.k].t; c.cals = o[v.k].cals; if (t) { t.L.forEach(x => { x.u = ++uid; delete x.wait; }); Object.assign(c.t, t); } for (const i in o[v.k].m) { const g = o[v.k].m[i]; if (!g.p !== !v.two) continue; if (g.p) blend(g); g.ev.forEach(e => e.u = ++uid); c.m[i] = g; } }); }
function status() {
  const c = C[V[S.v].k], g = got(V[S.v].k, S.m); let t;
  if (DEMO) t = "예시 일정이에요"; else if (Object.keys(c.on).includes(String(S.m))) t = "불러오는 중"; else if (g && (c.err || g.old || Date.now() - g.at > 6e5)) t = g.at ? aps(g.at) + " 기준" : ""; else t = g ? "방금 불러옴" : "";
  $("st").textContent = t;
}

/* ---------- 그리기 ---------- */
const LK = '<svg class="lk" viewBox="0 0 16 16" aria-label="비공개"><path d="M8 1a4 4 0 0 0-4 4v2H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1h-1V5a4 4 0 0 0-4-4Zm-2 6V5a2 2 0 1 1 4 0v2Z"/></svg>';
const IC = {cal: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.500 3h13v11h-13zM1.500 6.500h13M6 6.500V14M10.300 6.500V14" stroke="currentColor" stroke-width="1.600" fill="none"/></svg>', grid: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 1.5h14M1 14.5h14" stroke="currentColor" stroke-width="1.6"/><path d="M2 4h6v5H2zM9.5 6H14v6H9.5z" fill="currentColor"/></svg>'};
const AR = d => `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="${d < 0 ? "M12.5 4 6.5 10l6 6" : "M7.5 4l6 6-6 6"}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ENV = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.500 6h17v12.500h-17zM4 6.500l8 6.500 8-6.500"/></svg>';
const name = e => (e.x ? LK : "") + esc(e.t);
const who = (e, k) => (e.w || [e.cal]).map(i => (C[k].cals.find(c => c.id === i) || {}).n).filter(Boolean);
const row = (e, k) => {
  const t = u => `<s>${ap(u).map(x => `<em>${x}</em>`).join("")}</s>`, far = first(e) !== last(e), sub = [far && md(first(e)) + " ~ " + md(last(e)), e.p].filter(Boolean).join(", "), W = k ? who(e, k) : [];
  return `<button class="e ${k ? "ot" : ""} ${e.x ? "pv" : ""}" type="button" data-e="${e.u}" id="e-${e.u}"><time>${e.all ? "<q>종일</q>" : t(e.s) + t(e.e)}</time><i></i><span>${name(e)}${W.length ? `<small class="wh">${esc(W.slice(0, 3).join(", ") + (W.length > 3 ? ` 외 ${W.length - 3}` : ""))}</small>` : ""}${sub ? `<small>${esc(sub)}</small>` : ""}</span></button>`;
};
// 보기는 두 가지: cal 달력(한 달), grid 시간표(하루). 앱을 열면 늘 달력부터
// 겹치는 일정은 묶음마다 칸을 나눠 나란히 놓기
function lanes(A) {
  const o = []; let g = [], end = -1, c = []; const shut = () => { g.forEach(x => x.n = c.length); g = []; c = []; };
  for (const e of A) {
    const a = Math.max(0, loc(e.s) / 6e4 - S.sel * 1440), z = Math.max(Math.min(1440, loc(e.e) / 6e4 - S.sel * 1440), a + 30);
    if (a >= end && g.length) shut(); let i = c.findIndex(x => x <= a); if (i < 0) i = c.length; c[i] = z; const x = {e, a, b: z, i}; g.push(x); o.push(x); end = g.length > 1 ? Math.max(end, z) : z;
  }
  shut(); return o;
}
// 할 일: 고른 날이 기한인 것을 보여 주고, 오늘에는 기한이 지난 것도 함께 보여 준다
const left = k => C[k].t.L.filter(x => x.mine && !x.done);
const dueOn = (k, d) => C[k].t.L.filter(x => x.mine && x.d !== null && (x.d === d || d === today() && x.d < d)).sort((a, b) => b.d - a.d);   // 오늘 것 먼저, 그다음 최근에 지난 것부터
const catOf = (x, k) => { const L = C[k].t.lists; return L.length > 1 ? (L.find(l => l.id === x.l) || {}).n : ""; };
const tick = (x, k, all, cat) => {
  const T = today(), sub = [cat && catOf(x, k), x.d !== null && (all || x.d < T) && (x.d < T ? "기한 지남 " : "") + mdy(x.d), x.by && "요청 " + x.by, x.to && x.to.length && "담당 " + x.to.slice(0, 3).join(", ") + (x.to.length > 3 ? ` 외 ${x.to.length - 3}` : "")].filter(Boolean).join(", ");
  return `<div class="tk ${x.done ? "dn" : ""} ${x.d !== null && x.d < T && !x.done ? "lt" : ""}">${x.mine ? `<button type="button" class="ox" data-tk="${x.u}" aria-pressed="${!!x.done}" aria-label="${esc(x.t)} ${x.done ? "되돌리기" : "완료하기"}"><i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.500 3.500L13 4.500" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i></button>` : ""}<button type="button" class="tx" data-te="${x.u}"><span>${esc(x.t)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</button></div>`;
};
function todo(v, few) {
  const c = C[v.k], T = c.t, n = left(v.k).length;
  if (T.err === "worksLogin" || T.err === "worksKey" || !T.at && (!T.err || T.err === "bad")) return "";
  if (T.err === "taskLogin") return `<div class="tb"><h4 class="sh">할 일</h4><p class="none tl">${MSG.taskLogin}<button type="button" data-fix="works">로그인</button></p></div>`;
  const L = dueOn(v.k, S.sel), A = few && L.length > few + 1 ? L.slice(0, few) : L, open = L.filter(x => !x.done).length;
  return `<div class="tb"><div class="th"><h4 class="sh">할 일${open ? ` <b>${open}</b>` : ""}</h4><button type="button" id="ta-${v.k}" data-tadd="1">추가</button><button type="button" id="tv-${v.k}" data-tall="1">모두 보기${n ? ` <b>${n}</b>` : ""}</button></div>${A.map(x => tick(x, v.k, 0, 1)).join("")}${L.length > A.length ? `<button type="button" class="more" data-tall="1">${L.length - A.length}개 더 보기</button>` : ""}${T.err && !T.at ? `<p class="none">할 일을 불러오지 못했어요.</p>` : ""}</div>`;
}
const HH = 60;
// 쉬는 날: 표는 holidays.js. 그 날짜에 쉬는 나라마다 {k 나라, s 짧은 이름, t 자세한 이름}. 두 나라가 같은 이름이면 달력 칸에는 한 번만 적는다
const holOn = (v, d) => (v.hol || ["kr"]).map(k => { const x = ((window.HOL || {})[k] || {d: {}}).d[iso(d)]; return x && {k, s: x[0], t: x[1] || x[0]}; }).filter(Boolean);
const holKey = v => (v.hol || []).length > 1 && window.HOL ? `<p class="hk">${v.hol.map(k => `<span class="h-${k}">${esc(HOL[k].n)} 쉬는 날</span>`).join("")}</p>` : "";
const holDay = v => { const L = holOn(v, S.sel), many = (v.hol || []).length > 1; if (!L.length) return ""; const one = L.length > 1 && L.every(h => h.t === L[0].t);
  return `<p class="hd">${(one ? [{...L[0], n: L.map(h => HOL[h.k].n).join("·")}] : L).map(h => `<span class="h-${h.k}">${many ? `${esc(h.n || HOL[h.k].n)} ` : ""}${esc(h.t)}</span>`).join("")}</p>`; };
// 날짜 하나를 읽어 주는 말. c 내 일정, o 다른 사람 일정
const sayD = (v, d, ho, c, o) => `${dl(d)}${ho.map(h => `, ${(v.hol || []).length > 1 ? HOL[h.k].n + " " : ""}쉬는 날 ${esc(h.t)}`).join("")}${got(v.k, S.m) ? (v.two ? `, 내 일정 ${c}개, 다른 사람 일정 ${o}개` : `, 일정 ${c}개`) : ""}`;
function tally(v, s, n) {
  const cnt = {}, oth = {};
  evs(v.k, S.m).forEach(e => { const cn = v.two && !e.mine ? oth : cnt; for (let d = Math.max(s, first(e)); d <= Math.min(s + n - 1, last(e)); d++) cn[d] = (cn[d] || 0) + 1; }); return {cnt, oth};
}
const PLUS = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
const mh = (v, x) => { const {y, mo} = span(S.m); return `<div class="mh"><h2><b>${mo + 1}월</b> <small>${y}년</small></h2><button type="button" class="now" id="now-${v.k}" data-m="0">오늘</button>${x}</div>`; };
const mNav = v => `<button type="button" class="wd" id="pv-${v.k}" data-m="-1" aria-label="이전 달">${AR(-1)}</button><button type="button" class="wd" id="nx-${v.k}" data-m="1" aria-label="다음 달">${AR(1)}</button>`;
// 시간표 옆의 작은 달력. 휴대폰에서는 고른 날이 있는 한 주(wk)만 남기고 화살표도 한 주씩 넘긴다
function month(v) {
  const {s, n} = span(S.m), T = today(), {cnt, oth} = tally(v, s, n), at = S.sel >= s && S.sel < s + n ? S.sel : s + 7, w = at - wd(at);
  let g = [...W].map(x => `<b>${x}</b>`).join("");
  for (let d = s; d < s + n; d++) { const c = cnt[d] || 0, o = oth[d] || 0, ho = holOn(v, d); g += `<button type="button" id="d-${v.k}-${d}" data-d="${d}" class="${d >= w && d < w + 7 ? "wk" : ""} ${mon(d) !== S.m ? "o" : ""} ${d === T ? "t" : ""} ${ho.length ? "h h-" + ho[0].k : ""}" aria-pressed="${d === S.sel}" aria-label="${sayD(v, d, ho, c, o)}"><em>${ymd(d).getUTCDate()}</em><i>${c ? "<s></s>".repeat(Math.min(c, 3)) : o ? '<s class="f"></s>' : ""}</i>${ho.filter((h, i) => !i || h.s !== ho[0].s).map(h => `<span class="hn h-${h.k}">${esc(h.s)}</span>`).join("")}</button>`; }
  return mh(v, `<button type="button" class="nr" id="pw-${v.k}" data-w="-7" aria-label="이전 주">${AR(-1)}</button><button type="button" class="nr" id="nw-${v.k}" data-w="7" aria-label="다음 주">${AR(1)}</button>${mNav(v)}`) + `<div class="g">${g}</div>${holKey(v)}`;
}

/* ---------- 달력: 날짜 칸에 일정 제목을 적은 한 달 ---------- */
const WIDE = matchMedia("(min-width:640px) and (min-height:520px)"), RH = {};   // RH: 화면 높이에 맞춘 한 주의 높이
const CHK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.500 3.500L13 4.500" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const wide = (t, fs) => [...t].reduce((n, c) => n + (c > "\u2e80" ? .87 : c === "\u200b" ? 0 : /[\s.,:;!'()[\]|il]/.test(c) ? .3 : .58), 0) * fs - .04 * fs * t.length;   // 글자 폭 어림
// 칸 폭 w에서 몇 줄이 되는지. 낱말이 칸보다 길면 낱말 가운데서 끊는다(cut)
const lines = (t, fs, w) => { let n = 1, x = 0; const P = t.split(/[ \u200b]/).map(p => wide(p, fs)); if (P.some(p => p > w)) return {n: Math.ceil(wide(t, fs) / w + .1), cut: 1}; for (const p of P) { if (x && x + .26 * fs + p > w) { n++; x = p; } else x += (x ? .26 * fs : 0) + p; } return {n}; };
// 한 주에 적을 것. 쉬는 날, 여러 날 이어지는 일정, 종일, 시간 순, 할 일 차례
function weekOf(v, a, cw) {
  const L = [], fs = WIDE.matches ? 13 : 11, pad = WIDE.matches ? 16 : 8, line = (t, w) => lines(t, fs, Math.max(20, cw - w));
  const need = (t, w, one) => { const q = line(t, w); return {need: one ? 1 : Math.min(3, q.n), cut: q.cut}; };
  for (let i = 0; i < 7; i++) { const ho = holOn(v, a + i); ho.filter((h, j) => !j || h.s !== ho[0].s).forEach(h => L.push({a: i, b: i, c: "ho h-" + h.k, t: h.s, need: /[ \u200b]/.test(h.s) ? Math.min(2, line(h.s, 3).n) : 1, o: 0})); }
  evs(v.k, S.m).filter(e => (!v.two || e.mine) && first(e) <= a + 6 && last(e) >= a).forEach(e => {
    const f = first(e), l = last(e), many = l > f, x = Math.max(f, a), z = Math.min(l, a + 6);
    L.push({a: x - a, b: z - a, c: `${many ? "mx" : ""} ${e.x ? "pv" : ""} ${x > f ? "cl" : ""} ${z < l ? "cr" : ""}`, t: e.t, ...need(e.t, pad, many), o: many ? 1 : e.all ? 2 : 3, k: many ? f * 1e3 - l : e.s || 0});
  });
  C[v.k].t.L.filter(x => x.mine && x.d !== null && x.d >= a && x.d <= a + 6).forEach(x => L.push({a: x.d - a, b: x.d - a, c: "tc " + (x.done ? "dn" : ""), t: x.t, i: CHK, ...need(x.t, pad + fs / 2), o: 4, k: x.done ? 1 : 0}));
  return L.sort((p, q) => p.o - q.o || (p.k || 0) - (q.k || 0));
}
// 겹치지 않게 줄을 정하고, n줄을 넘는 것은 감춘다. 감춘 날은 마지막 줄을 "+몇 개" 자리로 비운다
function pack(L, n) {
  const at = Array.from({length: 7}, () => []);
  for (const x of L) { let r = 0; const ok = () => { for (let d = x.a; d <= x.b; d++) for (let i = 0; i < x.h; i++) if (at[d][r + i]) return false; return true; }; while (!ok()) r++; x.r = r; for (let d = x.a; d <= x.b; d++) for (let i = 0; i < x.h; i++) at[d][r + i] = 1; x.off = r + x.h > n; }
  const more = Array(7).fill(0); for (let go = true; go;) { go = false; more.fill(0); for (const x of L) if (x.off) for (let d = x.a; d <= x.b; d++) more[d]++; for (const x of L) if (!x.off && x.r + x.h === n) for (let d = x.a; d <= x.b; d++) if (more[d]) { x.off = true; go = true; break; } }
  return more;
}
function full(v, rh, cw) {
  const {s, n} = span(S.m), T = today(), {cnt, oth} = tally(v, s, n), room = rh - (WIDE.matches ? 30 : 26), rows = Math.max(2, Math.floor(room / (WIDE.matches ? 19 : 16))), u = Math.min(WIDE.matches ? 25 : 19, room / rows).toFixed(2); let g = "";
  for (let a = s; a < s + n; a += 7) {
    const L = weekOf(v, a, cw); L.forEach(x => x.h = 1); let more; const shown = () => L.map(x => x.off ? 1 : 0).join("");
    // 자리가 남는 날은 제목을 두세 줄로 늘려 끝까지 읽히게 한다
    for (const h of [2, 3]) for (const x of L) if (x.need >= h && x.h === h - 1) { const was = (pack(L, rows), shown()); x.h = h; pack(L, rows); if (shown() !== was) x.h = h - 1; }
    more = pack(L, rows); let c = "";
    for (let d = a; d < a + 7; d++) { const ho = holOn(v, d), k = C[v.k].t.L.filter(x => x.mine && !x.done && x.d === d).length; c += `<button type="button" id="d-${v.k}-${d}" data-d="${d}" class="${mon(d) !== S.m ? "o" : ""} ${d === T ? "t" : ""} ${ho.length ? "h-" + ho[0].k : ""}" aria-pressed="${d === S.sel}" aria-label="${sayD(v, d, ho, cnt[d] || 0, oth[d] || 0)}${k ? `, 할 일 ${k}개` : ""}"><em>${ymd(d).getUTCDate()}</em></button>`; }
    const box = (x, r, h) => `style="--l:${x.a};--n:${x.b - x.a + 1};--r:${r};--h:${h}"`;
    g += `<div class="wr">${c}${L.filter(x => !x.off).map(x => `<span class="c ${x.c} ${x.a === x.b && mon(a + x.a) !== S.m ? "od" : ""} ${x.h > 1 ? "ml2" : ""} ${x.cut ? "ct" : ""}" ${box(x, x.r, x.h)} aria-hidden="true">${x.i ? x.i + "\u2060" : ""}${esc(x.t)}</span>`).join("")}${more.map((k, i) => k ? `<span class="c mr1" ${box({a: i, b: i}, rows - 1, 1)} aria-hidden="true">+${k}</span>` : "").join("")}</div>`;
  }
  return mh(v, mNav(v) + `<button type="button" class="pl" id="ad2-${v.k}" data-add="1" aria-label="일정 추가">${PLUS}</button>`) + `<div class="wn" aria-hidden="true">${[...W].map(x => `<b>${x}</b>`).join("")}</div><div class="cg" style="--rh:${rh}px;--u:${u}px">${g}</div>${holKey(v)}`;
}
// 한 달이 화면에 꼭 차게 한 주의 높이를 맞춘다. 화면이 너무 낮으면 한 주를 78px로 두고 위아래로 움직여 본다
const high = (room, wks) => Math.max(78, Math.min(200, Math.floor(room / wks)));
function fit(v, p) {
  const m = p.children[1], wks = span(S.m).n / 7, cw = ((p.clientWidth || 384) - (WIDE.matches ? 56 : 32)) / 7, key = () => wks + "|" + p.clientHeight + "|" + p.children[0].offsetHeight; let rh = RH[key()] || 92;
  m.innerHTML = full(v, rh, cw); if (!p.clientHeight) return; RH.cw = cw;
  const top = m.getBoundingClientRect().top - p.getBoundingClientRect().top + p.scrollTop, rest = m.offsetHeight - wks * rh, want = high(RH.room = p.clientHeight - top - rest - parseFloat(getComputedStyle(p).paddingBottom), wks);
  if (want !== rh) m.innerHTML = full(v, want, cw); RH[key()] = want;
}
function day(v) {
  const m = mon(S.sel), x = ymd(S.sel), all = evs(v.k, m).filter(e => first(e) <= S.sel && last(e) >= S.sel).sort((a, b) => (b.all | 0) - (a.all | 0) || (a.s || 0) - (b.s || 0)), A = v.two ? all.filter(e => e.mine) : all;
  const head = `<div class="dh"><b>${x.getUTCDate()}</b><h3>${W[wd(S.sel)]}요일<small>${x.getUTCFullYear()}년 ${x.getUTCMonth() + 1}월</small></h3></div>${holDay(v)}`;
  const g = got(v.k, m), O = all.filter(e => !A.includes(e)), wait = g && g.p && !g.p[part(m, S.sel)], open = !S.shutO;
  // 다른 사람 일정은 아래쪽에 목록으로 둔다
  const others = !v.two || !g ? "" : wait ? (C[v.k].err ? "" : `<p class="none ow">다른 사람 일정을 불러오는 중이에요.</p>`) : O.length ? `<button type="button" class="sh oh" id="oh-${v.k}" data-oth="1" aria-expanded="${open}">다른 사람 일정 <b>${O.length}</b><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="${open ? "M4 12.5 10 6.500l6 6" : "M4 7.500l6 6 6-6"}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${open ? O.map(e => row(e, v.k)).join("") : ""}` : "";
  const none = g ? v.two ? "이날은 내 일정이 없어요." : "이날은 일정이 없어요." : C[v.k].err ? "아직 일정을 불러오지 못했어요." : "일정을 불러오는 중이에요.";
  if (!A.length) return `<div class="dt">${head}</div><p class="none">${none}</p>${todo(v, 5)}${others}`;
  const F = A.filter(e => e.all), P = lanes(A.filter(e => !e.all)), many = F.length > 3, sh = many && !S.ad ? F.slice(0, 2) : F;
  const h0 = S.full ? 0 : Math.min(7, ...P.map(q => Math.floor(q.a / 60))), y = q => (q / 60 - h0) * HH; let u = "";
  for (let h = h0; h <= 24; h++) u += `<u style="top:${(h - h0) * HH}px"><span>${h === h0 && h < 12 ? "오전<br>" : h === 12 || h === 18 ? "오후<br>" : ""}${h === 24 ? "자정" : (h % 12 || 12) + "시"}</span></u>`;
  const nw = S.sel === today() ? loc(Date.now()) / 6e4 - S.sel * 1440 : -1;
  return `<div class="dt">${head}${F.length ? `<div class="ad">${sh.map(e => `<button type="button" class="${e.x ? "pv" : ""}" data-e="${e.u}" id="e-${e.u}">${name(e)}</button>`).join("")}${many ? `<button type="button" class="more" id="ad-${v.k}" data-ad="1">${S.ad ? "종일 일정 접기" : `종일 일정 ${F.length - 2}개 더 보기`}</button>` : ""}</div>` : ""}</div>${todo(v, 3)}
 ${h0 || S.full ? `<button type="button" class="early" id="ea-${v.k}" data-full="1">${S.full ? "새벽 시간 접기" : "새벽 시간 펼치기"}</button>` : ""}<div class="tg" style="height:${(24 - h0) * HH + 20}px">${u}<div class="bs">${P.map(q => { const h = (q.b - q.a) / 60 * HH; return `<button type="button" class="b ${q.e.x ? "pv" : ""}" data-e="${q.e.u}" id="e-${q.e.u}" style="top:${y(q.a)}px;height:${h}px;left:${q.i / q.n * 100}%;width:${100 / q.n}%" aria-label="${esc(q.e.t)}, ${aps(q.e.s)}부터 ${aps(q.e.e)}까지"><span>${name(q.e)}</span>${h >= 50 && q.e.p ? `<small>${esc(q.e.p)}</small>` : ""}</button>`; }).join("")}</div>${nw >= h0 * 60 ? `<div class="nw" style="top:${y(nw)}px"></div>` : ""}</div>${others}`;
}
function notice(v) {
  const c = C[v.k]; let t = "", b = "다시", f = "retry";
  if (c.err) { t = say({message: c.err}); if (c.err === "worksLogin" || c.err === "worksState") { b = "로그인"; f = "works"; } }
  else if (c.warn.length) t = c.warn.join(", ") + " 캘린더는 읽지 못했어요.";
  const T = C[v.k].t, n = left(v.k).length;
  return (t ? `<div class="bn" role="alert"><span>${esc(t)}</span><button type="button" data-fix="${f}">${b}</button></div>` : "") + `<div class="bar"><div class="seg" role="group" aria-label="보기 방식">${[["cal", "달력"], ["grid", "시간표"]].map(([k, n]) => `<button type="button" id="mo-${k}-${v.k}" data-mode="${k}" aria-pressed="${S.mode === k}">${IC[k]}${n}</button>`).join("")}</div>${v.two ? `<button type="button" class="ml" id="ml-${v.k}" data-mail="1">${ENV}<span>메일 요약</span></button>` : ""}${T.at ? `<button type="button" class="ml" id="tt-${v.k}" data-tall="1"><span>할 일</span>${n ? ` <b>${n}</b>` : ""}</button>` : ""}</div>`;
}
$("nav").innerHTML = V.map((v, i) => `<button type="button" role="tab" id="tab-${v.k}" data-v="${i}" aria-controls="p-${v.k}">${v.n}</button>`).join("");
$("sw").innerHTML = V.map(v => `<section class="p" role="tabpanel" id="p-${v.k}" aria-labelledby="tab-${v.k}"><div class="nb"></div><div class="m"></div><div class="a"></div></section>`).join("");
V.forEach(v => PV.forEach((x, i) => { $("p-" + v.k).style.setProperty(x, v.p[i]); $("tab-" + v.k).style.setProperty(x, v.p[i]); }));
function draw() {
  const f = document.activeElement && document.activeElement.id;
  V.forEach(v => { const p = $("p-" + v.k); p.dataset.mode = S.mode; p.children[0].innerHTML = notice(v); if (S.mode === "cal") { p.children[2].innerHTML = ""; fit(v, p); } else { p.children[1].innerHTML = month(v); p.children[2].innerHTML = day(v); } }); document.body.dataset.mode = S.mode;
  $("tz").textContent = Z[S.tz].n + " 시간"; $("tz").setAttribute("aria-label", `지금 ${Z[S.tz].n} 시간으로 보는 중, 눌러서 바꾸기`);
  if (f && $(f) && f !== document.activeElement.id) $(f).focus({preventScroll: true});
}
function mark() {
  const v = V[S.v], root = document.documentElement.style; PV.forEach((x, i) => root.setProperty(x, v.p[i])); document.querySelector("meta[name=theme-color]").content = v.p[3];
  V.forEach((x, i) => { $("tab-" + x.k).setAttribute("aria-selected", i === S.v); $("p-" + x.k).inert = $("p-" + x.k).hidden = i !== S.v; });
  const n = $("nav"), b = $("tab-" + v.k); n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; status();
}
const calm = matchMedia("(prefers-reduced-motion:reduce)");
// 캘린더는 위의 이름을 눌러서만 바꾼다. 보고 있던 달과 날짜는 그대로 둔다
function go(i) { S.v = Math.max(0, Math.min(V.length - 1, i)); ls.set("v", S.v); mark(); draw(); }
new ResizeObserver(() => { if (S.mode === "cal" && !document.body.classList.contains("shut")) draw(); }).observe($("sw"));
$("nav").onclick = e => { const b = e.target.closest("[data-v]"); if (b) { go(+b.dataset.v); refresh(6e5); } };
document.addEventListener("keydown", e => { if (document.body.classList.contains("shut") || document.querySelector("dialog[open]") || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); move(S.mode === "cal" ? "m" : "d", e.key === "ArrowRight" ? 1 : -1); });
const pick = d => { S.sel = d; S.m = mon(d); };
// 넘기는 단위: m 한 달, w 한 주, d 하루
const step = (k, n) => { if (k === "m") S.m += n; else pick(S.sel + n * (k === "w" ? 7 : 1)); };
const move = (k, n) => { step(k, n); draw(); status(); refresh(6e5); };
const near = () => { if (mon(S.sel) !== S.m) pick(mon(today()) === S.m ? today() : span(S.m).s + wd(Date.UTC(span(S.m).y, span(S.m).mo, 1) / D)); };   // 보고 있는 달 안의 날짜를 고른다
// 달력에서 시간표로 들어가면 휴대폰의 뒤로 가기로 달력에 돌아온다
let going = 0;   // 달력 단추로 돌아와서 앱이 스스로 뒤로 가는 중
function mode(k) {
  if (k === S.mode) return; if (k === "grid") near(); S.mode = k; draw(); for (const a of document.querySelectorAll(".a,.p")) a.scrollTop = 0;
  const st = history.state && history.state.day; if (going) return; if (k === "grid") { if (!st) history.pushState({day: 1}, ""); } else if (st) { going = 1; history.back(); }
}
if (history.state && history.state.day) history.replaceState(null, "");
addEventListener("popstate", () => { if (going) { going = 0; if (S.mode === "grid") history.pushState({day: 1}, ""); return; } if (S.mode === "grid" && !(history.state && history.state.day)) mode("cal"); });
$("tz").onclick = () => { const t = S.sel === today(); S.tz = S.tz === "kst" ? "van" : "kst"; ls.set("tz", S.tz); if (t) pick(today()); draw(); refresh(6e5); };
$("sw").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const q = b.dataset;
  if (q.mail) openM(); else if (q.tk) finishT(+q.tk); else if (q.te) viewT(+q.te); else if (q.tall) openT(); else if (q.tadd) formT();
  else if (q.d && S.mode === "cal") { pick(+q.d); mode("grid"); refresh(6e5); }
  else if (q.add) { near(); form(); }
  else if (q.w) move("w", Math.sign(q.w));
  else if (q.d) { pick(+q.d); draw(); for (const a of document.querySelectorAll(".a")) a.scrollTop = 0; refresh(6e5); }
  else if (q.mode) { mode(q.mode); refresh(6e5); }
  else if (q.ad) { S.ad = S.ad ? 0 : 1; draw(); }
  else if (q.oth) { S.shutO = S.shutO ? 0 : 1; ls.set("shutO", S.shutO); draw(); }
  else if (q.full) { S.full = S.full ? 0 : 1; draw(); }
  else if (q.m) { if (+q.m) S.m += +q.m; else pick(today()); draw(); status(); refresh(+q.m ? 6e5 : 6e4); }
  else if (q.fix === "works") works(b);
  else if (q.fix) again();
  else if (q.e) view(+q.e);
};

/* ---------- 당겨서 새로고침 ---------- */
// 보고 있는 캘린더를 먼저 새로 부르고, 나머지 캘린더는 이어서 부른다
async function again() { const k = V[S.v].k, c = C[k]; await c.bg; const L = [...new Set([S.m, mon(S.sel)])].map(m => load(k, m, {fresh: 1})); await Promise.all(L.concat(loadT(k, -1))); refresh(3e4); return c.err; }
const PL = $("pull"), P = {on: 0, x: 0, y: 0, d: 0, busy: 0}, FULL = 60;
const topmost = t => { for (let n = t; n && n !== $("sw"); n = n.parentElement) if (n.scrollTop > 0) return false; return true; };
const hang = (d, slide) => { P.d = d; PL.className = slide ? "slide" : ""; PL.style.transform = `translate(-50%,${d}px)`; PL.style.opacity = Math.min(1, d / 30); PL.firstElementChild.style.transform = `rotate(${d * 4}deg)`; };
$("sw").addEventListener("touchstart", e => { const t = e.touches[0]; P.on = e.touches.length === 1 && !P.busy && topmost(e.target) ? 1 : 0; P.x = t.clientX; P.y = t.clientY; }, {passive: true});
$("sw").addEventListener("touchmove", e => {
  if (!P.on) return; const t = e.touches[0], x = t.clientX - P.x, y = t.clientY - P.y;
  if (P.on === 1) { if (y < -4 || Math.abs(x) > 10 && Math.abs(x) > y) { P.on = 0; return; } if (y < 10) return; P.on = 2; }
  if (e.cancelable) e.preventDefault(); hang(Math.max(0, Math.min(84, (y - 10) * .5)));
}, {passive: false});
const letgo = async e => {
  if (P.on !== 2) { P.on = 0; return; } P.on = 0; if (e.type === "touchcancel" || P.d < FULL) return hang(0, 1);
  P.busy = 1; hang(FULL, 1); PL.classList.add("spin"); const bad = await again(); P.busy = 0; hang(0, 1); if (!bad) toast("새로 불러왔어요.");
};
$("sw").addEventListener("touchend", letgo); $("sw").addEventListener("touchcancel", letgo);

/* ---------- 좌우로 밀기: 달력은 달, 시간표는 날 ---------- */
// 손가락을 따라 옆 달(날)이 이어져 나온다. 시간표 위의 작은 달력을 밀면 그 화살표와 같은 단위(휴대폰 한 주, 넓은 화면 한 달)로 넘어간다
const HX = {on: 0, x: 0, y: 0, dx: 0, t: 0, k: "", el: null, p: null, g: {}, end: 0, off: null};
function beside(n) {   // 옆에 이어 붙일 달(날). 넓은 화면의 시간표는 옆에 작은 달력이 있어 붙이지 않는다
  const {p, el, k} = HX; if (HX.g[n] || WIDE.matches && S.mode !== "cal") return; const v = V[S.v], o = [S.m, S.sel]; step(k, n);
  const h = S.mode === "cal" ? full(v, high(RH.room || 0, span(S.m).n / 7), RH.cw || 48) : el === p.children[1] ? month(v) : day(v); [S.m, S.sel] = o;
  const g = document.createElement("div"); g.className = el.className + " gh"; g.setAttribute("aria-hidden", "true"); g.innerHTML = h.replace(/ id="[^"]*"/g, ""); g.style.cssText = `left:${el.offsetLeft + n * p.clientWidth}px;top:${el.offsetTop}px;width:${el.offsetWidth}px`; p.append(g); HX.g[n] = g;
}
const drag = (x, slow) => [HX.el, HX.g[1], HX.g[-1]].forEach(e => { if (e) { e.style.transition = slow ? "transform .2s ease-out,opacity .2s" : "none"; const one = WIDE.matches && S.mode !== "cal", to = one ? Math.sign(x) * Math.min(18, Math.abs(x) * .15) : x; e.style.transform = x ? `translateX(${to}px)` : ""; if (one) e.style.opacity = x ? 1 - Math.min(.7, Math.abs(x) / 220) : ""; } });
// 손을 떼면 새 달(날)을 바로 그려 두고 움직임만 이어 간다. 그래서 움직이는 중에 눌러도 새 달이 눌린다
function settle(n) {   // n: 1 다음, -1 이전, 0 제자리
  const {k, el, p, dx} = HX, one = WIDE.matches && S.mode !== "cal", far = n * (one ? 180 : p.clientWidth); HX.on = 0;
  if (n) {
    const old = one ? null : el.cloneNode(true), box = [el.offsetLeft, el.offsetTop, el.offsetWidth]; drag(0); tidy(); move(k, n);
    if (calm.matches) return;
    if (old) { old.className += " gh"; old.setAttribute("aria-hidden", "true"); [old, ...old.querySelectorAll("[id]")].forEach(x => x.removeAttribute("id")); old.style.cssText = `left:${box[0] - far}px;top:${box[1]}px;width:${box[2]}px`; p.append(old); HX.g[-n] = old; }
    drag(one ? far : far + dx); void el.offsetWidth;
  }
  drag(0, 1); HX.end = setTimeout(tidy, calm.matches ? 0 : 220);
}
function tidy() { clearTimeout(HX.end); HX.end = 0; if (HX.el) HX.el.style.transition = HX.el.style.transform = HX.el.style.opacity = ""; Object.values(HX.g).forEach(x => x.remove()); HX.g = {}; }
// 미는 동안 화면이 새로 그려져 처음 닿은 자리가 바뀌어도 끊기지 않게, 처음 닿은 것에서 움직임을 듣는다
$("sw").addEventListener("touchstart", e => {
  const t = e.touches[0], el = e.target, m = el.closest && el.closest(".m"); if (e.touches.length > 1) { if (HX.on === 2) settle(0); HX.on = 0; return; }
  tidy(); const p = $("p-" + V[S.v].k); HX.on = P.busy ? 0 : 1; if (!HX.on) return;
  Object.assign(HX, {x: t.clientX, y: t.clientY, dx: 0, t: Date.now(), p, k: S.mode === "cal" ? "m" : m ? WIDE.matches ? "m" : "w" : "d", el: S.mode === "cal" || m ? p.children[1] : p.children[2]});
  const off = () => { el.removeEventListener("touchmove", slide); ["touchend", "touchcancel"].forEach(x => el.removeEventListener(x, up)); }, up = e => { off(); lift(e.type === "touchcancel"); };
  if (HX.off) HX.off(); HX.off = off; el.addEventListener("touchmove", slide, {passive: false}); ["touchend", "touchcancel"].forEach(x => el.addEventListener(x, up));
}, {passive: true});
function slide(e) {
  if (!HX.on) return; const t = e.touches[0], x = t.clientX - HX.x, y = t.clientY - HX.y;
  if (HX.on === 1) { if (P.on === 2 || Math.abs(y) > 10 && Math.abs(y) >= Math.abs(x)) { HX.on = 0; return; } if (Math.abs(x) < 12 || Math.abs(x) < Math.abs(y) * 1.2) return; HX.on = 2; P.on = 0; HX.x += Math.sign(x) * 12; }
  if (e.cancelable) e.preventDefault(); HX.dx = t.clientX - HX.x; if (HX.dx) beside(HX.dx < 0 ? 1 : -1); drag(HX.dx);
}
function lift(cut) { if (HX.on !== 2) { HX.on = 0; return; } const d = HX.dx, far = Math.abs(d), fast = far > 24 && far / Math.max(1, Date.now() - HX.t) > .35; settle(cut || !(fast || far > Math.min(110, HX.p.clientWidth * .24)) ? 0 : d < 0 ? 1 : -1); }

/* ---------- 일정 보기, 더하기, 고치기 ---------- */
const WHY = {fresh: "방금 저장한 일정이에요. 몇 초 뒤에 다시 고칠 수 있어요.", other: "다른 사람의 캘린더에 있는 일정이라 여기서는 고칠 수 없어요.", private: "비공개라서 제목이 보이지 않아요.", invite: "다른 분이 만든 일정이라 원래 캘린더에서만 고칠 수 있어요.", repeat: "반복 일정이에요. 고치거나 지우는 건 네이버웍스에서 해 주세요.", file: "첨부 파일이 있는 일정이라 네이버웍스에서 고쳐 주세요.", read: "보기만 할 수 있는 캘린더예요.", special: "구글이 자동으로 넣은 일정이라 여기서는 고칠 수 없어요."};
let cur = null, ed = null, sure = 0, nid = "", gap = H, tm;
const cal = k => V.find(v => v.k === k), find = u => { for (const v of V) for (const i in C[v.k].m) { const e = C[v.k].m[i].ev.find(x => x.u === u); if (e) return {e, k: v.k}; } };
const toast = t => { $("toast").textContent = t; $("toast").hidden = false; clearTimeout(tm); tm = setTimeout(() => $("toast").hidden = true, 5000); };
function view(u) {
  $("dvw").hidden = true; cur = find(u); if (!cur) return; const {e, k} = cur, v = cal(k), N = who(e, k); sure = 0;
  $("dvc").textContent = v.n; $("dvt").textContent = e.x ? "비공개 일정" : e.t; $("del").hidden = $("edit").hidden = !!e.ro; $("del").textContent = "삭제"; $("del").className = ""; $("del").disabled = $("edit").disabled = false;
  const r = []; if (e.all) r.push(["날짜", dl(e.d) + (e.d2 > e.d ? `부터 ${dl(e.d2)}까지` : "") + ", 하루 종일"]);
  else for (const z of S.tz === "kst" ? ["kst", "van"] : ["van", "kst"]) { const a = dayOf(e.s, z), b = dayOf(Math.max(e.s, e.e - 1), z); r.push([Z[z].n, `${dl(a)} ${aps(e.s, z)} ~ ${b > a ? dl(b) + " " : ""}${aps(e.e, z)}`]); }
  if (e.p) r.push(["장소", e.p]); if (e.n) r.push(["참석자", e.n + "명"]); if (e.r) r.push(["반복", "되풀이되는 일정"]); if (e.m) r.push(["메모", e.m]); r.push(["원래 캘린더", [v.src, ...N].join(", ")]);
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
  let r; try { r = await api({a: "save", c: k, f, ...(e ? {id: e.id, cal: e.cal, rev: e.rev} : {cal: $("f-cal").value, nid})}); }
  catch (q) { busy(false); bad(say(q)); if (/conflict|gone/.test(q.message)) { stale(k); refresh(); if (ed) { $("df").close(); toast(say(q)); } } return; }
  $("df").close(); pick(all ? f.d : dayOf(f.s)); toast(DEMO ? "예시 화면에만 저장했어요." : cal(k).n + " 캘린더에 저장했어요."); stale(k); instant(k, {...(e || {m: "", ro: ""}), ...f, ...(all ? {s: undefined, e: undefined} : {all: undefined, d: undefined, d2: undefined}), id: r.e.id, cal: r.e.cal, ro: DEMO ? "" : "fresh", u: ++uid, ...(cal(k).two && (e ? e.mine : (C[k].cals.find(x => x.id === r.e.cal) || {df: 1}).df) && {mine: 1})}, e); draw(); refresh(6e5);
};
// 저장한 일정은 다시 불러오기를 기다리지 않고 바로 보여 준다. 진짜 내용은 몇 초 뒤 새로 불러온 것으로 바뀐다
const drop = (k, e) => { for (const i in C[k].m) { const g = C[k].m[i], cut = L => L.filter(x => !(x.id === e.id && x.cal === e.cal)); if (g.p) { for (const q in g.p) g.p[q] = cut(g.p[q]); blend(g); } else g.ev = cut(g.ev); } };
function instant(k, n, e) { if (e) drop(k, e); for (const i in C[k].m) { const g = C[k].m[i], {s, n: len} = span(+i); if (last(n) < s - 1 || first(n) > s + len) continue; if (g.p) { const q = n.mine ? "A" : part(+i, first(n)); (g.p[q] = g.p[q] || []).push({...n}); blend(g); } else g.ev.push({...n}); } }
// 고친 뒤에는 그 캘린더의 불러온 내용을 낡은 것으로 표시해 다시 부른다
const stale = k => { for (const i in C[k].m) C[k].m[i].old = 1; };
$("close").onclick = () => $("dv").close(); $("cancel").onclick = () => $("df").close(); $("add").onclick = () => form();
$("dv").addEventListener("click", e => { if (e.target === $("dv")) $("dv").close(); });
$("edit").onclick = () => { $("dv").close(); form(cur); };
$("del").onclick = async () => {
  const {e, k} = cur; if (!sure) { sure = 1; $("del").textContent = "정말 지우기"; $("del").className = "bad"; $("dvn").textContent = [e.r ? "이 날짜의 일정만 지워요." : cal(k).n + " 캘린더에서도 지워져요.", e.n && `참석자 ${e.n}명에게 알림은 가지 않아요.`].filter(Boolean).join(" "); return; }
  $("del").disabled = $("edit").disabled = true; $("del").textContent = "지우는 중";
  try { await api({a: "del", c: k, id: e.id, cal: e.cal, rev: e.rev}); } catch (q) { $("dv").close(); toast(say(q)); stale(k); refresh(); return; }
  $("dv").close(); drop(k, e); stale(k); draw(); toast(DEMO ? "예시 화면에서만 지웠어요." : "일정을 지웠어요."); refresh(6e5);
};

/* ---------- 할 일 보기, 끝내기, 적기 ---------- */
let tk = "", tg = 0, te = null, tid = "", tsure = 0;
const TERR = {conflict: "다른 곳에서 먼저 바뀐 할 일이에요. 새로 불러왔으니 확인해 주세요.", gone: "이미 지워진 할 일이에요. 새로 불러왔어요.", perm: "이 할 일은 원래 앱에서만 고칠 수 있어요.", refused: "저장을 받아 주지 않았어요. 내용을 확인해 주세요."};
const sayT = e => TERR[e && e.message] || say(e);
const findT = u => { for (const v of V) { const x = C[v.k].t.L.find(x => x.u === u); if (x) return {x, k: v.k}; } };
const noteT = t => { if ($("dk").open) { $("dke").textContent = t; } else toast(t); };
const by = k => { const m = (ls.get("by") || {})[k]; return m ? m === "c" : !!cal(k).two; };
function openT() { tk = V[S.v].k; tg = 0; $("dke").textContent = ""; drawT(); $("dk").showModal(); loadT(tk, 3e4); }
function drawT() {
  if (!tk) return; const v = cal(tk), T = C[tk].t, now = today(), G = T.L.filter(x => !x.mine), L = (tg ? G : T.L.filter(x => x.mine)).slice().sort((a, b) => (a.d === null ? 1e6 : a.d) - (b.d === null ? 1e6 : b.d));
  $("dkc").textContent = v.n;
  $("dkg").hidden = !G.length && !tg; $("dkg").innerHTML = [["내 할 일", left(tk).length], ["맡긴 일", G.length]].map(([n, c], i) => `<button type="button" data-tg="${i}" aria-pressed="${tg === i}">${n} ${c}</button>`).join("");
  const byC = T.lists.length > 1 && by(tk), lab = v.two ? "카테고리별" : "목록별"; $("dkb").hidden = T.lists.length < 2;
  $("dkb").innerHTML = [["c", lab], ["d", "기한별"]].map(([i, n]) => `<button type="button" data-by="${i}" aria-pressed="${(i === "c") === !!byC}">${n}</button>`).join("");
  if (byC) {   // 카테고리 순서는 원래 앱 그대로. 구글 목록은 비어 있으면 감춘다
    const F = ls.get("fold") || {};
    $("dkl").innerHTML = T.lists.concat(L.some(x => !T.lists.some(l => l.id === x.l)) ? [{id: "?", n: "그 밖의 할 일"}] : []).map(l => {
      const A = L.filter(x => l.id === "?" ? !T.lists.some(y => y.id === x.l) : x.l === l.id), n = A.filter(x => !x.done).length, open = !F[l.id]; if (!A.length && (!v.two || tg)) return "";
      return `<div class="ch"><button type="button" class="cf" data-fold="${esc(l.id)}" aria-expanded="${open}"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="${open ? "M4 7.500l6 6 6-6" : "M7.500 4l6 6-6 6"}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(l.n)}</span> <b>${n}</b></button>${tg || l.id === "?" ? "" : `<button type="button" class="cp" data-tnew="${esc(l.id)}" aria-label="${esc(l.n)}에 할 일 추가"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg></button>`}</div>${open ? A.map(x => tick(x, tk, 1)).join("") : ""}`;
    }).join("") || `<p class="none">남은 할 일이 없어요.</p>`; return;
  }
  const S4 = [["기한 지남", x => x.d !== null && x.d < now], ["오늘", x => x.d === now], ["앞으로", x => x.d !== null && x.d > now], ["기한 없음", x => x.d === null]];
  $("dkl").innerHTML = S4.map(([n, f]) => { const A = L.filter(f); return A.length ? `<h3>${n}</h3>` + A.map(x => tick(x, tk, n !== "오늘", 1)).join("") : ""; }).join("") || `<p class="none">${T.at ? tg ? "맡긴 일이 없어요." : "남은 할 일이 없어요." : T.err ? esc(sayT({message: T.err})) : "할 일을 불러오는 중이에요."}</p>`;
}
async function finishT(u) {
  const f = findT(u); if (!f || f.x.wait) return; const {x, k} = f, on = !x.done; x.wait = 1; x.done = on ? Date.now() : 0; draw(); drawT();
  try { await api({a: "taskDone", c: k, id: x.id, l: x.l, done: on ? 1 : 0}); if (on) x.done = Date.now(); else C[k].t.at = 1; if (on && !$("dk").open) toast("완료했어요. 한 번 더 누르면 되돌려요."); }
  catch (e) { x.done = on ? 0 : Date.now(); noteT(sayT(e)); } finally { x.wait = 0; draw(); drawT(); keep(); }
  if (!on) loadT(k);   // 되돌리면 수정 표시가 바뀌므로 새로 부른다
}
function viewT(u) {
  const f = findT(u); if (!f) return; const {x, k} = f, v = cal(k); if (x.can && !x.done) return formT(f); cur = null; $("dvw").hidden = true;
  $("dvc").textContent = v.n; $("dvt").textContent = x.t; $("del").hidden = $("edit").hidden = true;
  const r = [["기한", x.d === null ? "없음" : dl(x.d)]]; if (x.by) r.push(["요청", x.by]); if (x.to && x.to.length) r.push(["담당", x.to.join(", ")]); if (x.m) r.push(["내용", x.m]);
  $("dvl").innerHTML = r.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join(""); $("dvn").textContent = x.done ? "" : `내용은 ${v.two ? "네이버웍스" : "구글 할 일"}에서 고칠 수 있어요.`; 
  const L = C[k].t.lists; if (v.two && L.length > 1 && !x.done) { $("dvw").hidden = false; $("dvs").innerHTML = opts(L, x.l); $("dvs").disabled = false; $("dvs").onchange = async () => { $("dvs").disabled = true; const m = await moveT(x, k, $("dvs").value); $("dv").close(); noteT(m); }; }
  $("dv").showModal();
}
const opts = (L, on) => L.map(l => `<option value="${esc(l.id)}"${l.id === on ? " selected" : ""}>${esc(l.n)}</option>`).join("");
// 카테고리 옮기기. 화면은 바로 바꾸고, 안 되면 되돌린다
async function moveT(x, k, to) {
  const was = x.l; if (was === to) return ""; x.l = to; x.wait = 1; draw(); drawT(); let m = `${catOf(x, k)}(으)로 옮겼어요.`;
  try { await api({a: "taskMove", c: k, id: x.id, l: was, to}); } catch (e) { x.l = was; m = sayT(e); } x.wait = 0; draw(); drawT(); await loadT(k); return m;
}
function formT(f, at) {
  te = f || null; const k = f ? f.k : $("dk").open ? tk : V[S.v].k, x = f && f.x, L = C[k].t.lists; tid = [...crypto.getRandomValues(new Uint8Array(16))].map(b => p2(b.toString(16))).join(""); $("dt").dataset.k = k; tsure = 0;
  $("dtc").textContent = cal(k).n + (cal(k).two ? " 네이버웍스 할 일에 저장돼요" : " 구글 할 일에 저장돼요"); $("dtt").textContent = x ? "할 일 고치기" : "할 일 추가";
  $("t-title").value = x ? x.t : ""; $("t-d").value = x ? x.d === null ? "" : iso(x.d) : $("dk").open ? "" : iso(S.sel); $("t-m").value = x ? x.m : "";
  $("tlw").hidden = !!x && !cal(k).two || L.length < 2; $("tln").textContent = cal(k).two ? "카테고리" : "저장할 목록"; $("t-l").innerHTML = opts(L, x ? x.l : at || (ls.get("cat") || {})[k] || (L[0] || {}).id);
  $("t-del").hidden = !x; $("t-del").textContent = "삭제"; $("t-del").className = ""; $("t-del").disabled = false; $("terr").hidden = true; $("t-save").disabled = false; $("t-save").textContent = "저장"; $("dt").showModal();
}
$("tform").onsubmit = async e => {
  e.preventDefault(); if ($("t-save").disabled) return; const bad = m => { $("terr").textContent = m; $("terr").hidden = false; }, k = $("dt").dataset.k, x = te && te.x, t = $("t-title").value.trim();
  if (!t) { bad("할 일을 적어 주세요."); return $("t-title").focus(); }
  $("t-save").disabled = $("t-del").disabled = true; $("t-save").textContent = "저장 중"; $("terr").hidden = true;
  const F = {t, m: $("t-m").value.trim(), d: $("t-d").value ? num("t-d") : null}, to = $("t-l").value || "", go = x && cal(k).two && to && to !== x.l;
  try {
    if (!x || F.t !== x.t || F.m !== x.m.trim() || F.d !== x.d) await api({a: "taskSave", c: k, f: F, ...(x ? {id: x.id, l: x.l, rev: x.rev} : {l: to, nid: tid})});
    if (go) await api({a: "taskMove", c: k, id: x.id, l: x.l, to}); if (!x && to) ls.set("cat", {...ls.get("cat"), [k]: to});
  }
  catch (q) { $("t-save").disabled = $("t-del").disabled = false; $("t-save").textContent = "저장"; bad(sayT(q)); if (/conflict|gone/.test(q.message)) { await loadT(k); if (x) { $("dt").close(); noteT(sayT(q)); } } return; }
  await loadT(k); $("dt").close(); noteT(DEMO ? "예시 화면에만 저장했어요." : "할 일을 저장했어요.");
};
$("t-del").onclick = async () => {
  if (!te) return; if (!tsure) { tsure = 1; $("t-del").textContent = "정말 지우기"; $("t-del").className = "bad"; return; } const {x, k} = te; $("t-del").disabled = $("t-save").disabled = true;
  let m = DEMO ? "예시 화면에서만 지웠어요." : "할 일을 지웠어요."; try { await api({a: "taskDel", c: k, id: x.id, l: x.l, rev: x.rev}); C[k].t.L = C[k].t.L.filter(y => y !== x); } catch (q) { m = sayT(q); }
  $("dt").close(); noteT(m); draw(); drawT(); loadT(k);
};
$("t-no").onclick = () => $("dt").close(); $("dkx").onclick = () => $("dk").close(); $("dkn").onclick = () => formT();
$("dk").addEventListener("close", () => { tk = ""; });
$("dk").addEventListener("click", e => { if (e.target === $("dk")) return $("dk").close(); const b = e.target.closest("button"); if (!b) return; const q = b.dataset; if (Object.keys(q).length) $("dke").textContent = ""; if (q.by) { ls.set("by", {...ls.get("by"), [tk]: q.by}); drawT(); } if (q.tnew) formT(null, q.tnew); if (q.fold) { const F = ls.get("fold") || {}; if (F[q.fold]) delete F[q.fold]; else F[q.fold] = 1; ls.set("fold", F); drawT(); const b = [...$("dkl").querySelectorAll("[data-fold]")].find(b => b.dataset.fold === q.fold); if (b) b.focus(); } if (q.tk) finishT(+q.tk); else if (q.te) viewT(+q.te); else if (q.tg) { tg = +q.tg; drawT(); } });

/* ---------- 메일 요약 ---------- */
// 열 때마다 목록을 새로 읽고, 누른 메일만 내용을 읽는다. 기기에도 남기지 않고, 창을 닫으면 지운다
let ML = {h: 24, r: null, err: "", on: 0, n: 0, all: {}};
const mAt = u => (dayOf(u) === today() ? "" : md(dayOf(u)) + " ") + aps(u);
function openM(h) { ML = {...ML, h: h || ML.h, r: null, err: "", all: {}}; if (!$("dm").open) $("dm").showModal(); $("dm").scrollTop = 0; loadM(); }
async function loadM() {
  const n = ++ML.n; ML.on = 1; ML.err = ""; drawM(); let r = null, err = "";
  try { r = await api({a: "mail", hours: ML.h}); } catch (e) { err = e.message; }
  if (n !== ML.n || !$("dm").open) return; ML.on = 0; ML.err = err; if (r) ML.r = r; drawM();
}
function drawM() {
  const r = ML.r, at = mAt, few = 6;
  $("dmg").innerHTML = [[24, "하루"], [72, "3일"], [168, "7일"]].map(([h, n]) => `<button type="button" data-h="${h}" aria-pressed="${ML.h === h}">${n}</button>`).join("");
  $("dmr").disabled = !!ML.on; $("dmr").hidden = ML.err === "mailLogin";
  if (ML.err === "mailLogin") { $("dme").textContent = "메일 목록과, 누르신 메일의 내용만 읽어요. 옮기거나 지우거나 답장하지 않아요."; $("dml").innerHTML = `<div class="bx1"><button type="button" data-mlogin="1">네이버웍스에서 메일 읽기 허용하기</button></div>`; return; }
  $("dme").textContent = ML.on ? "메일 목록을 읽는 중이에요." : ML.err ? say({message: ML.err}) : [`${at(r.from)}부터 온 메일이에요.`, r.skip ? `${r.skipN} ${r.skip}통은 뺐어요.` : "", r.warn.length ? `${r.warn.join(", ")} 메일함은 읽지 못했어요.` : "", r.cut ? "메일이 많아서 일부만 읽었어요." : "", r.m.length ? "누르면 내용이 보여요." : ""].filter(Boolean).join(" ");
  if (!r) { $("dml").innerHTML = ""; return; }
  $("dml").innerHTML = r.groups.map((g, i) => {
    const A = r.m.filter(x => x.g === i), L = ML.all[i] || A.length <= few + 1 ? A : A.slice(0, few); if (!A.length) return "";
    return `<h3>${esc(g)} ${A.length}</h3>` + L.map(x => `<button type="button" class="mr ${x.u ? "un" : ""}" data-mo="${x.i}"><span>${esc(x.t || "제목 없음")}</span><small>${esc(x.w || "보낸 사람 없음")}, ${at(x.s)}${x.u ? ", <b>안 읽음</b>" : ""}${x.k ? `, <b class="ck1">확인 필요</b>` : ""}${x.f ? ", 첨부 있음" : ""}</small></button>`).join("") + (A.length > L.length ? `<button type="button" class="more" data-mall="${i}">${A.length - L.length}통 더 보기</button>` : "");
  }).join("") || (ML.on ? "" : `<p class="none">새로 온 메일이 없어요.</p>`);
}
$("dmx").onclick = () => $("dm").close(); $("dmr").onclick = () => loadM();
$("dm").addEventListener("close", () => { ML.n++; ML.r = null; ML.all = {}; $("dml").innerHTML = ""; });
$("dm").addEventListener("click", e => { if (e.target === $("dm")) return $("dm").close(); const b = e.target.closest("button"); if (!b) return; const q = b.dataset; if (q.h) openM(+q.h); else if (q.mall) { ML.all[q.mall] = 1; drawM(); } else if (q.mlogin) works(b, 1); else if (q.mo) oneM(q.mo); });
let MO = {n: 0, x: null};
const kb = n => n >= 1048576 ? (n / 1048576).toFixed(1) + "MB" : Math.max(1, Math.round(n / 1024)) + "KB";
async function oneM(id) {
  const x = ML.r && ML.r.m.find(m => m.i === id); if (!x) return; const n = ++MO.n; MO.x = x; let r, err = "";
  $("dxc").textContent = ML.r.groups[x.g]; $("dxt").textContent = x.t || "제목 없음"; $("dxh").textContent = [x.w, mAt(x.s)].filter(Boolean).join(", "); $("dxa").textContent = ""; $("dxb").textContent = ""; $("dxe").textContent = "메일 내용을 읽는 중이에요.";
  $("dx").showModal(); $("dx").scrollTop = 0; $("dx").focus();
  try { r = await api({a: "mailOne", id}); } catch (e) { err = e.message; }
  if (n !== MO.n || !$("dx").open) return; if (err) { $("dxe").textContent = say({message: err}); return; }
  const list = L => L.slice(0, 5).join(", ") + (L.length > 5 ? ` 외 ${L.length - 5}명` : "");
  $("dxt").textContent = r.t || "제목 없음"; $("dxh").textContent = [`보낸 사람: ${r.w && r.w !== r.e ? `${r.w} (${r.e})` : r.e || x.w}`, r.to.length && `받는 사람: ${list(r.to)}`, r.cc.length && `참조: ${list(r.cc)}`, mAt(r.s || x.s)].filter(Boolean).join("\n");
  $("dxa").textContent = r.att.length ? `첨부 파일 ${r.att.length}개: ${r.att.map(a => `${a.n || "이름 없음"}${a.z ? ` (${kb(a.z)})` : ""}`).join(", ")}\n파일은 네이버웍스에서 열어 주세요.` : "";
  const st = MailView.draw($("dxb"), r), empty = !$("dxb").textContent.trim() && !$("dxb").querySelector("img");
  $("dxe").textContent = [empty ? "글자로 된 내용이 없는 메일이에요." : "", st.pic ? `그림 ${st.pic}개는 표시하지 않았어요.` : "", st.cut ? "내용이 길어서 앞부분만 보여 드려요." : ""].filter(Boolean).join(" ");
}
$("dxx").onclick = () => $("dx").close(); $("dx").addEventListener("click", e => { if (e.target === $("dx")) $("dx").close(); });
// 안 읽은 메일을 보고 나오면 목록을 조용히 다시 읽어, 읽음 표시를 네이버웍스에 있는 그대로 보여 준다
$("dx").addEventListener("close", () => { MO.n++; const x = MO.x; MO.x = null; for (const i of ["dxb", "dxh", "dxa", "dxt", "dxe"]) $(i).textContent = ""; if (x && x.u && $("dm").open && !ML.on) loadM(); });

/* ---------- 네이버웍스 로그인 ---------- */
const HOME = location.origin + location.pathname.replace(/index\.html$/, "");
async function works(b, mail) { if (b) b.disabled = true; try { const r = await api({a: "worksUrl", back: HOME, ...(mail && {mail: 1})}); if (!/^https:\/\/auth\.worksmobile\.com\//.test(r.url)) no("fail"); leave(r.url); } catch (e) { toast(say(e)); if (b) b.disabled = false; } }
const leave = u => (window.goTo || (x => location.assign(x)))(u);
const back = new URLSearchParams(location.search);
if (back.has("code") || back.has("error")) { ss.set("oauth", JSON.stringify({code: back.get("code"), state: back.get("state")})); history.replaceState(null, "", HOME); }
async function finish() { const o = JSON.parse(ss.get("oauth") || "null"); ss.set("oauth", null); if (!o) return; if (!o.code) return toast("네이버웍스 로그인이 취소됐어요."); try { const r = await api({a: "worksCode", ...o}); if (r.mail) { go(V.findIndex(v => v.two), 1); openM(); } else toast("네이버웍스를 연결했어요."); } catch (e) { toast(say(e)); } }

/* ---------- 설정 ---------- */
let ask = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); ask = e; });
const inApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
async function setup() {
  const v = V[S.v], L = C[v.k].cals, li = (a, t) => `<button type="button" class="li" data-s="${a}">${t}</button>`;
  $("dsb").innerHTML = (L.length > 1 ? `<h3>${v.n} 화면에 보일 캘린더</h3>` + L.map(c => `<label class="ck"><input type="checkbox" data-c="${esc(c.id)}"${c.on ? " checked" : ""}>${esc(c.n)}</label>`).join("") : "")
    + `<h3>앱</h3>` + li("re", "일정 새로 불러오기") + (ask ? li("in", "홈 화면에 앱으로 설치") : "")
    + (DEMO ? li("end", "둘러보기 끝내기") : (ls.get("finger") ? li("nof", "지문으로 열기 끄기") : await Vault.canFinger() ? li("fin", "지문으로 열기 켜기") : "") + li("lock", "지금 잠그기") + li("works", "네이버웍스 다시 로그인") + li("bye", "이 기기 연결 끊기"))
    + (!ask && !inApp() ? `<p class="note">브라우저 메뉴에서 홈 화면에 추가를 누르면 앱처럼 열려요.</p>` : "") + `<p class="note">TMCK 일정과 할 일, 메일 목록은 네이버웍스 서비스를 이용해 불러와요.</p>`;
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
  if (a === "re") again(); if (a === "in" && ask) { ask.prompt(); ask = null; } if (a === "lock") shut(true); if (a === "works") works();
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
    G.innerHTML = head("임성윤 캘린더", ready ? "이 기기를 처음 연결해요" : "아직 실제 캘린더와 연결하기 전이에요") + (ready ? `<form id="gf" novalidate><label>연결 번호 8자리<input type="text" id="gc" inputmode="numeric" autocomplete="off" maxlength="12"></label><label>앱을 열 비밀번호<input type="password" id="g1" autocomplete="new-password"></label><label>비밀번호 한 번 더<input type="password" id="g2" autocomplete="new-password"></label><p class="hint">6자 이상으로 정해 주세요. 이 기기에서만 쓰여요.</p><button class="big" id="gb">연결하기</button></form>` : "") + `<p class="er" id="ge" role="alert">${esc(note)}</p>` + demo;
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
  if (!DEMO) await warm(); $("gate").hidden = true; document.body.classList.remove("shut"); pick(today()); S.mode = "cal"; S.v = Math.min(ls.get("v") | 0, V.length - 1); go(S.v);
  if (!DEMO) await finish(); await refresh(DEMO ? 0 : 3e4);
}
// 5분 넘게 다른 앱에 있다 오면 다시 잠근다. 돌아왔을 때 15초가 지났으면 새로 불러오고, 켜 둔 동안에는 2분마다 새로 불러온다
let away = 0;
document.addEventListener("visibilitychange", () => { if (document.hidden) { away = Date.now(); return; } if (!KEY && !DEMO) return; if (KEY && away && Date.now() - away > 3e5) return shut(); draw(); refresh(15e3); });
setInterval(() => { if (!document.hidden && (KEY || DEMO) && !document.querySelector("dialog[open]")) { status(); if (S.mode === "grid") draw(); refresh(11e4); } }, 6e4);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (ss.get("demo") && !ls.get("vault")) { DEMO = true; openApp(); } else gate();
}
