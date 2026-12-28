/* 앱 잠금. 연결 열쇠를 비밀번호와 지문으로 잠가 이 기기에만 둔다. 비밀번호와 지문은 기기 밖으로 나가지 않는다. */
(root => {
  const C = root.crypto, S = C && C.subtle, te = new TextEncoder(), td = new TextDecoder(), AES = "AES-GCM", ITER = 600000;
  const b64 = a => { let s = ""; new Uint8Array(a).forEach(x => s += String.fromCharCode(x)); return btoa(s); };
  const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), rnd = n => C.getRandomValues(new Uint8Array(n));
  const hkdf = async (raw, salt, info) => S.deriveKey({name: "HKDF", hash: "SHA-256", salt, info: te.encode(info)}, await S.importKey("raw", raw, "HKDF", false, ["deriveKey"]), {name: AES, length: 256}, false, ["encrypt", "decrypt"]);
  const pass = async (p, salt, iterations) => S.deriveKey({name: "PBKDF2", hash: "SHA-256", salt, iterations}, await S.importKey("raw", te.encode(p.normalize("NFC").trim()), "PBKDF2", false, ["deriveKey"]), {name: AES, length: 256}, false, ["encrypt", "decrypt"]);
  const lock = async (k, o) => { const iv = rnd(12); return {iv: b64(iv), d: b64(await S.encrypt({name: AES, iv}, k, te.encode(JSON.stringify(o))))}; };
  const open = async (k, b) => JSON.parse(td.decode(await S.decrypt({name: AES, iv: un(b.iv)}, k, un(b.d))));
  const prfOf = c => { const r = c.getClientExtensionResults(); return r.prf && r.prf.results && r.prf.results.first || null; };
  const ask = async (id, salt) => prfOf(await navigator.credentials.get({publicKey: {challenge: rnd(32), rpId: location.hostname, allowCredentials: [{type: "public-key", id}], userVerification: "required", timeout: 60000, extensions: {prf: {eval: {first: salt}}}}}));
  root.Vault = {
    async seal(p, o) { const salt = rnd(16); return {salt: b64(salt), it: ITER, ...await lock(await pass(p, salt, ITER), o)}; },
    async unseal(p, b) { try { return await open(await pass(p, un(b.salt), b.it), b); } catch (e) { return null; } },
    async finger(o) {   // 지문 등록
      const salt = rnd(32), c = await navigator.credentials.create({publicKey: {challenge: rnd(32), rp: {name: "임성윤 캘린더", id: location.hostname}, user: {id: rnd(16), name: "calendar", displayName: "임성윤 캘린더"},
        pubKeyCredParams: [{type: "public-key", alg: -7}, {type: "public-key", alg: -257}], authenticatorSelection: {authenticatorAttachment: "platform", residentKey: "required", requireResidentKey: true, userVerification: "required"}, timeout: 60000, extensions: {prf: {eval: {first: salt}}}}});
      const id = new Uint8Array(c.rawId), bits = prfOf(c) || await ask(id, salt); if (!bits) throw new Error("no-prf");
      return {id: b64(id), salt: b64(salt), ...await lock(await hkdf(bits, salt, "cal-finger"), o)};
    },
    async byFinger(b) { const salt = un(b.salt), bits = await ask(un(b.id), salt); if (!bits) throw new Error("no-prf"); return open(await hkdf(bits, salt, "cal-finger"), b); },
    async canFinger() {
      try {
        if (!root.PublicKeyCredential || !navigator.credentials || /; wv\)|KAKAOTALK|NAVER\(|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent)) return false;
        const c = PublicKeyCredential.getClientCapabilities && await PublicKeyCredential.getClientCapabilities(); if (c && c["extension:prf"] === false) return false;
        return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      } catch (e) { return false; }
    },
    // 마지막으로 불러온 일정: 연결 열쇠로 잠가 둔다
    async keep(key, o) { return lock(await hkdf(te.encode(key), te.encode("cal"), "cal-cache"), o); },
    async kept(key, b) { try { return await open(await hkdf(te.encode(key), te.encode("cal"), "cal-cache"), b); } catch (e) { return null; } }
  };
})(typeof window !== "undefined" ? window : globalThis);
