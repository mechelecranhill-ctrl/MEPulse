// Toast seragam: gantikan popup mesej pada semua page
(function () {
    const css = document.createElement("style");
    css.textContent = ".ui-toasts,#appToastContainer,.toast-stack{top:50%!important;bottom:auto!important;left:50%!important;right:auto!important;transform:translate(-50%,-50%)!important}";
    document.documentElement.appendChild(css);
    const KEY = "me_toast";
    function toast(message, type) {
        const text = String(message ?? "");
        const kind = type || (/gagal|salah|wrong|denied|unable|cannot|not |ralat|error|tidak|tiada|failed|invalid/i.test(text) ? "error"
            : /approved|enabled|sent|removed|updated|berjaya|disimpan|diaktifkan|dihantar|success|saved/i.test(text) ? "success" : "info");
        let box = document.getElementById("me-toasts");
        if (!box) {
            box = document.createElement("div");
            box.id = "me-toasts";
            box.style.cssText = "position:fixed;top:50%;transform:translateY(-50%);left:16px;right:16px;margin:auto;max-width:380px;z-index:2147483647;display:grid;gap:8px;pointer-events:none";
            (document.body || document.documentElement).appendChild(box);
        }
        const item = document.createElement("div");
        item.setAttribute("role", kind === "error" ? "alert" : "status");
        item.textContent = text;
        const colour = { error: "#dc2626", success: "#16a34a", info: "#F5B301" }[kind] || "#F5B301";
        item.style.cssText = `background:#1E1B4B;color:#fff;border-left:5px solid ${colour};border-radius:12px;padding:14px 16px;font:600 14px/1.45 system-ui;box-shadow:0 10px 25px rgba(0,0,0,.25);white-space:pre-line`;
        box.appendChild(item);
        const life = Math.min(8000, 3000 + text.length * 40);
        // simpan sekejap supaya mesej tak hilang bila page terus bertukar
        try { sessionStorage.setItem(KEY, JSON.stringify({ text, kind, until: Date.now() + 2500 })); } catch (e) { }
        setTimeout(() => item.remove(), life);
    }
    window.toast = toast;
    window.alert = message => toast(message);

    function hook() {
        if (typeof UI !== "undefined" && UI.alert) UI.alert = message => { toast(message); return Promise.resolve(true); };
        if (typeof window.showPopup === "function") window.showPopup = (message, type) => { toast(message, type === "warning" ? "info" : type); return Promise.resolve(true); };
        try {
            const last = JSON.parse(sessionStorage.getItem(KEY));
            sessionStorage.removeItem(KEY);
            if (last && last.until > Date.now()) { toast(last.text, last.kind); sessionStorage.removeItem(KEY); }
        } catch (e) { }
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", hook) : hook();
})();
