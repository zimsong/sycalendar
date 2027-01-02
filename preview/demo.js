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
  const t0 = t, TL = {tmck: [{id: "default", n: "미분류 할 일"}, {id: "k1", n: "캠페인"}, {id: "k2", n: "제안"}, {id: "k3", n: "사무실"}], me: [{id: "l1", n: "내 할 일"}, {id: "l2", n: "장보기"}], moh: [{id: "l3", n: "스튜디오 모흐"}]}, TK = {tmck: [], me: [], moh: []};
  const tk = (c, t, d, o) => TK[c].push({id: "t" + n++, l: (TL[c][0] || {id: ""}).id, t, m: "", d: d === null ? null : t0 + d, mine: 1, can: 1, rev: "1", ...o});
  tk("tmck", "분기 보고서 최종 확인", 0, {l: "k1"}); tk("tmck", "제안서 표지 고르기", -2, {by: "동료 가", can: 0, l: "k2"}); tk("tmck", "계약서 검토", 3, {by: "동료 나", can: 0, l: "k2"}); tk("tmck", "내년 워크숍 장소 생각하기", null); tk("tmck", "촬영 일정표 정리", 1, {mine: 0, to: ["동료 가"], can: 0});
  tk("me", "세탁소 들르기", 0); tk("me", "여행 가방 고르기", null); tk("me", "우유, 달걀", 1, {l: "l2"}); tk("moh", "조명 전구 주문", 0); tk("moh", "대관 안내문 고치기", 5);
  const G = ["먼저 보실 메일", "부재·연차 결재 알림", "세금·청구", "중요 알림", "채용", "제휴 제안", "영수증·결제 알림", "기타"];
  const MM = [[0, "예시전자 담당자", "1월 캠페인 제안서 검토 요청", 2, 1], [0, "동료 가", "12월 넷째 주 재무 보고", 3, 1], [0, "홈페이지 문의", "신규 문의 접수", 5], [0, "동료 나", "촬영 일정 변경 안내", 30], [1, "네이버웍스", "[결재] 동료 나 연차 신청", 5], [2, "예시호스팅", "12월 이용료 청구서", 13], [3, "예시인증", "인증서가 7일 뒤 만료됩니다", 10, 1, 1], [3, "예시은행", "이체 완료 안내", 1], [4, "예시채용", "1차 면접 일정 확정", 7], [5, "예시스튜디오", "협업 제안드립니다", 60, 1], [6, "예시택시", "영수증: 어제 이용 내역", 11]];
  return async q => {
    if (q.a === "mailOne") { const x = MM[q.id - 1], H2 = `<style>p{color:red}</style><p>대표님, 안녕하세요.</p><p>12월 넷째 주 <b>재무 보고</b>를 보내 드립니다.</p><table><tr><th>항목</th><th>이번 주</th><th>지난주</th><th>비고</th></tr><tr><td>예시 매출</td><td>120</td><td>100</td><td>예시 숫자예요</td></tr><tr><td>예시 비용</td><td>80</td><td>85</td><td>예시 숫자예요</td></tr></table><p>자세한 내용은 <a href="https://example.com/report">보고서 보기</a>에서 확인해 주세요.</p><img src="https://example.com/logo.png" alt="예시 로고"><p>감사합니다.<br>동료 가 드림</p>`;
      return {ok: true, t: x[2], w: x[1], e: "sample@example.com", to: ["임성윤"], cc: [], s: Date.now() - x[3] * H, body: +q.id === 2 ? H2 : `안녕하세요.\n\n"${x[2]}" 메일의 예시 내용이에요. 실제 메일이 아니에요.\n\n감사합니다.\n${x[1]} 드림`, cut: 0, att: +q.id === 2 ? [{n: "예시_재무보고.xlsx", z: 48200}] : [], img: []}; }
    if (q.a === "mail") { const now = Date.now(), m = MM.filter(x => x[3] <= q.hours).map(([g, w, t, h, u, k], i) => ({i: String(i + 1), f: i === 1 | 0, g, w, t, s: now - h * H, u: u | 0, k: k | 0})); return {ok: true, m, groups: G, skip: q.hours / 24 * 3, skipN: "뉴스레터", warn: [], cut: 0, from: now - q.hours * H, now}; }
    const L = E[q.c];
    if (q.a === "list") return {ok: true, now: Date.now(), warn: [], cals: C[q.c], ev: L.filter(e => (!q.part || (q.part === 1) === (e.cal === "a")) && C[q.c].find(c => c.id === e.cal).on && (e.all ? e.d * D < q.to && (e.d2 + 2) * D > q.from : e.s < q.to && e.e > q.from)).map(e => ({...e}))};
    if (q.a === "hide") { C[q.c].forEach(c => c.on = !q.ids.includes(c.id)); return {ok: true}; }
    if (q.a === "del") { E[q.c] = L.filter(e => e.id !== q.id); return {ok: true}; }
    if (q.a === "save") { const o = L.find(e => e.id === q.id), f = q.f, x = {id: o ? o.id : "x" + n++, cal: o ? o.cal : q.cal === "default" ? C[q.c][0].id : q.cal, rev: String(n++), m: "", ro: "", ...(q.c === "tmck" && {mine: 1}), ...f}; E[q.c] = L.filter(e => e !== o).concat(x); return {ok: true, e: {id: x.id, cal: x.cal}}; }
    if (q.a === "tasks") return {ok: true, t: TK[q.c].filter(x => !x.fin).map(x => ({...x})), lists: TL[q.c], now: Date.now()};
    if (q.a === "taskDone") { TK[q.c].find(x => x.id === q.id).fin = q.done; return {ok: true}; }
    if (q.a === "taskMove") { TK[q.c].find(x => x.id === q.id).l = q.to; return {ok: true}; }
    if (q.a === "taskDel") { TK[q.c] = TK[q.c].filter(x => x.id !== q.id); return {ok: true}; }
    if (q.a === "taskSave") { const x = TK[q.c].find(x => x.id === q.id); if (x) Object.assign(x, q.f, {rev: String(n++)}); else TK[q.c].push({id: "t" + n++, l: q.l || (TL[q.c][0] || {id: ""}).id, mine: 1, can: 1, rev: "1", ...q.f}); return {ok: true}; }
    return {ok: false, err: "bad"};
  };
})();
