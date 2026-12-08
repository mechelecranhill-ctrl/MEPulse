const SESSION_TIMEOUT = 30 * 60 * 1000;
const WARNING_TIME = 10 * 1000;
const CHECK_INTERVAL = 3000;

const channel = new BroadcastChannel("auth_channel");

let warningShown = false;
let sessionExpired = localStorage.getItem("sessionExpired") === "true";

let countdown = 10;
let countdownInterval = null;

let lastScrollTime = Date.now();
let lastMouseTime = Date.now();

if (localStorage.getItem("loggedIn") === "true" && !localStorage.getItem("lastActivity")) {
    localStorage.setItem("lastActivity", Date.now());
}

async function checkSession() {

    const loggedIn = localStorage.getItem("loggedIn");

    if (loggedIn !== "true") {
        clearAuthStates();
        window.location.replace("login.html");
        return false;
    }

    if (sessionExpired || localStorage.getItem("sessionExpired") === "true") {
        showExpiredModal();
        return false;
    }

    const last = Number(localStorage.getItem("lastActivity")) || 0;
    const idle = Date.now() - last;

    if (idle > SESSION_TIMEOUT) {
        showExpiredModal();
        return false;
    }

    updateActivity();
    return true;
}

let activityTimeout = null;
function updateActivity() {
    if (sessionExpired || localStorage.getItem("sessionExpired") === "true") return;
    
    if (!activityTimeout) {
        localStorage.setItem("lastActivity", Date.now());
        activityTimeout = setTimeout(() => { activityTimeout = null; }, 1000);
    }
}

["mousemove", "mousedown", "keydown", "touchstart"].forEach(event => {
    document.addEventListener(event, () => {
        lastMouseTime = Date.now();
        updateActivity();
    }, { passive: true });
});

let scrollTimer = null;
window.addEventListener("scroll", () => {
    lastScrollTime = Date.now();
    updateActivity();

    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
        lastScrollTime = Date.now();
    }, 1500);
}, { passive: true });

function checkIdleOnResume() {
    if (localStorage.getItem("loggedIn") !== "true") return;
    
    if (localStorage.getItem("sessionExpired") === "true") {
        showExpiredModal();
        return;
    }

    const last = Number(localStorage.getItem("lastActivity")) || 0;
    const idle = Date.now() - last;

    if (idle >= SESSION_TIMEOUT) {
        showExpiredModal();
    } else {
        if (idle < (SESSION_TIMEOUT - WARNING_TIME) && warningShown) {
            closeWarningModalLocal();
        }
    }
}

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkIdleOnResume();
});

window.addEventListener("focus", checkIdleOnResume);
window.addEventListener("pageshow", checkIdleOnResume);

window.addEventListener("storage", (e) => {
    if (e.key === "lastActivity") {
        checkIdleOnResume();
    }
    if (e.key === "sessionExpired" && e.newValue === "true") {
        showExpiredModal();
    }
});

function getUserState() {
    const now = Date.now();
    const last = Number(localStorage.getItem("lastActivity")) || 0;
    const idleTime = now - last;

    const recentScroll = now - lastScrollTime;
    const recentMouse = now - lastMouseTime;

    const isReading = recentScroll < 5000;

    return {
        idleTime,
        isReading,
        isActive: recentMouse < 5000 || recentScroll < 5000
    };
}

function showExpiredModal() {
    sessionExpired = true;
    localStorage.setItem("sessionExpired", "true"); 

    closeWarningModalLocal();

    if (document.getElementById("sessionExpiredModal")) return;

    const modal = document.createElement("div");
    modal.id = "sessionExpiredModal";
    modal.innerHTML = `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;justify-content:center;align-items:center;z-index:999999;backdrop-filter:blur(3px);">
        <div style="width:320px;background:white;border-radius:18px;padding:22px;text-align:center;font-family:system-ui;box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
            <h3 style="color:#1d1d1f;margin-top:0;">Session Expired</h3>
            <p style="margin:12px 0 24px 0;color:#666;font-size:14px;line-height:1.4;">
                Your session has expired due to inactivity. Please log in again.
            </p>
            <button id="loginAgainBtn"
                style="width:100%;padding:12px;border:none;border-radius:12px;background:#007AFF;color:white;font-weight:700;cursor:pointer;font-size:15px;">
                Login Again
            </button>
        </div>
    </div>`;

    document.body.appendChild(modal);

    document.getElementById("loginAgainBtn").onclick = () => {
        forceLogout(true);
    };
}

