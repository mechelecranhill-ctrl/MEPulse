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

    async function register(api, user, pin, tac) {
        const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]);
        const out = await post(api, "register", { pin, tac, publicKey: enc(await crypto.subtle.exportKey("spki", pair.publicKey)) });
        const old = await load(user);
        if (out.id && old?.bio) await wait((await store("readwrite")).put({ bio: old.bio, user }, "bio:" + user));
        if (out.id) await wait((await store("readwrite")).put({ id: out.id, key: pair.privateKey, user }, user));
        return out;
    }

    const dec = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

    const findBio = async user => (await load("bio:" + user)) || load(user).then(d => d?.bio ? d : null);

    async function bioAssert(bio, ts) {
        const cred = await navigator.credentials.get({ publicKey: {
            challenge: new TextEncoder().encode(`${ts}`), userVerification: "required",
            allowCredentials: [{ type: "public-key", id: dec(bio), transports: ["internal"] }]
        } });
        const r = cred.response;
        return { bioId: bio, clientDataJSON: enc(r.clientDataJSON), authenticatorData: enc(r.authenticatorData), bioSignature: enc(r.signature) };
    }

    async function bioRegister(api, user, password) {
        const cred = await navigator.credentials.create({ publicKey: {
            challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: "M&E Connect" },
            user: { id: new TextEncoder().encode(user), name: user, displayName: user },
            pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
            authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" }
        } });
        const out = await post(api, "bio-register", { password, bioId: enc(cred.rawId),
            publicKey: enc(cred.response.getPublicKey()), alg: cred.response.getPublicKeyAlgorithm() });
        if (out.success) await wait((await store("readwrite")).put({ bio: enc(cred.rawId), user }, "bio:" + user));
        return out;
    }

    async function bioLogin(api, rec) {
        const ts = Math.floor(Date.now() / 1000);
        return post(api, "bio-login", { ts, ...await bioAssert(rec.bio, ts) });
    }

    window.meDevice = { load, sign, post, register, bioRegister, bioLogin, bioAssert, findBio, all: async () => wait((await store("readonly")).getAll()) };

    // popup sahkan transaksi; pulangkan token 5 minit, atau null jika batal
    let cached, pending;
    window.meTxn = api => {
        if (cached && cached.until > Date.now()) return Promise.resolve(cached.txn);
        return pending || (pending = new Promise(resolve => {
            const box = document.createElement("div");
            box.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.75);display:grid;place-items:center;padding:16px";
            const btn = "width:100%;padding:12px;margin-top:8px;border:0;border-radius:10px;font-weight:700";
            box.innerHTML = `<div style="background:#fff;color:#111;border-radius:20px;padding:24px;width:100%;max-width:340px;box-sizing:border-box;text-align:center">
                <h3 style="margin:0 0 12px">TrustME</h3>
                <input data-pin type="password" inputmode="numeric" maxlength="6" placeholder="PIN 6 digit" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #ccc;border-radius:10px;text-align:center;font-size:20px">
                <a href="#" data-usepin hidden style="display:block;margin-top:8px;font-size:13px">Guna PIN</a>
                <p data-msg style="font-size:14px"></p>
                <button type="button" data-ok style="${btn};background:#1E1B4B;color:#fff">Sahkan</button>
                <button type="button" data-phone style="${btn};background:#eef;color:#1E1B4B">Luluskan di telefon</button>
                <a href="trustme.html" style="display:block;margin-top:12px;font-size:13px">Aktifkan TrustME</a>
                <button type="button" data-no style="${btn};background:none;color:#666">Batal</button></div>`;
            document.body.appendChild(box);
            const q = k => box.querySelector(`[data-${k}]`);
            const say = t => { q("msg").textContent = t; };
            let closed = false;
            const done = txn => {
                closed = true; pending = null; box.remove();
                if (txn) cached = { txn, until: Date.now() + 280000 };
                resolve(txn);
            };
            const guard = fn => async () => { try { await fn(); } catch (e) { say("Tidak berjaya. Cuba lagi."); } };
            const usePin = () => { q("pin").hidden = false; q("usepin").hidden = true; q("ok").textContent = "Sahkan"; };
            let bio;
            findBio(localStorage.getItem("me_user")).then(r => {
                if (!r) return;
                bio = r.bio;
                q("pin").hidden = true; q("usepin").hidden = false; q("ok").textContent = "Sahkan dengan biometrik";
            }).catch(() => {});
            q("usepin").onclick = e => { e.preventDefault(); usePin(); };
            q("no").onclick = () => done(null);
            q("ok").onclick = guard(async () => {
                const dev = await load(localStorage.getItem("me_user"));
                if (!dev) return say("Peranti ini belum aktif TrustME.");
                const ts = Math.floor(Date.now() / 1000);
                const out = await post(api, "authorize", { deviceId: dev.id, ts, ...(q("pin").hidden ? await bioAssert(bio, ts) : { pin: q("pin").value }), signature: await sign(dev, `${ts}`) });
                out.txn ? done(out.txn) : say(out.error);
            });
            q("phone").onclick = guard(async () => {
                const req = await post(api, "request", {});
                if (!req.id) return say(req.error);
                say(`Buka approve.html di telefon dan masukkan nombor ${req.number}`);
                for (let i = 0; i < 40 && !closed; i++) {
                    await new Promise(r => setTimeout(r, 3000));
                    const out = await post(api, "status", { id: req.id });
                    if (!out.waiting) return out.txn ? done(out.txn) : say(out.error);
                }
                say("Tamat masa. Cuba lagi.");
            });
        }));
    };
})();
