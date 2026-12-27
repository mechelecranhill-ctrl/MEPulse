/* TrustME screens: activation wizard and approval popup */
(function () {
    const css = `@import url("https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap");
#tm{--bg:#f8fafc;--out:#f1f5f9;--card:#fff;--soft:#f1f5f9;--fg:#0f172a;--mut:#64748b;--line:#e2e8f0;--acc:#4f46e5;position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:radial-gradient(rgba(100,116,139,.18) 1px,transparent 1px) 0 0/24px 24px,var(--out);color:var(--fg);font:12px/1.5 "Inter",Inter,system-ui,sans-serif;user-select:none}
@media(prefers-color-scheme:dark){#tm{--bg:#0f172a;--out:#070b14;--card:#1e293b;--soft:#334155;--fg:#f1f5f9;--mut:#94a3b8;--line:#334155;--acc:#818cf8}}
#tm *{box-sizing:border-box}#tm .in{width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;background:var(--bg);padding-top:env(safe-area-inset-top,0px)}
@media(min-width:600px){#tm .in{width:380px;height:min(780px,94vh);border-radius:44px;border:8px solid #0f172a;box-shadow:0 30px 70px -15px rgba(0,0,0,.45)}}
#tm header{display:flex;align-items:center;justify-content:space-between;padding:12px 20px;margin:0;background:none;color:inherit;border-bottom:1px solid var(--line)}
#tm .logo{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px}#tm .logo i{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;color:#fff;background:linear-gradient(135deg,#4f46e5,#1d4ed8)}#tm .logo em{font-style:normal;color:var(--acc)}#tm .logo small{display:block;font-size:10px;font-weight:500;color:#10b981}
#tm.ap .logo{font-size:16px}#tm.ap .logo i{width:36px;height:36px;border-radius:12px;color:#0f172a;background:linear-gradient(135deg,#fbbf24,#d97706)}#tm.ap .logo em{color:#f59e0b}#tm:not(.ap) .logo small{display:none}
#tm .x{order:-1;width:32px;height:32px;margin:0;padding:0;border-radius:50%;background:var(--soft);color:var(--mut)}#tm.ap .x{order:2}#tm.ap .step{display:none}
#tm .step{min-width:32px;text-align:center;font-size:11px;font-weight:600;color:var(--acc)}
#tm .bar{height:6px;margin:10px 20px 0;border-radius:9px;background:var(--line);overflow:hidden;flex:none}#tm .bar i{display:block;height:100%;background:linear-gradient(90deg,#4f46e5,#10b981);transition:width .5s}
#tm .mid{flex:1;overflow:auto;padding:16px 20px;text-align:center}#tm .foot{padding:0 20px calc(16px + env(safe-area-inset-bottom,0px))}
#tm h2{margin:10px 0 6px;font-size:20px;font-weight:800;color:inherit}#tm p{margin:0 auto;max-width:260px;color:var(--mut)}
#tm .ico{width:80px;height:80px;margin:6px auto 12px;border-radius:24px;display:grid;place-items:center;font-size:36px;background:linear-gradient(135deg,rgba(79,70,229,.15),rgba(16,185,129,.15));border:1px solid rgba(99,102,241,.25);color:var(--acc)}
#tm .ico.ok,#tm .ico.bad,#tm .ico.wait{width:96px;height:96px;border:0;border-radius:50%;font-size:44px}#tm .ico.ok{background:rgba(16,185,129,.15);color:#059669}#tm .ico.bad{background:rgba(244,63,94,.15);color:#e11d48}#tm .ico.wait{background:rgba(245,158,11,.15);color:#d97706}
#tm .pill{display:inline-block;padding:3px 12px;border-radius:99px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;background:rgba(16,185,129,.14);color:#059669}#tm .pill.bad{background:rgba(244,63,94,.14);color:#e11d48}#tm .pill.wait{background:rgba(245,158,11,.14);color:#d97706}
#tm .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin-top:12px;text-align:left;box-shadow:0 1px 3px rgba(0,0,0,.05)}
#tm .row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:5px 0}#tm .row>span{color:var(--mut)}#tm .row b{text-align:right}
#tm .feat{display:flex;gap:12px;text-align:left}#tm .feat i,#tm .av{flex:none;width:28px;height:28px;border-radius:10px;display:grid;place-items:center;font-style:normal;background:rgba(79,70,229,.12);color:var(--acc)}#tm .feat p{margin:0;font-size:11px}
#tm .av{width:44px;height:44px;border-radius:16px;font-weight:700;color:#fff;background:linear-gradient(135deg,#10b981,#0d9488)}
#tm .label{font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--mut)}#tm .big{font-size:24px;font-weight:800;line-height:1.25}
#tm .note{display:flex;gap:10px;margin-top:12px;padding:12px;border-radius:16px;text-align:left;font-size:11px;background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.3)}
#tm button{display:block;width:100%;margin:10px 0 0;padding:14px;border:0;border-radius:16px;box-shadow:none;font:700 14px "Inter",Inter,system-ui,sans-serif;cursor:pointer;background:#4f46e5;color:#fff}#tm button:active{transform:scale(.98)}
#tm button.go{background:#059669}#tm button.no{background:none;border:1px solid #fda4af;color:#e11d48}#tm button.ghost{background:var(--soft);color:var(--fg);font-size:12px;padding:10px}#tm button.amber{background:#f59e0b;color:#020617}
#tm .dots{display:flex;gap:16px;justify-content:center;margin:22px 0 8px}#tm .dots i{width:14px;height:14px;border-radius:50%;border:2px solid var(--line)}#tm .dots i.on{background:var(--acc);border-color:var(--acc);transform:scale(1.1)}
#tm .err{min-height:20px;color:#f43f5e;font-weight:500}
#tm .pad{display:grid;grid-template-columns:repeat(3,56px);gap:14px 28px;justify-content:center;margin-top:12px}#tm .pad button{width:56px;height:56px;margin:0;padding:0;border-radius:50%;background:var(--card);color:var(--fg);border:1px solid var(--line);font-size:20px;font-weight:600}#tm .pad button.del{grid-column:3;background:none;border:0;color:var(--mut)}#tm .pad button.z{grid-column:2}
#tm .otp{display:flex;gap:8px;justify-content:center;margin:26px 0 8px}#tm .otp input{width:44px;height:52px;padding:0;text-align:center;font-size:20px;font-weight:700;border-radius:12px;border:2px solid var(--line);background:var(--card);color:var(--fg)}#tm .otp input:focus{border-color:var(--acc);outline:0}
#tm .spin{width:64px;height:64px;margin:30% auto 20px;border-radius:50%;border:4px solid var(--line);border-top-color:#f59e0b;animation:tmspin 1s linear infinite}@keyframes tmspin{to{transform:rotate(360deg)}}`;
    const el = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d; };
    const safe = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
    const device = () => /iPhone/.test(navigator.userAgent) ? "iPhone" : /iPad/.test(navigator.userAgent) ? "iPad" : /Android/.test(navigator.userAgent) ? "Android phone" : /Mac/.test(navigator.userAgent) ? "Mac" : "Computer";
    function shell() {
        document.getElementById("tm")?.remove();
        const root = el(`<style>${css}</style><div class="in"><header><div class="logo"><i>🛡</i><span>Trust<em>ME</em><small>✓ Protected &amp; encrypted</small></span></div><span class="step"></span><button class="x" aria-label="Close">✕</button></header><div class="bar"><i></i></div><div class="mid"></div><div class="foot"></div></div>`);
        root.id = "tm";
        root.setAttribute("role", "dialog");
        document.body.appendChild(root);
        const q = s => root.querySelector(s);
        const view = { root, q, badge: q(".step"), x: q(".x"),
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
        const lost = await new Promise(done => view.show(`<div class="ico">🛡️</div><h2>Activate TrustME</h2><p>Protect every transaction with faster, safer digital approval.</p><div class="card"><div class="row"><span class="label">Device detected</span><span class="pill">● Secure connection</span></div><div class="row" style="justify-content:flex-start"><span class="av" style="background:var(--soft)">📱</span><div><b style="font-size:14px">${device()}</b><br><span style="color:var(--mut)">${/Edg/.test(navigator.userAgent) ? "Edge" : /Chrome|CriOS/.test(navigator.userAgent) ? "Chrome" : "Safari / browser"}</span></div></div></div><div class="card feat"><i>📱</i><div><b>One account, up to 3 devices</b><p>Only your registered devices can approve your transactions.</p></div></div><div class="card feat"><i>⚡</i><div><b>Instant approval</b><p>Approve with your PIN, without waiting for SMS.</p></div></div>`,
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
    function result(view, kind, title, text, button = "Done", fn = () => view.close(), rows = []) {
        const look = { ok: ["✓", "Success", ""], bad: ["✕", "Cancelled", "bad"] }[kind] || ["⏱", /expired/i.test(title) ? "Timed out" : "Pending", "wait"];
        view.show(`<div class="ico ${kind || "wait"}" style="margin-top:36px">${look[0]}</div><span class="pill ${look[2]}">${look[1]}</span><h2 style="font-size:24px">${title}</h2><p>${safe(text)}</p>${rows.length ? `<div class="card">${rows.map(([k, v]) => `<div class="row"><span>${k}</span><b>${safe(v)}</b></div>`).join("")}</div>` : ""}`,
            [[button, fn, /expired/i.test(title) ? "amber" : ""]]);
        view.x.onclick = fn;
    }
    // approval popup: details, 60 s timer, approve or reject
    function approve({ api, dev, r }) {
        return new Promise(finish => {
            const info = JSON.parse(r.agent), ref = r.id.slice(0, 8).toUpperCase(), view = shell(), end = () => { view.close(); finish(); };
            const post = async (action, id, extra) => {
                const ts = Math.floor(Date.now() / 1000);
                return meDevice.post(api, action, { deviceId: dev.id, ts, id: r.id, ...extra, signature: await meDevice.sign(dev, `${ts}:${r.id}:${id}`) });
            };
            view.root.className = "ap";
            let over = false;
            const stop = () => { over = true; clearInterval(timer); };
            const tick = () => {
                const left = Math.max(0, r.expires - Math.floor(Date.now() / 1000));
                const t = view.q(".left");
                if (t) { t.textContent = `00:${String(left).padStart(2, "0")}`; view.q(".t i").style.width = left / .6 + "%"; }
                if (!left) { stop(); result(view, "", "Session expired", "This request expired to keep your account safe.", "Done", end); }
            };
            const reject = async () => { stop(); await post("reject", "reject"); result(view, "bad", "Request rejected", "Nothing was approved.", "Done", end);
                const b = document.createElement("button");
                b.textContent = "Not you? Secure my account"; b.className = "no"; b.onclick = () => location.href = "reset-password.html";
                view.q(".foot").prepend(b); };
            const accept = async () => {
                let replace; // number matching applies to every request
                const number = await digits(view, "Match the number", "Enter the number shown on the other screen.", 2);
                if (info.enroll && r.slots) replace = await new Promise(done => view.show("<h2>Replace a device</h2><p>You already have 3 devices. Choose one to remove.</p>",
                    r.slots.map(d => [`${d.created_at.slice(0, 10)} · ${d.label.slice(0, 40)}`, () => done(d.id), "no"])));
                const pin = await digits(view, "Enter PIN", "Enter this device’s 6-digit PIN to approve.", 6);
                if (over) return;
                stop();
                view.show('<div class="spin"></div><h2>Verifying transaction…</h2><p>Contacting the TrustME security server.</p>');
                const out = await post("approve", number, { number, pin, replace });
                out.success ? result(view, "ok", "Transaction approved", "Your TrustME confirmation was received.", "Done / Back", end, [["Details", info.summary], ["Reference", ref]]) : result(view, "bad", "Not approved", out.error, "Done", end);
            };
            view.x.onclick = () => { stop(); end(); };
            const [head, ...rest] = info.summary.split(":");
            view.show(`<div class="card t" style="margin:0"><div class="row"><span>🕒 Confirm before time runs out</span><b class="left" style="font-size:14px;color:#d97706"></b></div><div class="bar" style="margin:4px 0 0;height:8px"><i style="background:#f59e0b"></i></div></div>
<div class="card" style="border-radius:24px;padding:20px"><div style="text-align:center;padding-bottom:14px;border-bottom:1px dashed var(--line)"><span class="pill wait">${info.enroll ? "New device" : "Transaction approval"}</span><div class="label" style="margin-top:10px">${info.enroll ? "Request" : "Transaction"}</div><div class="big">${safe(head)}</div></div>
<div class="row" style="justify-content:flex-start;padding:14px 0;border-bottom:1px solid var(--line)"><span class="av" style="color:#fff">ME</span><div style="min-width:0;text-align:left"><div class="label">Details</div><b>${safe(rest.join(":").trim() || "M&E Connect")}</b></div></div>
<div class="row"><span>Reference</span><b>${ref}</b></div><div class="row"><span>Date &amp; time</span><b>${new Date().toLocaleString("en-GB")}</b></div><div class="row"><span>📱 Device</span><b>${device()}</b></div></div>
<div class="note"><span>⚠️</span><span>Check that all details are correct. <b>Only approve</b> transactions you made yourself.</span></div>`,
                [["✓ Approve transaction", accept, "go"], ["✕ Reject request", reject, "no"]]);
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