function showWarning() {
    if (warningShown || sessionExpired || localStorage.getItem("sessionExpired") === "true") return;
    warningShown = true;
    countdown = 10;

    if (countdownInterval) clearInterval(countdownInterval);
    if (document.getElementById("sessionWarningModal")) return;

    const modal = document.createElement("div");
    modal.id = "sessionWarningModal";
    modal.innerHTML = `
    <div style="position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;justify-content:center;align-items:center;z-index:999999;backdrop-filter:blur(3px);">
        <div style="width:320px;background:white;border-radius:18px;padding:20px;text-align:center;font-family:system-ui;box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
            <h3 style="color:#1d1d1f;margin-top:0;">Session Expiring</h3>
            <p style="margin:6px 0;color:#666;font-size:14px;">You have been inactive for a while.</p>
            <p style="font-weight:700;color:#FF3B30;margin-bottom:18px;font-size:16px;">
                Auto logout in <span id="cd">10</span>s
            </p>
            <button id="extendBtn"
                style="width:100%;padding:12px;background:#34C759;color:white;border:none;font-weight:700;border-radius:12px;cursor:pointer;font-size:15px;">
                Extend Session
            </button>
        </div>
    </div>`;

    document.body.appendChild(modal);

    const cd = modal.querySelector("#cd");

    countdownInterval = setInterval(() => {
        countdown--;
        if (cd) cd.textContent = countdown;

        if (countdown <= 0) {
            clearInterval(countdownInterval);
            modal.remove();
            showExpiredModal();
        }
    }, 1000);

    modal.querySelector("#extendBtn").onclick = () => {
        channel.postMessage({ type: "EXTEND_SESSION" });
        extendSessionLocal();
    };
}

function extendSessionLocal() {
    if (countdownInterval) clearInterval(countdownInterval);
    const modal = document.getElementById("sessionWarningModal");
    if (modal) modal.remove();
    warningShown = false;
    updateActivity();
}

function closeWarningModalLocal() {
    if (countdownInterval) clearInterval(countdownInterval);
    const modal = document.getElementById("sessionWarningModal");
    if (modal) modal.remove();
    warningShown = false;
}

function clearAuthStates() {
    localStorage.removeItem("loggedIn");
    localStorage.removeItem("lastActivity");
    localStorage.removeItem("sessionExpired");
    localStorage.removeItem("me_token");
    localStorage.removeItem("role");
}

function forceLogout(broadcast = true) {
    clearAuthStates();

    if (broadcast) {
        channel.postMessage({ type: "LOGOUT" });
    }

    window.location.replace("login.html");
}

channel.onmessage = (e) => {
    if (e.data.type === "LOGOUT") {
        forceLogout(false);
    }

    if (e.data.type === "EXTEND_SESSION") {
        extendSessionLocal();
    }
};

setInterval(() => {

    if (sessionExpired || localStorage.getItem("sessionExpired") === "true" || localStorage.getItem("loggedIn") !== "true") return;

    const state = getUserState();
    const idle = state.idleTime;

    if (!state.isReading && idle > (SESSION_TIMEOUT - WARNING_TIME) && !warningShown) {
        showWarning();
    }

    if (!state.isReading && idle > SESSION_TIMEOUT) {
        showExpiredModal();
    }
}, CHECK_INTERVAL);

const GUEST_ALLOWED_PAGES = [
    "sections.html",
    "dashboard-contract.html",
    "dashboard-usageschedule.html",
    "dashboard-indent.html",
    "dashboard-asset.html"
];

function guestGuard() {
    if (localStorage.getItem("role") !== "guest") return true;

    const page = window.location.pathname.split("/").pop() || "";
    if (!GUEST_ALLOWED_PAGES.includes(page)) {
        window.location.replace("sections.html");
        return false;
    }
    return true;
}

if (guestGuard()) checkSession();

if (localStorage.getItem("role") === "guest" && localStorage.getItem("loggedIn") === "true") {
    const guestLogScript = document.createElement("script");
    guestLogScript.src = "guest-log.js";
    document.head.appendChild(guestLogScript);
}
