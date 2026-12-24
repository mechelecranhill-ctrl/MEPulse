// Pengesahan passkey selepas password betul
(function () {
    const enc = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const dec = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));

    async function run(api, d) {
        const challenge = dec(d.challenge);
        let cred, body;
        if (d.mfa === "register") {
            cred = await navigator.credentials.create({ publicKey: {
                challenge, rp: { id: d.rpId, name: "M&E Connect" },
                user: { id: new TextEncoder().encode(d.userId), name: d.userName, displayName: d.userName },
                pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
                authenticatorSelection: { userVerification: "required", residentKey: "preferred" }
            } });
            const r = cred.response;
            body = { authenticatorData: enc(r.getAuthenticatorData()), publicKey: enc(r.getPublicKey()), alg: r.getPublicKeyAlgorithm() };
        } else {
            cred = await navigator.credentials.get({ publicKey: {
                challenge, rpId: d.rpId, userVerification: "required",
                allowCredentials: d.ids.map(id => ({ type: "public-key", id: dec(id) }))
            } });
            body = { authenticatorData: enc(cred.response.authenticatorData), signature: enc(cred.response.signature) };
        }
        const res = await fetch(api + "/mfa/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...body, tac: d.tac, mfaToken: d.mfaToken, id: cred.id, clientDataJSON: enc(cred.response.clientDataJSON) })
        });
        return res.json();
    }

    window.meMfa = (api, d) => new Promise(resolve => {
        const box = document.createElement("div");
        box.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.75);display:grid;place-items:center;padding:16px";
        box.innerHTML = `<div style="background:#fff;color:#111;border-radius:20px;padding:24px;max-width:340px;text-align:center;font-family:inherit">
            <h3 style="margin:0 0 8px">${d.mfa === "register" ? "Daftar peranti ini" : "Sahkan identiti anda"}</h3>
            <p style="margin:0 0 16px;font-size:14px">Guna cap jari, muka atau PIN peranti.</p>
            ${d.needTac ? `<input data-tac inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="TAC dari emel" style="width:100%;box-sizing:border-box;padding:12px;margin-bottom:12px;border:1px solid #ccc;border-radius:10px;text-align:center;font-size:18px">` : ""}
            <p data-msg style="color:#b91c1c;font-size:13px"></p>
            <button type="button" data-ok style="width:100%;padding:12px;border:0;border-radius:10px;background:#1E1B4B;color:#fff;font-weight:700">Teruskan</button>
            <button type="button" data-no style="width:100%;padding:10px;border:0;background:none;color:#555">Batal</button></div>`;
        document.body.appendChild(box);
        const done = v => { box.remove(); resolve(v); };
        const ok = box.querySelector("[data-ok]");
        box.querySelector("[data-no]").onclick = () => done({ error: "Pengesahan dibatalkan" });
        ok.onclick = async () => {
            ok.disabled = true;
            try {
                const tac = box.querySelector("[data-tac]")?.value.trim();
                if (d.needTac && !/^\d{6}$/.test(tac)) { box.querySelector("[data-msg]").textContent = "Masukkan TAC 6 digit."; ok.disabled = false; return; }
                const out = await run(api, { ...d, tac });
                if (d.needTac && out.error) { box.querySelector("[data-msg]").textContent = out.error; ok.disabled = false; return; }
                done(out);
            }
            catch (e) { box.querySelector("[data-msg]").textContent = "Tidak berjaya. Cuba lagi."; ok.disabled = false; }
        };
    });
})();
