(function () {
    "use strict";

    if (window.GuestLog) return;
    if (localStorage.getItem("loggedIn") !== "true" || localStorage.getItem("role") !== "guest") return;

    const API_HOST = "me-connect-api.mech-elec-ranhill.workers.dev";
    const LOG_URL = "https://" + API_HOST + "/guest-log";
    const FLUSH_MS = 10000;
    const MAX_BATCH = 40;
    const MAX_QUEUE = 200;
    const QUEUE_KEY = "guest_log_q";
    const LOG_API_READS = false;
    const API_READ_MAX_PER_MIN = 40;

    const clip = (v, n) => (v == null ? null : String(v).replace(/\s+/g, " ").trim().slice(0, n));

    function newId() {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
        const b = crypto.getRandomValues(new Uint8Array(16));
        b[6] = (b[6] & 0x0f) | 0x40;
        b[8] = (b[8] & 0x3f) | 0x80;
        const h = Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
        return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
    }

    let sid = localStorage.getItem("guest_sid");
    if (!sid) { sid = newId(); localStorage.setItem("guest_sid", sid); }

    const pageKey = () => clip(location.pathname.split("/").pop() + location.search, 200);

    function describe(el) {
        let s = el.tagName.toLowerCase();
        if (el.id) s += "#" + el.id;
        const cls = (typeof el.className === "string" ? el.className : "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
        if (cls.length) s += "." + cls.join(".");
        return s;
    }

    function loadQueue() {
        try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch (e) { return []; }
    }
    function saveQueue(q) {
        try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-MAX_QUEUE))); } catch (e) {}
    }

    function log(type, target, detail) {
        try {
            const ev = { t: Date.now(), type: type, page: pageKey() };
            if (target) ev.target = clip(target, 300);
            if (detail) ev.detail = detail;
            const q = loadQueue();
            q.push(ev);
            saveQueue(q);
            if (q.length >= 30) flush(false);
        } catch (e) {}
    }

    const sendFetch = window.fetch.bind(window);
    let flushing = false;

    async function flush(keepalive) {
        if (flushing) return;
        const q = loadQueue();
        if (!q.length) return;

        const batch = q.slice(0, MAX_BATCH);
        saveQueue(q.slice(batch.length));
        flushing = true;
        try {
            const res = await sendFetch(LOG_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sid: sid, events: batch }),
                keepalive: !!keepalive
            });
            if (res.status >= 500 || res.status === 429) throw new Error("retry later");
        } catch (e) {
            saveQueue(batch.concat(loadQueue()));
        } finally {
            flushing = false;
            if (loadQueue().length >= MAX_BATCH) setTimeout(() => flush(false), 500);
        }
    }

    const INTERACTIVE = "a,button,select,summary,label,[onclick],[role='button'],[data-id]," +
        "input[type='button'],input[type='submit'],input[type='checkbox'],input[type='radio']";
    const FILE_RE = /\.(pdf|xlsx?|docx?|csv|zip|png|jpe?g)(\?|#|$)/i;
    let lastClick = { key: "", t: 0 };

    document.addEventListener("click", function (e) {
        let el = e.target;
        if (!(el instanceof Element)) return;
        el = el.closest(INTERACTIVE) || el;
        if (el === document.body || el === document.documentElement) return;

        const a = el.closest("a[href]");
        const href = a ? a.href : "";
        const key = describe(el) + "|" + href;
        if (key === lastClick.key && Date.now() - lastClick.t < 400) return;
        lastClick = { key: key, t: Date.now() };

        const isInput = el.tagName === "INPUT";
        const detail = {
            text: clip(el.getAttribute("aria-label") || el.title || el.textContent ||
                (isInput && /^(button|submit)$/i.test(el.type) ? el.value : ""), 80)
        };
        const oc = el.getAttribute("onclick");
        if (oc) detail.fn = clip(oc, 120);
        if (el.dataset && el.dataset.id) detail.id = clip(el.dataset.id, 40);
        if (href) detail.href = clip(href.indexOf(location.origin) === 0 ? href.slice(location.origin.length) : href, 200);

        const isFile = !!a && (a.hasAttribute("download") || FILE_RE.test(href));
        log(isFile ? "FILE_OPEN" : "CLICK", describe(el), detail);
    }, true);

    document.addEventListener("change", function (e) {
        const el = e.target;
        if (!(el instanceof Element)) return;

        if (el.tagName === "SELECT") {
            const opt = el.options && el.options[el.selectedIndex];
            log("SELECT", describe(el), { value: clip(opt ? opt.text : el.value, 100) });
        } else if (el.tagName === "INPUT") {
            const type = (el.type || "").toLowerCase();
            if (type === "password") return;
            const label = (el.id || "") + " " + (el.name || "") + " " + (el.placeholder || "");
            if (type === "search" || /search|cari/i.test(label)) {
                log("SEARCH", describe(el), { q: clip(el.value, 100) });
            } else if (type === "date" || type === "month" || type === "radio") {
                log("INPUT", describe(el), { value: clip(el.value, 40) });
            } else if (type === "checkbox") {
                log("INPUT", describe(el), { checked: !!el.checked });
            }
        }
    }, true);

    let apiLast = { key: "", t: 0 };
    let apiWindow = { start: Date.now(), n: 0 };
    const prevFetch = window.fetch;

    window.fetch = function (input, init) {
        try {
            const raw = typeof input === "string" ? input : (input && input.url) || "";
            const url = new URL(raw, location.href);
            if (url.hostname === API_HOST && url.pathname !== "/guest-log") {
                const method = String((init && init.method) || (typeof input !== "string" && input && input.method) || "GET").toUpperCase();
                const isRead = method === "GET" || method === "HEAD";
                if (!isRead || LOG_API_READS) {
                    const now = Date.now();
                    if (now - apiWindow.start > 60000) apiWindow = { start: now, n: 0 };
                    const key = method + " " + url.pathname + url.search;
                    const dup = key === apiLast.key && now - apiLast.t < 5000;
                    apiLast = { key: key, t: now };
                    if (!dup && (!isRead || apiWindow.n < API_READ_MAX_PER_MIN)) {
                        if (isRead) apiWindow.n++;
                        log(isRead ? "API_READ" : "API_WRITE", method + " " + url.pathname, { q: clip(url.search, 200) });
                    }
                }
            }
        } catch (e) {}
        return prevFetch.apply(this, arguments);
    };

    const prevOpen = window.open;
    window.open = function (url) {
        try { log("OPEN_WINDOW", null, { url: clip(url, 200) }); } catch (e) {}
        return prevOpen.apply(this, arguments);
    };
    window.addEventListener("beforeprint", function () { log("PRINT"); });

    function wrapGlobal(name, before) {
        const orig = window[name];
        if (typeof orig !== "function") return;
        window[name] = function () {
            try { before(); } catch (e) {}
            return orig.apply(this, arguments);
        };
    }
    let ended = false;
    wrapGlobal("clearAuthStates", function () {
        if (ended) return;
        ended = true;
        log("LOGOUT");
        flush(true);
    });
    let expiredLogged = false;
    wrapGlobal("showExpiredModal", function () {
        if (expiredLogged) return;
        expiredLogged = true;
        log("SESSION_EXPIRED");
        flush(true);
    });

    setInterval(function () { flush(false); }, FLUSH_MS);
    document.addEventListener("visibilitychange", function () {
        if (document.visibilityState === "hidden") flush(true);
    });
    window.addEventListener("pagehide", function () {
        log("PAGE_LEAVE", null, { sec: Math.round(performance.now() / 1000) });
        flush(true);
    });

    window.GuestLog = { log: log, flush: flush, sid: sid };

    log("PAGE_VIEW", document.title, { ref: clip(document.referrer ? new URL(document.referrer).pathname : "", 100) });
    setTimeout(function () { flush(false); }, 2000);
})();
