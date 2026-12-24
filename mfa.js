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

    async function register(api, d, pin, tac) {
        const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]);
        const out = await post(api, "register", { mfaToken: d.mfaToken, pin, tac, publicKey: enc(await crypto.subtle.exportKey("spki", pair.publicKey)) });
        if (out.id) await wait((await store("readwrite")).put({ id: out.id, key: pair.privateKey, user: d.userName }, d.userName));
        return out;
    }

    window.meDevice = { load, sign, post, all: async () => wait((await store("readonly")).getAll()) };

    window.meMfa = (api, d) => new Promise(resolve => {
        const box = document.createElement("div");
        box.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.75);display:grid;place-items:center;padding:16px";
        const btn = "width:100%;padding:12px;margin-top:8px;border:0;border-radius:10px;font-weight:700";
        box.innerHTML = `<div style="background:#fff;color:#111;border-radius:20px;padding:24px;width:100%;max-width:340px;box-sizing:border-box;text-align:center">
            <h3 style="margin:0 0 12px">Secure Login</h3>
            <input data-pin type="password" inputmode="numeric" maxlength="6" placeholder="PIN 6 digit" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #ccc;border-radius:10px;text-align:center;font-size:20px">
            <input data-tac inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="TAC dari emel" hidden style="width:100%;box-sizing:border-box;padding:12px;margin-top:8px;border:1px solid #ccc;border-radius:10px;text-align:center;font-size:20px">
            <p data-msg style="font-size:14px;margin:12px 0 0"></p>
            <button type="button" data-pinbtn style="${btn};background:#1E1B4B;color:#fff">Sahkan dengan PIN</button>
            <button type="button" data-phone style="${btn};background:#eef;color:#1E1B4B">Luluskan di telefon</button>
            <button type="button" data-reg style="${btn};background:none;color:#1E1B4B">Daftar peranti ini</button>
            <button type="button" data-no style="${btn};background:none;color:#666">Batal</button></div>`;
        document.body.appendChild(box);
        const q = k => box.querySelector(`[data-${k}]`);
        const say = m => { q("msg").textContent = m; };
        let closed = false;
        const done = v => { closed = true; box.remove(); resolve(v); };
        const guard = fn => async () => { try { await fn(); } catch (e) { say("Tidak berjaya. Cuba lagi."); } };
        q("no").onclick = () => done({ error: "Pengesahan dibatalkan" });
        q("pinbtn").onclick = guard(async () => {
            const dev = await load(d.userName);
            if (!dev) return say("Peranti ini belum berdaftar.");
            const out = await post(api, "verify", { mfaToken: d.mfaToken, deviceId: dev.id, pin: q("pin").value, signature: await sign(dev, d.challenge) });
            out.success ? done(out) : say(out.error);
        });
        q("reg").onclick = guard(async () => {
            if (!/^\d{6}$/.test(q("pin").value)) return say("Tetapkan PIN 6 digit dahulu.");
            // tekan pertama: hantar TAC (admin tak perlu)
            if (d.userId !== 0 && q("tac").hidden) {
                const sent = await post(api, "tac", { mfaToken: d.mfaToken });
                if (!sent.sent) return say(sent.error);
                q("tac").hidden = false;
                q("reg").textContent = "Sahkan TAC";
                return say("TAC dihantar ke emel anda. Masukkan TAC, kemudian tekan Sahkan TAC.");
            }
            const out = await register(api, d, q("pin").value, q("tac").value.trim());
            say(out.id ? `Menunggu admin. Beritahu kod ${out.code}. Selepas diluluskan, login semula.` : out.error);
        });
        q("phone").onclick = guard(async () => {
            const req = await post(api, "request", { mfaToken: d.mfaToken });
            if (!req.id) return say(req.error);
            say(`Buka approve.html di telefon dan masukkan nombor ${req.number}`);
            for (let i = 0; i < 40 && !closed; i++) {
                await new Promise(r => setTimeout(r, 3000));
                const out = await post(api, "status", { mfaToken: d.mfaToken, id: req.id });
                if (!out.waiting) return out.success ? done(out) : say(out.error);
            }
            say("Tamat masa. Cuba lagi.");
        });
    });
})();
