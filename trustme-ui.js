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
    // tick berjaya sama gaya dengan page Profile
    const tickCss = "#tm .ico.ok{width:80px;height:80px;border-radius:50%;background:#ecfdf5;color:#059669;border:2px solid #6ee7b7;box-shadow:0 0 0 8px rgba(16,185,129,.2);animation:tickpop .5s cubic-bezier(.34,1.56,.64,1)}@keyframes tickpop{from{scale:.5;opacity:0}}@media(prefers-reduced-motion:reduce){#tm .ico.ok{animation:none}}";
    // tema popup Profile: stepper dengan penunjuk squishy
    const stepCss = `.tmsteps{position:relative;display:flex;justify-content:center;align-items:center;gap:6px;list-style:none;padding:0;margin:6px 0 4px;font:500 11px/1.5 Inter,system-ui,sans-serif;color:#64748b;flex:none}.tmsteps li{display:flex;align-items:center;gap:5px;cursor:default;user-select:none;-webkit-tap-highlight-color:transparent}.tmsteps li+li::before{content:"";width:18px;height:2px;background:#d9dbe8}.tmsteps b{position:relative;z-index:1;width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#eef0f6}.tmsteps .on{color:#1f2340;font-weight:700}.tmsteps .on b{background:transparent;color:#fff}.tmsteps .done{color:#047857}.tmsteps .done b{background:#10b981;color:#fff}.tmsteps .ind{position:absolute;left:0;top:0;width:0;height:0;border-radius:99px;background:#4f46e5;pointer-events:none}.tmsteps li{position:static;padding:0;font-size:11px}.tmsteps li::before{all:unset}.tmsteps li+li::before{content:"";width:18px;height:2px;background:#d9dbe8}.tmsteps li::after{content:none!important}.tmdot{width:8px;height:8px;margin:0 12px;border-radius:50%;background:#10b981}`;
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    // sama seperti Profile: memanjang masa bergerak, penyet dan lantun bila sampai
    function glide(ind, to) {
        if (!to || !to.offsetWidth) return;
        const x = to.offsetLeft, y = to.offsetTop, w = to.offsetWidth, h = to.offsetHeight, a = ind.offsetLeft, had = ind.offsetWidth;
        const box = (l, wd, ht) => ({ left: l + "px", width: wd + "px", top: y + (h - ht) / 2 + "px", height: ht + "px" });
        ind.getAnimations().forEach(n => n.cancel());
        Object.assign(ind.style, box(x, w, h));
        if (!had || a === x || calm()) return;
        const dx = x - a, shape = s => box(x + (dx > 0 ? -w * s : 0), w * (1 + s), h * (1 - s * .6));
        ind.animate([box(a, had, h), { ...box(Math.min(a, x) + Math.abs(dx) * .15, w + Math.abs(dx) * .7, h * .78), offset: .35 },
            { ...shape(-.28), offset: .62 }, { ...shape(.12), offset: .8 }, { ...shape(-.04), offset: .91 }, box(x, w, h)], { duration: 600, easing: "ease-in-out" });
    }
    function stepper(doc, labels) {
        const ol = doc.createElement("ol");
        ol.className = "tmsteps";
        ol.innerHTML = '<i class="ind" aria-hidden="true"></i>' + labels.map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join("");
        ol.querySelectorAll("li").forEach(li => li.onpointerdown = () => calm() || li.animate({ scale: ["1 1", "1.12 0.82", "0.9 1.12", "1.05 0.95", "1 1"] }, { duration: 500, easing: "ease-out" }));
        const set = n => {
            ol.querySelectorAll("li").forEach((li, i) => {
                li.className = i + 1 < n ? "done" : i + 1 === n ? "on" : "";
                li.firstElementChild.textContent = i + 1 < n ? "✓" : i + 1;
            });
            const ind = ol.querySelector(".ind"), on = ol.querySelector(".on b");
            ind.hidden = !on;
            requestAnimationFrame(() => glide(ind, on));
        };
        return { ol, set };
    }
    // kad popup untuk skrin consent, tandatangan dan initial
    const sheetCss = `#tm.sh{--bg:#fff;--card:#f9fafc;--soft:#eef0f6;--fg:#1f2340;--mut:#5d6077;--line:#e2e8f0;--acc:#4f46e5;background:rgba(15,23,42,.45);backdrop-filter:blur(2px);align-items:flex-end}html #tm.sh .in{width:100%;max-width:380px;height:min(620px,94dvh);border:0;border-radius:24px;background:#fff;zoom:1;animation:tmpop .22s ease-out}@keyframes tmpop{from{opacity:0;translate:0 14px}}@media(min-width:600px){#tm.sh{align-items:center}html #tm.sh .in{border-radius:24px}}#tm.sh header{border:0;padding:14px 20px 4px}#tm.sh .step,#tm.sh .bar,#tm.sh .logo small{display:none}#tm.sh .x{background:#e2e8f0}#tm.sh .logo{font-size:16px;gap:4px}#tm.sh .logo i{width:18px;height:18px;background:none;color:#1f2340}#tm.sh .logo i svg{width:100%;height:100%}#tm.sh h2{font-family:Fraunces,Georgia,serif;font-weight:700}#tm.sh .ico{width:76px;height:76px;border-radius:50%;background:#fff;border:1px solid #c7d2fe;box-shadow:0 10px 24px rgba(79,70,229,.15);font-size:32px;color:#4f46e5}#tm.sh .ico svg{width:36px;height:36px}html #tm.sh .mid .card p{max-width:none;margin:8px 0 0}html #tm.sh .card{line-height:1.6}html #tm.sh .card{border-radius:16px}html #tm.sh .card input[type=file]{width:100%;margin:0;font-size:13px;padding:12px;border:1px solid var(--line);border-radius:12px}html #tm.sh .card input[type=file]::file-selector-button{margin-right:8px;padding:6px 12px;border:1px solid var(--line);border-radius:8px;background:#eef0f6;color:var(--fg);font:600 13px Inter,system-ui,sans-serif;cursor:pointer}html #tm.sh .card figure>div{border-radius:12px!important}#tm.sh button.ghost{background:none;color:var(--mut)}`;
    // gaya sama untuk halaman aktivasi (iframe tm-activate.html)
    const frameCss = `html,body{background:transparent!important}body{background:rgba(15,23,42,.45)!important;display:flex!important;align-items:flex-end!important;justify-content:center;color:#1f2340}html body>div#tmSheet.relative.sheetx{width:100%!important;max-width:380px!important;height:min(700px,94dvh)!important;max-height:94dvh!important;flex:none;zoom:1;overflow:hidden;background:#fff;border:0;border-radius:24px}#tmSheet h2{font-family:Fraunces,Georgia,serif;font-weight:700}#tmSheet header span.font-extrabold{font-size:16px}#tmSheet header .w-6.h-6{background:none;color:#1f2340;box-shadow:none}@media(min-width:600px){body{align-items:center!important}html body>div#tmSheet.relative.sheetx{border-radius:24px}}#tmSheet header{border:0;padding:14px 20px 4px}#tmSheet header>div:first-child{margin:0}#tmSheet .step-panel{height:auto!important;min-height:100%!important}#tmSheet #step1:not(.hidden){display:flex!important;padding:20px}#tmSheet #step1>div:first-child{display:block}#tmSheet #step1>div:first-child>*+*{margin-top:12px!important}#tmSheet #step1 h2{font-size:20px}`;
    function shell(over) {
        if (!over) document.getElementById("tm")?.remove(); // over: popup di atas page yang sedia ada
        const root = el(`<style>${css}${tickCss}${stepCss}${sheetCss}</style><div class="in"><header><div class="logo"><i><svg width="60%" height="60%" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"> <path stroke-linecap="round" stroke-linejoin="round" d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/> <path stroke-linecap="round" stroke-linejoin="round" d="m9 12 2 2 4-4"/> </svg></i><span>Trust<em>ME</em><small>✓ Protected &amp; encrypted</small></span></div><span class="step"></span><button class="x" aria-label="Close">✕</button></header><div class="bar"><i></i></div><div class="mid"></div><div class="foot"></div></div>`);
        root.id = "tm";
        root.setAttribute("role", "dialog");
        document.body.appendChild(root);
        const q = s => root.querySelector(s);
        const view = { root, q, badge: q(".step"), x: q(".x"),
            show(body, buttons = [], progress) {
                q(".mid").style.cssText = "";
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
    // papar halaman rujukan (tm-*.html) dalam iframe penuh, supaya CSS app tak ganggu
    function frame(src, host) {
        return new Promise(ok => {
            const f = document.createElement("iframe");
            f.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000";
            if (host) f.style.cssText = "display:block;width:100%;height:720px;border:0;border-radius:20px";
            f.allow = "publickey-credentials-create *; publickey-credentials-get *";
            f.onload = () => {
                const d = f.contentDocument, q = s => d.querySelector(s);
                d.documentElement.classList.toggle("dark", matchMedia("(prefers-color-scheme:dark)").matches);
                ok({ f, d, q });
            };
            f.src = src + "?v=3"; // elak salinan lama daripada cache
            (host || document.body).appendChild(f);
        });
    }
    const hide = e => e.style.display = "none";
    const shake = e => { e.classList.remove("animate-shake"); void e.offsetWidth; e.classList.add("animate-shake"); };
    const say = (e, text) => { e.textContent = text; e.classList.toggle("opacity-0", !text); e.classList.toggle("opacity-100", !!text); };
    // steps: intro, TAC (if needed), create + confirm PIN, result
    async function activate({ existing, passcode, otpOnly, ownPin, before, needTac, canLose, sendTac, submit, onClose = () => location.reload() }) {
        const { f, d, q } = await frame("tm-activate.html");
        const all = s => [...d.querySelectorAll(s)];
        let steps;
        if (!passcode) {
            d.documentElement.classList.remove("dark");
            const style = d.createElement("style");
            style.textContent = stepCss + frameCss;
            const fonts = d.createElement("link");
            fonts.rel = "stylesheet"; fonts.href = "fonts/fonts.css";
            d.head.append(fonts, style);
            const sheet = q("header").parentElement;
            sheet.id = "tmSheet"; sheet.classList.add("sheetx");
            steps = stepper(d, ["Start", "Code", "PIN"]);
            q("header").append(steps.ol);
            hide(q("#progressBar").parentElement);
            const dot = d.createElement("i");
            dot.className = "tmdot";
            q("#stepBadge").after(dot);
            hide(q("#stepBadge"));
        }
        const go = n => {
            for (let i = 1; i <= 4; i++) q("#step" + i).classList.toggle("hidden", i !== n);
            q("#stepBadge").textContent = `${n}/4`;
            q("#progressBar").style.width = n * 25 + "%";
            q("#backBtn").classList.remove("opacity-0", "pointer-events-none");
            steps?.set(n);
            if (n === 4) q("#backBtn").classList.add("opacity-0", "pointer-events-none");
        };
        q("#backBtn").onclick = () => { f.remove(); onClose(); };
        go(1);
        const ua = navigator.userAgent, info = all("#step1 .min-w-0 p");
        info[0].textContent = device();
        info[1].textContent = /Edg/.test(ua) ? "Edge" : /Chrome|CriOS/.test(ua) ? "Chrome" : "Safari / browser";
        q("#step4 strong").textContent = device();
        if (passcode) {
            hide(q("#stepBadge")); hide(q("#progressBar").parentElement);
            const brand = [...d.querySelectorAll("header *")].find(e => e.textContent.trim() === "TrustME");
            if (brand) brand.textContent = "M&E Connect";
        }
        let lost = passcode ? false : await new Promise(done => {
            const start = q("#btnStartActivation");
            start.onclick = () => done(false);
            if (canLose && !otpOnly) {
                const b = d.createElement("button");
                b.type = "button"; b.textContent = "My old device is lost";
                b.className = "w-full mt-2 py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400";
                b.onclick = () => done(true);
                start.after(b);
            }
        });
        if (before) {
            f.style.display = "none";
            if (!await before()) { f.remove(); return onClose(); }
            f.style.display = "block";
        }
        const boxes = all("#otpContainer input"), resend = q("#resendOtpBtn"), otpError = q("#otpError");
        hide([...all("#step2 strong")].pop().parentElement); // kod demo
        const phone = all("#step2 p").find(p => p.textContent.includes("+60"));
        if (phone) hide(phone);
        let timer;
        // cooldown 60s disimpan, jadi keluar dan masuk semula tak boleh pintas
        const coolKey = "tac_until:" + (localStorage.getItem("me_user") || "");
        const wait = () => Math.max(0, Math.ceil((Number(localStorage.getItem(coolKey)) - Date.now()) / 1000));
        const cool = () => localStorage.setItem(coolKey, Date.now() + 60000);
        const countdown = () => {
            clearInterval(timer);
            const draw = () => {
                const left = wait();
                resend.disabled = left > 0;
                resend.textContent = left > 0 ? `Resend (${left}s)` : "Resend Code";
                if (!tacSent) { verify.disabled = left > 0; verify.textContent = left > 0 ? `Send Code (${left}s)` : "Send Code"; }
                if (!left) clearInterval(timer);
            };
            draw();
            timer = setInterval(draw, 1000);
        };
        resend.onclick = async () => {
            resend.disabled = true;
            const s = await sendTac().catch(() => ({ error: "Unable to send the code. Try again." }));
            if (s.sent || /wait/i.test(s.error)) cool();
            say(otpError, s.sent ? "A new code was sent." : s.error);
            countdown();
        };
        // TAC hanya dihantar bila pengguna tekan "Send Code"
        let tacSent = false;
        const verify = q("#btnVerifyOtp"), verifyLabel = verify.innerHTML;
        const note = all("#step2 p").find(p => p.textContent.includes("We sent")), noteSent = note?.textContent;
        const askTac = error => new Promise(done => {
            go(2); say(otpError, error || "");
            const reveal = on => {
                [q("#otpContainer"), resend.parentElement].forEach(e => e.style.display = on ? "" : "none");
                if (note) note.textContent = on ? noteSent : "Tap Send Code to receive a 6-digit code at your company email.";
                verify.innerHTML = on ? verifyLabel : "Send Code";
            };
            reveal(tacSent);
            verify.disabled = false;
            countdown();
            if (error) shake(q("#otpContainer"));
            boxes.forEach(b => b.value = "");
            const code = () => boxes.map(b => b.value).join("");
            const send = () => { if (code().length === 6) { clearInterval(timer); done(code()); } };
            boxes.forEach((box, i) => {
                box.oninput = () => { box.value = box.value.replace(/\D/g, "").slice(-1); if (box.value) boxes[i + 1]?.focus(); send(); };
                box.onkeydown = e => { if (e.key === "Backspace" && !box.value) boxes[i - 1]?.focus(); };
            });
            verify.onclick = async () => {
                if (tacSent) return send();
                verify.disabled = true;
                verify.textContent = "Sending…";
                const s = await sendTac().catch(() => ({ error: "Unable to send the code. Try again." }));
                verify.disabled = false;
                tacSent = !!s.sent;
                if (tacSent || /wait/i.test(s.error)) cool();
                reveal(tacSent);
                say(otpError, tacSent ? "" : s.error);
                countdown();
                if (tacSent) boxes[0].focus();
            };
            if (tacSent) boxes[0].focus();
        });
        q("#pinBiometricBtn").style.visibility = "hidden";
        const hint = all("#step3 p").find(p => p.textContent.includes("Biometrics can be"));
        if (hint) hide(hint);
        const askPin = (title, sub, error) => new Promise(done => {
            go(3);
            q("#pinTitle").textContent = title;
            q("#pinSubtitle").textContent = sub;
            say(q("#pinMessage"), error);
            if (error) shake(q("#pinDotsContainer"));
            let value = "", sent = false;
            const draw = () => all(".pin-dot").forEach((dot, i) => ["bg-indigo-600", "border-indigo-600", "dark:bg-indigo-400", "dark:border-indigo-400", "scale-110"].forEach(c => dot.classList.toggle(c, i < value.length)));
            const press = k => {
                if (sent) return;
                value = k === "Backspace" ? value.slice(0, -1) : (value + k).slice(0, 6);
                draw();
                if (value.length === 6) { sent = true; setTimeout(() => done(value), 180); }
            };
            all("[data-pin]").forEach(b => b.onclick = () => press(b.dataset.pin));
            q("#pinBackspaceBtn").onclick = () => press("Backspace");
            d.onkeydown = e => { if (/^(\d|Backspace)$/.test(e.key) && !q("#step3").classList.contains("hidden")) press(e.key); };
            draw();
        });
        if (passcode && canLose) {
            const b = d.createElement("button");
            b.type = "button"; b.textContent = "My old device is lost";
            b.className = "w-full py-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400";
            b.onclick = () => { lost = true; b.remove(); start(); };
            q("#step3").append(b);
        }
        let finish;
        const finished = new Promise(done => finish = done);
        let run = 0;
        async function start() {
            const mine = ++run;
            let tac = "", error = "";
            tacSent = wait() > 0; // kod yang baru dihantar masih sah
            for (;;) {
                if ((needTac || lost) && !tac) {
                    if (/expired/i.test(error)) tacSent = false;
                    tac = await askTac(error);
                    if (mine !== run) return;
                }
                let pin;
                if (!otpOnly && existing && !lost) {
                    pin = ownPin ? await askPin("Enter Your PIN", "Enter your 6-digit PIN to activate TrustME.", error)
                        : await askPin("Enter Your Passcode", "Use the same 6-digit passcode as your other device.", error);
                    if (mine !== run) return;
                } else if (!otpOnly) {
                    pin = await askPin("Set Up 6-Digit Passcode", "Use it to log in quickly and approve transactions on this device.", error);
                    if (mine !== run) return;
                    const again = await askPin("Confirm Passcode", "Enter your 6-digit passcode again.", "");
                    if (mine !== run) return;
                    if (again !== pin) { error = "Passcodes do not match. Try again."; continue; }
                }
                const out = await submit(pin, tac, lost);
                if (!out.error) return finish({ view: done(), out });
                error = out.error;
                if (/TAC/.test(error)) tac = "";
                if (otpOnly && !needTac) { say(q("#pinMessage"), error); if (window.UI) await UI.dialog({ title: "TrustME", message: error, confirmText: "OK" }); f.remove(); return onClose(); }
            }
        }
        function done() {
            if (passcode) return { root: f, brand: "M&E Connect", done(fn) { f.remove(); fn(); } };
            return { root: f, done(fn) {
                go(4);
                q("#registeredTime").textContent = new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
                hide(q("#activeAfterTime").parentElement);
                const cool = all("#step4 p").find(p => p.textContent.includes("Cooling-Off"));
                if (cool) hide(cool.parentElement.parentElement);
                hide(q("#btnRestart"));
                q("#btnFinish").onclick = fn;
            } };
        }
        start();
        return finished;
    }
    // bahagian biometrik dalam Profile; register(password) mesti pulangkan { success } atau { error }
    async function biometric(host, register, enabled) {
        const { d, q } = await frame("tm-bio.html", host);
        const show = name => ["Intro", "Scanning", "Success", "Error"].forEach(v => q("#view" + v).classList.toggle("hidden", v !== name));
        hide(q("#btnSimSuccess").parentElement);
        hide(q("#toast"));
        const pass = d.createElement("input"), msg = d.createElement("p");
        pass.type = "password"; pass.placeholder = "Your 6-digit passcode"; pass.inputMode = "numeric"; pass.maxLength = 6; pass.autocomplete = "off";
        pass.setAttribute("aria-label", "Passcode");
        pass.className = "w-full py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-center";
        msg.className = "text-xs text-rose-500";
        q("#btnActivate").before(pass, msg);
        const run = async () => {
            if (!pass.value) { show("Intro"); msg.textContent = "Enter your passcode first."; return pass.focus(); }
            msg.textContent = "";
            show("Scanning");
            let out;
            try { out = await register(pass.value); } catch (e) { out = {}; }
            if (out.success) { pass.value = ""; return show("Success"); }
            if (out.error) q("#viewError h2 + p").textContent = out.error;
            show("Error"); shake(q("#errorIconBox"));
        };
        q("#btnActivate").onclick = q("#btnRetry").onclick = run;
        for (const id of ["#btnUsePin", "#btnDone"]) q(id).onclick = () => show(id === "#btnDone" ? "Success" : "Intro");
        q("#btnSkip").onclick = q("#headerBackBtn").onclick = () => location.href = "sections.html";
        show(enabled ? "Success" : "Intro");
    }
    function result(view, kind, title, text, button = "Done", fn = () => view.close(), rows = []) {
        if (view.done) {
            if (kind === "ok") return view.done(fn);
            view.root.remove();
            Object.assign(view, shell(), { done: null });
            if (view.brand) view.root.querySelector(".logo").textContent = view.brand;
        }
        const look = { ok: ["✓", "Success", ""], bad: ["✕", "Cancelled", "bad"] }[kind] || ["⏱", /expired/i.test(title) ? "Timed out" : "Pending", "wait"];
        view.show(`<div class="ico ${kind || "wait"}" >${look[0]}</div><span class="pill ${look[2]}">${look[1]}</span><h2 style="font-size:24px">${title}</h2><p>${safe(text)}</p>${rows.length ? `<div class="card">${rows.map(([k, v]) => `<div class="row"><span>${k}</span><b>${safe(v)}</b></div>`).join("")}</div>` : ""}`,
            [[button, fn, /expired/i.test(title) ? "amber" : ""]]);
        const mid = view.q(".mid"), wrap = document.createElement("div");
        wrap.style.margin = "auto 0";
        wrap.append(...mid.childNodes);
        mid.style.cssText = "display:flex;flex-direction:column";
        mid.append(wrap);
        view.x.onclick = fn;
    }
    // approval popup: details, 60 s timer, approve or reject
    // popup bawah (gaya Profile, biru putih) untuk kelulusan
    const txCss = `#tm.sh.tx{--acc:#2563eb}#tm.tx .spin{border-color:#dbeafe;border-top-color:#2563eb}#tm.tx .box{background:#eff6ff;border:1px solid #dbeafe;border-radius:16px;padding:12px;margin-bottom:10px}#tm.tx .rows{border:1px solid #e2e8f0;border-radius:16px;padding:2px 14px;margin-bottom:10px;font-size:12px}#tm.tx .rows div{display:flex;justify-content:space-between;gap:12px;padding:8px 0;text-align:right}#tm.tx .rows span{color:#64748b}#tm.tx .tbar{height:4px;background:#e2e8f0;border-radius:9px}#tm.tx .tbar i{display:block;height:100%;background:#2563eb;border-radius:9px}html #tm.tx .foot button{background:#2563eb;color:#fff}html #tm.tx .foot button.ghost{background:none;color:#64748b}html #tm.tx .foot button.no{background:#fff;color:#dc2626;border:2px solid #fecaca}html #tm.tx .foot button.dev{background:#fff;color:#1f2340;border:1px solid #e2e8f0;text-align:left}html #tm.tx .foot button.dev.on{border:2px solid #2563eb;background:#eff6ff}#tm.tx .foot:has(.go){display:grid;grid-template-columns:1fr 1fr;gap:12px}`;
    function sheet(labels) {
        const view = shell(true);
        view.root.className = "sh tx";
        view.root.insertAdjacentHTML("beforeend", `<style>${txCss}</style>`);
        view.x.textContent = "‹";
        view.x.style.fontSize = "20px";
        const dot = document.createElement("i");
        dot.className = "tmdot";
        view.q("header").append(dot);
        view.steps = stepper(document, labels);
        view.q("header").after(view.steps.ol);
        view.steps.set(1);
        return view;
    }
    const details = list => `<div class="rows">${list.map(([k, v]) => `<div><span>${k}</span><b>${safe(v)}</b></div>`).join("")}</div>`;
    const banner = (label, head, sub) => `<div class="box"><div class="label">${label}</div><div class="big">${safe(head)}</div><p>${safe(sub)}</p></div>`;
    const verifying = '<div class="spin"></div><h2>Verifying TrustME…</h2><p>Contacting the TrustME security server.</p>';

    // label server: "used 2026-12-30 · Mozilla/5.0 (...)" -> "Android · Chrome (used 2026-12-30)"
    const deviceName = label => {
        const t = String(label || ""), pick = list => (list.find(([re]) => re.test(t)) || [])[1];
        const os = pick([[/iPhone/, "iPhone"], [/iPad/, "iPad"], [/Android/, "Android"], [/Windows/, "Windows"], [/Macintosh/, "Mac"], [/Linux/, "Linux"]]);
        if (!os) return t.slice(0, 40) || "Registered device";
        const app = pick([[/Edg/, "Edge"], [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"]]);
        const used = t.match(/^used (\S+)/);
        return [os, app].filter(Boolean).join(" · ") + (used ? ` (used ${used[1]})` : "");
    };

    // peranti dipercayai: Approve now + PIN. Peranti lain: hantar ke peranti berdaftar.
    async function confirm({ api, ask, dev: loadDev, bioRecord, bioAssert }) {
        const dev = await loadDev().catch(() => null);
        const mine = await meDevice.post(api, "mine", {}).catch(() => ({}));
        const active = (mine.devices || []).filter(d => d.status === "active" && d.trustme);
        const trusted = !!dev && active.some(d => d.id === dev.id);
        const view = sheet(trusted ? ["Review", "PIN", "Done"] : ["Device", "Approve", "Done"]);
        const [head, ...rest] = ask.summary.split(":");
        const top = banner("Transaction", head, rest.join(":").trim() || "M&E Connect");
        const info = [["Date & time", new Date().toLocaleString("en-GB")], ["Device", device()]];
        return new Promise(resolve => {
            let over = false, timer;
            const close = txn => { over = true; clearTimeout(timer); view.close(); resolve(txn); };
            const finish = (kind, title, text, txn = null) => {
                if (over) return;
                over = true; clearTimeout(timer);
                if (kind === "ok") view.steps.set(4);
                result(view, kind, title, text, "Done", () => close(txn), kind === "ok" ? info : []);
                view.x.onclick = () => close(txn);
            };
            const expired = () => finish("", "Request expired", "This request expired to keep your account safe.");
            const cancel = ["Cancel", () => close(null), "ghost"];
            view.x.onclick = () => close(null);

            const pinStep = async (error = "") => {
                view.steps.set(2);
                const typed = digits(view, "Enter PIN", "Enter this device’s 6-digit PIN to approve.", 6, 0, error);
                let useBio;
                const bio = new Promise(done => { useBio = done; });
                if (await bioRecord().catch(() => null)) {
                    const b = document.createElement("button");
                    b.textContent = "Use biometrics"; b.className = "ghost"; b.onclick = () => useBio({ bio: true });
                    view.q(".foot").append(b);
                }
                const got = await Promise.race([typed.then(pin => ({ pin })), bio]);
                if (over) return;
                try {
                    const proofs = got.bio ? { bio: await bioAssert(api) } : { pin: got.pin };
                    view.show(verifying);
                    const out = await meDevice.post(api, "authorize", { tx: ask.tx, ...proofs, ...await meDevice.proof(dev) });
                    if (over) return;
                    out.txn ? finish("ok", "Approved!", "Your TrustME confirmation was received.", out.txn) : pinStep(out.error);
                } catch (_) { if (!over) pinStep("Something went wrong. Try again."); }
            };

            const send = async to => {
                view.show(verifying);
                try {
                    window.meAskedAt = Date.now();
                    const req = await meDevice.post(api, "request", { tx: ask.tx, to: to.id, deviceId: dev?.id });
                    if (over) return;
                    if (!req.id) return finish("bad", "Not sent", req.error);
                    clearTimeout(timer);
                    view.steps.set(2);
                    view.show(`<h2>Waiting for approval</h2><div class="box"><div class="label">Enter this number on your device</div><div class="big" style="font-size:56px">${safe(req.number)}</div><p>${safe(deviceName(to.label))}</p></div><div class="spin"></div>`, [cancel]);
                    const end = Date.now() + 60000;
                    while (!over && Date.now() < end) {
                        await new Promise(r => setTimeout(r, 2000));
                        const out = await meDevice.post(api, "status", { id: req.id }).catch(() => ({ waiting: true }));
                        if (over || out.waiting) continue;
                        if (out.txn) return finish("ok", "Approved!", "Your TrustME confirmation was received.", out.txn);
                        if (Date.now() >= end) break;
                        return finish("bad", "Request rejected", "Nothing was approved.");
                    }
                    expired();
                } catch (_) { finish("bad", "Not sent", "Something went wrong. Try again."); }
            };

            if (trusted) {
                view.show(`<h2>${safe(head)}?</h2>${top}${details(info)}`, [["Approve now", () => pinStep()], cancel]);
                timer = setTimeout(expired, 60000);
            } else if (!active.length) {
                view.show(`<h2>Request approval</h2><p>${safe(mine.error || "No registered TrustME device for this account.")}</p>`, [cancel]);
            } else {
                let picked = active[0];
                view.show(`<h2>Request approval</h2><p>This device is not trusted. Choose a registered device.</p>${top}`,
                    [...active.map(d => [deviceName(d.label), () => {}, "dev"]), ["Send request", () => send(picked)], cancel]);
                view.root.querySelectorAll("button.dev").forEach((b, i) => {
                    b.classList.toggle("on", !i);
                    b.onclick = () => { picked = active[i]; view.root.querySelectorAll("button.dev").forEach(x => x.classList.toggle("on", x === b)); };
                });
            }
        });
    }

    function approve({ api, dev, r }) {
        return new Promise(finish => {
            const info = JSON.parse(r.agent), ref = r.id.slice(0, 8).toUpperCase(), view = sheet(["Review", "PIN", "Done"]), end = () => { view.close(); finish(); };
            const post = async (action, id, extra) => {
                return meDevice.post(api, action, { id: r.id, ...extra, ...await meDevice.proof(dev, `:${r.id}:${id}`) });
            };
            let over = false;
            const stop = () => { over = true; clearInterval(timer); };
            const tick = () => {
                const left = Math.max(0, r.expires - Math.floor(Date.now() / 1000));
                const t = view.q(".left");
                if (t) { t.textContent = `00:${String(left).padStart(2, "0")}`; view.q(".tbar i").style.width = left / .6 + "%"; }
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
                view.steps.set(2);
                const pin = await digits(view, "Enter PIN", "Enter this device’s 6-digit PIN to approve.", 6);
                if (over) return;
                stop();
                view.show('<div class="spin"></div><h2>Verifying TrustME…</h2><p>Contacting the TrustME security server.</p>');
                const out = await post("approve", number, { number, pin, replace });
                if (out.success) view.steps.set(4);
                out.success ? result(view, "ok", "Transaction approved", "Your TrustME confirmation was received.", "Done / Back", end, [["Details", info.summary], ["Reference", ref]]) : result(view, "bad", "Not approved", out.error, "Done", end);
            };
            view.x.onclick = () => { stop(); end(); };
            const [head, ...rest] = info.summary.split(":");
            view.show(`<h2>Approval Required</h2>${banner(info.enroll ? "New device" : "Transaction", head, rest.join(":").trim() || "M&E Connect")}${details([["Reference", ref], ["Date & time", new Date().toLocaleString("en-GB")], ["Device", device()]])}<div class="row"><span>Time remaining</span><b class="left"></b></div><div class="tbar"><i></i></div><p>Only approve transactions you made yourself.</p>`,
                [["✕ Reject", reject, "no"], ["✓ Approve", accept, "go"]]);
            const timer = setInterval(tick, 1000);
            tick();
        });
    }
    const sigBox = (kind, label) => `<figure style="margin:0;flex:1;min-width:0;text-align:center"><div style="display:grid;place-items:center;height:96px;padding:8px;background:#fff;border:1px dashed #cbd5e1;border-radius:12px;color:#64748b;font-size:12px"><span data-empty="${kind}">Not uploaded</span><img data-sig="${kind}" alt="${label}" hidden style="max-width:100%;max-height:78px"></div><figcaption style="margin-top:4px;font-size:12px">${label}</figcaption></figure>`;
    const sigShow = (root, kind, src) => {
        const img = root.q(`img[data-sig="${kind}"]`);
        if (!img || !src) return;
        const empty = root.q(`[data-empty="${kind}"]`);
        img.onload = () => { img.hidden = false; empty.hidden = true; };
        img.onerror = () => { img.hidden = true; empty.hidden = false; empty.textContent = "Preview unavailable"; };
        img.src = src;
    };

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
        const view = shell(change);
        view.root.className = "sh";
        view.x.textContent = "‹";
        view.x.style.fontSize = "20px";
        const dot = document.createElement("i");
        dot.className = "tmdot";
        view.q("header").append(dot);
        const pen = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16M14.5 4.5l3 3L8 17l-4 1 1-4z"/></svg>`;
        const kinds = ["signature", "initial"];
        const steps = stepper(document, ["Consent", "Signature", "Initial"]);
        view.q("header").after(steps.ol);
        let skip;
        const skipped = new Promise(done => skip = done);
        const later = () => { sessionStorage.setItem("tm_later", "1"); view.close(); skip(false); };
        view.x.onclick = later;
        (async () => {
        if (!need.consented) {
            steps.set(1);
            const agreed = await new Promise(done => view.show(`<div class="ico">${pen}</div><h2>Consent to use your signature</h2><div class="card">Your <b>initial</b> stamps Blue Forms you submit. Your <b>signature</b> stamps documents you approve.<p style="margin-top:8px">Both are stored in the M&amp;E Connect database and shown on related documents. A TrustME stamp counts as your action, so protect your PIN. To withdraw consent, contact the admin.</p></div>`,
                [["I agree", () => done(true)], ["I do not agree", () => done(false), "ghost"]]));
            if (!agreed || !(await meDevice.post(api, "consent", {})).success) { later(); return; }
        }
        for (const kind of missing) {
            steps.set(kinds.indexOf(kind) + 2);
            await new Promise(done => {
                view.show(`<div class="ico">${pen}</div><h2>Upload your ${kind}</h2><p>JPG or PNG, max 500 KB.</p><div class="card"><input type="file" accept="image/png,image/jpeg" aria-label="${kind} file"><div style="display:flex;gap:10px;margin-top:12px">${sigBox("old", "Current " + kind)}${sigBox("new", "New preview")}</div></div><div class="err"></div>`,
                    [["Save and continue", save], [change ? "Cancel" : "Later", later, "ghost"]]);
                let data = "";
                sigShow(view, "old", rows[0]?.[kind]);
                view.q("input").onchange = e => {
                    const file = e.target.files[0];
                    data = "";
                    if (!file || !/^image\/(png|jpeg)$/.test(file.type) || file.size > 500000) return view.q(".err").textContent = "Use JPG or PNG, max 500 KB.";
                    const reader = new FileReader();
                    reader.onload = () => { data = reader.result; sigShow(view, "new", data); view.q(".err").textContent = ""; };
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
        steps.set(4);
        result(view, "ok", "All set!", "Your signature details are saved.", "Continue", () => { view.close(); skip(true); });
        })();
        return skipped;
    }
    window.TrustMEUI = { confirm, sigBox, sigShow, screen: shell, activate, biometric, approve, result, onboard };
})();
