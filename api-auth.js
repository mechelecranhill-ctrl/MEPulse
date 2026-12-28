(function () {
    const API_HOST = "me-connect-api.mech-elec-ranhill.workers.dev";
    const originalFetch = window.fetch.bind(window);

    window.fetch = async function (input, init) {
        let isApi = false;
        let path = "";

        try {
            const rawUrl = typeof input === "string" ? input : (input && input.url) || "";
            const u = new URL(rawUrl, window.location.href);
            isApi = (u.hostname === API_HOST);
            path = u.pathname;

            if (isApi) {
                const token = localStorage.getItem("me_token");
                if (token) {
                    init = init || {};
                    const baseHeaders = init.headers ||
                        (typeof input !== "string" && input.headers) || {};
                    const headers = new Headers(baseHeaders);
                    if (!headers.has("Authorization")) {
                        headers.set("Authorization", "Bearer " + token);
                    }
                    init.headers = headers;
                }
            }
        } catch (_) {}

        let response = await originalFetch(input, init);

        // Worker minta pengesahan TrustME: sahkan, kemudian ulang permintaan
        if (isApi && response.status === 403) {
            const body = await response.clone().json().catch(() => ({}));
            if (body.need === "trustme") {
                if (!window.meTxn) {
                    await new Promise((ok, no) => {
                        const sc = document.createElement("script");
                        sc.src = "mfa.js"; sc.onload = ok; sc.onerror = no;
                        document.head.appendChild(sc);
                    });
                }
                const txn = await window.meTxn("https://" + API_HOST, body);
                if (txn) {
                    init.headers = new Headers(init.headers);
                    init.headers.set("X-TrustME", txn);
                    response = await originalFetch(input, init);
                }
            }
        }

        // Worker minta password / passcode semula sebelum ubah maklumat keselamatan
        if (isApi && response.status === 403 && window.UI) {
            const body = await response.clone().json().catch(() => ({}));
            if (body.need === "password" || body.need === "passcode") {
                const value = await window.UI.dialog({ title: "Confirm it is you", message: body.error, input: "password", cancelText: "Cancel", confirmText: "Confirm" });
                if (value) {
                    init.headers = new Headers(init.headers);
                    init.headers.set("X-Confirm", encodeURIComponent(value));
                    response = await originalFetch(input, init);
                }
            }
        }

        if (isApi && response.status === 401 && path !== "/login") {
            { const last = localStorage.getItem("me_user"); localStorage.clear(); if (last) localStorage.setItem("me_user", last); }
            window.location.href = "login.html";
        }

        return response;
    };
})();

// toast untuk semua page yang guna api-auth.js
if (!window.toast) {
    const t = document.createElement("script");
    t.src = "toast.js";
    document.head.appendChild(t);
}

// muatkan TrustME pada semua page supaya popup peranti baru boleh muncul
addEventListener("load", () => ["ui.js", "mfa.js", "trustme-ui.js"].forEach(src => {
    if (src === "ui.js" ? window.UI : src === "mfa.js" ? window.meDevice : window.TrustMEUI || document.querySelector('script[src="trustme-ui.js"]')) return;
    const sc = document.createElement("script");
    sc.src = src;
    document.head.appendChild(sc);
}));
