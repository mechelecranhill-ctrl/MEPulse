/* TrustME screens: activation wizard and approval popup */
(function () {
    const css = `#tm{--bg:#f8fafc;--card:#fff;--fg:#0f172a;--mut:#64748b;--line:#e2e8f0;--acc:#4f46e5;--ok:#059669;--bad:#e11d48;--warn:#d97706;position:fixed;inset:0;z-index:2147483000;background:var(--bg);color:var(--fg);font:14px/1.5 Inter,system-ui,sans-serif;display:flex;flex-direction:column;user-select:none}
@media(prefers-color-scheme:dark){#tm{--bg:#0f172a;--card:#1e293b;--fg:#f1f5f9;--mut:#94a3b8;--line:#334155;--acc:#818cf8}}
#tm *{box-sizing:border-box}#tm .in{width:100%;max-width:380px;margin:0 auto;flex:1;display:flex;flex-direction:column;overflow:auto;padding:env(safe-area-inset-top,0px) 20px calc(16px + env(safe-area-inset-bottom,0px))}
#tm header{display:flex;justify-content:space-between;align-items:center;padding:14px 0 10px;background:none;color:inherit}#tm header b{font-size:17px;font-weight:800}#tm header em{font-style:normal;color:var(--acc)}
#tm .bar{height:6px;border-radius:9px;background:var(--line);overflow:hidden;flex:none}#tm .bar i{display:block;height:100%;background:linear-gradient(90deg,#4f46e5,#10b981);transition:width .4s}
#tm .mid{flex:1;text-align:center;padding-top:20px}#tm h2{margin:12px 0 6px;font-size:21px;font-weight:800;color:inherit}#tm p{margin:0 auto;max-width:270px;color:var(--mut);font-size:13px}
#tm .ico{width:76px;height:76px;margin:auto;border-radius:24px;display:grid;place-items:center;font-size:34px;background:rgba(79,70,229,.14);color:var(--acc)}#tm .ico.ok{background:rgba(16,185,129,.15);color:var(--ok);border-radius:50%}#tm .ico.bad{background:rgba(244,63,94,.14);color:var(--bad);border-radius:50%}
#tm .card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:14px;margin-top:14px;text-align:left}#tm .row{display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:12px}#tm .row span{color:var(--mut)}#tm .row b{text-align:right}
#tm .note{background:rgba(245,158,11,.12);border-radius:16px;padding:12px;margin-top:12px;font-size:12px;text-align:left}
#tm button{display:block;width:100%;margin-top:10px;padding:14px;border:0;border-radius:16px;box-shadow:none;font:700 14px Inter,system-ui,sans-serif;cursor:pointer;background:var(--acc);color:#fff}
#tm button.ghost{background:none;color:var(--mut)}#tm button.go{background:var(--ok)}#tm button.no{background:none;border:1px solid var(--bad);color:var(--bad)}#tm button:disabled{opacity:.5}
#tm .x{width:34px;height:34px;margin:0;padding:0;border-radius:50%;background:var(--line);color:var(--fg)}
#tm .dots{display:flex;gap:16px;justify-content:center;margin:24px 0 10px}#tm .dots i{width:14px;height:14px;border-radius:50%;border:2px solid var(--line)}#tm .dots i.on{background:var(--acc);border-color:var(--acc)}
#tm .err{min-height:20px;color:var(--bad);font-size:12px;font-weight:600}
#tm .pad{display:grid;grid-template-columns:repeat(3,58px);gap:14px 26px;justify-content:center}#tm .pad button{width:58px;height:58px;margin:0;padding:0;border-radius:50%;background:var(--card);color:var(--fg);border:1px solid var(--line);font-size:22px}#tm .pad button.del{grid-column:3;background:none;border:0}#tm .pad button.z{grid-column:2}
#tm .otp{display:flex;gap:8px;justify-content:center;margin:24px 0 8px}#tm .otp input{width:44px;height:52px;padding:0;text-align:center;font-size:20px;font-weight:700;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--fg)}`;
    const el = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d; };
    const safe = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    const device = () => /iPhone/.test(navigator.userAgent) ? "iPhone" : /iPad/.test(navigator.userAgent) ? "iPad" : /Android/.test(navigator.userAgent) ? "Android phone" : /Mac/.test(navigator.userAgent) ? "Mac" : "Computer";
    function shell() {
        document.getElementById("tm")?.remove();
        const root = el(`<style>${css}</style><div class="in"><header><b>🛡️ Trust<em>ME</em></b><span></span><button class="x" aria-label="Close">✕</button></header><div class="bar"><i></i></div><div class="mid"></div><div class="foot"></div></div>`);
        root.id = "tm";
        root.setAttribute("role", "dialog");
        document.body.appendChild(root);
        const q = s => root.querySelector(s);
        const view = { root, q, badge: q("header span"), x: q(".x"),
            show(body, buttons = [], progress) {
                q(".mid").innerHTML = body;
                q(".bar").hidden = !progress;
                if (progress) q(".bar i").style.width = progress * 25 + "%";
                view.badge.textContent = progress ? `${progress}/4` : "";
                q(".foot").replaceChildren(...buttons.map(([label, fn, cls]) => {
                    const b = document.createElement("button");
                    b.textContent = label; b.className = cls || ""; b.onclick = fn;
                    return b;
                }));
            },
            close() { root.remove(); } };
        return view;
    }
    // keypad with dots; resolves when all digits are entered
    function digits(view, title, sub, length, progress, error = "") {
        return new Promise(done => {
            let value = "";
            view.show(`<h2>${title}</h2><p>${sub}</p><div class="dots">${"<i></i>".repeat(length)}</div><div class="err">${safe(error)}</div><div class="pad"></div>`, [], progress);
            const press = k => {
                value = k === "⌫" ? value.slice(0, -1) : (value + k).slice(0, length);
                view.root.querySelectorAll(".dots i").forEach((d, i) => d.className = i < value.length ? "on" : "");
                if (value.length === length) setTimeout(() => done(value), 180);
            };
            for (const k of [..."1234567890", "⌫"]) {
                const b = document.createElement("button");
                b.textContent = k; b.className = k === "0" ? "z" : k === "⌫" ? "del" : "";
                b.onclick = () => press(k);
                view.q(".pad").appendChild(b);
            }
        });
    }
    function otp(view, sendTac, error) {
        return new Promise(done => {
            let left = 60;
            view.show(`<div class="ico">✉️</div><h2>Verify TAC</h2><p>We sent a 6-digit code to your company email.</p><div class="otp">${'<input inputmode="numeric" maxlength="1">'.repeat(6)}</div><div class="err">${safe(error)}</div><p class="re"></p>`,
                [["Resend code", async () => { if (left > 0) return; const s = await sendTac(); view.q(".err").textContent = s.sent ? "A new code was sent." : s.error; left = 60; }, "ghost"]], 2);
            const boxes = [...view.root.querySelectorAll(".otp input")];
            const timer = setInterval(() => { if (!boxes[0].isConnected) return clearInterval(timer); left--; view.q(".re").textContent = left > 0 ? `Resend available in ${left}s` : ""; }, 1000);
            boxes.forEach((box, i) => {
                box.oninput = () => {
                    box.value = box.value.replace(/\D/g, "").slice(-1);
                    if (box.value) boxes[i + 1]?.focus();
                    const code = boxes.map(b => b.value).join("");
                    if (code.length === 6) done(code);
                };
                box.onkeydown = e => { if (e.key === "Backspace" && !box.value) boxes[i - 1]?.focus(); };
            });
            boxes[0].focus();
        });
    }
    // steps: intro, TAC (if needed), create + confirm PIN, result
    async function activate({ needTac, canLose, sendTac, submit, onClose = () => location.reload() }) {
        const view = shell();
        view.x.onclick = onClose;
        const lost = await new Promise(done => view.show(`<div class="ico">🛡️</div><h2>Activate TrustME</h2><p>Protect every transaction with faster, safer digital approval.</p><div class="card"><div class="row"><span>Device detected</span><b>${device()}</b></div></div><div class="card"><b>Up to 3 devices</b><p>Only your registered devices can approve your transactions.</p></div><div class="card"><b>Instant approval</b><p>Approve with one PIN, no waiting for SMS.</p></div>`,
            [["Activate now →", () => done(false)], ...(canLose ? [["My old device is lost", () => done(true), "ghost"]] : [])], 1));
        const tacOn = needTac || lost;
        let tac = "", error = "";
        for (;;) {
            if (tacOn && !tac) {
                const sent = await sendTac();
                tac = await otp(view, sendTac, sent.sent ? error : sent.error);
            }
            const pin = await digits(view, "Create your PIN", "Set a new 6-digit PIN to approve TrustME transactions.", 6, 3, error);
            if (await digits(view, "Confirm your PIN", "Enter the 6-digit PIN again.", 6, 3) !== pin) { error = "PINs do not match. Try again."; continue; }
            const out = await submit(pin, tac, lost);
            if (!out.error) return { view, out };
            error = out.error;
            if (/TAC/.test(error)) tac = "";
        }
    }
    function result(view, kind, title, text, button = "Done", fn = () => view.close()) {
        view.show(`<div class="ico ${kind}">${kind === "ok" ? "✓" : kind === "bad" ? "✕" : "⏱"}</div><h2>${title}</h2><p>${safe(text)}</p>`, [[button, fn]]);
        view.x.onclick = fn;
    }
    // approval popup: details, 60 s timer, approve or reject
    function approve({ api, dev, r }) {
        return new Promise(finish => {
            const info = JSON.parse(r.agent), view = shell(), end = () => { view.close(); finish(); };
            const post = async (action, id, extra) => {
                const ts = Math.floor(Date.now() / 1000);
                return meDevice.post(api, action, { deviceId: dev.id, ts, id: r.id, ...extra, signature: await meDevice.sign(dev, `${ts}:${r.id}:${id}`) });
            };
            let over = false;
            const stop = () => { over = true; clearInterval(timer); };
            const tick = () => {
                const left = Math.max(0, r.expires - Math.floor(Date.now() / 1000));
                const t = view.q(".left");
                if (t) { t.textContent = `00:${String(left).padStart(2, "0")}`; view.q(".t i").style.width = left / .6 + "%"; }
                if (!left) { stop(); result(view, "", "Session expired", "This request expired to keep your account safe.", "Done", end); }
            };
            const reject = async () => { stop(); await post("reject", "reject"); result(view, "bad", "Request rejected", "Nothing was approved. If this was not you, change your password and tell the admin.", "Done", end); };
            const accept = async () => {
                let replace; // number matching applies to every request
                const number = await digits(view, "Match the number", "Enter the number shown on the other screen.", 2);
                if (info.enroll && r.slots) replace = await new Promise(done => view.show("<h2>Replace a device</h2><p>You already have 3 devices. Choose one to remove.</p>",
                    r.slots.map(d => [`${d.created_at.slice(0, 10)} · ${d.label.slice(0, 40)}`, () => done(d.id), "no"])));
                const pin = await digits(view, "Enter PIN", "Enter this device’s 6-digit PIN to approve.", 6);
                if (over) return;
                stop();
                view.show('<div class="ico">⏳</div><h2>Verifying…</h2><p>Contacting the TrustME server.</p>');
                const out = await post("approve", number, { number, pin, replace });
                out.success ? result(view, "ok", "Approved", info.summary, "Done", end) : result(view, "bad", "Not approved", out.error, "Done", end);
            };
            view.x.onclick = () => { stop(); end(); };
            view.show(`<div class="card t" style="margin:0"><div class="row"><span>Confirm before time runs out</span><b class="left"></b></div><div class="bar"><i></i></div></div><div class="card" style="text-align:center"><span style="color:var(--warn);font-weight:700">${info.enroll ? "New device" : "Transaction approval"}</span><h2 style="font-size:18px">${safe(info.summary)}</h2><div class="row"><span>Reference</span><b>${safe(r.id.slice(0, 8).toUpperCase())}</b></div><div class="row"><span>Date &amp; time</span><b>${new Date().toLocaleString("en-GB")}</b></div><div class="row"><span>Approving device</span><b>${device()}</b></div></div><div class="note">Check that all details are correct. <b>Only approve</b> what you started yourself.</div>`,
                [["✓ Approve", accept, "go"], ["✕ Reject", reject, "no"]]);
            const timer = setInterval(tick, 1000);
            tick();
        });
    }
    // after activation: consent, then signature and initial (skipped if already saved)
    async function onboard(api, change) {
        const id = localStorage.getItem("staff_id");
        if (id === "0") return true;
        if (!id || sessionStorage.getItem("tm_later")) return false;
        const need = await meDevice.post(api, "need", {});
        if (need.error) return false;
        const rows = await fetch(`${api}/rest/v1/staff?id=eq.${id}&select=signature,initial`, { cache: "no-store" }).then(x => x.json());
        const missing = ["signature", "initial"].filter(k => need[k] && (change || !rows[0]?.[k]));
        if (need.consented && !missing.length) return true;
        const view = shell();
        let skip;
        const skipped = new Promise(done => skip = done);
        const later = () => { sessionStorage.setItem("tm_later", "1"); view.close(); skip(false); };
        view.x.onclick = later;
        (async () => {
        if (!need.consented) {
            const agreed = await new Promise(done => view.show(`<div class="ico">✍️</div><h2>Consent to use your signature</h2><div class="card">Your <b>initial</b> stamps Blue Forms you submit. Your <b>signature</b> stamps documents you approve.<p style="margin-top:8px">Both are stored in the M&amp;E Connect database and shown on related documents. A TrustME stamp counts as your action, so protect your PIN. To withdraw consent, contact the admin.</p></div>`,
                [["I agree", () => done(true)], ["I do not agree", () => done(false), "ghost"]]));
            if (!agreed || !(await meDevice.post(api, "consent", {})).success) { later(); return; }
        }
        for (const kind of missing) {
            await new Promise(done => {
                view.show(`<div class="ico">✍️</div><h2>Upload your ${kind}</h2><p>JPG or PNG, max 500 KB.</p><div class="card"><input type="file" accept="image/png,image/jpeg" aria-label="${kind} file"><img alt="" hidden style="display:block;max-width:100%;max-height:140px;margin:12px auto 0;background:#fff;border-radius:12px"></div><div class="err"></div>`,
                    [["Save and continue", save], ["Later", later, "ghost"]]);
                let data = "";
                view.q("input").onchange = e => {
                    const file = e.target.files[0];
                    data = "";
                    if (!file || !/^image\/(png|jpeg)$/.test(file.type) || file.size > 500000) return view.q(".err").textContent = "Use JPG or PNG, max 500 KB.";
                    const reader = new FileReader();
                    reader.onload = () => { data = reader.result; view.q("img").src = data; view.q("img").hidden = false; view.q(".err").textContent = ""; };
                    reader.readAsDataURL(file);
                };
                async function save() {
                    if (!data) return view.q(".err").textContent = "Choose a file first.";
                    view.root.style.display = "none"; // the TrustME PIN prompt for this change must be visible
                    const res = await fetch(`${api}/staff/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [kind]: data }) }).catch(() => null);
                    view.root.style.display = "";
                    if (res?.ok) return done();
                    view.q(".err").textContent = "Could not save. Try again.";
                }
            });
        }
        result(view, "ok", "All set!", "Your signature details are saved.", "Continue", () => { view.close(); skip(true); });
        })();
        return skipped;
    }
    window.TrustMEUI = { screen: shell, activate, approve, result, onboard };
})();
