// Alihkan alert()/showPopup() ke toast standard (gaya ada dalam ui.js)
(function () {
    const KEY = "me_toast";
    function toast(message, type) {
        const text = String(message ?? "");
        const kind = type || (/gagal|salah|wrong|denied|unable|cannot|not |ralat|error|tidak|tiada|failed|invalid/i.test(text) ? "error"
            : /dihantar|sent|submitted/i.test(text) ? "sent"
            : /approved|enabled|removed|updated|berjaya|disimpan|diaktifkan|success|saved/i.test(text) ? "success" : "info");
        // ui.js mungkin belum dimuatkan: tunggu page siap
        if (!window.UI) return void addEventListener("load", () => setTimeout(() => window.UI && UI.toast(text, kind), 300), { once: true });
        // simpan sekejap supaya mesej tak hilang bila page terus bertukar
        try { sessionStorage.setItem(KEY, JSON.stringify({ text, kind, until: Date.now() + 2500 })); } catch (e) { }
        UI.toast(text, kind);
    }
    window.toast = toast;
    window.alert = message => toast(message);

    function hook() {
        if (window.UI && UI.alert) UI.alert = message => { toast(message); return Promise.resolve(true); };
        if (typeof window.showPopup === "function") window.showPopup = (message, type) => { toast(message, type); return Promise.resolve(true); };
        try {
            const last = JSON.parse(sessionStorage.getItem(KEY));
            sessionStorage.removeItem(KEY);
            if (last && last.until > Date.now() && window.UI) UI.toast(last.text, last.kind);
        } catch (e) { }
    }
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", hook) : hook();
})();
