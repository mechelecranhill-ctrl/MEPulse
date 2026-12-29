class AppSidebar extends HTMLElement {
    connectedCallback() {
        const staffName = localStorage.getItem("staff_name") || "USER";
        const staffRole = localStorage.getItem("role") || "STAFF";
        const staffAvatar = localStorage.getItem("avatar_url") || "";

        const avatarHtml = staffAvatar
            ? `<img src="${staffAvatar}" alt="Profile">`
            : `<svg class="sb-ico" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M5 19.5c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5"/></svg>`;

        this.innerHTML = `
            <div class="overlay" id="overlay"></div>

            <div class="sidebar" id="sidebar">

                <div class="sb-top"></div>

                <div class="sidebar-profile">
                    <div class="profile-img-wrapper" id="profileBtn" title="Edit profile">
                        ${avatarHtml}
                    </div>
                    <div class="profile-name">${staffName.toUpperCase()}</div>
                    <div class="profile-role">${staffRole.toUpperCase()}</div>
                </div>

                <nav class="sb-scroll" aria-label="Menu Sidebar">
                <div class="sb-section-label">UTAMA</div>
                <a href="sections.html" class="menu-link"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/></svg><span>Home</span></span></a>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="dashboardBtn"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/></svg><span>Dashboard-Contracts</span></span><svg class="sb-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></a>
                    <div class="submenu" id="dashboardMenu"><div class="submenu-inner">
                        <a href="#" data-section="Seksyen Selenggara" class="menu-link">Seksyen Selenggara</a>
                        <a href="#" data-section="Seksyen Pematuhan Peraturan" class="menu-link">Seksyen Pematuhan Peraturan</a>
                    </div></div>
                </div>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="indentsBtn"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h4"/></svg><span>Dashboard-Indents</span></span><svg class="sb-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></a>
                    <div class="submenu" id="indentsMenu"><div class="submenu-inner">
                        <a href="#" data-section="Seksyen Selenggara" class="menu-link">Seksyen Selenggara</a>
                        <a href="#" data-section="Seksyen Pematuhan Peraturan" class="menu-link">Seksyen Pematuhan Peraturan</a>
                    </div></div>
                </div>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="quotationBtn"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg><span>Blueform Approvals</span></span><svg class="sb-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></a>
                    <div class="submenu" id="quotationMenu"><div class="submenu-inner">
                        <a href="app-tech.html" class="menu-link">Document Preparations</a>
                        <a href="app-exec.html" class="menu-link">Request for Approval</a>
                        <a href="app-sect.html" class="menu-link">Review & Verification</a>
                        <a href="app-dept.html" class="menu-link">Approval Endorsement</a>
                    </div></div>
                </div>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="closingBtn"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M9 15h6"/></svg><span>Contract & Indent Closing</span></span><svg class="sb-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></a>
                    <div class="submenu" id="closingMenu"><div class="submenu-inner">
                        <a href="contract-closing.html" class="menu-link">Contract Closing</a>
                        <a href="indent-closing.html" class="menu-link">Indent Closing</a>
                    </div></div>
                </div>

                <div class="sb-org">
                <div class="sb-divider"></div>
                <div class="sb-section-label">ORGANISASI</div>
                </div>
                <a href="userdirectory.html" class="menu-link"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg><span>User Directory</span></span></a>
                <div class="trustme-box">
                    <a href="trustme.html" class="menu-link" id="tmLink"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4"/></svg><span>TrustME</span></span><span class="sb-inactive" id="tmInactive" hidden>Belum aktif</span></a>
                    <a href="profile.html" class="menu-link"><span class="sb-label"><svg class="sb-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/></svg><span>Profile</span></span></a>
                </div>

                </nav>

                <div class="sb-footer"><button type="button" id="logoutBtn">Logout</button></div>
            </div>

            <div class="hamburger-wrapper">
                <button type="button" class="hamburger" id="hamburger" aria-label="Buka atau tutup sidebar" aria-expanded="false">
                    <span class="burger-lines" aria-hidden="true"><span></span><span></span><span></span></span>
                </button>
            </div>

            <div class="logout-modal" id="logoutModal">
                <div class="logout-box">
                    <h3>Logout</h3>
                    <p>Are you sure you want to logout?</p>
                    <div class="logout-actions">
                        <button class="cancel-btn" id="cancelLogout">Cancel</button>
                        <button class="confirm-btn" id="confirmLogout">Logout</button>
                    </div>
                </div>
            </div>

            <div class="logout-modal" id="profileModal">
                <div class="logout-box profile-edit-box">
                    <h3>Edit Staff Profile</h3>

                    <input id="peName" class="pe-input" placeholder="Staff name">
                    <input id="peEmployee" class="pe-input" placeholder="Employee ID">
                    <input id="pePhone" class="pe-input" placeholder="Phone number">
                    <input id="peEmail" class="pe-input" placeholder="Email">

                    <div class="logout-actions">
                        <button class="cancel-btn" id="cancelProfile">Cancel</button>
                        <button class="edit-btn" id="saveProfile">Save</button>
                    </div>
                </div>
            </div>

            

            <div class="logout-modal" id="noticeModal">
                <div class="logout-box notice-box">
                    <div class="notice-icon" id="noticeIcon"></div>
                    <h3 id="noticeTitle"></h3>
                    <p id="noticeMsg"></p>
                    <div class="logout-actions">
                        <button class="edit-btn" id="noticeOk">OK</button>
                    </div>
                </div>
            </div>
        `;

        this.cacheDOM();
        this.bindEvents();
        this.loadDashboardLinks();
        this.setActiveMenu();
        if (localStorage.getItem("role") !== "guest") this.checkTrustME();

        if (localStorage.getItem("role") === "guest") {
            this.querySelector("#quotationBtn").closest(".menu-group").style.display = "none";
            this.closingBtn.closest(".menu-group").style.display = "none";
            this.querySelector(".trustme-box").style.display = "none";
            this.querySelector(".sb-org").style.display = "none";
            this.profileBtn.style.pointerEvents = "none";
        }
    }

    cacheDOM() {
        this.sidebar = this.querySelector("#sidebar");
        this.overlay = this.querySelector("#overlay");
        this.btn = this.querySelector("#hamburger");

        this.logoutBtn = this.querySelector("#logoutBtn");
        this.logoutModal = this.querySelector("#logoutModal");

        this.profileBtn = this.querySelector("#profileBtn");
        this.profileModal = this.querySelector("#profileModal");
        this.noticeModal = this.querySelector("#noticeModal");
        this.saveBtn = this.querySelector("#saveProfile");

        this.dashboardBtn = this.querySelector("#dashboardBtn");
        this.dashboardMenu = this.querySelector("#dashboardMenu");

        this.indentsBtn = this.querySelector("#indentsBtn");
        this.indentsMenu = this.querySelector("#indentsMenu");

        this.quotationBtn = this.querySelector("#quotationBtn");
        this.quotationMenu = this.querySelector("#quotationMenu");

        this.closingBtn = this.querySelector("#closingBtn");
        this.closingMenu = this.querySelector("#closingMenu");

        this.menuLinks = this.querySelectorAll(".menu-link");
        this.subLinks = this.querySelectorAll("#dashboardMenu a[data-section]");
        this.indentLinks = this.querySelectorAll("#indentsMenu a[data-section]");
    }

    bindEvents() {
        this.btn.addEventListener("click", () => this.toggle());
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.close(); });
        this.overlay.addEventListener("click", () => this.close());

        this.dashboardBtn.addEventListener("click", (e) => {
            e.preventDefault();
            this.dashboardMenu.classList.toggle("open");
        });

        this.indentsBtn.addEventListener("click", (e) => {
            e.preventDefault();
            this.indentsMenu.classList.toggle("open");
        });

        this.quotationBtn.addEventListener("click", (e) => {
            e.preventDefault();
            this.quotationMenu.classList.toggle("open");
        });

        this.closingBtn.addEventListener("click", (e) => {
            e.preventDefault();
            this.closingMenu.classList.toggle("open");
        });

        this.logoutBtn.addEventListener("click", (e) => {
            e.preventDefault();
            UI.confirm("Logout daripada M&E Connect?", { confirmText: "Logout", cancelText: "Batal", danger: true })
                .then(ok => { if (ok) this.logout(); });
        });

        this.querySelector("#cancelLogout").onclick = () => this.logoutModal.classList.remove("active");
        this.querySelector("#confirmLogout").onclick = () => this.logout();

        this.profileBtn.addEventListener("click", () => this.openProfile());
        this.querySelector("#cancelProfile").onclick = () => this.closeProfile();
        this.saveBtn.onclick = () => this.saveProfile();
        this.profileModal.addEventListener("click", (e) => {
            if (e.target === this.profileModal) this.closeProfile();
        });

        this.querySelector("#noticeOk").onclick = () => this.noticeModal.classList.remove("active");
        this.noticeModal.addEventListener("click", (e) => {
            if (e.target === this.noticeModal) this.noticeModal.classList.remove("active");
        });

        this.subLinks.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                if (link.dataset.sectionId) {
                    window.location.href = `dashboard-contract.html?section=${link.dataset.sectionId}`;
                }
            });
        });

        this.indentLinks.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                if (link.dataset.sectionId) {
                    window.location.href = `dashboard-indent.html?section=${link.dataset.sectionId}`;
                }
            });
        });
    }

    // Tunjuk "Belum aktif" jika TrustME belum diaktifkan pada peranti ini
    async checkTrustME() {
        const user = localStorage.getItem("me_user");
        if (!user || !localStorage.getItem("me_token")) return;
        try {
            if (!window.meDevice) {
                await new Promise((ok, no) => {
                    const s = document.createElement("script");
                    s.src = "mfa.js";
                    s.onload = ok;
                    s.onerror = no;
                    document.head.appendChild(s);
                });
            }
            const dev = await meDevice.load(user);
            const mine = await meDevice.post(API_URL, "mine", {});
            if (!Array.isArray(mine.devices)) return; // status tak pasti: jangan tunjuk apa-apa
            const active = dev && mine.devices.some(d => d.id === dev.id && d.status === "active" && d.trustme);
            this.querySelector("#tmInactive").hidden = !!active;
        } catch (e) {
            console.error("TrustME status:", e);
        }
    }

    async loadDashboardLinks() {
        try {
            const res = await fetch(`${API_URL}/rest/v1/me_sections?select=id,section_name`);
            if (!res.ok) return;
            const sections = await res.json();

            [...this.subLinks, ...this.indentLinks].forEach(a => {
                const match = sections.find(s => s.section_name === a.dataset.section);
                if (match) a.dataset.sectionId = match.id;
            });

            this.setActiveMenu();
        } catch (e) {
            console.error("Error loading dashboard links:", e);
        }
    }

    setActiveMenu() {
        const fullPath = window.location.pathname.split("/").pop();
        const urlParams = new URLSearchParams(window.location.search);
        const currentSectionId = urlParams.get("section");

        this.menuLinks.forEach(link => link.classList.remove("active"));

        if (fullPath === "dashboard-contract.html") {
            this.dashboardMenu.classList.add("open");

            if (currentSectionId) {
                this.subLinks.forEach(link => {
                    if (link.dataset.sectionId === currentSectionId) {
                        link.classList.add("active");
                    }
                });
            }
        }

        if (fullPath === "dashboard-indent.html") {
            this.indentsMenu.classList.add("open");

            if (currentSectionId) {
                this.indentLinks.forEach(link => {
                    if (link.dataset.sectionId === currentSectionId) {
                        link.classList.add("active");
                    }
                });
            }
        }

        const quotePages = ['app-tech.html', 'app-exec.html', 'app-sect.html', 'app-dept.html'];
        if (quotePages.includes(fullPath)) {
            this.quotationMenu.classList.add("open");
        }

        const closingPages = ['contract-closing.html', 'indent-closing.html'];
        if (closingPages.includes(fullPath)) {
            this.closingMenu.classList.add("open");
        }

        this.menuLinks.forEach(link => {
            const href = link.getAttribute("href");
            if (href && href !== "#" && href === fullPath) {
                link.classList.add("active");
            }
        });
    }

    toggle() {
        const isOpen = this.sidebar.classList.toggle("active");
        this.overlay.classList.toggle("active", isOpen);
        this.btn.classList.toggle("is-open", isOpen);
        this.btn.setAttribute("aria-expanded", isOpen);
    }

    close() {
        this.sidebar.classList.remove("active");
        this.overlay.classList.remove("active");
        this.btn.classList.remove("is-open");
        this.btn.setAttribute("aria-expanded", false);
    }

    showNotice(type, title, message) {
        UI.toast(`${title}: ${message}`, type);
    }

    async openProfile() {
        const staffId = localStorage.getItem("staff_id");
        if (!staffId) {
            this.showNotice("warning", "Staff ID Not Found", "Please log in again and try once more.");
            return;
        }

        this.profileModal.classList.add("active");

        try {
            const res = await fetch(
                `${API_URL}/rest/v1/staff?id=eq.${encodeURIComponent(staffId)}&select=id,name,position,employee_id,phone_no,email,signature,initial`
            );
            if (!res.ok) throw new Error("Failed to load staff data");
            const rows = await res.json();
            const row = rows && rows[0];
            if (!row) throw new Error("Staff not found");

            this.staffRow = row;
            this.querySelector("#peName").value = row.name || "";
            this.querySelector("#peEmployee").value = row.employee_id || "";
            this.querySelector("#pePhone").value = row.phone_no || "";
            this.querySelector("#peEmail").value = row.email || "";
        } catch (e) {
            console.error(e);
            this.closeProfile();
            this.showNotice("error", "Unable to Load", "Staff information could not be loaded. Please try again.");
        }
    }

    closeProfile() {
        this.profileModal.classList.remove("active");
    }

    promptSignature() {
        this.promptMissing("signature");
    }

    promptMissing(type) {
        const isInitial = type === "initial";
        this.missingType = type;
        const text = isInitial
            ? "You need an initial before you can submit. Upload your initial now?"
            : "You need a signature before you can approve. Upload your signature now?";
        UI.confirm(text, { confirmText: "Upload Now", cancelText: "Later" })
            .then(ok => { if (ok) window.location.href = "trustme.html"; });
    }

    async saveProfile() {
        const row = this.staffRow;
        if (!row) return;

        const name = this.querySelector("#peName").value.trim();
        if (!name) {
            this.showNotice("warning", "Name Required", "Please enter the staff name before saving.");
            return;
        }

        const val = (id) => this.querySelector(id).value.trim() || null;

        const body = {
            name,
            position: row.position,
            employee_id: val("#peEmployee"),
            phone_no: val("#pePhone"),
            email: val("#peEmail")
        };

        this.saveBtn.disabled = true;
        this.saveBtn.textContent = "Saving...";

        try {
            const res = await fetch(`${API_URL}/staff/${row.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || "Failed to save");
            }

            localStorage.setItem("staff_name", name);
            this.querySelector(".profile-name").textContent = name.toUpperCase();

            this.closeProfile();
            this.showNotice("success", "Saved", "Your staff information has been updated successfully.");
        } catch (e) {
            console.error(e);
            this.showNotice("error", "Save Failed", e.message);
        } finally {
            this.saveBtn.disabled = false;
            this.saveBtn.textContent = "Save";
        }
    }

    logout() {
        { const last = localStorage.getItem("me_user"); localStorage.clear(); if (last) localStorage.setItem("me_user", last); }
        sessionStorage.clear();
        window.location.href = "login.html";
    }
}

customElements.define("app-sidebar", AppSidebar);

// sorok pautan User Directory daripada guest
if (localStorage.getItem("role") === "guest") document.head.insertAdjacentHTML("beforeend", '<style>a.menu-link[href="userdirectory.html"]{display:none!important}</style>');
