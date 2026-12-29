class AppSidebar extends HTMLElement {
    connectedCallback() {
        const staffName = localStorage.getItem("staff_name") || "USER";
        const staffRole = localStorage.getItem("role") || "STAFF";
        const staffAvatar = localStorage.getItem("avatar_url") || "";

        const avatarHtml = staffAvatar
            ? `<img src="${staffAvatar}" alt="Profile">`
            : `<i class="fa-solid fa-user-circle"></i>`;

        this.innerHTML = `
            <div class="overlay" id="overlay"></div>

            <div class="sidebar" id="sidebar">

                <div class="sidebar-profile">
                    <div class="profile-img-wrapper" id="profileBtn" title="Edit profile">
                        ${avatarHtml}
                    </div>
                    <div class="profile-name">${staffName.toUpperCase()}</div>
                    <div class="profile-role">${staffRole.toUpperCase()}</div>
                </div>

                <a href="sections.html" class="menu-link">Home</a>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="dashboardBtn">
                        Dashboard-Contracts <span class="arrow">▼</span>
                    </a>
                    <div class="submenu" id="dashboardMenu">
                        <a href="#" data-section="Seksyen Selenggara" class="menu-link">Seksyen Selenggara</a>
                        <a href="#" data-section="Seksyen Pematuhan Peraturan" class="menu-link">Seksyen Pematuhan Peraturan</a>
                    </div>
                </div>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="indentsBtn">
                        Dashboard-Indents <span class="arrow">▼</span>
                    </a>
                    <div class="submenu" id="indentsMenu">
                        <a href="#" data-section="Seksyen Selenggara" class="menu-link">Seksyen Selenggara</a>
                        <a href="#" data-section="Seksyen Pematuhan Peraturan" class="menu-link">Seksyen Pematuhan Peraturan</a>
                    </div>
                </div>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="quotationBtn">
                        Blueform Approvals <span class="arrow">▼</span>
                    </a>
                    <div class="submenu" id="quotationMenu">
                        <a href="app-tech.html" class="menu-link">Document Preparations</a>
                        <a href="app-exec.html" class="menu-link">Request for Approval</a>
                        <a href="app-sect.html" class="menu-link">Review & Verification</a>
                        <a href="app-dept.html" class="menu-link">Approval Endorsement</a>
                    </div>
                </div>

                <div class="menu-group">
                    <a href="#" class="menu-parent" id="closingBtn">
                        Contract & Indent Closing <span class="arrow">▼</span>
                    </a>
                    <div class="submenu" id="closingMenu">
                        <a href="contract-closing.html" class="menu-link">Contract Closing</a>
                        <a href="indent-closing.html" class="menu-link">Indent Closing</a>
                    </div>
                </div>

                <a href="userdirectory.html" class="menu-link">User Directory</a>

                <style>
                    .trustme-box{margin:12px;padding:6px;border-radius:16px;background:rgba(245,179,1,.12);border:1px solid rgba(245,179,1,.45)}
                    .trustme-box .menu-link.trustme-link{display:flex;align-items:center;gap:12px;padding:10px;border:0;border-radius:11px;text-align:left}
                    .trustme-box .menu-link.trustme-link:hover{background:rgba(245,179,1,.22)}
                    .trustme-box svg{flex:none;width:34px;height:34px;padding:7px;border-radius:10px;background:#F5B301;fill:none;stroke:#1E1B4B;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
                    .trustme-box b{display:block;font-size:14px}
                    .trustme-box small{display:block;font-size:11px;opacity:.75;font-weight:400}
                </style>
                <div class="trustme-box">
                    <a href="trustme.html" class="menu-link trustme-link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4"/></svg><span><b>TrustME</b><small>Confirm approvals</small></span></a>
                    <a href="profile.html" class="menu-link trustme-link"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/></svg><span><b>Profile</b><small>Devices and biometrics</small></span></a>
                </div>

                <a href="#" id="logoutBtn" class="menu-link">Logout</a>
            </div>

            <div class="hamburger-wrapper">
                <button class="hamburger" id="hamburger">
                    <input type="checkbox" id="menuToggle">
                    <svg viewBox="0 0 32 32">
                        <path class="line line-top-bottom" d="M27 10 13 10C10.8 10 9 8.2 9 6 9 3.5 10.8 2 13 2 15.2 2 17 3.8 17 6 L17 26C17 28.2 18.8 30 21 30 23.2 30 25 28.2 25 26 25 23.8 23.2 22 21 22 L7 22" />
                        <path class="line" d="M7 16 27 16" />
                    </svg>
                </button>
            </div>
            <div class="hamburger-box"></div>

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

        if (localStorage.getItem("role") === "guest") {
            this.querySelector("#quotationBtn").closest(".menu-group").style.display = "none";
            this.closingBtn.closest(".menu-group").style.display = "none";
            this.querySelector(".trustme-box").style.display = "none";
            this.profileBtn.style.pointerEvents = "none";
        }
    }

    cacheDOM() {
        this.sidebar = this.querySelector("#sidebar");
        this.overlay = this.querySelector("#overlay");
        this.btn = this.querySelector("#hamburger");
        this.checkbox = this.querySelector("#menuToggle");

        this.logoutBtn = this.querySelector("#logoutBtn");
        this.logoutModal = this.querySelector("#logoutModal");

        this.profileBtn = this.querySelector("#profileBtn");
        this.profileModal = this.querySelector("#profileModal");
        this.noticeModal = this.querySelector("#noticeModal");
        this.saveBtn = this.querySelector("#saveProfile");

        this.dashboardBtn = this.querySelector("#dashboardBtn");
        this.dashboardMenu = this.querySelector("#dashboardMenu");
        this.dashArrow = this.querySelector("#dashboardBtn .arrow");

        this.indentsBtn = this.querySelector("#indentsBtn");
        this.indentsMenu = this.querySelector("#indentsMenu");
        this.indentsArrow = this.querySelector("#indentsBtn .arrow");

        this.quotationBtn = this.querySelector("#quotationBtn");
        this.quotationMenu = this.querySelector("#quotationMenu");
        this.quoteArrow = this.querySelector("#quotationBtn .arrow");

        this.closingBtn = this.querySelector("#closingBtn");
        this.closingMenu = this.querySelector("#closingMenu");
        this.closingArrow = this.querySelector("#closingBtn .arrow");

        this.menuLinks = this.querySelectorAll(".menu-link");
        this.subLinks = this.querySelectorAll("#dashboardMenu a[data-section]");
        this.indentLinks = this.querySelectorAll("#indentsMenu a[data-section]");
    }

    bindEvents() {
        this.btn.addEventListener("click", () => this.toggle());
        this.overlay.addEventListener("click", () => this.close());

        this.dashboardBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const isOpen = this.dashboardMenu.classList.toggle("open");
            this.dashArrow.innerText = isOpen ? "▲" : "▼";
        });

        this.indentsBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const isOpen = this.indentsMenu.classList.toggle("open");
            this.indentsArrow.innerText = isOpen ? "▲" : "▼";
        });

        this.quotationBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const isOpen = this.quotationMenu.classList.toggle("open");
            this.quoteArrow.innerText = isOpen ? "▲" : "▼";
        });

        this.closingBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const isOpen = this.closingMenu.classList.toggle("open");
            this.closingArrow.innerText = isOpen ? "▲" : "▼";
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
            this.dashArrow.innerText = "▲";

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
            this.indentsArrow.innerText = "▲";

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
            this.quoteArrow.innerText = "▲";
        }

        const closingPages = ['contract-closing.html', 'indent-closing.html'];
        if (closingPages.includes(fullPath)) {
            this.closingMenu.classList.add("open");
            this.closingArrow.innerText = "▲";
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
        this.overlay.classList.toggle("active");
        this.checkbox.checked = isOpen;
    }

    close() {
        this.sidebar.classList.remove("active");
        this.overlay.classList.remove("active");
        this.checkbox.checked = false;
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
