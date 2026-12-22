const UPLOADER_BASE = "https://uploader.mech-elec-ranhill.workers.dev";
const ME_API_BASE   = "https://me-connect-api.mech-elec-ranhill.workers.dev";
const _unitFolderCache = {};

function _upNotify(message, type) {
    if (typeof showAppToast === "function") showAppToast(message, type);
    else UI.toast(message, type);
}

function r2Segment(value) {
    return String(value || "")
        .replace(/[^A-Za-z0-9 _().\-]+/g, "-")
        .replace(/\s+/g, " ")
        .replace(/-{2,}/g, "-")
        .replace(/^[\s.\-]+|[\s.\-]+$/g, "")
        .slice(0, 100);
}

async function r2UnitFolders(unitId) {
    if (!unitId) throw new Error("Unit is not selected.");
    if (_unitFolderCache[unitId]) return _unitFolderCache[unitId];

    const headers = {};
    const token = localStorage.getItem("me_token");
    if (token) headers["Authorization"] = "Bearer " + token;

    const get = async path => {
        const r = await fetch(`${ME_API_BASE}/rest/v1/${path}`, { headers });
        if (!r.ok) throw new Error("Failed to load folder information.");
        const rows = await r.json();
        return Array.isArray(rows) && rows.length ? rows[0] : null;
    };

    const u = await get(`units?id=eq.${encodeURIComponent(unitId)}&select=unit_name,section_id`);
    if (!u) throw new Error("Unit not found.");
    const s = await get(`me_sections?id=eq.${encodeURIComponent(u.section_id)}&select=section_name`);
    if (!s) throw new Error("Section not found.");

    const out = { section: r2Segment(s.section_name), unit: r2Segment(u.unit_name) };
    if (!out.section || !out.unit) throw new Error("Section / unit name is not valid for a folder.");
    _unitFolderCache[unitId] = out;
    return out;
}

async function _r2Put(fileInputId, query, statusDivId, hiddenUrlInputId, label) {
    const fileInput = document.getElementById(fileInputId);
    const statusDiv = document.getElementById(statusDivId);
    const hiddenUrlInput = document.getElementById(hiddenUrlInputId);
    const file = fileInput.files[0];

    if (statusDiv) {
        statusDiv.style.display = "block";
        statusDiv.style.color = "#1C2B45";
        statusDiv.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Uploading ${label}...`;
    }
    try {
        const response = await fetch(`${UPLOADER_BASE}/upload?${query}`, {
            method: "PUT",
            headers: {
                "Content-Type": file.type || "application/pdf",
                "Authorization": "Bearer " + (localStorage.getItem("me_token") || "")
            },
            body: file
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Failed to upload file.");

        const url = `${UPLOADER_BASE}/` + String(result.objectKey).split("/").map(encodeURIComponent).join("/");
        if (hiddenUrlInput) hiddenUrlInput.value = url;
        if (statusDiv) {
            statusDiv.style.color = "#08331F";
            statusDiv.innerHTML = `<i class="fa-solid fa-circle-check"></i> File uploaded successfully.`;
        }
        return url;
    } catch (error) {
        console.error("Upload Error:", error);
        if (statusDiv) {
            statusDiv.style.color = "#5C0F0F";
            statusDiv.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> Error during upload.`;
        }
        return "";
    }
}

async function uploadPdfToR2(opts) {
    const fileInput = document.getElementById(opts.fileInputId);
    const hiddenUrlInput = document.getElementById(opts.hiddenUrlInputId);
    if (hiddenUrlInput) hiddenUrlInput.value = "";
    if (!fileInput || !fileInput.files.length) { _upNotify("Please select a PDF file first!", "error"); return ""; }

    const code = r2Segment(opts.code);
    if (!code) { _upNotify("Contract code is missing, so the file cannot be stored.", "error"); return ""; }

    let folders;
    try {
        folders = await r2UnitFolders(opts.unitId);
    } catch (err) {
        console.error(err);
        const statusDiv = document.getElementById(opts.statusDivId);
        if (statusDiv) {
            statusDiv.style.display = "block";
            statusDiv.style.color = "#5C0F0F";
            statusDiv.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${err.message}`;
        }
        return "";
    }

    const q = new URLSearchParams({
        section: folders.section, unit: folders.unit, type: opts.type,
        code, kind: opts.kind, filename: opts.filename
    });
    return _r2Put(opts.fileInputId, q.toString(), opts.statusDivId, opts.hiddenUrlInputId, opts.filename);
}

async function uploadQuotationToR2(fileInputId, workIdValue, unitValue, statusDivId, hiddenUrlInputId, ctx) {
    workIdValue = (workIdValue || "").trim();
    if (!workIdValue) { _upNotify("Please make sure the Work ID is filled in!", "error"); return ""; }
    if (!ctx || !ctx.unitId) { _upNotify("Unit is not selected.", "error"); return ""; }

    return uploadPdfToR2({
        fileInputId, unitId: ctx.unitId, type: "contracts", code: ctx.code,
        kind: "quotations", filename: `${workIdValue}.pdf`, statusDivId, hiddenUrlInputId
    });
}

async function r2MoveFolder(opts) {
    const [oldF, newF] = await Promise.all([r2UnitFolders(opts.oldUnitId), r2UnitFolders(opts.newUnitId)]);
    const from = { section: oldF.section, unit: oldF.unit, code: r2Segment(opts.oldCode) };
    const to   = { section: newF.section, unit: newF.unit, code: r2Segment(opts.newCode) };
    if (!from.code || !to.code) throw new Error("Folder code is missing.");

    const call = async step => {
        const r = await fetch(`${UPLOADER_BASE}/move`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + (localStorage.getItem("me_token") || "")
            },
            body: JSON.stringify({ type: opts.type, from, to, step })
        });
        const result = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(result.error || "Failed to rename folder.");
        return result;
    };

    const toUrl = p => `${UPLOADER_BASE}/` + [ "me-connect-dev", p.section, p.unit, opts.type, p.code ]
        .map(encodeURIComponent).join("/") + "/";

    const res = await call("copy");
    return {
        count: res.moved || 0,
        fromUrl: toUrl(from),
        toUrl: toUrl(to),
        cleanup: () => call("cleanup")
    };
}

async function r2DeleteByUrl(fileUrl) {
    let u;
    try { u = new URL(fileUrl); } catch (_) { return false; }
    if (u.origin !== UPLOADER_BASE) return false;

    let parts;
    try { parts = u.pathname.split("/").filter(Boolean).map(decodeURIComponent); } catch (_) { return false; }
    if (parts.length !== 7 || parts[0] !== "me-connect-dev") return false;

    const [, section, unit, type, code, kind, filename] = parts;
    const q = new URLSearchParams({ section, unit, type, code, kind, filename });
    const r = await fetch(`${UPLOADER_BASE}/delete?${q.toString()}`, {
        method: "DELETE",
        headers: { "Authorization": "Bearer " + (localStorage.getItem("me_token") || "") }
    });
    return r.ok;
}
