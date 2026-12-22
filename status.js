// Shared attendance status rules. Understands both old (Malay) and new values.
const MEStatus = (() => {
    const pad = n => String(n).padStart(2, "0");
    const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    function info(reason, date) {
        const s = String(reason || "").toUpperCase();
        const r = (label, cls, detail = "") => ({ label, cls, detail, expired: false });

        if (s.startsWith("TEMPORARY UNAVAILABLE")) {
            const until = (s.match(/UNTIL (\d\d:\d\d)/) || [])[1];
            const x = r("Temporary", "kerja", until ? "until " + until : "");
            x.temp = true;
            x.expired = !!(until && date && new Date() >= new Date(`${date}T${until}:00`));
            return x;
        }
        if (/HALF|SEPARUH/.test(s)) {
            if (s.includes("FIRST")) return r("Halfday (1st Session)", "cuti", "8.30 - 1.00");
            if (s.includes("SECOND")) return r("Halfday (2nd Session)", "cuti", "2.00 - 5.00");
            return r("Halfday", "cuti");
        }
        if (/ANNUAL|CUTI|SAKIT|SICK|LEAVE|\bMC\b|\bOFF\b/.test(s)) return r("On Leave", "cuti");
        if (/ONSITE|LAPANGAN|FIELD/.test(s)) return r("Onsite", "kerja");
        if (/MEETING|MESYUARAT/.test(s)) return r("Meeting", "kerja");
        if (/TRAINING|KURSUS/.test(s)) return r("Training", "kerja");
        if (/FACTORY|\bFAT\b/.test(s)) return r("FAT", "kerja");
        return r(reason || "Offsite", "kerja");
    }

    // Today's record for one person. A running Temporary Unavailable wins; an expired one is ignored.
    function current(records, name) {
        const key = v => String(v || "").toUpperCase().trim();
        const t = today();
        const list = records.filter(a => key(a.name) === key(name)
            && a.start_date <= t && a.end_date >= t
            && !info(a.reason, a.start_date).expired);
        return list.find(a => info(a.reason).temp) || list[0];
    }

    return { info, current, today };
})();
