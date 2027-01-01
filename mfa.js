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
        const watch = async () => {
            if (busy || document.hidden) return;
            busy = true;
            try {
                const user = localStorage.getItem("me_user") || (await window.meDevice.all())[0]?.user;
                const dev = user && await load(user);
                const list = dev && await post(API, "pending", await proof(dev, ":pending", true));
                const r = Array.isArray(list) && Date.now() - (window.meAskedAt || 0) > 70000 && list.find(x => !window.meSeen?.has(x.id));
                if (r) {
                    await ui(); // muatkan popup jika page ini belum ada
                    (window.meSeen ||= new Set()).add(r.id);
                    await TrustMEUI.approve({ api: API, dev, r });
                }
            } catch (_) { } finally { busy = false; }
        };
        window.mePolling = setInterval(watch, 3000);
        addEventListener("load", () => setTimeout(watch, 500));
        document.addEventListener("visibilitychange", watch);
        navigator.serviceWorker?.addEventListener("message", watch);
    }

    // popup sahkan transaksi; pulangkan token sekali guna, atau null jika batal
    let pending;
    const ui = () => window.TrustMEUI ? Promise.resolve() : new Promise((ok, no) => {
        const x = document.createElement("script");
        x.src = "trustme-ui.js"; x.onload = ok; x.onerror = no;
        document.head.appendChild(x);
    });
    window.meTxn = (api, ask) => {
        if (pending) return pending.then(() => window.meTxn(api, ask));
        return (pending = ui()
            .then(() => window.TrustMEUI.confirm({ api, ask, dev: () => load(localStorage.getItem("me_user")), bioRecord, bioAssert }))
            .catch(() => null)
            .finally(() => { pending = null; }));
    };
})();
