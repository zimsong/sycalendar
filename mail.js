"use strict";
/* 메일 본문을 안전하게 그린다. 남이 쓴 HTML을 화면에 그대로 넣지 않는다.
   따로 떼어 낸 문서(DOMParser)에서 읽기만 하고, 아래 목록에 있는 것만 새로 만들어 옮긴다.
   스크립트, 꾸밈, 입력 칸, 바깥 그림은 옮기지 않아서 실행되거나 바깥으로 나가는 요청이 생기지 않는다. */
window.MailView = (() => {
  const KEEP = new Set("p div br hr b strong i em u s strike del sub sup ul ol li h1 h2 h3 h4 h5 h6 blockquote pre code center".split(" "));
  const DROP = new Set("script style head title meta link base iframe frame frameset object embed applet template noscript svg math audio video source canvas form input button select textarea option map area".split(" "));
  const PIC = /^image\/(png|jpe?g|gif|webp)$/, B64 = /^[A-Za-z0-9+/]+=*$/, DEEP = 200, MANY = 20000;
  const TAG = /<(html|body|head|meta|style|div|p|br|table|tr|td|span|a|font|img|ul|ol|li|b|strong|i|u|h[1-6]|pre|center|hr|blockquote)(\s[^<>]*)?\/?>/i;
  const mk = (t, c) => { const e = document.createElement(t); if (c) e.className = c; return e; };
  const gone = n => n.hasAttribute("hidden") || /display\s*:\s*none|visibility\s*:\s*hidden|mso-hide\s*:\s*all|(font-size|max-height)\s*:\s*0(px|pt|em|%)?\s*(;|!|$)/i.test(n.getAttribute("style") || "");
  // 줄과 칸이 진짜 표일 때만 표로 그리고, 모양을 잡으려고 쓴 표는 풀어서 휴대폰 폭에 맞게 흘린다
  const real = t => !t.querySelector("table") && [...t.rows].filter(r => [...r.cells].filter(c => c.textContent.trim()).length > 1).length > 1;
  const host = h => { try { const u = new URL(h); return /^(https?|mailto):$/.test(u.protocol) ? u : null; } catch (e) { return null; } };
  function draw(box, r) {
    const st = {pic: 0, n: 0, cut: !!r.cut}; box.textContent = ""; const body = String(r.body || "");
    if (!TAG.test(body)) { const d = mk("div", "pw"); d.textContent = body.trim(); box.append(d); return st; }
    const doc = new DOMParser().parseFromString(body, "text/html"), pics = new Map(r.img.filter(x => PIC.test(x.t) && B64.test(x.d)).map(x => [x.c, x]));
    const kids = (n, to, d) => { for (const c of n.childNodes) walk(c, to, d + 1); };
    function walk(n, to, d) {
      if (d > DEEP || ++st.n > MANY) { st.cut = true; return; }
      if (n.nodeType === 3) { to.append(n.data); return; }
      if (n.nodeType !== 1) return; const t = n.localName; if (DROP.has(t) || gone(n)) return;
      if (t === "img") {
        const src = (n.getAttribute("src") || "").trim(), p = /^cid:/i.test(src) && pics.get(src.slice(4).replace(/^<|>$/g, ""));
        if (p) { const e = mk("img"); e.alt = n.getAttribute("alt") || ""; e.src = `data:${p.t};base64,${p.d}`; to.append(e); return; }
        if (/^[01](px)?$/.test(n.getAttribute("width") || "") || /^[01](px)?$/.test(n.getAttribute("height") || "")) return;   // 읽었는지 알아내려고 넣는 점 그림은 세지도 않는다
        st.pic++; const a = (n.getAttribute("alt") || "").trim(); if (a) { const e = mk("span", "px"); e.textContent = `[그림: ${a.slice(0, 80)}]`; to.append(e); } return;
      }
      if (t === "a") {
        const u = host((n.getAttribute("href") || "").trim()); if (!u) return kids(n, to, d);
        const e = mk("a"); kids(n, e, d); if (!e.textContent.trim() && !e.querySelector("img")) return;
        e.href = u.href; e.target = "_blank"; e.rel = "noopener noreferrer"; to.append(e);
        const w = u.protocol === "mailto:" ? "" : u.host; if (w && e.textContent.trim() !== u.href && !e.textContent.trim().startsWith(u.origin + "/")) { const h = mk("small", "ho"); h.textContent = ` (${w})`; to.append(h); } return;   // 글자와 다른 곳으로 가는 링크를 알아보게 실제 주소를 적는다
      }
      if (t === "table") {
        if (!real(n)) { const e = mk("div"); for (const c of n.children) kids(c, e, d); to.append(e); return; }
        const w = mk("div", "tw"), e = mk("table"); for (const row of n.rows) { if (gone(row)) continue; const tr = mk("tr"); for (const c of row.cells) { if (gone(c)) continue; const x = mk(c.localName === "th" ? "th" : "td"); for (const k of ["colSpan", "rowSpan"]) if (c[k] > 1 && c[k] < 100) x[k] = c[k]; kids(c, x, d); tr.append(x); } e.append(tr); }
        w.append(e); to.append(w); return;
      }
      if (t === "tr" || t === "td" || t === "th") { const e = mk("div"); kids(n, e, d); if (e.textContent.trim() || e.querySelector("img")) to.append(e); return; }
      const e = KEEP.has(t) ? mk(t === "center" ? "div" : t) : mk(/^(section|article|header|footer|main|address|dl|dt|dd|figure|fieldset)$/.test(t) ? "div" : "span");
      if (/white-space\s*:\s*pre/i.test(n.getAttribute("style") || "")) e.className = "pw"; kids(n, e, d); to.append(e);
    }
    kids(doc.body, box, 0);
    // 빈 줄이 길게 이어지면 한 줄만 남긴다
    const w = document.createTreeWalker(box, 5), extra = []; let run = 0;
    while (w.nextNode()) { const n = w.currentNode; if (n.nodeType === 3 ? n.data.trim() : /^(img|hr)$/.test(n.localName)) run = 0; else if ((n.localName === "br" || /^(p|div)$/.test(n.localName || "") && !n.firstElementChild && !n.textContent.trim()) && ++run > 2) extra.push(n); }
    extra.forEach(n => n.remove());
    return st;
  }
  return {draw};
})();
