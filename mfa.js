// Peranti berdaftar + PIN (kunci peribadi tak boleh dieksport, disimpan dalam browser)
(function () {
    const enc = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const store = mode => new Promise((ok, no) => {
        const open = indexedDB.open("me-device", 1);
        open.onupgradeneeded = () => open.result.createObjectStore("k");
        open.onsuccess = () => ok(open.result.transaction("k", mode).objectStore("k"));
        open.onerror = () => no(open.error);
    });
    const wait = req => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });
    const load = async name => wait((await store("readonly")).get(name));
    const sign = async (dev, text) => enc(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, dev.key, new TextEncoder().encode(text)));
    const post = async (api, path, body) => (await fetch(api + "/mfa/" + path, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();

    const dec = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

    async function bioRegister(api, user, pin) {
        const dev = await load(user);
        if (!dev) return { error: "Device not registered. Log in again." };
        await navigator.storage?.persist?.();
        const cred = await navigator.credentials.create({ publicKey: {
            challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: "M&E Connect" },
            user: { id: new TextEncoder().encode(user), name: user, displayName: user },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" }
        } });
        const out = await post(api, "bio-register", { pin, ...await proof(dev), id: enc(cred.rawId),
            publicKey: enc(cred.response.getPublicKey()), alg: cred.response.getPublicKeyAlgorithm() });
        if (out.success) await wait((await store("readwrite")).put({ id: enc(cred.rawId), user }, "bio:" + user));
        return out;
    }

    // satu rekod biometrik bagi setiap staf; "bio" ialah rekod lama
    async function bioRecord(user = localStorage.getItem("me_user")) {
        if (!user) return null;
        const own = await load("bio:" + user) || await load("bio");
        return own?.user === user ? own : null;
    }
    async function bioAssert(api, user) {
        const bio = await bioRecord(user);
        if (!bio) throw new Error("No biometrics for this user");
        const c = await post(api, "bio-challenge", {});
        const cred = await navigator.credentials.get({ publicKey: {
            challenge: dec(c.challenge), userVerification: "required",
            allowCredentials: [{ type: "public-key", id: dec(bio.id), transports: ["internal"] }]
        } });
        const r = cred.response;
        return { id: bio.id, ctoken: c.ctoken, clientDataJSON: enc(r.clientDataJSON),
            authenticatorData: enc(r.authenticatorData), signature: enc(r.signature) };
    }
    // nonce dari server; suffix mengikat tandatangan pada satu tindakan
    let held = { at: 0 };
    const proof = async (dev, suffix = "", reuse = false) => {
        if (!dev) return {};
        if (!reuse || Date.now() - held.at > 90000) {
            const { nonce } = await post("https://me-connect-api.mech-elec-ranhill.workers.dev", "challenge", {});
            held = { nonce, at: Date.now() };
        }
        return { deviceId: dev.id, nonce: held.nonce, signature: await sign(dev, held.nonce + suffix) };
    };
    const pendingProof = async user => proof(await load("pending:" + user) || await load(user), ":status", true);
    const bioLogin = async (api, user) => {
        const bio = await bioAssert(api, user);
        // "bio" diasingkan: proof() juga ada medan "signature" yang dulu menimpa tandatangan biometrik
        return post(api, "bio-login", { bio, ...await proof(await load(user)) });
    };
    async function enroll(api, user, body) {
        await navigator.storage?.persist?.();
        const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]);
        const out = await post(api, "enroll", { ...body, publicKey: enc(await crypto.subtle.exportKey("spki", pair.publicKey)) });
        // simpan berasingan sehingga aktif, supaya kunci lama tidak ditimpa
        if (out.id) await wait((await store("readwrite")).put({ id: out.id, key: pair.privateKey, user, pending: true }, "pending:" + user));
        return out;
    }
    async function promote(user) {
        const next = await load("pending:" + user);
        if (!next) return;
        await wait((await store("readwrite")).put({ id: next.id, key: next.key, user }, user));
        await wait((await store("readwrite")).delete("pending:" + user));
    }

    // slot penuh: tanya peranti mana nak diganti. null = batal
    async function pickSlot(r) {
        if (!r.slots) return undefined;
        const list = r.slots.map((d, i) => `${i + 1}. ${d.created_at.slice(0, 10)} · ${d.label}`).join("\n");
        const n = await UI.dialog({ title: "TrustME", message: `3 devices already. Which one should be replaced?\n${list}\nType the number:`, input: "text", cancelText: "Cancel", confirmText: "Replace" });
        return r.slots[Number(n) - 1]?.id || null;
    }

    // selepas admin lulus, kunci "pending" menjadi kunci biasa
    async function settle() {
        const waiting = (await wait((await store("readonly")).getAll())).filter(x => x.pending && x.key);
        for (const rec of waiting) {
            try {
                const out = await post("https://me-connect-api.mech-elec-ranhill.workers.dev", "pending", await proof(rec, ":pending", true));
                if (Array.isArray(out)) await promote(rec.user);
            } catch (_) { }
        }
    }

    // matikan biometrik pada peranti ini (buang rekod tempatan)
    async function bioForget(user) {
        if (await load("bio:" + user)) await wait((await store("readwrite")).delete("bio:" + user));
        if ((await load("bio"))?.user === user) await wait((await store("readwrite")).delete("bio"));
    }

    window.meDevice = { bioForget, bioRecord, promote, pickSlot, proof, pendingProof, enroll, load, sign, post, bioRegister, bioLogin, all: async () => (await settle(), await wait((await store("readonly")).getAll())).filter(x => x.key && !x.pending) };

    // popup TrustME di peranti lama bila ada peranti baru
    if (!window.mePolling && !location.pathname.endsWith("approve.html")) {
        const API = "https://me-connect-api.mech-elec-ranhill.workers.dev";
        let busy = false;
        window.mePolling = setInterval(async () => {
            if (busy || document.hidden || !window.UI) return;
            busy = true;
            try {
                const user = localStorage.getItem("me_user") || (await window.meDevice.all())[0]?.user;
                const dev = user && await load(user);
                const list = dev && await post(API, "pending", await proof(dev, ":pending", true));
                const r = Array.isArray(list) && Date.now() - (window.meAskedAt || 0) > 70000 && list.find(x => !window.meSeen?.has(x.id));
                if (r && window.TrustMEUI) {
                    (window.meSeen ||= new Set()).add(r.id);
                    await TrustMEUI.approve({ api: API, dev, r });
                }
            } catch (_) { } finally { busy = false; }
        }, 5000);
    }

    // popup sahkan transaksi; pulangkan token sekali guna, atau null jika batal
    let pending;
    window.meTxn = (api, ask) => {
        if (pending) return pending.then(() => window.meTxn(api, ask));
        return (pending = new Promise(resolve => {
            const box = document.createElement("div");
            box.style.cssText = "position:fixed;left:16px;right:16px;top:50%;transform:translateY(-50%);height:fit-content;margin:auto;max-width:340px;z-index:99999;filter:drop-shadow(0 12px 28px rgba(0,0,0,.35))";
            const btn = "width:100%;padding:12px;margin-top:8px;border:0;border-radius:10px;font-weight:700";
            box.innerHTML = `<div style="background:#fff;color:#111;border-radius:20px;padding:24px;width:100%;max-width:340px;box-sizing:border-box;text-align:center">
                <h3 style="margin:0 0 8px">TrustME</h3>
                <p data-what style="font-weight:700;font-size:14px;margin:0 0 12px"></p>
                <input data-pin type="password" inputmode="numeric" maxlength="6" placeholder="6-digit PIN" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #ccc;border-radius:10px;text-align:center;font-size:20px">
                <p data-msg style="font-size:14px"></p>
                <button type="button" data-ok style="${btn};background:#1E1B4B;color:#fff">Confirm with PIN</button>
                <button type="button" data-bio hidden style="${btn};background:#F5B301;color:#17163a">Confirm with biometrics</button>
                <button type="button" data-phone style="${btn};background:#eef;color:#1E1B4B">Approve on phone</button>
                <a href="trustme.html" style="display:block;margin-top:12px;font-size:13px">Set up TrustME</a>
                <button type="button" data-no style="${btn};background:none;color:#666">Cancel</button></div>`;
            document.body.appendChild(box);
            box.querySelector("[data-what]").textContent = ask.summary;
            const q = k => box.querySelector(`[data-${k}]`);
            const say = t => { q("msg").textContent = t; };
            let closed = false;
            const done = txn => {
                closed = true; pending = null; box.remove();
                resolve(txn);
            };
            const guard = fn => async () => { try { await fn(); } catch (e) { say("Something went wrong. Try again."); } };
            q("no").onclick = () => done(null);
            q("ok").onclick = guard(async () => {
                const dev = await load(localStorage.getItem("me_user"));
                if (!dev) return say("TrustME is not active on this device.");
                const out = await post(api, "authorize", { tx: ask.tx, pin: q("pin").value, ...await proof(dev) });
                out.txn ? done(out.txn) : say(out.error);
            });
            bioRecord().then(rec => { q("bio").hidden = !rec; });
            q("bio").onclick = guard(async () => {
                const dev = await load(localStorage.getItem("me_user"));
                if (!dev) return say("TrustME is not active on this device.");
                const bio = await bioAssert(api);
                const out = await post(api, "authorize", { tx: ask.tx, bio, ...await proof(dev) });
                out.txn ? done(out.txn) : say(out.error);
            });
            q("phone").onclick = guard(async () => {
                window.meAskedAt = Date.now();
                const req = await post(api, "request", { tx: ask.tx });
                if (!req.id) return say(req.error);
                say(`Open approve.html on your phone and enter ${req.number}`);
                for (let i = 0; i < 40 && !closed; i++) {
                    await new Promise(r => setTimeout(r, 3000));
                    const out = await post(api, "status", { id: req.id });
                    if (!out.waiting) return out.txn ? done(out.txn) : say(out.error);
                }
                say("Timed out. Try again.");
            });
        }));
    };
})();
