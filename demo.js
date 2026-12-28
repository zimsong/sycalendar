/* 둘러보기용 예시 일정. 모두 지어낸 것이고, 고쳐도 이 화면 안에서만 바뀐다. */
window.demoApi = (() => {
  const D = 864e5, H = 36e5, t = Math.floor((Date.now() + 9 * H) / D), w0 = t - ((t + 4) % 7 + 7) % 7;
  const C = {tmck: [{id: "a", n: "내 캘린더", w: true, on: true, df: 1}, {id: "p1", n: "동료 가", w: true, on: true}, {id: "p2", n: "동료 나", w: true, on: true}, {id: "p3", n: "디자인팀", w: true, on: true}], me: [{id: "b", n: "개인", w: true, on: true}, {id: "c", n: "가족", w: true, on: true}], moh: [{id: "d", n: "스튜디오 모흐", w: true, on: true}]};
  const E = {tmck: [], me: [], moh: []}; let n = 1;
  const put = (c, o, a, p) => E[c].push({id: "x" + n++, cal: C[c][0].id, rev: "1", m: "", ...(c === "tmck" && {mine: 1}), ...o, t: a || "일정 있음", p: p || "", ro: a ? "" : "private", ...(a ? {} : {x: 1})});
  const at = (c, d, h, l, a, p) => put(c, {s: d * D + (h - 9) * H, e: d * D + (h - 9 + l) * H}, a, p), all = (c, d, k, a) => put(c, {all: 1, d, d2: d + k - 1}, a);
  const R = [["tmck",1,1,10,1,"주간 본부장 회의","대회의실"],["tmck",2,2,14,1.5,"신규 제안서 검토","소회의실"],["tmck",3,1,11,1,"콘텐츠 성과 점검","온라인"],["tmck",3,1,14,1,""],["tmck",4,3,15,2,"광고주 미팅","고객사"],["tmck",5,1,16,1,"주간 마감 보고","온라인"],
    ["me",1,1,19,1,"영어 수업","온라인"],["me",3,2,12,1.5,"점심 약속","성수동"],["me",6,1,18,2,"가족 저녁 식사","집"],["me",0,2,9,1.5,"아침 러닝","한강"],
    ["moh",1,2,13,4,"오트밀룸 대관","스튜디오"],["moh",2,1,11,4,"모던룸 대관","스튜디오"],["moh",4,1,10,6,"오트밀룸 대관","스튜디오"],["moh",5,2,14,3,"모던룸 대관","스튜디오"],["moh",6,3,9,10,"전체 대관","스튜디오"]];
  for (let w = -10; w < 20; w++) for (const [c, k, ev, h, l, a, p] of R) { const d = w0 + w * 7 + k; if (d !== t && ((w % ev) + ev) % ev === 0) at(c, d, h, l, a, p); }
  all("tmck", t - 1, 4, "분기 보고서 모으는 주간"); all("tmck", t, 1, "홍보물 시안 마감"); at("tmck", t, 10.5, .5, "아침 점검 회의"); at("tmck", t, 11.5, 1, "캠페인 진행 회의", "대회의실"); at("tmck", t, 15, 1, ""); at("tmck", t, 15, 1.5, "채널 운영 계획 검토", "온라인"); at("tmck", t, 17.5, 1, "제작 일정 조율", "소회의실");
  all("me", t, 1, "집 정리하는 날"); at("me", t, 12, 1, "점심 약속", "서촌"); at("me", t, 18.5, 1.5, "온라인 강의", "집"); all("moh", t, 2, "조명 장비 대여 중"); at("moh", t, 11, 4, "모던룸 대관", "스튜디오"); at("moh", t, 13, 4, "오트밀룸 대관", "스튜디오"); all("me", t + 12, 3, "가족 여행");
  const ot = (cal, d, h, l, a, p) => put("tmck", {s: d * D + (h - 9) * H, e: d * D + (h - 9 + l) * H, cal, mine: 0}, a, p) ;
  for (let w = -10; w < 20; w++) { const m = w0 + w * 7; ot("p1", m + 1, 13, 1, "주간 콘텐츠 회의", "소회의실"); ot("p2", m + 3, 16, 1.5, "촬영 준비"); ot("p3", m + 4, 10, 1, "시안 검토", "온라인"); }
  put("tmck", {all: 1, d: t, d2: t, cal: "p1", mine: 0}, "오후 반차"); ot("p2", t, 10, 1, ""); ot("p3", t, 14, 1, "배너 시안 검토", "온라인"); ot("p1", t, 16, 1, "제안서 초안 회의", "소회의실");
  E.tmck.filter(e => e.mine && e.t === "캠페인 진행 회의").forEach(e => E.tmck.push({...e, cal: "p1", mine: 1}));
  E.tmck.forEach(e => { if (!e.mine && !e.ro) e.ro = "other"; });
  return async q => {
    const L = E[q.c];
    if (q.a === "list") return {ok: true, now: Date.now(), warn: [], cals: C[q.c], ev: L.filter(e => (!q.part || (q.part === 1) === (e.cal === "a")) && C[q.c].find(c => c.id === e.cal).on && (e.all ? e.d * D < q.to && (e.d2 + 2) * D > q.from : e.s < q.to && e.e > q.from)).map(e => ({...e}))};
    if (q.a === "hide") { C[q.c].forEach(c => c.on = !q.ids.includes(c.id)); return {ok: true}; }
    if (q.a === "del") { E[q.c] = L.filter(e => e.id !== q.id); return {ok: true}; }
    if (q.a === "save") { const o = L.find(e => e.id === q.id), f = q.f, x = {id: o ? o.id : "x" + n++, cal: o ? o.cal : q.cal === "default" ? C[q.c][0].id : q.cal, rev: String(n++), m: "", ro: "", ...(q.c === "tmck" && {mine: 1}), ...f}; E[q.c] = L.filter(e => e !== o).concat(x); return {ok: true, e: {id: x.id, cal: x.cal}}; }
    return {ok: false, err: "bad"};
  };
})();
