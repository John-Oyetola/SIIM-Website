// Hey Service - Main JavaScript

// Theme Initialization on Script Execution
(function initTheme() {
    const savedTheme = localStorage.getItem('siim_theme') || localStorage.getItem('heyServiceTheme') || 'dark';
    const isDark = savedTheme === 'dark';
    document.documentElement.classList.toggle('dark-theme', isDark);
    document.documentElement.classList.toggle('light-theme', !isDark);
    if (document.body) {
        document.body.classList.toggle('dark-theme', isDark);
        document.body.classList.toggle('light-theme', !isDark);
    }
})();

const LOGO_HEADER_LIGHT = 'Images/logo_siim_final.png';
const LOGO_HEADER_DARK  = 'Images/logo_siim_final_dark.png';
const LOGO_FOOTER = 'Images/logo_siim_final_dark.png';

window.applyLogos = function(isDark) {
    document.querySelectorAll('.logo-container img').forEach(img => {
        img.src = isDark ? LOGO_HEADER_DARK : LOGO_HEADER_LIGHT;
    });
    document.querySelectorAll('.footer-logo-container-rebranded img').forEach(img => {
        img.src = LOGO_FOOTER;
    });
};

window.updateToggleSwitch = function(isDark) {
    document.querySelectorAll('.theme-toggle-switch .switch-label, .theme-label, .theme-toggle-text').forEach(label => {
        label.textContent = isDark ? 'Night Mode' : 'Day Mode';
    });
    document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
        if (!btn.querySelector('.switch-label')) {
            btn.textContent = isDark ? 'NIGHT MODE' : 'DAY MODE';
        }
    });
};

// Global Event Delegation for Day/Night Theme Toggle
document.addEventListener('click', function(e) {
    const toggleBtn = e.target.closest('#themeToggleBtn, .theme-toggle, .theme-toggle-btn, .theme-toggle-switch, .btn-theme-toggle');
    if (toggleBtn) {
        e.preventDefault();
        const isDark = document.documentElement.classList.toggle('dark-theme');
        document.documentElement.classList.toggle('light-theme', !isDark);
        if (document.body) {
            document.body.classList.toggle('dark-theme', isDark);
            document.body.classList.toggle('light-theme', !isDark);
        }

        const newTheme = isDark ? 'dark' : 'light';
        localStorage.setItem('siim_theme', newTheme);
        localStorage.setItem('heyServiceTheme', newTheme);

        // Update icon/text on all theme toggle buttons across the page
        document.querySelectorAll('#themeToggleBtn, .theme-toggle, .theme-toggle-btn, .theme-toggle-switch, .btn-theme-toggle').forEach(btn => {
            const label = btn.querySelector('.theme-label, .theme-toggle-text, .switch-label');
            if (label) {
                label.textContent = isDark ? 'NIGHT MODE' : 'DAY MODE';
            }
            const icon = btn.querySelector('.theme-icon, .toggle-icon');
            if (icon) {
                icon.textContent = isDark ? '🌙' : '☀️';
            }
            if (btn.classList.contains('btn-theme-toggle') && !btn.querySelector('.theme-label, .switch-label')) {
                btn.textContent = isDark ? 'NIGHT MODE' : 'DAY MODE';
            }
        });

        if (typeof window.applyLogos === 'function') {
            window.applyLogos(isDark);
        }
        if (typeof window.updateToggleSwitch === 'function') {
            window.updateToggleSwitch(isDark);
        }
    }
});

// Universal Flexible Role Parsing & Central Normalizer
function normalizeUserRole(roleString) {
    if (!roleString) return '';
    const clean = String(roleString).toLowerCase().trim();
    if (clean.startsWith('admin')) return 'admin';
    if (clean.includes('engineer')) return 'engineer';
    if (clean.includes('client') || clean.includes('customer') || clean.includes('user')) return 'client';
    if (clean.startsWith('pending')) return 'pending';
    return clean;
}
window.normalizeUserRole = normalizeUserRole;

// Exit Demo Mode function
window.exitDemo = function(e) {
    if (e) e.preventDefault();
    localStorage.removeItem('heyServiceDemo');
    localStorage.removeItem('heyServiceRole');
    localStorage.removeItem('heyServiceBrand');
    window.location.href = 'index.html';
};

// Helper to guarantee admin modal containers exist in DOM globally
window.ensureAdminModalsExist = function() {
    if (!document.getElementById('pendingApprovalsModal') && typeof window.injectPendingApprovalsModalHTML === 'function') {
        window.injectPendingApprovalsModalHTML();
    }
    if (!document.getElementById('macroAnalyticsModal') && typeof window.injectMacroAnalyticsModalHTML === 'function') {
        window.injectMacroAnalyticsModalHTML();
    }
};

// Dynamic Role / Company Display Label Helper
window.getSIIMProfileSubtitle = function(roleOverride, companyOverride) {
    const rawRole = roleOverride !== undefined
        ? roleOverride
        : (localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '');
    const role = normalizeUserRole(rawRole);

    if (role === 'admin') return 'Administrator';
    if (role === 'engineer') return 'SIIM Field Engineer';
    if (role === 'client') {
        const companyName = String(
            companyOverride !== undefined
                ? companyOverride
                : (localStorage.getItem('siim_company_name') || localStorage.getItem('heyServiceCompany') || '')
        ).trim();
        if (companyName && companyName.toLowerCase() !== 'siim client' && companyName.toLowerCase() !== 'siim') {
            return companyName;
        }
        return 'Client Account';
    }
    return 'Client Account';
};

// Update all profile dropdown & header role/company subtitle elements dynamically
window.updateProfileLabels = function() {
    const subtitle = window.getSIIMProfileSubtitle();
    const displayName = localStorage.getItem('heyServiceFullName') || localStorage.getItem('heyServiceUser') || 'User';

    document.querySelectorAll('#dropdownUsernameText').forEach(el => {
        el.textContent = displayName;
    });
    document.querySelectorAll('#dropdownRoleSubtitle, .profile-subtitle').forEach(el => {
        el.textContent = subtitle;
    });
};

// Shared Client Facility Isolation Filter Helper
window.getClientIsolatedSites = function(sitesList) {
    const allSites = Array.isArray(sitesList) ? sitesList : [];
    const rawRole = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
    const role = normalizeUserRole(rawRole);

    if (role !== 'client') {
        return allSites;
    }

    const companyId = (localStorage.getItem('siim_company_id') || '').trim();
    const companyName = (localStorage.getItem('siim_company_name') || localStorage.getItem('heyServiceCompany') || '').trim();

    // Strict isolation: if company_id is empty/null, never return other companies' facilities
    if (!companyId) {
        return [];
    }

    const cleanId = companyId.toLowerCase();
    const cleanName = companyName.toLowerCase().replace(/[^a-z0-9]/g, '');

    return allSites.filter(site => {
        if (!site) return false;
        if (site.company_id && String(site.company_id).toLowerCase() === cleanId) return true;
        if (site.id && String(site.id).toLowerCase() === cleanId) return true;
        if (cleanName) {
            const siteBrandClean = String(site.brand || site.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            if (siteBrandClean && (siteBrandClean === cleanName || cleanName.includes(siteBrandClean) || siteBrandClean.includes(cleanName))) {
                return true;
            }
        }
        return false;
    });
};

// Helper to extract authenticated SIIM session
window.getSIIMSession = function() {
    if (sessionStorage.getItem('siim_logged_out') === 'true') {
        return null;
    }

    // 1. Check explicit siim_session in localStorage ('active' string or JSON object)
    const raw = localStorage.getItem('siim_session');
    if (raw === 'active') {
        const rawStored = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
        const role = normalizeUserRole(rawStored) || 'client';
        if (role === 'pending') return null;
        const fullName = localStorage.getItem('heyServiceFullName') || (role === 'admin' ? 'Administrator' : 'User');
        const email = localStorage.getItem('heyServiceUser') || '';
        const companyId = localStorage.getItem('siim_company_id') || '';
        const companyName = localStorage.getItem('siim_company_name') || localStorage.getItem('heyServiceCompany') || '';
        return { role, fullName, email, companyId, companyName, active: true };
    }

    try {
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && (parsed.role || (parsed.user && parsed.user.role))) {
                const rawRole = parsed.role || parsed.user.role;
                const role = normalizeUserRole(rawRole);
                if (role === 'pending') return null;
                const fullName = parsed.fullName || (parsed.user && (parsed.user.full_name || parsed.user.name)) || localStorage.getItem('heyServiceFullName') || 'User';
                const email = parsed.email || (parsed.user && parsed.user.email) || localStorage.getItem('heyServiceUser') || '';
                const companyId = parsed.companyId || parsed.company_id || localStorage.getItem('siim_company_id') || '';
                const companyName = parsed.companyName || parsed.company_name || parsed.company || localStorage.getItem('siim_company_name') || localStorage.getItem('heyServiceCompany') || '';
                return { role, fullName, email, companyId, companyName, session: parsed, active: true };
            }
        }
    } catch (e) {}

    // 2. Check official stored role keys
    const rawStored = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
    const storedRole = normalizeUserRole(rawStored);
    if (storedRole && storedRole !== 'pending') {
        const fullName = localStorage.getItem('heyServiceFullName') || (storedRole === 'admin' ? 'Administrator' : 'User');
        const email = localStorage.getItem('heyServiceUser') || '';
        const companyId = localStorage.getItem('siim_company_id') || '';
        const companyName = localStorage.getItem('siim_company_name') || localStorage.getItem('heyServiceCompany') || '';
        return { role: storedRole, fullName, email, companyId, companyName, active: true };
    }

    // 3. Check if a valid Supabase auth token exists in localStorage
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && ((k.startsWith('sb-') && k.endsWith('-auth-token')) || k === 'supabase.auth.token')) {
                const sbRaw = localStorage.getItem(k);
                if (sbRaw) {
                    const sbParsed = JSON.parse(sbRaw);
                    const sbUser = sbParsed?.user || sbParsed?.currentSession?.user;
                    const hasToken = !!(sbParsed?.access_token || sbParsed?.currentSession?.access_token);
                    if (sbUser && hasToken) {
                        const meta = sbUser.user_metadata || {};
                        const role = normalizeUserRole(meta.role || localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole')) || 'client';
                        if (role !== 'pending') {
                            const fullName = meta.full_name || meta.name || localStorage.getItem('heyServiceFullName') || (sbUser.email ? sbUser.email.split('@')[0] : 'User');
                            const email = sbUser.email || localStorage.getItem('heyServiceUser') || '';
                            const companyId = localStorage.getItem('siim_company_id') || meta.company_id || '';
                            const companyName = localStorage.getItem('siim_company_name') || localStorage.getItem('heyServiceCompany') || meta.company || '';
                            return { role, fullName, email, companyId, companyName, active: true };
                        }
                    }
                }
            }
        }
    } catch (e) {}

    return null;
};

const SIIM_PORTAL_SLUGS = [
    'systems',
    'dashboard',
    'water-dashboard',
    'custom-site',
    'facility-water',
    'engineer-portal'
];

const SIIM_PUBLIC_SLUGS = [
    'index',
    'monitoring',
    'intelligence',
    'network'
];

const SIIM_AUTH_SLUGS = [
    'login',
    'signup',
    'pending-approval'
];

function getNormalizedPageSlug() {
    const path = (window.location.pathname || '/').toLowerCase().replace(/\\/g, '/').replace(/\/+$/, '');
    const segments = path.split('/').filter(Boolean);
    const last = segments.pop() || '';
    if (!last || last === 'index' || last === 'index.html' || last === 'fmp%20website' || last === 'fmp website') {
        return 'index';
    }
    return last.replace(/\.html$/i, '');
}
window.getNormalizedPageSlug = getNormalizedPageSlug;

function clearPortalAuthStorage() {
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (k && (k.startsWith('siim_') || k.startsWith('heyService') || (k.startsWith('sb-') && k.endsWith('-auth-token')) || k === 'supabase.auth.token')) {
                localStorage.removeItem(k);
            }
        }
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
            const k = sessionStorage.key(i);
            if (k && (k.startsWith('siim_') || k.startsWith('heyService') || (k.startsWith('sb-') && k.endsWith('-auth-token')) || k === 'supabase.auth.token')) {
                sessionStorage.removeItem(k);
            }
        }
    } catch (e) {}
}

function hasAnyStoredPortalAuth() {
    if (localStorage.getItem('siim_session') === 'active' ||
        !!localStorage.getItem('siim_user_role') ||
        !!localStorage.getItem('heyServiceRole')) {
        return true;
    }
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && ((k.startsWith('sb-') && k.endsWith('-auth-token')) || k === 'supabase.auth.token')) {
                return true;
            }
        }
    } catch (e) {}
    return false;
}

// Route Guard & Session Protection: Strictly Bar role === 'pending' From Entering Protected Portal
window.protectRoute = function() {
    const slug = getNormalizedPageSlug();

    const protectedSlugs = [
        'systems',
        'dashboard',
        'demo-dashboard',
        'custom-site',
        'facility-water',
        'water-dashboard',
        'engineer-portal'
    ];

    if (protectedSlugs.includes(slug)) {
        if (sessionStorage.getItem('siim_logged_out') === 'true') {
            window.location.replace('login.html');
            return false;
        }

        const rawRole = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
        const role = normalizeUserRole(rawRole);

        // Only redirect to 'pending-approval.html' if role === 'pending'
        if (role === 'pending') {
            window.location.href = 'pending-approval.html';
            return false;
        }

        // If role === 'admin' || role === 'client' || role === 'engineer', do NOT redirect; allow page to load
        if (role === 'admin' || role === 'client' || role === 'engineer') {
            return true;
        }

        // If no role is present, redirect to 'login.html', NOT 'pending-approval.html'
        window.location.href = 'login.html';
        return false;
    }
    return true;
};
window.checkAuth = window.protectRoute;

// Security Gate: Enforce credentials entry on login, auto-logout on public pages, and protect portal views
(function enforceSecurityGate() {
    const slug = getNormalizedPageSlug();

    if (slug === 'login' || SIIM_PUBLIC_SLUGS.includes(slug)) {
        if (slug === 'login' || hasAnyStoredPortalAuth()) {
            clearPortalAuthStorage();
            sessionStorage.setItem('siim_logged_out', 'true');
            if (window.supabaseClient && window.supabaseClient.auth) {
                window.supabaseClient.auth.signOut().catch(() => {});
            }
        }
    } else {
        window.protectRoute();
    }
})();

// Auto-Logout when clicking the SIIM Logo on ANY portal/dashboard page (or logged-in support)
document.addEventListener('click', function(e) {
    const logoTarget = e.target.closest('#headerLogoLink, .nav-brand .logo, header.main-header .logo');
    if (!logoTarget) return;

    const slug = getNormalizedPageSlug();
    const isPortal = SIIM_PORTAL_SLUGS.includes(slug);
    const isLoggedInSupport = (slug === 'support' && !!window.getSIIMSession());

    if (isPortal || isLoggedInSupport) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof window.logout === 'function') {
            window.logout(e);
        }
    }
}, true);

// Show/Hide "← Back to Systems Portal" bar on support.html for ALL logged-in roles
window.updateSupportBackButton = function() {
    const bar = document.getElementById('supportBackToPortalBar');
    if (!bar) return;
    const session = typeof window.getSIIMSession === 'function' ? window.getSIIMSession() : null;
    const role = session ? normalizeUserRole(session.role) : '';
    if (session && (role === 'admin' || role === 'engineer' || role === 'client')) {
        bar.style.display = 'flex';
    } else {
        bar.style.display = 'none';
    }
};

// Dynamic Role-Aware Navbar Generator (Supports both clean URLs and .html paths)
window.renderDynamicNavbar = function() {
    const slug = getNormalizedPageSlug();

    const session = window.getSIIMSession();
    const cachedRole = normalizeUserRole(
        (session && session.role) ||
        localStorage.getItem('siim_user_role') ||
        localStorage.getItem('heyServiceRole') ||
        ''
    );

    // Locate header containers across all templates
    const logoLink = document.getElementById('headerLogoLink') || document.querySelector('.nav-brand .logo') || document.querySelector('.logo');
    const navLinksContainer = document.getElementById('dynamicNavLinks') || document.querySelector('.main-header-nav .nav-links') || document.querySelector('nav .nav-links') || document.querySelector('.nav-links');
    const rightContainer = document.getElementById('navRightControls') || document.querySelector('.nav-right-controls') || document.querySelector('.header-actions');

    const isDark = document.body.classList.contains('dark-theme');
    const themeSwitchHtml = `
        <button id="themeToggleBtn" class="theme-toggle-switch" aria-label="Toggle theme">
            <span class="switch-label">${isDark ? 'Night Mode' : 'Day Mode'}</span>
            <div class="switch-knob">
                <svg class="sun-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="5"></circle>
                </svg>
                <svg class="moon-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
                </svg>
            </div>
        </button>
    `;

    const isPortalPage = SIIM_PORTAL_SLUGS.includes(slug);
    const isLoggedIn = !!(session && (cachedRole === 'admin' || cachedRole === 'engineer' || cachedRole === 'client'));
    const shouldRenderPortalNav = isPortalPage || (slug === 'support' && isLoggedIn);

    if (shouldRenderPortalNav) {
        // PORTAL & DASHBOARD PAGES (systems, dashboard, water-dashboard, custom-site, facility-water, engineer-portal, and logged-in support)
        // ALWAYS render portal navbar — never fall back to public navbar (Home/Monitoring/Intelligence/Network)
        // 3-Zone Locked Layout: Left Logo | Center Role-Scoped Links | Right Night Mode FIRST + Log Out at far right
        if (cachedRole === 'admin' && typeof window.ensureAdminModalsExist === 'function') {
            window.ensureAdminModalsExist();
        }

        if (logoLink) {
            logoLink.setAttribute('href', 'index.html');
        }

        let centerLinksHtml = '';
        if (cachedRole === 'engineer' || cachedRole === 'admin') {
            centerLinksHtml = `
                <li><a href="systems.html" class="nav-link ${slug === 'systems' ? 'active' : ''}">Systems</a></li>
                <li><a href="#" id="navAddNewSiteBtn" class="nav-link">Add New Site</a></li>
                <li><a href="#" id="navMacroAnalytics" class="nav-link trigger-macro-analytics">Macro Analytics</a></li>
                <li><a href="support.html" class="nav-link ${slug === 'support' ? 'active' : ''}">Support</a></li>
            `;
        } else {
            // role === 'client' (or default while Supabase confirms role)
            centerLinksHtml = `
                <li><a href="systems.html" class="nav-link ${slug === 'systems' ? 'active' : ''}">Systems</a></li>
                <li><a href="support.html" class="nav-link ${slug === 'support' ? 'active' : ''}">Support</a></li>
            `;
        }

        if (navLinksContainer) {
            navLinksContainer.innerHTML = `
                ${centerLinksHtml}
                <li class="drawer-cta-item">
                    <button type="button" class="drawer-cta drawer-cta-logout" id="drawerLogoutBtn">Log Out</button>
                </li>
            `;
        }

        if (rightContainer) {
            rightContainer.innerHTML = `
                <div class="nav-right-controls-group" style="display: flex; align-items: center; gap: 1rem;">
                    ${themeSwitchHtml}
                    <button id="logoutBtn" type="button" class="btn-logout" style="padding: 0.5rem 1.1rem; font-size: 14px; font-weight: 600; border-radius: 8px;">Log Out</button>
                </div>
            `;
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.onclick = function(e) {
                if (window.logout) window.logout(e);
            };
        }

        const drawerLogoutBtn = document.getElementById('drawerLogoutBtn');
        if (drawerLogoutBtn) {
            drawerLogoutBtn.onclick = function(e) {
                if (window.logout) window.logout(e);
            };
        }

        const addNewSiteBtn = document.getElementById('navAddNewSiteBtn');
        if (addNewSiteBtn) {
            addNewSiteBtn.onclick = function(e) {
                e.preventDefault();
                if (typeof window.openAddSiteModal === 'function') {
                    window.openAddSiteModal();
                }
            };
        }

    } else {
        // PUBLIC PAGES (index, monitoring, intelligence, network, login, signup, pending-approval, or logged-out support)
        // 3-Zone Locked Layout: Left Logo | Center Public Links | Right Night Mode FIRST + Sign In at far right
        if (logoLink) {
            logoLink.setAttribute('href', 'index.html');
        }

        if (navLinksContainer) {
            navLinksContainer.innerHTML = `
                <li><a href="index.html" class="nav-link ${slug === 'index' ? 'active' : ''}">Home</a></li>
                <li><a href="monitoring.html" class="nav-link ${slug === 'monitoring' ? 'active' : ''}">Monitoring</a></li>
                <li><a href="intelligence.html" class="nav-link ${slug === 'intelligence' ? 'active' : ''}">Intelligence</a></li>
                <li><a href="network.html" class="nav-link ${slug === 'network' ? 'active' : ''}">Network</a></li>
                <li><a href="support.html" class="nav-link ${slug === 'support' ? 'active' : ''}">Support</a></li>
                <li class="drawer-cta-item">
                    <a href="login.html" class="drawer-cta drawer-cta-signin">Sign In</a>
                </li>
            `;
        }

        if (rightContainer) {
            rightContainer.innerHTML = `
                <div class="nav-right-controls-group" style="display: flex; align-items: center; gap: 1rem;">
                    ${themeSwitchHtml}
                    <a href="login.html" class="btn btn-outline nav-cta-btn" id="navCtaBtn" style="padding: 0.5rem 1.1rem; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 8px;">Sign In</a>
                </div>
            `;
        }
    }

    if (typeof window.updateToggleSwitch === 'function') {
        window.updateToggleSwitch(document.body.classList.contains('dark-theme'));
    }

    if (typeof window.highlightActiveNavLink === 'function') {
        window.highlightActiveNavLink();
    }

    if (typeof window.updateSupportBackButton === 'function') {
        window.updateSupportBackButton();
    }
};

// Dynamic active nav link auto-highlighter (supports both clean URLs and .html paths)
window.highlightActiveNavLink = function() {
    const currentSlug = getNormalizedPageSlug();

    const navLinks = document.querySelectorAll('#dynamicNavLinks a, .nav-links a, nav.main-header-nav a');
    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = (link.getAttribute('href') || '').toLowerCase().trim();
        if (!href || href === '#') return;
        const cleanHref = href.split('#')[0].split('?')[0].replace(/\/+$/, '');
        const rawSeg = cleanHref.split('/').filter(Boolean).pop() || 'index';
        const linkSlug = rawSeg.replace(/\.html$/i, '') || 'index';

        if (linkSlug === currentSlug) {
            link.classList.add('active');
        }
    });
};

// Right-Side Controls & User Avatar Component
window.renderNavRightControls = function() {
    if (typeof window.renderDynamicNavbar === 'function') {
        window.renderDynamicNavbar();
    }
};

if (document.readyState === 'interactive' || document.readyState === 'complete') {
    window.renderDynamicNavbar();
    window.highlightActiveNavLink();
    if (typeof window.updatePendingApprovalsCount === 'function') {
        window.updatePendingApprovalsCount();
    }
} else {
    document.addEventListener('DOMContentLoaded', () => {
        window.renderDynamicNavbar();
        window.highlightActiveNavLink();
        if (typeof window.updatePendingApprovalsCount === 'function') {
            window.updatePendingApprovalsCount();
        }
    });
}

// === GLOBAL TOAST NOTIFICATION HELPER ===
window.showToast = function(message) {
    let toast = document.getElementById('siimToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'siimToast';
        toast.className = 'siim-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
};

// === MACRO ANALYTICS EXECUTIVE MODAL ENGINE ===
window.renderMacroAnalyticsContent = function() {
    const total = (typeof SITE_DATA !== 'undefined' && SITE_DATA.length) ? SITE_DATA.length : 40;
    const sites = typeof SITE_DATA !== 'undefined' ? SITE_DATA : [];
    const compliant = sites.filter(s => s.status === 'safe' || s.status === 'compliant').length;
    const actionDue = sites.filter(s => s.status === 'warning' || s.status === 'danger' || s.status === 'action-due' || s.status === 'critical').length;
    const highRisk = sites.filter(s => s.status === 'danger' || s.status === 'critical').length;
    const complianceRate = total > 0 ? ((compliant / total) * 100).toFixed(1) : '92.4';

    const gridContainer = document.getElementById('macroAnalyticsGrid');
    if (!gridContainer) return;

    gridContainer.innerHTML = `
        <div class="analytics-card">
          <div class="card-meta-tag">PORTFOLIO INTEGRITY</div>
          <h3 class="analytics-stat">${complianceRate}% Estate Compliance</h3>
          <p class="analytics-sub">${compliant} Optimal Facilities &nbsp;|&nbsp; ${actionDue} Action Required</p>
          <hr class="analytics-divider" />
          <p class="analytics-explainer">
            <strong>What this means:</strong> Real-time operational benchmark across all 40 commercial sites. Monitors combined ventilation duct safety and hydraulic drainage to verify environmental health standards.
          </p>
        </div>

        <div class="analytics-card">
          <div class="card-meta-tag">PREVENTATIVE FORECAST</div>
          <h3 class="analytics-stat" style="color: #f97316;">14-Day Servicing Load</h3>
          <p class="analytics-sub">${highRisk} Urgent Cleans &nbsp;|&nbsp; ${Math.max(0, actionDue - highRisk)} Descales Scheduled</p>
          <hr class="analytics-divider" />
          <p class="analytics-explainer">
            <strong>What this means:</strong> Predictive maintenance pipeline. Identifies facilities approaching maximum TR19 grease saturation or acoustic flow impedance before kitchen service disruptions occur.
          </p>
        </div>

        <div class="analytics-card">
          <div class="card-meta-tag">INSURANCE & WARRANTY</div>
          <h3 class="analytics-stat" style="color: #22c55e;">TR19 Certified Compliance</h3>
          <p class="analytics-sub">${highRisk === 0 ? 'Zero Breaches' : highRisk + ' High-Risk Attention Required'}</p>
          <hr class="analytics-divider" />
          <p class="analytics-explainer">
            <strong>What this means:</strong> Commercial property insurance compliance tier. Validates continuous sensor telemetry against UK insurer fire safety warranties to ensure liability protection.
          </p>
        </div>
    `;
};

window.injectMacroAnalyticsModalHTML = function() {
    if (document.getElementById('macroAnalyticsModal')) return;

    const modalDiv = document.createElement('div');
    modalDiv.id = 'macroAnalyticsModal';
    modalDiv.className = 'modal-overlay';
    modalDiv.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0, 17, 31, 0.85); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); z-index: 9999; align-items: center; justify-content: center; padding: 1.5rem;';

    modalDiv.innerHTML = `
        <div class="modal-content glass-modal" style="background: rgba(0, 24, 44, 0.95); border: 1px solid rgba(6, 182, 212, 0.3); border-radius: 16px; width: 100%; max-width: 840px; max-height: 90vh; overflow-y: auto; padding: 2.25rem; box-shadow: 0 20px 50px rgba(0,0,0,0.8); position: relative; color: #ffffff;">
            <button type="button" class="modal-close-btn" id="closeMacroModalX" onclick="closeMacroAnalyticsModal()" aria-label="Close modal">&times;</button>
            
            <div style="display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.35rem;">
                <span style="font-size: 1.4rem;">📊</span>
                <h2 style="font-size: 1.5rem; font-weight: 800; color: #ffffff; margin: 0;">Network Macro Telemetry &amp; BESA TR19 Fleet Analytics</h2>
            </div>
            <p style="font-size: 0.9rem; color: #94a3b8; margin-top: 0; margin-bottom: 2rem; line-height: 1.5;">
                Estate-wide telemetry rollup, underwriter compliance scoring, and preventative servicing forecasting across 40 commercial venues.
            </p>

            <!-- Executive Metric Grid (3 Core KPI Cards) -->
            <div id="macroAnalyticsGrid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 2rem;">
                <!-- Populated dynamically -->
            </div>

            <!-- Actions -->
            <div style="display: flex; align-items: center; justify-content: flex-end; gap: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 1.5rem;">
                <button onclick="exportFleetAuditCsv()" class="btn btn-primary" style="display: flex; align-items: center; gap: 0.5rem; padding: 0.7rem 1.4rem; font-weight: 700; background: linear-gradient(135deg, #06b6d4, #0284c7); border: none; border-radius: 8px; color: #ffffff; cursor: pointer;">
                    📄 Export Fleet Compliance Audit (CSV)
                </button>
                <button type="button" class="btn-cancel" id="closeMacroModalBtn" onclick="closeMacroAnalyticsModal()" style="padding: 0.7rem 1.4rem; font-weight: 600; background: transparent; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; color: #94a3b8; cursor: pointer;">
                    Close Modal
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modalDiv);

    modalDiv.addEventListener('click', (e) => {
        if (e.target === modalDiv) closeMacroAnalyticsModal();
    });

    renderMacroAnalyticsContent();
};

window.openMacroAnalyticsModal = function() {
    if (typeof window.ensureAdminModalsExist === 'function') {
        window.ensureAdminModalsExist();
    } else {
        window.injectMacroAnalyticsModalHTML();
    }
    renderMacroAnalyticsContent();
    const modal = document.getElementById('macroAnalyticsModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
    }
};

window.closeMacroAnalyticsModal = function() {
    const modal = document.getElementById('macroAnalyticsModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
    }
};

window.exportFleetAuditCsv = function() {
    if (typeof window.exportActiveTelemetryCsv === 'function' && window.currentTelemetryDataset && window.currentTelemetryDataset.length > 0) {
        window.exportActiveTelemetryCsv();
        return;
    }
    const sites = typeof SITE_DATA !== 'undefined' ? SITE_DATA : [];
    
    let csvRows = [];
    csvRows.push(['Site Name', 'Region', 'TR19 Score', 'Grease Level', 'Hydraulic Flow %', 'Compliance Status'].map(v => `"${v}"`).join(','));

    sites.forEach(site => {
        const siteName = `${site.brand} (${site.location.split(',')[0]})`;
        const region = site.location;
        const tr19Score = `${Math.max(5, 100 - site.grease)}%`;
        const greaseLevel = `${(site.grease * 0.05).toFixed(1)} mm (${site.grease}%)`;
        const flowPct = site.grease > 45 ? `${Math.max(35, 100 - site.grease)}%` : '92.4%';
        const status = site.grease <= 45 ? 'Insured & TR19 Certified' : (site.grease > 80 ? 'Non-Compliant (Critical Alert)' : 'Action Required (Servicing Due)');

        csvRows.push([siteName, region, tr19Score, greaseLevel, flowPct, status].map(v => `"${v.replace(/"/g, '""')}"`).join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'SIIM_Fleet_Audit_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (typeof window.showToast === 'function') {
        window.showToast("📄 Compliance report exported successfully.");
    }
};

document.addEventListener('DOMContentLoaded', () => {

    // Guarantee admin modal containers exist globally
    if (typeof window.ensureAdminModalsExist === 'function') {
        window.ensureAdminModalsExist();
    }

    // Demo Mode URL check
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('demo') === 'true') {
        localStorage.setItem('heyServiceRole', 'user');
        localStorage.setItem('heyServiceBrand', 'all');
        localStorage.setItem('heyServiceDemo', 'true');
    }

    if (localStorage.getItem('heyServiceDemo') === 'true') {
        // Inject the demo banner at the top of the body
        if (!document.querySelector('.demo-banner')) {
            const banner = document.createElement('div');
            banner.className = 'demo-banner';
            banner.innerHTML = '<span>SIIM Live Preview — Read-Only Demo Mode</span> <a href="#" onclick="window.exitDemo(event)">Exit Demo</a>';
            document.body.insertBefore(banner, document.body.firstChild);
        }
        
        // Change any logout buttons to exit demo
        document.querySelectorAll('.btn-logout, .profile-signout').forEach(btn => {
            btn.textContent = 'Exit Demo';
            btn.onclick = function(e) {
                window.exitDemo(e);
            };
            btn.removeAttribute('onclick');
        });

        // Hide add site button on dashboard if present
        const addSiteBtn = document.querySelector('button[onclick="openAddSiteModal()"]');
        if (addSiteBtn) {
            addSiteBtn.style.display = 'none';
        }
    }




    // Universal Password Visibility Toggle Handler
    document.querySelectorAll('.password-toggle-btn, #togglePasswordBtn, #toggleRegPasswordBtn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const wrapper = btn.closest('div');
            const input = wrapper ? wrapper.querySelector('input') : null;
            if (!input) return;

            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';

            const eyeOpen = btn.querySelector('.eye-icon');
            const eyeOff = btn.querySelector('.eye-off-icon');
            if (eyeOpen && eyeOff) {
                eyeOpen.style.display = isPassword ? 'none' : 'block';
                eyeOff.style.display = isPassword ? 'block' : 'none';
            }
        });
    });

    // === Secure Server-Side Login Handler ===
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const usernameInput = document.getElementById('username').value.trim();
            const passwordInput = document.getElementById('password').value.trim();
            const errorMessage = document.getElementById('errorMessage');
            const submitBtn = loginForm.querySelector('button[type="submit"]');

            // UI Feedback
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Authenticating...';
            submitBtn.disabled = true;

            try {
                const response = await fetch('https://heyservicedashboard.onrender.com/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain' },
                    body: JSON.stringify({ username: usernameInput, password: passwordInput })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    const resRole = (result.role || '').toLowerCase().trim();
                    if (resRole === 'pending' || !resRole || (resRole !== 'admin' && resRole !== 'client' && resRole !== 'engineer')) {
                        window.location.href = 'pending-approval.html';
                        return;
                    }
                    sessionStorage.removeItem('siim_logged_out');
                    localStorage.setItem('siim_user_role', resRole);
                    localStorage.setItem('heyServiceRole', resRole);
                    localStorage.setItem('heyServiceUser', result.username);
                    localStorage.setItem('heyServiceBrand', result.assigned_brand || 'all');
                    localStorage.setItem('heyServiceCompany', result.company || '');
                    window.location.href = 'dashboard.html';
                } else {
                    if (errorMessage) {
                        errorMessage.style.display = 'block';
                        errorMessage.textContent = result.error || 'Invalid username or password.';
                    }
                    submitBtn.textContent = originalBtnText;
                    submitBtn.disabled = false;
                }
            } catch (error) {
                console.error('Login error:', error);
                if (errorMessage) {
                    errorMessage.style.display = 'block';
                    errorMessage.textContent = 'Connection error. Make sure server.py is running.';
                }
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

    // Apply theme + logos on page load
    const savedTheme = localStorage.getItem('siim_theme') || localStorage.getItem('heyServiceTheme') || 'dark';
    const isCurrentlyDark = savedTheme === 'dark';
    document.documentElement.classList.toggle('dark-theme', isCurrentlyDark);
    document.documentElement.classList.toggle('light-theme', !isCurrentlyDark);
    if (document.body) {
        document.body.classList.toggle('dark-theme', isCurrentlyDark);
        document.body.classList.toggle('light-theme', !isCurrentlyDark);
    }
    if (typeof window.applyLogos === 'function') window.applyLogos(isCurrentlyDark);
    if (typeof window.updateToggleSwitch === 'function') window.updateToggleSwitch(isCurrentlyDark);

    // Update user badge elements to display strictly full name without raw email or appended roles
    let displayName = localStorage.getItem('heyServiceFullName');
    if (!displayName) {
        const loggedUserEmail = localStorage.getItem('heyServiceUser') || '';
        if (loggedUserEmail && loggedUserEmail.includes('@')) {
            displayName = loggedUserEmail.split('@')[0];
        } else {
            displayName = loggedUserEmail || 'User';
        }
    }
    document.querySelectorAll('#userBadge, #roleBadge').forEach(badge => {
        badge.textContent = displayName;
    });

    const hydratedSlug = getNormalizedPageSlug();
    const isPublicOrAuthScreen = SIIM_PUBLIC_SLUGS.includes(hydratedSlug) || SIIM_AUTH_SLUGS.includes(hydratedSlug);

    if (window.supabaseClient && window.supabaseClient.auth && !isPublicOrAuthScreen && sessionStorage.getItem('siim_logged_out') !== 'true') {
        window.supabaseClient.auth.getSession().then(async ({ data }) => {
            const activeSession = data && data.session ? data.session : null;
            if (activeSession && activeSession.user) {
                const user = activeSession.user;
                const meta = user.user_metadata || {};
                const name = meta.full_name || meta.name || (user.email ? user.email.split('@')[0] : null);
                if (name) {
                    localStorage.setItem('heyServiceFullName', name);
                    document.querySelectorAll('#userBadge, #roleBadge').forEach(badge => {
                        badge.textContent = name;
                    });
                }
                if (user.email) {
                    localStorage.setItem('heyServiceUser', user.email);
                }

                // Ensure siim_session is marked active when a valid Supabase session exists
                if (localStorage.getItem('siim_session') !== 'active') {
                    localStorage.setItem('siim_session', 'active');
                }

                // Hydrate role + company_id + company_name from Supabase if not yet cached
                try {
                    const { data: prof } = await window.supabaseClient
                        .from('profiles')
                        .select('*')
                        .eq('id', user.id)
                        .maybeSingle();
                    if (prof) {
                        const normRole = normalizeUserRole(prof.role || meta.role || localStorage.getItem('siim_user_role'));
                        if (normRole && normRole !== 'pending') {
                            localStorage.setItem('siim_user_role', normRole);
                            localStorage.setItem('heyServiceRole', normRole);
                        }
                        if (prof.company_id !== undefined) {
                            localStorage.setItem('siim_company_id', prof.company_id || '');
                        }
                        let resolvedCompanyName = prof.company_name || prof.company || localStorage.getItem('siim_company_name') || '';
                        if (prof.company_id) {
                            try {
                                const { data: compRow } = await window.supabaseClient
                                    .from('companies')
                                    .select('*')
                                    .eq('id', prof.company_id)
                                    .maybeSingle();
                                if (compRow) {
                                    resolvedCompanyName = compRow.name || compRow.company_name || compRow.title || resolvedCompanyName;
                                }
                            } catch (e) {}
                        }
                        if (resolvedCompanyName !== undefined) {
                            localStorage.setItem('siim_company_name', resolvedCompanyName || '');
                            localStorage.setItem('heyServiceCompany', resolvedCompanyName || '');
                        }
                    }
                } catch (e) {}

                if (typeof window.renderDynamicNavbar === 'function') {
                    window.renderDynamicNavbar();
                }
                if (typeof window.updateProfileLabels === 'function') {
                    window.updateProfileLabels();
                }
                if (typeof window.updateStatusCounts === 'function') {
                    window.updateStatusCounts();
                }
                if (typeof window.renderAllSites === 'function') {
                    window.renderAllSites();
                }
                if (typeof window.updateWaterStatusCounts === 'function') {
                    window.updateWaterStatusCounts();
                }
                if (typeof window.renderWaterGrid === 'function') {
                    window.renderWaterGrid();
                }
                if (typeof window.loadSupabaseCompanies === 'function') {
                    window.loadSupabaseCompanies();
                }
            }
        }).catch(() => {});
    }

    // Role applier (Handles view based on stored normalized role)
    const rawCurrentRole = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
    const currentRole = normalizeUserRole(rawCurrentRole);
    if (currentRole) {
        document.body.setAttribute('data-role', currentRole);

        // Update navigation UI conditionally based on role
        const engOnlyItems = document.querySelectorAll('.engineer-only');
        const adminOnlyItems = document.querySelectorAll('.admin-only');
        const clientOnlyItems = document.querySelectorAll('.client-only');

        if (currentRole === 'client') {
            engOnlyItems.forEach(item => item.style.display = 'none');
            adminOnlyItems.forEach(item => item.style.display = 'none');
            clientOnlyItems.forEach(item => item.style.display = 'block');
        } else if (currentRole === 'engineer') {
            engOnlyItems.forEach(item => item.style.display = 'block');
            adminOnlyItems.forEach(item => item.style.display = 'none');
            clientOnlyItems.forEach(item => item.style.display = 'none');
        } else if (currentRole === 'admin') {
            engOnlyItems.forEach(item => item.style.display = 'block');
            adminOnlyItems.forEach(item => item.style.display = 'block');
            clientOnlyItems.forEach(item => item.style.display = 'none');
        }
    }

    // Render Dynamic Role-Based Navbar & Profile Labels
    if (typeof window.renderDynamicNavbar === 'function') {
        window.renderDynamicNavbar();
    }
    if (typeof window.highlightActiveNavLink === 'function') {
        window.highlightActiveNavLink();
    }
    if (typeof window.updateProfileLabels === 'function') {
        window.updateProfileLabels();
    }

    // === Login Welcome Banner (dashboard page) ===
    const welcomeBanner = document.getElementById('loginWelcomeBanner');
    if (welcomeBanner) {
        const bannerShown = sessionStorage.getItem('welcomeBannerShown');
        if (!bannerShown) {
            const user    = localStorage.getItem('heyServiceFullName') || localStorage.getItem('heyServiceUser') || 'User';
            const roleLabel = window.getSIIMProfileSubtitle();
            const company = localStorage.getItem('siim_company_name') || localStorage.getItem('heyServiceCompany') || '';
            const subLine = (currentRole === 'client' && company) ? `${user} &mdash; ${company}` : user;

            welcomeBanner.innerHTML = `
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                <div>
                    <strong>Logged in as: ${roleLabel}</strong><br>
                    <span>${subLine}</span>
                </div>
                <button class="welcome-banner-close" onclick="this.parentElement.style.display='none'" aria-label="Dismiss">&times;</button>
            `;
            welcomeBanner.style.display = 'flex';
            sessionStorage.setItem('welcomeBannerShown', '1');

            // Auto-dismiss after 6 seconds
            setTimeout(() => {
                welcomeBanner.style.opacity = '0';
                setTimeout(() => welcomeBanner.style.display = 'none', 400);
            }, 6000);
        }
    }

    // === Quote / Contact Form Feedback ===
    const quoteForm = document.getElementById('quoteContactForm');
    if (quoteForm) {
        quoteForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('quoteSubmitBtn');
            const successMsg = document.getElementById('quoteSuccessMsg');
            const originalText = btn.textContent;

            // Button loading state
            btn.textContent = 'Sending...';
            btn.disabled = true;

            try {
                const formData = new FormData(quoteForm);
                const response = await fetch('https://api.web3forms.com/submit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(Object.fromEntries(formData))
                });

                if (response.ok) {
                    // Real success — hide form, show confirmation
                    quoteForm.style.display = 'none';
                    if (successMsg) {
                        successMsg.style.display = 'flex';
                        successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                } else {
                    btn.textContent = originalText;
                    btn.disabled = false;
                    alert('Sorry, there was a problem sending your request. Please email us directly at enquiries@theheygroup.net');
                }
            } catch (err) {
                btn.textContent = originalText;
                btn.disabled = false;
                alert('Connection error. Please email us directly at enquiries@theheygroup.net');
            }
        });
    }

    // === Complete Mobile Navigation Drawer Controller ===
    function setMobileMenuOpen(isOpen) {
        document.querySelectorAll('.hamburger-toggle').forEach(toggle => {
            toggle.checked = isOpen;
        });
        document.querySelectorAll('.hamburger-btn').forEach(btn => {
            if (isOpen) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        document.querySelectorAll('.nav-links, .main-header-nav').forEach(container => {
            if (isOpen) container.classList.add('active');
            else container.classList.remove('active');
        });
    }

    // Toggle listeners for checkbox changes
    document.querySelectorAll('.hamburger-toggle').forEach(toggle => {
        toggle.addEventListener('change', () => {
            setMobileMenuOpen(toggle.checked);
        });
    });

    // Explicit click handling on hamburger buttons
    document.querySelectorAll('.hamburger-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setTimeout(() => {
                const anyChecked = Array.from(document.querySelectorAll('.hamburger-toggle')).some(t => t.checked);
                setMobileMenuOpen(anyChecked);
            }, 20);
        });
    });

    // Delegated click handler on document to close mobile nav and handle smooth scrolling
    document.addEventListener('click', (e) => {
        const linkOrCta = e.target.closest('.nav-links a, .nav-links button, .drawer-cta');
        if (linkOrCta) {
            // Close mobile menu
            setMobileMenuOpen(false);

            // Extract the target hash (e.g. #quote)
            const href = linkOrCta.getAttribute('href');
            if (href && (href.startsWith('#') || href.includes('#'))) {
                let targetId = '';
                if (href.startsWith('#')) {
                    targetId = href;
                } else {
                    try {
                        const urlObj = new URL(href, window.location.href);
                        if (urlObj.pathname === window.location.pathname) {
                            targetId = urlObj.hash;
                        }
                    } catch (err) {}
                }

                if (targetId && targetId !== '#') {
                    const targetEl = document.querySelector(targetId);
                    if (targetEl) {
                        e.preventDefault();
                        setTimeout(() => targetEl.scrollIntoView({ behavior: 'smooth' }), 150);
                    }
                }
            }
        }
    });

    // Global Search Logic
    const searchForm = document.getElementById('globalSearchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const query = document.getElementById('searchInput').value.toLowerCase().trim();
            if (!query) return;

            // Simple mock search index mapping keywords to pages
            const index = [
                { url: 'dashboard.html', terms: ['dashboard', 'sites', 'status', 'overview', 'monitored', 'details', 'demister', 'emergency', 'report', 'gauge', 'temperature', 'latency', 'cleaning'] },
                { url: 'water-dashboard.html', terms: ['water', 'drainage', 'hydraulic', 'pipeline', 'flow', 'valve'] },
                { url: 'login.html', terms: ['login', 'account', 'password', 'sign'] },
                { url: 'index.html', terms: ['home', 'monitoring', 'features', 'alert', 'operations', 'visualize'] }
            ];

            let foundUrl = 'index.html'; // default fallback pattern
            for (let page of index) {
                if (page.terms.some(term => query.includes(term) || term.includes(query))) {
                    foundUrl = page.url;
                    break;
                }
            }

            // Redirect with query parameter
            window.location.href = foundUrl + '?search=' + encodeURIComponent(query);
        });
    }

    // Auto-highlight exact text logic on load
    const params = new URLSearchParams(window.location.search);
    const searchParam = params.get('search');
    if (searchParam) {
        setTimeout(() => {
            window.find(searchParam); // Natively highlights searched text
        }, 500);
    }

    // === Mailto Email Submission Engine ===

    // Universal Mailto Form Handler
    const mailtoForms = document.querySelectorAll('.mailto-form');
    mailtoForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Extract Subject from form dataset
            const subject = encodeURIComponent(form.getAttribute('data-subject') || "New Website Submission");

            // Extract all inputs matching 'name'
            let bodyText = "Hello Admin,\n\nA new submission has been received from the SIIM Portal:\n\n";
            bodyText += "---------------------------------------\n";

            const inputs = form.querySelectorAll('input[name], select[name], textarea[name]');
            inputs.forEach(input => {
                const title = input.getAttribute('name');
                const val = input.value;
                bodyText += `${title}: ${val}\n`;
            });
            bodyText += "---------------------------------------\n";

            const bodyEncoded = encodeURIComponent(bodyText);

            // Re-route browser strictly to pre-filled email native client
            window.location.href = `mailto:johnoyetolaoluwafemi113@gmail.com?subject=${subject}&body=${bodyEncoded}`;

            // Reset and cleanly close out modal if it resides inside one
            form.reset();
            const modal = form.closest('.modal-overlay');
            if (modal) {
                modal.classList.remove('active');
                setTimeout(() => modal.style.display = 'none', 300);
            }
        });
    });

    // === Create Account Modal Triggers ===
    const openCreateBtn = document.getElementById('openCreateAccountBtn');
    const closeCreateBtn = document.getElementById('closeCreateAccountBtn');
    const createModal = document.getElementById('createAccountModal');

    if (openCreateBtn && createModal) {
        openCreateBtn.addEventListener('click', (e) => {
            e.preventDefault();
            createModal.style.display = 'flex';
            setTimeout(() => createModal.classList.add('active'), 10);
        });
    }

    if (closeCreateBtn && createModal) {
        closeCreateBtn.addEventListener('click', () => {
            createModal.classList.remove('active');
            setTimeout(() => createModal.style.display = 'none', 300);
        });
        createModal.addEventListener('click', (e) => {
            if (e.target === createModal) {
                createModal.classList.remove('active');
                setTimeout(() => createModal.style.display = 'none', 300);
            }
        });
    }

    // === Create Account Form Submission (via API) ===
    const createAccountForm = document.getElementById('createAccountForm');
    if (createAccountForm) {
        createAccountForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('regSubmitBtn');
            const msg = document.getElementById('createAccountMsg');
            const origText = btn.textContent;
            btn.textContent = 'Creating...';
            btn.disabled = true;

            try {
                const response = await fetch('https://heyservicedashboard.onrender.com/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain' },
                    body: JSON.stringify({
                        company: document.getElementById('regCompany').value.trim(),
                        email: document.getElementById('regEmail').value.trim(),
                        username: document.getElementById('regUsername').value.trim(),
                        password: document.getElementById('regPassword').value.trim()
                    })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    msg.style.display = 'block';
                    msg.style.backgroundColor = 'rgba(46,125,50,0.1)';
                    msg.style.color = 'var(--color-success)';
                    msg.textContent = result.message;
                    createAccountForm.reset();
                    setTimeout(() => {
                        createModal.classList.remove('active');
                        setTimeout(() => { createModal.style.display = 'none'; msg.style.display = 'none'; }, 300);
                    }, 2500);
                } else {
                    msg.style.display = 'block';
                    msg.style.backgroundColor = 'rgba(198,40,40,0.1)';
                    msg.style.color = 'var(--color-danger)';
                    msg.textContent = result.error || 'Registration failed.';
                }
            } catch (error) {
                msg.style.display = 'block';
                msg.style.backgroundColor = 'rgba(198,40,40,0.1)';
                msg.style.color = 'var(--color-danger)';
                msg.textContent = 'Connection error. Make sure server.py is running.';
            }

            btn.textContent = origText;
            btn.disabled = false;
        });
    }

    // === Forgot Password Modal Triggers ===
    const openForgotBtn = document.getElementById('openForgotPasswordBtn');
    const closeForgotBtn = document.getElementById('closeForgotPasswordBtn');
    const forgotModal = document.getElementById('forgotPasswordModal');

    if (openForgotBtn && forgotModal) {
        openForgotBtn.addEventListener('click', (e) => {
            e.preventDefault();
            forgotModal.style.display = 'flex';
            setTimeout(() => forgotModal.classList.add('active'), 10);
        });
    }

    if (closeForgotBtn && forgotModal) {
        closeForgotBtn.addEventListener('click', () => {
            forgotModal.classList.remove('active');
            setTimeout(() => forgotModal.style.display = 'none', 300);
        });
        forgotModal.addEventListener('click', (e) => {
            if (e.target === forgotModal) {
                forgotModal.classList.remove('active');
                setTimeout(() => forgotModal.style.display = 'none', 300);
            }
        });
    }

    // === Forgot Password Form Submission (via API) ===
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('fpSubmitBtn');
            const msg = document.getElementById('forgotPasswordMsg');
            const origText = btn.textContent;
            btn.textContent = 'Resetting...';
            btn.disabled = true;

            try {
                const response = await fetch('https://heyservicedashboard.onrender.com/api/forgot-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'text/plain' },
                    body: JSON.stringify({
                        email: document.getElementById('fpEmail').value.trim(),
                        username: document.getElementById('fpUsername').value.trim(),
                        newPassword: document.getElementById('fpNewPassword').value.trim()
                    })
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    msg.style.display = 'block';
                    msg.style.backgroundColor = 'rgba(46,125,50,0.1)';
                    msg.style.color = 'var(--color-success)';
                    msg.textContent = result.message;
                    forgotPasswordForm.reset();
                    setTimeout(() => {
                        forgotModal.classList.remove('active');
                        setTimeout(() => { forgotModal.style.display = 'none'; msg.style.display = 'none'; }, 300);
                    }, 2500);
                } else {
                    msg.style.display = 'block';
                    msg.style.backgroundColor = 'rgba(198,40,40,0.1)';
                    msg.style.color = 'var(--color-danger)';
                    msg.textContent = result.error || 'Password reset failed.';
                }
            } catch (error) {
                msg.style.display = 'block';
                msg.style.backgroundColor = 'rgba(198,40,40,0.1)';
                msg.style.color = 'var(--color-danger)';
                msg.textContent = 'Connection error. Make sure server.py is running.';
            }

            btn.textContent = origText;
            btn.disabled = false;
        });
    }

    // === Avatar Profile Dropdown & Alarm Logic ===
    const profileWidgets = document.querySelectorAll('.profile-widget');
    const profileDropdowns = document.querySelectorAll('#profileDropdown');
    const dropdownUsernameTexts = document.querySelectorAll('#dropdownUsernameText');
    const alarmToggles = document.querySelectorAll('#alarmToggle');
    const alarmModals = document.querySelectorAll('#alarmSummaryModal');

    // Grab the logged-in display name and dynamic role/company subtitle
    const storedUsername = localStorage.getItem('heyServiceFullName') || localStorage.getItem('heyServiceUser') || 'User';

    // Inject display name & dynamic role/company subtitle into all profile dropdowns
    dropdownUsernameTexts.forEach(txt => txt.textContent = storedUsername);
    if (typeof window.updateProfileLabels === 'function') {
        window.updateProfileLabels();
    }

    // Profile Dropdown Interactions
    profileWidgets.forEach((widget, index) => {
        widget.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent window click closure immediately
            const dropdown = profileDropdowns[index];
            if (dropdown) {
                const isHidden = window.getComputedStyle(dropdown).display === 'none';
                // Toggle display cleanly without destroying styles
                dropdown.style.display = isHidden ? 'block' : 'none';
                widget.style.borderColor = isHidden ? 'var(--theme-secondary)' : 'var(--border-color)';
            }
        });
    });

    // Close Modals on an outside native window click
    document.addEventListener('click', () => {
        profileDropdowns.forEach((dropdown, index) => {
            if (dropdown.style.display === 'block') {
                dropdown.style.display = 'none';
                if (profileWidgets[index]) profileWidgets[index].style.borderColor = 'var(--border-color)';
            }
        });
    });

    // Prevent dropdown self-closing blindly when interacting inside it
    profileDropdowns.forEach(dropdown => {
        dropdown.addEventListener('click', (e) => e.stopPropagation());
    });

    // Engineer Alarm Security Script Execution
    if (localStorage.getItem('heyServiceRole') === 'engineer') {
        alarmToggles.forEach((toggle, index) => {
            toggle.style.display = 'block'; // Visibly unhide button universally 
            toggle.addEventListener('click', () => {
                if (alarmModals[index]) alarmModals[index].style.display = 'block';
            });
        });

        // Auto-show daily alarm definitively on their very first session load
        if (!sessionStorage.getItem('engineerAlarmSeen')) {
            setTimeout(() => {
                if (alarmModals[0]) alarmModals[0].style.display = 'block';
                sessionStorage.setItem('engineerAlarmSeen', 'true');
            }, 1200);
        }
    }
});

// Logout function (Clean Logout -> index.html)
async function logout(e) {
    if (e && e.preventDefault) e.preventDefault();

    try {
        if (window.supabaseClient && window.supabaseClient.auth) {
            await window.supabaseClient.auth.signOut();
        }
    } catch (err) {
        console.warn('SIIM Auth: Supabase signOut warning:', err);
    }

    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (k && (k.startsWith('siim_') || k.startsWith('heyService') || (k.startsWith('sb-') && k.endsWith('-auth-token')) || k === 'supabase.auth.token')) {
                localStorage.removeItem(k);
            }
        }
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
            const k = sessionStorage.key(i);
            if (k && (k.startsWith('siim_') || k.startsWith('heyService') || (k.startsWith('sb-') && k.endsWith('-auth-token')) || k === 'supabase.auth.token')) {
                sessionStorage.removeItem(k);
            }
        }
    } catch (err) {}

    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem('siim_logged_out', 'true');

    window.location.replace('index.html');
}
window.logout = logout;



// ======================================================================
// PENDING APPROVALS MODAL ENGINE & LIVE ROLE MANAGEMENT
// ======================================================================

// ======================================================================
// PENDING APPROVALS MODAL ENGINE & LIVE ROLE MANAGEMENT
// ======================================================================

let localPendingUsersList = [];

let localDispatchesList = [
    {
        id: 'disp-1',
        site: 'Wagamama Manchester',
        urgency: '<span style="color:#ef5350; font-weight:700;">🔴 High Risk (Urgent)</span>',
        date: 'Tomorrow (14 Sep 2026)',
        protocol: 'BESA TR19 Deep Duct Extraction Clean',
        status: 'pending'
    },
    {
        id: 'disp-2',
        site: 'Premier Inn Cardiff',
        urgency: '<span style="color:#ef5350; font-weight:700;">🔴 High Risk (Urgent)</span>',
        date: '15 Sep 2026',
        protocol: 'Acoustic Pipe Impedance & Descaling',
        status: 'pending'
    },
    {
        id: 'disp-3',
        site: 'Five Guys Liverpool',
        urgency: '<span style="color:#ffb74d; font-weight:700;">🟡 Action Due</span>',
        date: '17 Sep 2026',
        protocol: 'Optical Sensor Array Calibration',
        status: 'pending'
    }
];

window.injectPendingApprovalsModalHTML = function() {
    if (document.getElementById('pendingApprovalsModal')) return;

    const modalDiv = document.createElement('div');
    modalDiv.id = 'pendingApprovalsModal';
    modalDiv.className = 'modal-overlay';
    modalDiv.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0, 17, 31, 0.85); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); z-index: 9999; align-items: center; justify-content: center; padding: 1.5rem;';

    modalDiv.innerHTML = `
        <div class="modal-content glass-modal" style="background: rgba(0, 24, 44, 0.95); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 16px; width: 100%; max-width: 960px; max-height: 90vh; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.7);">
            
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 1.75rem; border-bottom: 1px solid rgba(255, 255, 255, 0.1); background: rgba(0, 0, 0, 0.25);">
                <div>
                    <h2 style="font-size: 1.35rem; font-weight: 800; color: #ffffff; margin: 0;">Access &amp; Service Approvals Queue</h2>
                    <p style="font-size: 0.85rem; color: #90a4ae; margin: 0.25rem 0 0 0;">Review pending user account registrations and maintenance dispatches.</p>
                </div>
                <button type="button" class="modal-close-btn" id="closeApprovalsModalBtn" onclick="closePendingApprovalsModal()" aria-label="Close modal">&times;</button>
            </div>

            <div style="display: flex; gap: 0.75rem; padding: 0.75rem 1.75rem; border-bottom: 1px solid rgba(255, 255, 255, 0.08); background: rgba(0, 0, 0, 0.15);">
                <button id="tabUserRequestsBtn" class="approval-tab-btn active" onclick="switchPendingApprovalsTab('userRequests')">
                    User Access Approvals (<span id="userReqBadgeCount">0</span>)
                </button>
                <button id="tabServiceDispatchesBtn" class="approval-tab-btn" onclick="switchPendingApprovalsTab('serviceDispatches')">
                    Service Dispatches &amp; Descaling (<span id="dispatchBadgeCount">0</span>)
                </button>
            </div>

            <div style="padding: 1.5rem 1.75rem; overflow-y: auto; flex: 1;">
                
                <div id="modalAlertBanner" class="protocol-banner banner-safe" style="display: none; padding: 0.75rem 1rem; font-size: 0.88rem; margin-bottom: 1.25rem; border-radius: 8px;"></div>

                <div id="tabUserRequestsContent">
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.88rem;">
                            <thead>
                                <tr style="border-bottom: 1px solid rgba(255,255,255,0.15); color: #b0bec5; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px;">
                                    <th style="padding: 0.75rem;">User Name &amp; Email</th>
                                    <th style="padding: 0.75rem;">Company / Brand</th>
                                    <th style="padding: 0.75rem;">Pre-Provisioned Facility Dropdown</th>
                                    <th style="padding: 0.75rem;">Assigned Role</th>
                                    <th style="padding: 0.75rem; text-align: right;">Action Buttons</th>
                                </tr>
                            </thead>
                            <tbody id="userRequestsTableBody">
                                <!-- Dynamically populated -->
                            </tbody>
                        </table>
                    </div>
                </div>

                <div id="tabServiceDispatchesContent" style="display: none;">
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 0.88rem;">
                            <thead>
                                <tr style="border-bottom: 1px solid rgba(255,255,255,0.15); color: #b0bec5; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px;">
                                    <th style="padding: 0.75rem;">Facility Name &amp; Location</th>
                                    <th style="padding: 0.75rem;">Requested Date &amp; Window</th>
                                    <th style="padding: 0.75rem;">Urgency &amp; Access Notes</th>
                                    <th style="padding: 0.75rem;">Available Regional Engineer Selector</th>
                                    <th style="padding: 0.75rem; text-align: right;">Action Buttons</th>
                                </tr>
                            </thead>
                            <tbody id="serviceDispatchesTableBody">
                                <!-- Dynamically populated -->
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            <div style="display: flex; justify-content: flex-end; padding: 1rem 1.75rem; border-top: 1px solid rgba(255, 255, 255, 0.1); background: rgba(0,0,0,0.2);">
                <button type="button" class="btn-cancel" id="btnBottomCloseApprovals" onclick="closePendingApprovalsModal()" style="padding: 0.5rem 1.25rem; font-size: 0.88rem; background: transparent; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; color: #94a3b8; cursor: pointer;">Close</button>
            </div>

        </div>
    `;

    document.body.appendChild(modalDiv);

    modalDiv.addEventListener('click', (e) => {
        if (e.target === modalDiv) {
            window.closePendingApprovalsModal();
        }
    });
};

window.loadPendingUserApprovals = async function() {
    await renderPendingUserRequests();
};

window.openPendingApprovalsModal = function() {
    if (typeof window.ensureAdminModalsExist === 'function') {
        window.ensureAdminModalsExist();
    } else {
        window.injectPendingApprovalsModalHTML();
    }
    const modal = document.getElementById('pendingApprovalsModal');
    if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
        renderPendingUserRequests();
        renderServiceDispatches();
    }
};

window.closePendingApprovalsModal = function() {
    const modal = document.getElementById('pendingApprovalsModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
        if (typeof window.updatePendingApprovalsCount === 'function') {
            window.updatePendingApprovalsCount();
        }
    }
};

window.switchPendingApprovalsTab = function(tabName) {
    const tabUserBtn = document.getElementById('tabUserRequestsBtn');
    const tabDispatchBtn = document.getElementById('tabServiceDispatchesBtn');

    const tabUserContent = document.getElementById('tabUserRequestsContent');
    const tabDispatchContent = document.getElementById('tabServiceDispatchesContent');

    if (!tabUserBtn || !tabDispatchBtn) return;

    if (tabName === 'userRequests') {
        tabUserBtn.classList.add('active');
        tabDispatchBtn.classList.remove('active');

        tabUserContent.style.display = 'block';
        tabDispatchContent.style.display = 'none';
    } else {
        tabDispatchBtn.classList.add('active');
        tabUserBtn.classList.remove('active');

        tabUserContent.style.display = 'none';
        tabDispatchContent.style.display = 'block';
    }
};

// Live Pending Approvals Counter for Admin Nav Badge
window.updatePendingApprovalsCount = async function() {
    const session = typeof window.getSIIMSession === 'function' ? window.getSIIMSession() : null;
    const rawRole = session ? session.role : (localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole'));
    const role = normalizeUserRole(rawRole);

    const badge = document.getElementById('pendingApprovalsBadge');
    if (!badge) return;

    if (role !== 'admin') {
        badge.style.display = 'none';
        return;
    }

    let count = 0;
    let countedEmails = new Set();

    // Query Supabase public.profiles counting rows where status === 'pending' OR is_approved === false
    if (window.supabaseClient) {
        try {
            let data = null;
            let error = null;
            try {
                const res = await window.supabaseClient
                    .from('profiles')
                    .select('id, email, status, is_approved')
                    .or('status.eq.pending,is_approved.eq.false');
                data = res.data;
                error = res.error;
            } catch (err) {
                error = err;
            }

            if (error || !data) {
                const fallbackRes = await window.supabaseClient
                    .from('profiles')
                    .select('id, email, status, is_approved');
                if (fallbackRes.data) {
                    data = fallbackRes.data.filter(p => p.status === 'pending' || p.is_approved === false);
                    error = null;
                }
            }

            if (!error && Array.isArray(data)) {
                data.forEach(p => {
                    count++;
                    if (p.email) countedEmails.add(p.email.toLowerCase());
                });
            }
        } catch (e) {
            console.warn('Error querying public.profiles in updatePendingApprovalsCount:', e);
        }
    }

    // Merge offline / persistent demo registered users where is_approved === false or status === 'pending'
    try {
        const stored = JSON.parse(localStorage.getItem('siim_registered_users') || '[]');
        stored.forEach(su => {
            const isPending = su.status === 'pending' || su.is_approved === false;
            const email = (su.email || '').toLowerCase();
            if (isPending && (!email || !countedEmails.has(email))) {
                count++;
                if (email) countedEmails.add(email);
            }
        });
    } catch (e) {}

    if (count > 0) {
        badge.textContent = count;
        badge.style.display = 'inline-flex';
    } else {
        badge.textContent = '0';
        badge.style.display = 'none';
    }
};

async function renderPendingUserRequests() {
    const tbody = document.getElementById('userRequestsTableBody');
    if (!tbody) return;

    let users = [];

    if (window.supabaseClient) {
        try {
            const { data, error } = await window.supabaseClient
                .from('profiles')
                .select('*')
                .eq('is_approved', false);
            if (!error && data) {
                users = data;
            }
        } catch (e) {
            console.warn('Supabase fetch unapproved profiles error:', e);
        }
    }

    // Merge offline / persistent demo registered users where is_approved === false or status === 'pending'
    try {
        const stored = JSON.parse(localStorage.getItem('siim_registered_users') || '[]');
        stored.forEach(su => {
            if ((su.is_approved === false || su.status === 'pending') && !users.some(u => u.id === su.id || u.email === su.email)) {
                users.push(su);
            }
        });
    } catch (e) {}

    window.currentPendingUsersList = users;

    const badgeCount = document.getElementById('userReqBadgeCount');
    if (badgeCount) badgeCount.textContent = users.length;

    // Sync live pending approvals navbar badge
    if (typeof window.updatePendingApprovalsCount === 'function') {
        window.updatePendingApprovalsCount();
    }

    if (users.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: #64748b; padding: 2rem;">
                    ✓ All account registrations have been reviewed. No pending approvals.
                </td>
            </tr>
        `;
        return;
    }

    const siteOptionsHtml = (typeof SITE_DATA !== 'undefined' ? SITE_DATA : [
        { id: 'wagamama-leeds', brand: 'Wagamama', location: 'Leeds, West Yorkshire' },
        { id: 'fiveguys-sheffield', brand: 'Five Guys', location: 'Sheffield, South Yorkshire' },
        { id: 'zaap-york', brand: 'Zaap', location: 'York, North Yorkshire' },
        { id: 'thaiexpress-manchester', brand: 'Thai Express', location: 'Manchester, Greater Manchester' }
    ]).map(s => `<option value="${s.id}">${s.brand} &mdash; ${s.location}</option>`).join('');

    tbody.innerHTML = users.map(u => `
        <tr id="row_user_${u.id}" style="border-bottom: 1px solid rgba(255,255,255,0.08);">
            <td style="padding: 0.85rem 0.75rem;">
                <strong style="color: #fff; display: block; font-size: 0.95rem;">${u.full_name || u.name || 'New User'}</strong>
                <small style="color: #94a3b8;">${u.email}</small>
            </td>
            <td style="padding: 0.85rem 0.75rem;">
                <input type="text" class="input-table" id="company_${u.id}" value="${u.company || ''}" placeholder="Enter Company" style="background: rgba(11, 15, 25, 0.9); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 0.45rem 0.65rem; border-radius: 6px; font-size: 0.82rem; width: 100%;">
            </td>
            <td style="padding: 0.85rem 0.75rem;">
                <select id="site_${u.id}" class="assign-facility-select" style="background: rgba(11, 15, 25, 0.9); color: #00e5ff; border: 1px solid rgba(6, 182, 212, 0.4); padding: 0.45rem 0.65rem; border-radius: 6px; font-size: 0.82rem; width: 100%; max-width: 260px;">
                    ${siteOptionsHtml}
                </select>
            </td>
            <td style="padding: 0.85rem 0.75rem;">
                <select id="assignRoleSelect" class="form-select role-select" style="background: rgba(11, 15, 25, 0.9); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 0.45rem 0.65rem; border-radius: 6px; font-size: 0.82rem;">
                    <option value="client" ${normalizeUserRole(u.role) === 'client' ? 'selected' : ''}>Client</option>
                    <option value="engineer" ${normalizeUserRole(u.role) === 'engineer' ? 'selected' : ''}>Engineer</option>
                    <option value="admin" ${normalizeUserRole(u.role) === 'admin' ? 'selected' : ''}>Administrator</option>
                </select>
            </td>
            <td style="padding: 0.85rem 0.75rem; text-align: right; white-space: nowrap;">
                <button onclick="approveUserAccess('${u.id}')" class="btn btn-primary" style="padding: 0.45rem 0.85rem; font-size: 0.78rem; background: linear-gradient(135deg, #2e7d32, #1b5e20); border: none; margin-right: 0.4rem; font-weight: 700;">
                    Approve Access &check;
                </button>
                <button onclick="declineUserAccess('${u.id}')" class="btn btn-outline" style="padding: 0.45rem 0.75rem; font-size: 0.78rem; border-color: rgba(239,83,80,0.4); color: #ef5350; font-weight: 700;">
                    Decline
                </button>
            </td>
        </tr>
    `).join('');

    users.forEach(u => {
        const siteSel = document.getElementById(`site_${u.id}`);
        if (siteSel) {
            const desiredSite = u.site_id || u.siteId || 'wagamama-leeds';
            if ([...siteSel.options].some(opt => opt.value === desiredSite)) {
                siteSel.value = desiredSite;
            }
        }
    });
}

async function renderServiceDispatches() {
    const tbody = document.getElementById('serviceDispatchesTableBody');
    if (!tbody) return;

    let dispatches = [...localDispatchesList];
    try {
        const stored = JSON.parse(localStorage.getItem('siim_dispatch_requests') || '[]');
        stored.forEach(sd => {
            if (!dispatches.some(d => d.id === sd.id)) {
                dispatches.unshift(sd);
            }
        });
    } catch (e) {}

    const badgeCount = document.getElementById('dispatchBadgeCount');
    const pendingCount = dispatches.filter(d => d.status === 'pending').length;
    if (badgeCount) badgeCount.textContent = pendingCount;

    if (dispatches.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="padding: 2rem; text-align: center; color: #4caf50;">
                    🎉 No active service dispatches. All maintenance requests handled.
                </td>
            </tr>
        `;
        return;
    }

    // Fetch dynamic registered engineers from Supabase + localStorage roster
    let registeredEngineers = [];
    if (window.supabaseClient) {
        try {
            const { data } = await window.supabaseClient.from('profiles').select('*').eq('role', 'engineer');
            if (data && data.length > 0) {
                registeredEngineers = data;
            }
        } catch (e) {}
    }
    try {
        const localRoster = JSON.parse(localStorage.getItem('siim_engineers_roster') || '[]');
        localRoster.forEach(eng => {
            if (!registeredEngineers.some(e => e.id === eng.id || e.email === eng.email)) {
                registeredEngineers.push(eng);
            }
        });
    } catch (e) {}

    let engineerOptionsHtml = '';
    if (registeredEngineers.length > 0) {
        engineerOptionsHtml = registeredEngineers.map(eng => {
            const engName = eng.full_name || eng.name || (eng.email ? eng.email.split('@')[0] : 'Engineer');
            const region = eng.region || eng.company || 'Regional';
            const val = `${engName} (${region} — Available)`;
            return `<option value="${val}">${val}</option>`;
        }).join('');
    } else {
        engineerOptionsHtml = `
            <option value="Marcus Vance (Leeds Metro — Available)">Marcus Vance (Leeds Metro — Available)</option>
            <option value="Liam Davies (West Yorkshire — Available)">Liam Davies (West Yorkshire — Available)</option>
            <option value="Kareem Adeyemi (Yorkshire Field Team — Available)">Kareem Adeyemi (Yorkshire Field Team — Available)</option>
            <option value="Regional Duty Pool (First Available Field Tech)">Regional Duty Pool (First Available Field Tech)</option>
        `;
    }

    tbody.innerHTML = dispatches.map(d => `
        <tr id="row_disp_${d.id}" style="border-bottom: 1px solid rgba(255,255,255,0.08);">
            <td style="padding: 0.85rem 0.75rem;">
                <strong style="color: #fff; display: block; font-size: 0.95rem;">${d.site}</strong>
            </td>
            <td style="padding: 0.85rem 0.75rem;">
                <span style="color: #00e5ff; font-weight: 700; display: block; font-size: 0.85rem;">${d.date || 'Tomorrow'}</span>
                <span style="color: #94a3b8; font-size: 0.78rem;">${d.window || 'Night Shutdown (23:00 - 03:00)'}</span>
            </td>
            <td style="padding: 0.85rem 0.75rem;">
                <span style="color: #ff9800; font-weight: 700; display: block; font-size: 0.82rem;">${d.urgency || 'Routine Preventative'}</span>
                <span style="font-size: 0.78rem; color: #94a3b8; display: block; max-width: 200px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">
                    📝 ${d.notes || 'Standard keyholder access'}
                </span>
            </td>
            <td style="padding: 0.85rem 0.75rem;">
                <select id="engineerSelect_${d.id}" class="engineer-assign-select" style="background: rgba(11, 15, 25, 0.9); color: #00e5ff; border: 1px solid rgba(6, 182, 212, 0.4); padding: 0.45rem 0.65rem; border-radius: 6px; font-size: 0.82rem; width: 100%; max-width: 250px;">
                    ${engineerOptionsHtml}
                </select>
            </td>
            <td style="padding: 0.85rem 0.75rem; text-align: right; white-space: nowrap;">
                ${d.status === 'dispatched' ? `<span style="color:#4caf50; font-weight:700; font-size: 0.82rem;">🚚 Dispatched (${d.assignedEngineer ? d.assignedEngineer.split(' ')[0] : 'Engineer'})</span>` : `
                    <button onclick="approveAndDispatchEngineer('${d.id}')" class="btn btn-primary" style="padding: 0.45rem 0.85rem; font-size: 0.78rem; background: linear-gradient(135deg, #f97316, #ea580c); border: none; margin-right: 0.4rem; font-weight: 700;">
                        Approve &amp; Dispatch Engineer 🚚
                    </button>
                    <button onclick="declineOrReschedule('${d.id}')" class="btn btn-outline" style="padding: 0.45rem 0.75rem; font-size: 0.78rem; border-color: rgba(239,83,80,0.4); color: #ef5350; font-weight: 700;">
                        Decline / Reschedule
                    </button>
                `}
            </td>
        </tr>
    `).join('');
}

window.approveAndDispatchEngineer = function(dispatchId) {
    const engSelect = document.getElementById(`engineerSelect_${dispatchId}`);
    const selectedEng = engSelect ? engSelect.value : 'Marcus Vance (Leeds Metro — Available)';

    let requests = JSON.parse(localStorage.getItem('siim_dispatch_requests') || '[]');
    let target = requests.find(r => r.id === dispatchId) || localDispatchesList.find(d => d.id === dispatchId);

    if (!target) {
        target = { id: dispatchId, site: 'Wagamama Leeds', date: 'Tomorrow', window: 'Night Shutdown (23:00 - 03:00)' };
        requests.push(target);
    }

    target.status = 'dispatched';
    target.assignedEngineer = selectedEng;

    localStorage.setItem('siim_dispatch_requests', JSON.stringify(requests));

    const userEmail = localStorage.getItem('heyServiceUser') || 'johnoyetolaoluwafemi113@gmail.com';
    const dateStr = target.date || 'Tomorrow';
    const windowStr = target.window || 'Night Shutdown (23:00 - 03:00)';

    showModalAlert(`📧 Client Email Dispatched to ${userEmail}: Your Hey Service Group descaling service for ${dateStr} (${windowStr}) is CONFIRMED. Assigned Engineer: ${selectedEng}.`, 'safe');
    renderServiceDispatches();
};

window.declineOrReschedule = function(dispatchId) {
    const proposedSlot = prompt('Enter alternate proposed date or operational window for client:', '2026-09-18 (Afternoon Service Lull)');
    if (proposedSlot) {
        let requests = JSON.parse(localStorage.getItem('siim_dispatch_requests') || '[]');
        let target = requests.find(r => r.id === dispatchId) || localDispatchesList.find(d => d.id === dispatchId);
        if (target) {
            target.status = 'reschedule_proposed';
            target.proposedSlot = proposedSlot;
        }
        localStorage.setItem('siim_dispatch_requests', JSON.stringify(requests));
        showModalAlert(`📅 Reschedule proposal (${proposedSlot}) transmitted to client facility manager.`, 'safe');
        renderServiceDispatches();
    }
};

// === CLIENT OFF-PEAK CALENDAR BOOKING MODAL ENGINE ===
window.injectBookingModalHTML = function() {
    if (document.getElementById('cleaningBookingModal')) return;

    const modalDiv = document.createElement('div');
    modalDiv.id = 'cleaningBookingModal';
    modalDiv.className = 'modal-overlay';
    modalDiv.style.cssText = 'display: none; position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0, 17, 31, 0.85); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); z-index: 9999; align-items: center; justify-content: center; padding: 1.5rem;';

    modalDiv.innerHTML = `
        <div class="modal-content glass-modal" style="background: rgba(0, 24, 44, 0.95); border: 1px solid rgba(6, 182, 212, 0.3); border-radius: 16px; width: 100%; max-width: 620px; padding: 2rem; box-shadow: 0 20px 50px rgba(0,0,0,0.8); position: relative;">
            <button onclick="closeBookingModal()" style="position: absolute; top: 1.25rem; right: 1.25rem; background: none; border: none; color: #b0bec5; font-size: 1.85rem; cursor: pointer; line-height: 1;" aria-label="Close modal">&times;</button>
            
            <h2 style="font-size: 1.4rem; font-weight: 800; color: #ffffff; margin-top: 0; margin-bottom: 0.35rem; display: flex; align-items: center; gap: 0.5rem;">
                <span>🗓️ Off-Peak Calendar Service Booking</span>
            </h2>
            <p style="font-size: 0.88rem; color: #94a3b8; margin-bottom: 1.5rem;">
                Schedule proactive descaling or extraction duct cleaning during non-operational kitchen hours.
            </p>

            <form id="cleaningBookingForm">
                <div style="margin-bottom: 1rem;">
                    <label style="display: block; font-size: 0.82rem; font-weight: 700; color: #cbd5e1; margin-bottom: 0.35rem;">FACILITY LOCATION</label>
                    <input type="text" id="bookingFacilityDisplay" readonly style="width: 100%; background: rgba(15, 23, 42, 0.8); color: #00e5ff; border: 1px solid rgba(255,255,255,0.15); padding: 0.65rem 0.85rem; border-radius: 8px; font-weight: 700; font-size: 0.9rem;" value="Wagamama — Leeds Trinity (West Yorkshire)">
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem;">
                    <div>
                        <label style="display: block; font-size: 0.82rem; font-weight: 700; color: #cbd5e1; margin-bottom: 0.35rem;">CALENDAR DATE</label>
                        <input type="date" id="bookingDate" required style="width: 100%; background: rgba(15, 23, 42, 0.8); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 0.6rem 0.85rem; border-radius: 8px; font-size: 0.88rem;">
                    </div>
                    <div>
                        <label style="display: block; font-size: 0.82rem; font-weight: 700; color: #cbd5e1; margin-bottom: 0.35rem;">KITCHEN OPERATIONAL WINDOW</label>
                        <select id="bookingWindow" style="width: 100%; background: rgba(15, 23, 42, 0.8); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 0.6rem 0.85rem; border-radius: 8px; font-size: 0.85rem;">
                            <option value="Night Shutdown / Post-Close (23:00 - 03:00) — [Recommended]">Night Shutdown / Post-Close (23:00 - 03:00) — [Recommended]</option>
                            <option value="Early Morning / Pre-Service (05:00 - 08:30)">Early Morning / Pre-Service (05:00 - 08:30)</option>
                            <option value="Afternoon Service Lull (14:30 - 16:30)">Afternoon Service Lull (14:30 - 16:30)</option>
                        </select>
                    </div>
                </div>

                <div style="margin-bottom: 1rem;">
                    <label style="display: block; font-size: 0.82rem; font-weight: 700; color: #cbd5e1; margin-bottom: 0.35rem;">SERVICE URGENCY LEVEL</label>
                    <select id="bookingUrgency" style="width: 100%; background: rgba(15, 23, 42, 0.8); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 0.6rem 0.85rem; border-radius: 8px; font-size: 0.85rem;">
                        <option value="Routine Preventative Maintenance">Routine Preventative Maintenance</option>
                        <option value="Urgent Descaling / Grease Extraction">Urgent Descaling / Grease Extraction</option>
                    </select>
                </div>

                <div style="margin-bottom: 1.5rem;">
                    <label style="display: block; font-size: 0.82rem; font-weight: 700; color: #cbd5e1; margin-bottom: 0.35rem;">KITCHEN ACCESS &amp; DELIVERY NOTES</label>
                    <textarea id="bookingNotes" rows="3" style="width: 100%; background: rgba(15, 23, 42, 0.8); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 0.65rem 0.85rem; border-radius: 8px; font-size: 0.85rem; resize: vertical;" placeholder="e.g., Rear delivery buzzer code #4921, keys held by night duty manager..."></textarea>
                </div>

                <div style="display: flex; gap: 0.75rem; justify-content: flex-end;">
                    <button type="button" onclick="closeBookingModal()" class="btn btn-outline" style="padding: 0.6rem 1.25rem;">Cancel</button>
                    <button type="submit" class="btn btn-primary" style="padding: 0.6rem 1.5rem; background: linear-gradient(135deg, #00838f, #00acc1); border: none; font-weight: 700;">
                        Submit Service Booking Request &rarr;
                    </button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modalDiv);

    modalDiv.addEventListener('click', (e) => {
        if (e.target === modalDiv) closeBookingModal();
    });

    const form = document.getElementById('cleaningBookingForm');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const facilityDisplay = document.getElementById('bookingFacilityDisplay').value;
            const dateVal = document.getElementById('bookingDate').value;
            const windowVal = document.getElementById('bookingWindow').value;
            const urgencyVal = document.getElementById('bookingUrgency').value;
            const notesVal = document.getElementById('bookingNotes').value.trim();

            const siteId = localStorage.getItem('heyServiceSiteId') || 'wagamama-leeds';

            const newBooking = {
                id: 'disp_' + Date.now(),
                site: facilityDisplay,
                siteId: siteId,
                date: dateVal,
                window: windowVal,
                urgency: urgencyVal,
                protocol: urgencyVal.includes('Urgent') ? 'Urgent Hydraulic Descaling' : 'Off-Peak Preventative Cleaning',
                notes: notesVal || 'Standard keyholder access',
                status: 'pending',
                created_at: new Date().toISOString()
            };

            try {
                let requests = JSON.parse(localStorage.getItem('siim_dispatch_requests') || '[]');
                requests.unshift(newBooking);
                localStorage.setItem('siim_dispatch_requests', JSON.stringify(requests));
            } catch (err) {}

            if (typeof localDispatchesList !== 'undefined') {
                localDispatchesList.unshift(newBooking);
            }

            closeBookingModal();

            alert(`✅ Service Booking Submitted: Your request for ${dateVal} (${windowVal}) has been logged. Our dispatch team is assigning an available regional engineer.`);

            const siteBadge = document.getElementById('siteStatusBadge') || document.getElementById('waterSiteStatusBadge');
            if (siteBadge) {
                siteBadge.textContent = '⏳ Service Booking: Pending Dispatch Review';
                siteBadge.className = 'badge badge-warning';
            }

            const statusContainer = document.getElementById('waterActionProtocolHeader') || document.getElementById('protocolBanner') || document.querySelector('.main-content-panel');
            if (statusContainer && !document.getElementById('bookingPendingBadge')) {
                const badgeHtml = `<div id="bookingPendingBadge" class="protocol-banner banner-warn" style="margin-top: 1rem; padding: 0.75rem 1rem; font-size: 0.88rem; border-radius: 8px;">⏳ Service Booking: Pending Dispatch Review (${dateVal} &mdash; ${windowVal})</div>`;
                statusContainer.insertAdjacentHTML('afterend', badgeHtml);
            }
        });
    }
};

window.openBookingModal = function(siteTitle, siteLocation) {
    window.injectBookingModalHTML();
    const modal = document.getElementById('cleaningBookingModal');
    if (!modal) return;

    let siteNameDisplay = siteTitle ? `${siteTitle} (${siteLocation})` : null;
    if (!siteNameDisplay) {
        const titleElem = document.getElementById('waterSiteTitle') || document.getElementById('siteTitleHeading');
        const locElem = document.getElementById('waterSiteLocation') || document.getElementById('siteLocationSub');
        if (titleElem && locElem) {
            siteNameDisplay = `${titleElem.textContent.trim()} (${locElem.textContent.trim()})`;
        } else {
            siteNameDisplay = 'Wagamama — Leeds Trinity (West Yorkshire)';
        }
    }

    const facInput = document.getElementById('bookingFacilityDisplay');
    if (facInput) facInput.value = siteNameDisplay;

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const dd = String(tomorrow.getDate()).padStart(2, '0');
    const dateInput = document.getElementById('bookingDate');
    if (dateInput) {
        dateInput.min = `${yyyy}-${mm}-${dd}`;
        dateInput.value = `${yyyy}-${mm}-${dd}`;
    }

    modal.style.display = 'flex';
};

window.closeBookingModal = function() {
    const modal = document.getElementById('cleaningBookingModal');
    if (modal) modal.style.display = 'none';
};

window.approveUserAccess = async function(userId) {
    const row = document.getElementById(`row_user_${userId}`);
    const companyInput = (row && row.querySelector('.input-table')) || document.getElementById(`company_${userId}`);
    const siteSelect = (row && row.querySelector('.assign-facility-select')) || document.getElementById(`site_${userId}`);
    const roleSelect = (row && (row.querySelector('#assignRoleSelect') || row.querySelector('.role-select') || row.querySelector('select.form-select'))) ||
                       document.getElementById(`assignRoleSelect_${userId}`) ||
                       document.getElementById(`role_${userId}`) ||
                       document.getElementById('assignRoleSelect');

    const selectedCompany = companyInput ? companyInput.value.trim() : '';
    const selectedSiteId = siteSelect ? siteSelect.value : 'wagamama-leeds';
    const rawRole = roleSelect ? roleSelect.value : 'client';
    const cleanRole = normalizeUserRole(rawRole);
    const selectedRole = (cleanRole === 'admin' || cleanRole === 'engineer' || cleanRole === 'client') ? cleanRole : 'client';

    let userEmail = 'user@company.com';
    let userName = 'New User';

    if (window.currentPendingUsersList) {
        const targetUser = window.currentPendingUsersList.find(u => u.id === userId);
        if (targetUser) {
            userEmail = targetUser.email || userEmail;
            userName = targetUser.full_name || targetUser.name || userName;
        }
    }

    if (window.supabaseClient) {
        try {
            await window.supabaseClient.from('profiles').update({
                is_approved: true,
                status: 'approved',
                role: selectedRole,
                company: selectedCompany,
                site_id: selectedSiteId
            }).eq('id', userId);

            const { data } = await window.supabaseClient.auth.getUser();
            if (data && data.user && data.user.id === userId) {
                await window.supabaseClient.auth.updateUser({
                    data: { role: selectedRole, is_approved: true, status: 'approved', site_id: selectedSiteId, company: selectedCompany }
                });
            }
        } catch (e) {
            console.warn('Error updating Supabase profile:', e);
        }
    }

    try {
        let registeredList = JSON.parse(localStorage.getItem('siim_registered_users') || '[]');
        const target = registeredList.find(u => u.id === userId || u.email === userEmail);
        if (target) {
            target.is_approved = true;
            target.status = 'approved';
            target.role = selectedRole;
            target.company = selectedCompany;
            target.site_id = selectedSiteId;
            localStorage.setItem('siim_registered_users', JSON.stringify(registeredList));
        }
    } catch (e) {}

    if (selectedRole === 'engineer') {
        try {
            let roster = JSON.parse(localStorage.getItem('siim_engineers_roster') || '[]');
            if (!roster.some(e => e.id === userId || e.email === userEmail)) {
                roster.push({
                    id: userId,
                    full_name: userName,
                    email: userEmail,
                    company: selectedCompany,
                    region: 'Regional'
                });
                localStorage.setItem('siim_engineers_roster', JSON.stringify(roster));
            }
        } catch (e) {}
    }

    const currentEmail = localStorage.getItem('heyServiceUser');
    if (currentEmail && userEmail === currentEmail) {
        localStorage.setItem('heyServiceRole', selectedRole);
        localStorage.setItem('heyServiceSiteId', selectedSiteId);
        localStorage.setItem('heyServiceCompany', selectedCompany);
    }

    const emailMsg = `📧 Automated Approval Email Dispatched to ${userEmail}: 'Your SIIM account has been approved as ${selectedRole.toUpperCase()}. You may now log in to the portal.'`;
    showModalAlert(emailMsg, 'safe');
    if (typeof window.showToast === 'function') {
        window.showToast(emailMsg);
    }

    await renderPendingUserRequests();
    if (typeof window.updatePendingApprovalsCount === 'function') {
        await window.updatePendingApprovalsCount();
    }
};

window.declineUserAccess = async function(userId) {
    if (confirm('Decline and reject access request for this user?')) {
        let userEmail = '';
        if (window.currentPendingUsersList) {
            const u = window.currentPendingUsersList.find(x => x.id === userId);
            if (u) userEmail = u.email;
        }

        if (window.supabaseClient) {
            try {
                await window.supabaseClient.from('profiles').update({ is_approved: false, status: 'rejected' }).eq('id', userId);
            } catch (e) {}
        }

        try {
            let registeredList = JSON.parse(localStorage.getItem('siim_registered_users') || '[]');
            const target = registeredList.find(u => u.id === userId || u.email === userEmail);
            if (target) {
                target.status = 'rejected';
                target.is_approved = false;
                localStorage.setItem('siim_registered_users', JSON.stringify(registeredList));
            }
        } catch (e) {}

        showModalAlert('⚠️ User access request rejected.', 'danger');
        await renderPendingUserRequests();
        if (typeof window.updatePendingApprovalsCount === 'function') {
            await window.updatePendingApprovalsCount();
        }
    }
};

window.dispatchFieldTeam = function(dispatchId, siteName) {
    const item = localDispatchesList.find(d => d.id === dispatchId);
    if (item) {
        item.status = 'dispatched';
        showModalAlert(`🚚 Engineering Field Team dispatched to ${siteName}. Task logged in Triage Queue.`, 'safe');
        renderServiceDispatches();
    }
};

window.acknowledgeDispatch = function(dispatchId, siteName) {
    const item = localDispatchesList.find(d => d.id === dispatchId);
    if (item) {
        item.status = 'acknowledged';
        showModalAlert(`✓ Dispatch acknowledged for ${siteName}.`, 'safe');
        renderServiceDispatches();
    }
};

function showModalAlert(message, type) {
    const banner = document.getElementById('modalAlertBanner');
    if (banner) {
        banner.style.display = 'block';
        banner.className = type === 'safe' ? 'protocol-banner banner-safe' : 'protocol-banner banner-danger';
        banner.textContent = message;
        setTimeout(() => {
            banner.style.display = 'none';
        }, 4000);
    }
}

// Active document event delegation for Pending Approvals & Macro Analytics modal triggers & Logout & Public Exit
document.addEventListener('click', function(e) {
  const approvalsBtn = e.target.closest('#navPendingApprovals, #navPendingApprovalsBtn, .pending-approvals-link, .trigger-pending-approvals');
  if (approvalsBtn) {
    e.preventDefault();
    e.stopPropagation();
    if (typeof window.openPendingApprovalsModal === 'function') {
      window.openPendingApprovalsModal();
    } else {
      if (!document.getElementById('pendingApprovalsModal') && typeof window.injectPendingApprovalsModalHTML === 'function') {
        window.injectPendingApprovalsModalHTML();
      }
      const modal = document.getElementById('pendingApprovalsModal');
      if (modal) {
        modal.style.display = 'flex';
        modal.classList.add('active');
        if (typeof renderPendingUserRequests === 'function') renderPendingUserRequests();
        if (typeof renderServiceDispatches === 'function') renderServiceDispatches();
      }
    }
    return;
  }
  
  const analyticsBtn = e.target.closest('#navMacroAnalytics, .trigger-macro-analytics');
  if (analyticsBtn) {
    e.preventDefault();
    e.stopPropagation();
    if (!document.getElementById('macroAnalyticsModal') && typeof window.injectMacroAnalyticsModalHTML === 'function') {
      window.injectMacroAnalyticsModalHTML();
    }
    const modal = document.getElementById('macroAnalyticsModal');
    if (modal) {
      modal.style.display = 'flex';
      modal.classList.add('active');
    }
    return;
  }

  // Logout button delegation
  const logoutBtn = e.target.closest('#logoutBtn, .btn-logout');
  if (logoutBtn) {
    e.preventDefault();
    if (typeof window.logout === 'function') {
      window.logout(e);
    }
    return;
  }

  // Session Exit Trigger on Public Exit (Clicking Home from Portal)
  const currentPath = window.location.pathname.toLowerCase().replace(/\\/g, '/');
  const currentPage = currentPath.split('/').filter(Boolean).pop() || 'index.html';
  if (currentPage === 'systems.html') {
    const homeTarget = e.target.closest('#navHomeLink, a[href="index.html"], a[href="./index.html"], a[href="/index.html"]');
    if (homeTarget) {
      e.preventDefault();
      sessionStorage.setItem('siim_logged_out', 'true');
      const savedReg = localStorage.getItem('siim_registered_users');
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem('siim_logged_out', 'true');
      if (savedReg) localStorage.setItem('siim_registered_users', savedReg);
      if (window.supabaseClient && window.supabaseClient.auth) {
        window.supabaseClient.auth.signOut().catch(() => {});
      }
      window.location.href = 'index.html';
      return;
    }
  }

  // Modal close buttons
  if (e.target.closest('.modal-close, .btn-modal-close, .modal-close-btn, .btn-cancel, #closeApprovalsModalBtn, #closeMacroModalBtn, #closeMacroModalX, #btnBottomCloseApprovals, #btnBottomCloseMacro, [data-dismiss="modal"]')) {
    e.preventDefault();
    document.querySelectorAll('#pendingApprovalsModal, #macroAnalyticsModal, #cleaningBookingModal, #siimAddSiteModal, #siimSiteCodeModal').forEach(m => {
      m.style.display = 'none';
      m.classList.remove('active');
    });
  }
});

// ESC Key listener to close modal cleanly
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('#pendingApprovalsModal, #macroAnalyticsModal, #cleaningBookingModal, #siimAddSiteModal, #siimSiteCodeModal').forEach(m => {
            m.style.display = 'none';
            m.classList.remove('active');
        });
    }
});

/* ==========================================================================
   Historical Telemetry Date Engine, Supabase Queries & Simulation Fallback
   ========================================================================== */

window.currentTelemetryDataset = [];
window.currentTelemetryLabel = 'Live';
window.currentTelemetryMode = 'live';
window.telemetryRealtimeChannel = null;

function detectSystemType() {
    const path = (window.location.pathname || '').toLowerCase();
    if (path.includes('water') || path.includes('drainage') || path.includes('facility-water')) {
        return 'drainage';
    }
    return 'ventilation';
}

function updateTelemetryBadge(type, text) {
    const badge = document.getElementById('telemetryStreamBadge');
    if (!badge) return;
    badge.textContent = text;
    badge.classList.remove('live', 'sim', 'historical');
    if (type) badge.classList.add(type);
}

function downsampleTelemetryRows(rows, targetCount = 200) {
    if (!rows || rows.length <= targetCount) return rows || [];
    const step = (rows.length - 1) / (targetCount - 1);
    const downsampled = [];
    for (let i = 0; i < targetCount; i++) {
        downsampled.push(rows[Math.round(i * step)]);
    }
    return downsampled;
}

function drawNoDataOnCanvas(canvas, message) {
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width = canvas.parentElement?.clientWidth || 800;
    const h = canvas.height = 220;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(11, 15, 25, 0.95)';
    ctx.fillRect(0, 0, w, h);

    // Subtle dark grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let y = 30; y < h; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = 0; x < w; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    // Centered status text
    ctx.font = '600 16px Montserrat, -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(message || 'No telemetry recorded for this date', w / 2, h / 2 - 10);

    ctx.font = '400 12px Montserrat, -apple-system, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText('Select another historical range or click Return to Live', w / 2, h / 2 + 16);
}

function renderTelemetryCanvasChart(canvas, points, strokeColor = '#00e5ff') {
    if (!canvas || !canvas.getContext || !points || points.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width = canvas.parentElement?.clientWidth || 800;
    const h = canvas.height = 220;

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 30; y < h; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = 0; x < w; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }

    const minVal = Math.min(...points) * 0.85 || 0.5;
    const maxVal = Math.max(...points) * 1.15 || 2.0;
    const step = w / Math.max(1, points.length - 1);

    // Fill path
    ctx.beginPath();
    points.forEach((val, idx) => {
        const x = idx * step;
        const norm = (val - minVal) / ((maxVal - minVal) || 1);
        const y = h - (norm * (h - 60) + 30);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, 'rgba(0, 229, 255, 0.35)');
    gradient.addColorStop(1, 'rgba(0, 229, 255, 0.0)');

    ctx.lineTo((points.length - 1) * step, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Stroke line
    ctx.beginPath();
    points.forEach((val, idx) => {
        const x = idx * step;
        const norm = (val - minVal) / ((maxVal - minVal) || 1);
        const y = h - (norm * (h - 60) + 30);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = strokeColor;
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Pulse dot at latest point
    const lastIdx = points.length - 1;
    const lastX = lastIdx * step;
    const lastNorm = (points[lastIdx] - minVal) / ((maxVal - minVal) || 1);
    const lastY = h - (lastNorm * (h - 60) + 30);

    ctx.beginPath();
    ctx.arc(lastX, lastY, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
}

function updateTelemetryKpiCards(rows, mode, systemType) {
    const isWater = (systemType === 'drainage');

    if (!isWater) {
        const speeds = rows.map(r => {
            const v = r.airflow_speed ?? r.airflow ?? r.speed ?? r.reading ?? r.value;
            return v !== undefined && v !== null ? Number(v) : NaN;
        }).filter(n => !isNaN(n));

        const greases = rows.map(r => {
            const v = r.grease_mm ?? r.grease_level ?? r.grease;
            return v !== undefined && v !== null ? Number(v) : NaN;
        }).filter(n => !isNaN(n));

        const temps = rows.map(r => {
            const v = r.temperature ?? r.temp ?? r.fluid_temp;
            return v !== undefined && v !== null ? Number(v) : NaN;
        }).filter(n => !isNaN(n));

        const latestSpeed = speeds.length ? speeds[speeds.length - 1] : 1.15;
        const peakSpeed = speeds.length ? Math.max(...speeds) : latestSpeed;
        const avgSpeed = speeds.length ? (speeds.reduce((a, b) => a + b, 0) / speeds.length) : latestSpeed;

        const latestGrease = greases.length ? greases[greases.length - 1] : 0.21;
        const peakGrease = greases.length ? Math.max(...greases) : latestGrease;
        const avgGrease = greases.length ? (greases.reduce((a, b) => a + b, 0) / greases.length) : latestGrease;

        const latestTemp = temps.length ? temps[temps.length - 1] : 28;
        const peakTemp = temps.length ? Math.max(...temps) : latestTemp;

        const maxGreaseEl = document.getElementById('maxGreaseMmVal');
        if (maxGreaseEl) {
            maxGreaseEl.textContent = `${peakGrease.toFixed(2)} mm / ${Math.round(peakGrease * 1000)} µm`;
        }

        const growthRateEl = document.getElementById('growthRateVal');
        if (growthRateEl) {
            growthRateEl.textContent = `${Math.round(avgGrease * 220)} µm/wk`;
        }

        const maxTempEl = document.getElementById('maxTempVal');
        if (maxTempEl) {
            maxTempEl.textContent = `${Math.round(peakTemp)}°C`;
        }

        const daysToCleanEl = document.getElementById('daysToCleanVal');
        if (daysToCleanEl) {
            daysToCleanEl.textContent = peakGrease >= 1.0 ? '0 Days (Urgent)' : (peakGrease >= 0.5 ? '21 Days' : '180 Days');
        }

        const tr19El = document.getElementById('tr19Val') || document.getElementById('tr19StatusVal');
        if (tr19El) {
            tr19El.textContent = `${Math.max(10, Math.min(100, Math.round(100 - (peakGrease / 1.0) * 40)))}%`;
        }

        const fireRiskEl = document.getElementById('fireRiskVal') || document.getElementById('estCleanCostVal');
        if (fireRiskEl) {
            const riskText = peakGrease >= 1.0 ? 'High Risk' : (peakGrease >= 0.5 ? 'Moderate' : 'Compliant');
            fireRiskEl.textContent = riskText;
            fireRiskEl.style.color = peakGrease >= 1.0 ? '#ef5350' : (peakGrease >= 0.5 ? '#ff9800' : '#4caf50');
        }

        const needle = document.getElementById('gaugeNeedle');
        const gaugeVal = document.getElementById('gaugeValue') || document.getElementById('gaugeVal');
        const pct = Math.round(Math.min(100, peakGrease * 50));
        if (needle) needle.style.transform = `rotate(${(pct * 1.8) - 90}deg)`;
        if (gaugeVal) {
            gaugeVal.textContent = `${pct}%`;
            gaugeVal.style.color = peakGrease >= 1.0 ? '#ef5350' : (peakGrease >= 0.5 ? '#ff9800' : '#4caf50');
        }

        const streamRateEl = document.getElementById('airflowStreamRate');
        if (streamRateEl) {
            streamRateEl.textContent = mode === 'live'
                ? `STREAM: ${latestSpeed.toFixed(2)} m/s`
                : `HISTORICAL: ${avgSpeed.toFixed(2)} m/s (Avg) | Peak: ${peakSpeed.toFixed(2)} m/s`;
        }

        const airflowCanvas = document.getElementById('liveAirflowChart');
        if (airflowCanvas) {
            const chartPoints = speeds.length >= 2 ? speeds : [1.15, 1.2, 1.18, 1.25, 1.15, 1.22];
            if (typeof window.renderHistoricalPoints === 'function') {
                window.renderHistoricalPoints(chartPoints, { avg: avgSpeed, peak: peakSpeed });
            } else {
                renderTelemetryCanvasChart(airflowCanvas, chartPoints, '#00e5ff');
            }
        }

        const compliancePctEl = document.getElementById('statCompliancePct');
        if (compliancePctEl && greases.length > 0) {
            const compliantRatio = greases.filter(g => g < 0.5).length / greases.length;
            compliancePctEl.textContent = `${(compliantRatio * 100).toFixed(1)}%`;
        }
    } else {
        const flows = rows.map(r => Number(r.flow_rate ?? r.flow ?? r.reading ?? 28)).filter(n => !isNaN(n));
        const pressures = rows.map(r => Number(r.pressure ?? r.system_pressure ?? 3.2)).filter(n => !isNaN(n));
        const ratios = rows.map(r => Number(r.transmission_ratio ?? r.ratio ?? 0.95)).filter(n => !isNaN(n));

        const latestFlow = flows.length ? flows[flows.length - 1] : 28;
        const peakFlow = flows.length ? Math.max(...flows) : latestFlow;
        const avgFlow = flows.length ? (flows.reduce((a, b) => a + b, 0) / flows.length) : latestFlow;

        const latestPressure = pressures.length ? pressures[pressures.length - 1] : 3.2;
        const latestRatio = ratios.length ? ratios[ratios.length - 1] : 0.95;

        const flowRateEl = document.getElementById('flowRateVal');
        if (flowRateEl) flowRateEl.textContent = `${avgFlow.toFixed(1)} L/min (Avg)`;

        const pipeCapEl = document.getElementById('pipeCapacityVal');
        if (pipeCapEl) {
            const cap = Math.round(Math.min(100, Math.max(10, (1 - latestRatio) * 100)));
            pipeCapEl.textContent = `${cap}%`;
        }

        const ratioEl = document.getElementById('transmissionRatioVal');
        if (ratioEl) ratioEl.textContent = `${latestRatio.toFixed(3)}`;

        const waterCanvas = document.getElementById('liveWaterAcousticChart');
        if (waterCanvas) {
            const chartPoints = flows.length >= 2 ? flows : [25, 28, 27, 30, 28, 29];
            renderTelemetryCanvasChart(waterCanvas, chartPoints, '#06b6d4');
        }

        const compliancePctEl = document.getElementById('statCompliancePct');
        if (compliancePctEl && ratios.length > 0) {
            const compliantRatio = ratios.filter(r => r > 0.8).length / ratios.length;
            compliancePctEl.textContent = `${(compliantRatio * 100).toFixed(1)}%`;
        }
    }
}

function resetTelemetryKpisToEmpty(systemType) {
    const kpiIds = [
        'maxGreaseMmVal', 'growthRateVal', 'maxTempVal', 'daysToCleanVal',
        'tr19StatusVal', 'tr19Val', 'estCleanCostVal', 'fireRiskVal',
        'gaugeValue', 'gaugeVal', 'pipeCapacityVal', 'flowRateVal',
        'transmissionRatioVal', 'daysToDescaleVal', 'drainHealthVal',
        'impedanceRiskVal', 'statCompliancePct', 'statCompliant',
        'statMonitor', 'statActionDue', 'statHighRisk', 'statOffline'
    ];

    kpiIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = '--';
    });

    const needle = document.getElementById('gaugeNeedle') || document.getElementById('waterGaugeNeedle');
    if (needle) needle.style.transform = 'rotate(-90deg)';

    const streamRateEl = document.getElementById('airflowStreamRate') || document.getElementById('acousticStreamBadge');
    if (streamRateEl) streamRateEl.textContent = 'NO TELEMETRY RECORDED';

    const canvas = document.getElementById('liveAirflowChart') ||
                   document.getElementById('liveWaterAcousticChart') ||
                   document.querySelector('canvas');
    if (canvas) {
        drawNoDataOnCanvas(canvas, 'No telemetry recorded for this date');
    }
}

async function loadTelemetryData(mode = 'live', customDate = null) {
    const systemType = detectSystemType();
    const todayStr = new Date().toISOString().split('T')[0];

    const datePicker = document.getElementById('historicalDatePicker');
    if (datePicker) {
        datePicker.max = todayStr;
    }

    const returnBtn = document.getElementById('returnToLiveBtn');
    window.currentTelemetryMode = mode;

    // Enforce Client Facility Isolation before querying Supabase or falling back to simulation
    const rawRole = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
    const activeRole = normalizeUserRole(rawRole);
    const clientCompanyId = (localStorage.getItem('siim_company_id') || '').trim();

    if (activeRole === 'client' && !clientCompanyId) {
        if (typeof window.pauseTelemetrySimulation === 'function') window.pauseTelemetrySimulation();
        if (typeof window.pauseWaterTelemetrySimulation === 'function') window.pauseWaterTelemetrySimulation();
        if (window.activeTelemetrySimulationInterval) {
            clearInterval(window.activeTelemetrySimulationInterval);
            window.activeTelemetrySimulationInterval = null;
        }
        if (returnBtn) returnBtn.style.display = 'none';
        window.currentTelemetryDataset = [];
        window.currentTelemetryLabel = 'Unassigned';
        resetTelemetryKpisToEmpty(systemType);
        const canvas = document.getElementById('liveAirflowChart') ||
                       document.getElementById('liveWaterAcousticChart') ||
                       document.querySelector('canvas');
        if (canvas) {
            drawNoDataOnCanvas(canvas, 'No facility assigned to your account yet. Contact your SIIM administrator.');
        }
        updateTelemetryBadge('historical', 'NO FACILITY ASSIGNED');
        return;
    }

    if (mode === 'live') {
        if (returnBtn) returnBtn.style.display = 'none';

        if (!window.supabaseClient) {
            if (activeRole === 'client') {
                window.currentTelemetryDataset = [];
                resetTelemetryKpisToEmpty(systemType);
                updateTelemetryBadge('historical', 'NO TELEMETRY AVAILABLE');
                return;
            }
            console.warn('Supabase client not loaded, falling back to simulation.');
            if (typeof window.startTelemetrySimulation === 'function') window.startTelemetrySimulation();
            if (typeof window.startWaterTelemetrySimulation === 'function') window.startWaterTelemetrySimulation();
            updateTelemetryBadge('sim', 'SIMULATION MODE');
            return;
        }

        try {
            let liveQuery = window.supabaseClient
                .from('telemetry_readings')
                .select('*')
                .eq('system_type', systemType);

            if (activeRole === 'client' && clientCompanyId) {
                liveQuery = liveQuery.eq('company_id', clientCompanyId);
            }

            const { data: rows, error } = await liveQuery
                .order('created_at', { ascending: false })
                .limit(50);

            if (error) throw error;

            if (rows && rows.length > 0) {
                const chronological = [...rows].reverse();
                window.currentTelemetryDataset = chronological;
                window.currentTelemetryLabel = 'Live';

                if (typeof window.pauseTelemetrySimulation === 'function') window.pauseTelemetrySimulation();
                if (typeof window.pauseWaterTelemetrySimulation === 'function') window.pauseWaterTelemetrySimulation();

                updateTelemetryKpiCards(chronological, 'live', systemType);
                updateTelemetryBadge('live', 'LIVE DATABASE');

                // Subscribe to Realtime INSERT events
                if (window.telemetryRealtimeChannel) {
                    try { window.supabaseClient.removeChannel(window.telemetryRealtimeChannel); } catch (e) {}
                }
                window.telemetryRealtimeChannel = window.supabaseClient.channel('telemetry_readings_live')
                    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'telemetry_readings' }, (payload) => {
                        if (window.currentTelemetryMode !== 'live') return;
                        const newRow = payload.new;
                        if (activeRole === 'client' && clientCompanyId) {
                            if (!newRow || String(newRow.company_id || '') !== clientCompanyId) return;
                        }
                        if (newRow && (!newRow.system_type || newRow.system_type === systemType)) {
                            window.currentTelemetryDataset.push(newRow);
                            if (window.currentTelemetryDataset.length > 100) {
                                window.currentTelemetryDataset.shift();
                            }
                            updateTelemetryKpiCards(window.currentTelemetryDataset, 'live', systemType);
                        }
                    })
                    .subscribe();
            } else {
                // 0 rows returned: simulation fallback (for admins/engineers or assigned client sites)
                if (typeof window.startTelemetrySimulation === 'function') window.startTelemetrySimulation();
                if (typeof window.startWaterTelemetrySimulation === 'function') window.startWaterTelemetrySimulation();
                updateTelemetryBadge('sim', 'SIMULATION MODE');
            }
        } catch (err) {
            console.warn('Live telemetry query failed, falling back to simulation:', err);
            if (typeof window.startTelemetrySimulation === 'function') window.startTelemetrySimulation();
            if (typeof window.startWaterTelemetrySimulation === 'function') window.startWaterTelemetrySimulation();
            updateTelemetryBadge('sim', 'SIMULATION MODE');
        }
    } else {
        // Historical query: mode !== 'live'
        // Pause any active simulation intervals and ignore Realtime
        if (typeof window.pauseTelemetrySimulation === 'function') window.pauseTelemetrySimulation();
        if (typeof window.pauseWaterTelemetrySimulation === 'function') window.pauseWaterTelemetrySimulation();
        if (window.activeTelemetrySimulationInterval) {
            clearInterval(window.activeTelemetrySimulationInterval);
            window.activeTelemetrySimulationInterval = null;
        }

        let startISO = '';
        let endISO = '';
        let badgeLabel = 'Historical';

        if (mode === 'custom' && customDate) {
            startISO = new Date(`${customDate}T00:00:00.000Z`).toISOString();
            endISO = new Date(`${customDate}T23:59:59.999Z`).toISOString();
            badgeLabel = customDate;
        } else if (mode === 'yesterday') {
            const d = new Date();
            d.setUTCDate(d.getUTCDate() - 1);
            const yStr = d.toISOString().split('T')[0];
            startISO = new Date(`${yStr}T00:00:00.000Z`).toISOString();
            endISO = new Date(`${yStr}T23:59:59.999Z`).toISOString();
            badgeLabel = `Yesterday (${yStr})`;
        } else if (mode === '7d') {
            const now = new Date();
            const past = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            startISO = past.toISOString();
            endISO = now.toISOString();
            badgeLabel = 'Last 7 Days';
        } else if (mode === '30d') {
            const now = new Date();
            const past = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            startISO = past.toISOString();
            endISO = now.toISOString();
            badgeLabel = 'Last 30 Days';
        } else if (mode === '90d') {
            const now = new Date();
            const past = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            startISO = past.toISOString();
            endISO = now.toISOString();
            badgeLabel = 'Last 3 Months';
        }

        if (returnBtn) returnBtn.style.display = 'inline-block';
        updateTelemetryBadge('historical', `HISTORICAL VIEW: ${badgeLabel}`);
        window.currentTelemetryLabel = badgeLabel;

        if (!window.supabaseClient) {
            window.currentTelemetryDataset = [];
            resetTelemetryKpisToEmpty(systemType);
            return;
        }

        try {
            let histQuery = window.supabaseClient
                .from('telemetry_readings')
                .select('*')
                .eq('system_type', systemType)
                .gte('created_at', startISO)
                .lte('created_at', endISO);

            if (activeRole === 'client' && clientCompanyId) {
                histQuery = histQuery.eq('company_id', clientCompanyId);
            }

            const { data: rows, error } = await histQuery
                .order('created_at', { ascending: true })
                .limit(2000);

            if (error) throw error;

            if (rows && rows.length > 0) {
                const sampled = rows.length > 300 ? downsampleTelemetryRows(rows, 200) : rows;
                window.currentTelemetryDataset = sampled;
                updateTelemetryKpiCards(sampled, 'historical', systemType);
            } else {
                window.currentTelemetryDataset = [];
                resetTelemetryKpisToEmpty(systemType);
            }
        } catch (err) {
            console.warn('Historical telemetry query failed:', err);
            window.currentTelemetryDataset = [];
            resetTelemetryKpisToEmpty(systemType);
        }
    }
}

window.loadTelemetryData = loadTelemetryData;

function bindTelemetryUIEvents() {
    // 1. Preset range buttons
    document.querySelectorAll('.telemetry-history-bar .range-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.telemetry-history-bar .range-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const picker = document.getElementById('historicalDatePicker');
            if (picker) picker.value = '';
            const range = btn.getAttribute('data-range') || 'live';
            loadTelemetryData(range);
        });
    });

    // 2. Date picker input
    const datePicker = document.getElementById('historicalDatePicker');
    if (datePicker) {
        const todayStr = new Date().toISOString().split('T')[0];
        datePicker.max = todayStr;
        datePicker.addEventListener('change', () => {
            if (!datePicker.value) return;
            document.querySelectorAll('.telemetry-history-bar .range-btn').forEach(b => b.classList.remove('active'));
            loadTelemetryData('custom', datePicker.value);
        });
    }

    // 3. Return to live button
    const returnBtn = document.getElementById('returnToLiveBtn');
    if (returnBtn) {
        returnBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (datePicker) datePicker.value = '';
            document.querySelectorAll('.telemetry-history-bar .range-btn').forEach(b => {
                if (b.getAttribute('data-range') === 'live') {
                    b.classList.add('active');
                } else {
                    b.classList.remove('active');
                }
            });
            loadTelemetryData('live');
        });
    }
}

// Auto-initialize when bar is present
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.querySelector('.telemetry-history-bar')) {
            bindTelemetryUIEvents();
            loadTelemetryData('live');
        }
    });
} else {
    if (document.querySelector('.telemetry-history-bar')) {
        bindTelemetryUIEvents();
        loadTelemetryData('live');
    }
}

/* ==========================================================================
   Telemetry Dataset CSV Export Handler & Dynamic Filename Synchronization
   ========================================================================== */

function getTelemetryExportFilename() {
    let rawLabel = (window.currentTelemetryLabel || 'Live').trim();
    const cleanLabel = rawLabel.replace(/[^\w\d-_]+/g, '-').replace(/-+/g, '-').replace(/^-+|-+$/g, '');
    return `SIIM-Telemetry-${cleanLabel || 'Live'}.csv`;
}

window.exportActiveTelemetryCsv = function() {
    const dataset = window.currentTelemetryDataset;
    if (!dataset || !Array.isArray(dataset) || dataset.length === 0) return false;

    const headers = [
        'timestamp',
        'facility_name',
        'system_type',
        'grease_thickness_mm',
        'duct_temp_c',
        'airflow_velocity',
        'ph_level',
        'flow_rate_lpm',
        'water_temp_c',
        'pipe_capacity_pct',
        'risk_index',
        'status'
    ];

    const sysType = typeof detectSystemType === 'function' ? detectSystemType() : 'ventilation';
    const siteTitleEl = document.getElementById('siteTitle') || document.getElementById('waterSiteTitle');
    const defaultFacility = siteTitleEl ? siteTitleEl.textContent.trim() : 'SIIM Monitored Facility';

    const csvRows = [headers.join(',')];

    dataset.forEach(row => {
        const timestamp = row.created_at || row.timestamp || new Date().toISOString();
        const facility_name = row.facility_name || row.site_name || row.brand || row.facility || defaultFacility;
        const system_type = row.system_type || sysType;

        const grease_thickness_mm = row.grease_thickness_mm !== undefined ? row.grease_thickness_mm
            : (row.grease_mm !== undefined ? row.grease_mm
            : (row.grease !== undefined ? (Number(row.grease) * 0.021).toFixed(2) : '--'));

        const duct_temp_c = row.duct_temp_c !== undefined ? row.duct_temp_c
            : (row.temperature !== undefined ? row.temperature
            : (row.temp !== undefined ? row.temp : '--'));

        const airflow_velocity = row.airflow_velocity !== undefined ? row.airflow_velocity
            : (row.airflow_speed !== undefined ? row.airflow_speed
            : (row.airflow !== undefined ? row.airflow
            : (row.speed !== undefined ? row.speed : '--')));

        const ph_level = row.ph_level !== undefined ? row.ph_level
            : (row.ph !== undefined ? row.ph : '--');

        const flow_rate_lpm = row.flow_rate_lpm !== undefined ? row.flow_rate_lpm
            : (row.flow_rate !== undefined ? row.flow_rate
            : (row.flow !== undefined ? row.flow : '--'));

        const water_temp_c = row.water_temp_c !== undefined ? row.water_temp_c
            : (row.fluid_temp !== undefined ? row.fluid_temp
            : (row.water_temp !== undefined ? row.water_temp : '--'));

        const pipe_capacity_pct = row.pipe_capacity_pct !== undefined ? row.pipe_capacity_pct
            : (row.capacity !== undefined ? row.capacity
            : (row.pipe_capacity !== undefined ? row.pipe_capacity : '--'));

        const risk_index = row.risk_index !== undefined ? row.risk_index
            : (row.fire_risk !== undefined ? row.fire_risk
            : (row.impedance_risk !== undefined ? row.impedance_risk
            : (row.risk !== undefined ? row.risk : '--')));

        const status = row.status !== undefined ? row.status
            : (grease_thickness_mm !== '--' && Number(grease_thickness_mm) >= 1.0 ? 'Action Due'
            : (grease_thickness_mm !== '--' && Number(grease_thickness_mm) >= 0.5 ? 'Monitor' : 'Compliant'));

        const rowValues = [
            timestamp,
            facility_name,
            system_type,
            grease_thickness_mm,
            duct_temp_c,
            airflow_velocity,
            ph_level,
            flow_rate_lpm,
            water_temp_c,
            pipe_capacity_pct,
            risk_index,
            status
        ].map(val => {
            const strVal = String(val ?? '');
            if (strVal.includes(',') || strVal.includes('"') || strVal.includes('\n')) {
                return `"${strVal.replace(/"/g, '""')}"`;
            }
            return strVal;
        });

        csvRows.push(rowValues.join(','));
    });

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const filename = getTelemetryExportFilename();
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (typeof window.showToast === 'function') {
        window.showToast(`📄 Exported ${filename} (${dataset.length} records)`);
    }
    return true;
};

// Global click capture to sync Export / Download CSV buttons with active dataset
document.addEventListener('click', (e) => {
    const exportBtn = e.target.closest('#downloadCsvBtn, #downloadWaterCsvBtn, .btn-export-telemetry-csv, #exportFleetAuditBtn, [data-action="export-telemetry-csv"]');
    if (exportBtn) {
        if (window.currentTelemetryDataset && Array.isArray(window.currentTelemetryDataset) && window.currentTelemetryDataset.length > 0) {
            e.preventDefault();
            e.stopImmediatePropagation();
            window.exportActiveTelemetryCsv();
        }
        // If window.currentTelemetryDataset is empty, allows event to proceed to existing simulation fallback
    }
}, true);

/* ==========================================================================
   Supabase public.companies Management: Add New Site, DB site_code & Client Email
   ========================================================================== */

window.siimCompaniesCache = [];

const SIIM_FALLBACK_UK_SUB_REGIONS = {
    'Yorkshire and the Humber': ['West Yorkshire', 'South Yorkshire', 'North Yorkshire', 'East Riding of Yorkshire', 'North Lincolnshire', 'North East Lincolnshire'],
    'North East': ['Tyne and Wear', 'County Durham', 'Northumberland', 'Tees Valley'],
    'North West': ['Greater Manchester', 'Merseyside', 'Lancashire', 'Cheshire', 'Cumbria'],
    'East Midlands': ['Derbyshire', 'Nottinghamshire', 'Leicestershire', 'Lincolnshire', 'Northamptonshire', 'Rutland'],
    'West Midlands': ['West Midlands (Metro)', 'Staffordshire', 'Warwickshire', 'Worcestershire', 'Shropshire', 'Herefordshire']
};

function escapeHtmlSafe(val) {
    return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function slugifySiteId(name, postcode) {
    const raw = `${name || ''}-${postcode || ''}`
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-+/g, '-');
    return raw || `site-${Date.now()}`;
}

function getSiteMonitoringTypesMap() {
    try {
        return JSON.parse(localStorage.getItem('siim_site_monitoring_types') || '{}');
    } catch (e) {
        return {};
    }
}

function saveSiteMonitoringType(siteId, monitoringType) {
    if (!siteId || !monitoringType) return;
    try {
        const map = getSiteMonitoringTypesMap();
        map[siteId] = monitoringType;
        localStorage.setItem('siim_site_monitoring_types', JSON.stringify(map));
    } catch (e) {}
}

function buildSiteCodeMailtoHref(company) {
    const email = (company && company.client_email ? String(company.client_email) : '').trim();
    const siteName = (company && company.name ? String(company.name) : 'Your SIIM Facility').trim();
    const siteCode = (company && company.site_code ? String(company.site_code) : '').trim();
    const locationParts = [company?.sub_region, company?.region, company?.postcode].filter(Boolean).join(', ');

    const subject = `Your SIIM Monitoring Portal Site Code — ${siteName}`;
    const bodyLines = [
        `Hello,`,
        ``,
        `Your facility "${siteName}"${locationParts ? ` (${locationParts})` : ''} has been registered on the SIIM Telemetry Platform.`,
        ``,
        `Site Code: ${siteCode}`,
        ``,
        `Please use this Site Code when creating your account on the SIIM portal so your account is securely linked to your facility.`,
        ``,
        `Best regards,`,
        `SIIM Telemetry Operations — Hey Service Group`
    ];
    return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
}

async function validateSitePostcodeFallback(rawPostcode, selectedRegion) {
    if (typeof window.validateUkPostcode === 'function') {
        return window.validateUkPostcode(rawPostcode, selectedRegion);
    }
    const trimmed = String(rawPostcode || '').trim().toUpperCase();
    const stripped = trimmed.replace(/\s+/g, '');
    if (!stripped) {
        return { valid: false, postcode: '', error: 'Postcode not found — please check and try again.' };
    }
    try {
        const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(stripped)}`);
        if (!res.ok) return { valid: false, postcode: trimmed, error: 'Postcode not found — please check and try again.' };
        const payload = await res.json();
        if (!payload || payload.status !== 200 || !payload.result) {
            return { valid: false, postcode: trimmed, error: 'Postcode not found — please check and try again.' };
        }
        const r = payload.result;
        const normalizedPostcode = (r.postcode || trimmed).toUpperCase();
        const returnedRegion = String(r.region || r.country || '').trim();
        const area = String(r.admin_district || r.parish || r.admin_ward || r.admin_county || '').trim();
        const normSel = String(selectedRegion || '').trim().toLowerCase();
        const normRet = returnedRegion.toLowerCase();
        const regionMismatch = !!(normSel && normRet && normSel !== normRet);
        return {
            valid: true,
            postcode: normalizedPostcode,
            area,
            region: returnedRegion,
            regionMismatch,
            warning: regionMismatch ? `This postcode appears to be in ${returnedRegion} — please double-check your selection.` : ''
        };
    } catch (err) {
        return { valid: false, postcode: trimmed, error: 'Postcode not found — please check and try again.' };
    }
}

window.injectAddSiteModalHTML = function() {
    if (document.getElementById('siimAddSiteModal')) return;

    const modalDiv = document.createElement('div');
    modalDiv.id = 'siimAddSiteModal';
    modalDiv.className = 'modal-overlay';
    modalDiv.style.cssText = 'display: none; position: fixed; inset: 0; width: 100vw; height: 100vh; background: rgba(0, 17, 31, 0.86); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); z-index: 10000; align-items: center; justify-content: center; padding: 1.25rem; box-sizing: border-box;';

    modalDiv.innerHTML = `
        <div class="modal-content glass-modal" style="background: #0b1622; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 16px; width: 100%; max-width: 660px; max-height: 92vh; overflow-y: auto; padding: 2rem; box-shadow: 0 24px 60px rgba(0,0,0,0.75); position: relative; color: #f8fafc; box-sizing: border-box;">
            <button type="button" id="closeAddSiteModalBtn" class="modal-close-btn" aria-label="Close modal" style="position: absolute; top: 1.15rem; right: 1.25rem; background: none; border: none; color: #94a3b8; font-size: 1.75rem; cursor: pointer; line-height: 1;">&times;</button>

            <div style="margin-bottom: 1.5rem;">
                <span style="color: #FF5A00; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; display: block; margin-bottom: 0.3rem;">SUPABASE SITE PROVISIONING</span>
                <h2 style="font-size: 1.45rem; font-weight: 800; color: #ffffff; margin: 0 0 0.35rem 0;">Add New Monitored Site</h2>
                <p style="font-size: 0.88rem; color: #94a3b8; margin: 0;">Register a client facility in Supabase. A secure Site Code is generated automatically by the database.</p>
            </div>

            <div id="addSiteErrorBanner" class="protocol-banner banner-danger" style="display: none; padding: 0.8rem 1rem; font-size: 0.88rem; margin-bottom: 1.25rem; border-radius: 8px;"></div>

            <form id="siimAddSiteForm">
                <div style="margin-bottom: 1.15rem;">
                    <label for="addSiteName" style="display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #cbd5e1; margin-bottom: 0.45rem;">Company / Site Name *</label>
                    <input type="text" id="addSiteName" required placeholder="e.g., KFC — Trinity Walk" style="width: 100%; height: 48px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(148, 163, 184, 0.35); background: #0f172a; color: #f8fafc; font-size: 0.95rem; box-sizing: border-box;">
                </div>

                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1rem; align-items: start; margin-bottom: 1.15rem;">
                    <div>
                        <label for="addSiteRegion" style="display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #cbd5e1; margin-bottom: 0.45rem;">Region *</label>
                        <select id="addSiteRegion" required style="width: 100%; height: 48px; padding: 0 12px; border-radius: 10px; border: 1px solid rgba(148, 163, 184, 0.38); background: #0f172a; color: #f8fafc; font-size: 0.92rem; color-scheme: dark; cursor: pointer; box-sizing: border-box;">
                            <option value="" disabled selected>Select UK Region</option>
                            <optgroup label="England" style="background: #1e293b; color: #ff7a33;">
                                <option value="Yorkshire and the Humber" style="background: #0f172a; color: #f8fafc;">Yorkshire and the Humber</option>
                                <option value="North East" style="background: #0f172a; color: #f8fafc;">North East</option>
                                <option value="North West" style="background: #0f172a; color: #f8fafc;">North West</option>
                                <option value="East Midlands" style="background: #0f172a; color: #f8fafc;">East Midlands</option>
                                <option value="West Midlands" style="background: #0f172a; color: #f8fafc;">West Midlands</option>
                                <option value="East of England" style="background: #0f172a; color: #f8fafc;">East of England</option>
                                <option value="London" style="background: #0f172a; color: #f8fafc;">London</option>
                                <option value="South East" style="background: #0f172a; color: #f8fafc;">South East</option>
                                <option value="South West" style="background: #0f172a; color: #f8fafc;">South West</option>
                            </optgroup>
                            <optgroup label="Scotland" style="background: #1e293b; color: #ff7a33;">
                                <option value="Scotland" style="background: #0f172a; color: #f8fafc;">Scotland</option>
                            </optgroup>
                            <optgroup label="Wales" style="background: #1e293b; color: #ff7a33;">
                                <option value="Wales" style="background: #0f172a; color: #f8fafc;">Wales</option>
                            </optgroup>
                            <optgroup label="Northern Ireland" style="background: #1e293b; color: #ff7a33;">
                                <option value="Northern Ireland" style="background: #0f172a; color: #f8fafc;">Northern Ireland</option>
                            </optgroup>
                        </select>
                    </div>
                    <div>
                        <label for="addSitePostcode" style="display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #cbd5e1; margin-bottom: 0.45rem;">Site Postcode *</label>
                        <input type="text" id="addSitePostcode" required placeholder="e.g., WF1 1QS" style="width: 100%; height: 48px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(148, 163, 184, 0.35); background: #0f172a; color: #f8fafc; font-size: 0.95rem; text-transform: uppercase; box-sizing: border-box;">
                        <small id="addSitePostcodeStatus" style="display: block; margin-top: 0.38rem; font-size: 0.78rem; line-height: 1.4; min-height: 1.1rem;"></small>
                    </div>
                </div>

                <div id="addSiteSubRegionContainer" style="display: none; margin-bottom: 1.15rem;">
                    <label for="addSiteSubRegion" style="display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #cbd5e1; margin-bottom: 0.45rem;">Sub-Region / Area</label>
                    <select id="addSiteSubRegion" style="width: 100%; height: 48px; padding: 0 12px; border-radius: 10px; border: 1px solid rgba(148, 163, 184, 0.38); background: #0f172a; color: #f8fafc; font-size: 0.92rem; color-scheme: dark; cursor: pointer; box-sizing: border-box;">
                        <option value="" disabled selected>Select Sub-Region / Area</option>
                    </select>
                </div>

                <div style="margin-bottom: 1.15rem;">
                    <label style="display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #cbd5e1; margin-bottom: 0.5rem;">Monitoring Type</label>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.65rem;">
                        <label style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 0.95rem; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.3); background: rgba(15, 23, 42, 0.85); color: #f8fafc; font-size: 0.88rem; font-weight: 600; cursor: pointer;">
                            <input type="radio" name="addSiteMonitoringType" value="Both" checked style="accent-color: #FF5A00;">
                            Both (Grease &amp; Water)
                        </label>
                        <label style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 0.95rem; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.3); background: rgba(15, 23, 42, 0.85); color: #f8fafc; font-size: 0.88rem; font-weight: 600; cursor: pointer;">
                            <input type="radio" name="addSiteMonitoringType" value="Grease" style="accent-color: #FF5A00;">
                            Grease Only
                        </label>
                        <label style="display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.55rem 0.95rem; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.3); background: rgba(15, 23, 42, 0.85); color: #f8fafc; font-size: 0.88rem; font-weight: 600; cursor: pointer;">
                            <input type="radio" name="addSiteMonitoringType" value="Water" style="accent-color: #06b6d4;">
                            Water Only
                        </label>
                    </div>
                </div>

                <div style="margin-bottom: 1.5rem;">
                    <label for="addSiteClientEmail" style="display: block; font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #cbd5e1; margin-bottom: 0.45rem;">Client Work Email <span style="color: #64748b; font-weight: 500; text-transform: none;">(Optional)</span></label>
                    <input type="email" id="addSiteClientEmail" placeholder="e.g., manager@brand.com" style="width: 100%; height: 48px; padding: 0 14px; border-radius: 10px; border: 1px solid rgba(148, 163, 184, 0.35); background: #0f172a; color: #f8fafc; font-size: 0.95rem; box-sizing: border-box;">
                    <small style="display: block; margin-top: 0.35rem; color: #94a3b8; font-size: 0.78rem;">Optional on initial setup if the site manager isn't available — can be added later from the site card.</small>
                </div>

                <div style="display: flex; justify-content: flex-end; gap: 0.75rem; border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 1.25rem;">
                    <button type="button" id="cancelAddSiteBtn" class="btn btn-outline" style="padding: 0.65rem 1.25rem; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.2); background: transparent; color: #cbd5e1; font-weight: 600; cursor: pointer;">Cancel</button>
                    <button type="submit" id="submitAddSiteBtn" class="btn btn-primary" style="padding: 0.65rem 1.5rem; border-radius: 8px; border: none; background: linear-gradient(135deg, #FF5A00, #ff7733); color: #ffffff; font-weight: 700; cursor: pointer;">Create Site &amp; Generate Code &rarr;</button>
                </div>
            </form>
        </div>
    `;

    document.body.appendChild(modalDiv);

    // Backdrop & Close handlers
    modalDiv.addEventListener('click', (e) => {
        if (e.target === modalDiv) window.closeAddSiteModal();
    });
    const closeBtn = document.getElementById('closeAddSiteModalBtn');
    const cancelBtn = document.getElementById('cancelAddSiteBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => window.closeAddSiteModal());
    if (cancelBtn) cancelBtn.addEventListener('click', () => window.closeAddSiteModal());

    const regionSel = document.getElementById('addSiteRegion');
    const subRegionWrap = document.getElementById('addSiteSubRegionContainer');
    const subRegionSel = document.getElementById('addSiteSubRegion');
    const postcodeInp = document.getElementById('addSitePostcode');
    const postcodeStat = document.getElementById('addSitePostcodeStatus');
    const formEl = document.getElementById('siimAddSiteForm');
    const errBanner = document.getElementById('addSiteErrorBanner');

    let lastAddSitePostcodeResult = null;

    function renderAddSitePostcodeStatus(result) {
        if (!postcodeStat) return;
        if (!result) {
            postcodeStat.innerHTML = '';
            return;
        }
        if (!result.valid) {
            postcodeStat.innerHTML = `<span style="color: #ef4444; font-weight: 600;">${escapeHtmlSafe(result.error || 'Postcode not found — please check and try again.')}</span>`;
            return;
        }
        const verifiedLabel = result.area ? `${result.area}, ${result.region}` : result.region;
        let html = `<span style="color: #22c55e; font-weight: 600;">✓ Verified: ${escapeHtmlSafe(verifiedLabel)}</span>`;
        if (result.regionMismatch && result.warning) {
            html += `<span style="display: block; color: #f59e0b; font-weight: 600; margin-top: 0.2rem;">⚠ ${escapeHtmlSafe(result.warning)}</span>`;
        }
        postcodeStat.innerHTML = html;
    }

    async function runAddSitePostcodeCheck() {
        if (!postcodeInp) return null;
        const raw = postcodeInp.value.trim().toUpperCase();
        postcodeInp.value = raw;
        if (!raw) {
            lastAddSitePostcodeResult = null;
            renderAddSitePostcodeStatus(null);
            return null;
        }
        if (postcodeStat) postcodeStat.innerHTML = '<span style="color: #94a3b8;">Checking UK postcode...</span>';
        const res = await validateSitePostcodeFallback(raw, regionSel ? regionSel.value : '');
        if (res.valid && res.postcode) {
            postcodeInp.value = res.postcode;
        }
        lastAddSitePostcodeResult = res;
        renderAddSitePostcodeStatus(res);
        return res;
    }

    if (regionSel && subRegionWrap && subRegionSel) {
        regionSel.addEventListener('change', () => {
            const subMap = window.UK_SUB_REGIONS || SIIM_FALLBACK_UK_SUB_REGIONS;
            const areas = subMap[regionSel.value];
            if (areas && areas.length > 0) {
                subRegionSel.innerHTML = '<option value="" disabled selected>Select Sub-Region / Area</option>' +
                    areas.map(a => `<option value="${escapeHtmlSafe(a)}" style="background: #0f172a; color: #f8fafc;">${escapeHtmlSafe(a)}</option>`).join('');
                subRegionSel.required = true;
                subRegionWrap.style.display = 'block';
            } else {
                subRegionSel.innerHTML = '<option value="" disabled selected>Select Sub-Region / Area</option>';
                subRegionSel.value = '';
                subRegionSel.required = false;
                subRegionWrap.style.display = 'none';
            }
            if (lastAddSitePostcodeResult && lastAddSitePostcodeResult.valid) {
                const normSel = String(regionSel.value || '').trim().toLowerCase();
                const normRet = String(lastAddSitePostcodeResult.region || '').trim().toLowerCase();
                lastAddSitePostcodeResult.regionMismatch = !!(normSel && normRet && normSel !== normRet);
                lastAddSitePostcodeResult.warning = lastAddSitePostcodeResult.regionMismatch
                    ? `This postcode appears to be in ${lastAddSitePostcodeResult.region} — please double-check your selection.`
                    : '';
                renderAddSitePostcodeStatus(lastAddSitePostcodeResult);
            }
        });
    }

    if (postcodeInp) {
        postcodeInp.addEventListener('input', () => {
            const s = postcodeInp.selectionStart;
            const e = postcodeInp.selectionEnd;
            postcodeInp.value = postcodeInp.value.toUpperCase();
            if (typeof s === 'number' && typeof e === 'number') {
                try { postcodeInp.setSelectionRange(s, e); } catch (err) {}
            }
            lastAddSitePostcodeResult = null;
        });
        postcodeInp.addEventListener('blur', () => {
            runAddSitePostcodeCheck();
        });
    }

    if (formEl) {
        formEl.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (errBanner) errBanner.style.display = 'none';

            const submitBtn = document.getElementById('submitAddSiteBtn');
            const nameVal = (document.getElementById('addSiteName')?.value || '').trim();
            const regionVal = (regionSel?.value || '').trim();
            const subRegionVal = (subRegionWrap && subRegionWrap.style.display !== 'none' && subRegionSel)
                ? ((subRegionSel.value || '').trim() || null)
                : null;
            const rawPostcode = (postcodeInp?.value || '').trim().toUpperCase();
            const clientEmailVal = (document.getElementById('addSiteClientEmail')?.value || '').trim() || null;
            const monitoringRadio = formEl.querySelector('input[name="addSiteMonitoringType"]:checked');
            const monitoringType = monitoringRadio ? monitoringRadio.value : 'Both';

            if (!nameVal || !regionVal || !rawPostcode) {
                if (errBanner) {
                    errBanner.textContent = 'Please fill in Company / Site Name, Region, and Site Postcode.';
                    errBanner.style.display = 'block';
                }
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Validating Postcode...';
            }

            try {
                let pcCheck = lastAddSitePostcodeResult;
                if (!pcCheck || !pcCheck.valid || pcCheck.postcode.replace(/\s+/g, '') !== rawPostcode.replace(/\s+/g, '')) {
                    pcCheck = await runAddSitePostcodeCheck();
                }

                if (!pcCheck || !pcCheck.valid) {
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Create Site & Generate Code →';
                    }
                    if (postcodeInp) postcodeInp.focus();
                    return;
                }

                if (!window.supabaseClient) {
                    throw new Error('Supabase client is not initialized. Please refresh the page.');
                }

                const normalizedPostcode = pcCheck.postcode || rawPostcode;
                let siteIdSlug = slugifySiteId(nameVal, normalizedPostcode);

                if (submitBtn) submitBtn.textContent = 'Saving to Supabase...';

                // Do NOT generate site_code in JS — Supabase BEFORE INSERT trigger (trg_generate_site_code) creates it
                const insertPayload = {
                    id: siteIdSlug,
                    name: nameVal,
                    region: regionVal,
                    sub_region: subRegionVal,
                    postcode: normalizedPostcode,
                    client_email: clientEmailVal
                };

                let { data: insertedRow, error: insertErr } = await window.supabaseClient
                    .from('companies')
                    .insert(insertPayload)
                    .select()
                    .single();

                // Retry with unique 4-char suffix if slug ID already exists
                if (insertErr && insertErr.code === '23505') {
                    const randSuffix = Math.random().toString(36).substring(2, 6);
                    insertPayload.id = `${siteIdSlug}-${randSuffix}`;
                    const retryRes = await window.supabaseClient
                        .from('companies')
                        .insert(insertPayload)
                        .select()
                        .single();
                    insertedRow = retryRes.data;
                    insertErr = retryRes.error;
                }

                if (insertErr || !insertedRow) {
                    throw new Error(insertErr?.message || 'Failed to save new site to Supabase companies table.');
                }

                saveSiteMonitoringType(insertedRow.id, monitoringType);

                // Reset form & close Add Site modal
                formEl.reset();
                lastAddSitePostcodeResult = null;
                renderAddSitePostcodeStatus(null);
                if (subRegionWrap) subRegionWrap.style.display = 'none';
                if (subRegionSel) {
                    subRegionSel.innerHTML = '<option value="" disabled selected>Select Sub-Region / Area</option>';
                    subRegionSel.required = false;
                }
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Create Site & Generate Code →';
                }

                window.closeAddSiteModal();

                // Refresh live companies grid if on systems page
                if (typeof window.loadSupabaseCompanies === 'function') {
                    window.loadSupabaseCompanies();
                }

                // Open confirmation popup showing the DB-generated site_code
                window.openSiteCodePopup(insertedRow, { isNewlyCreated: true, monitoringType });

            } catch (err) {
                console.error('SIIM Add New Site error:', err);
                if (errBanner) {
                    errBanner.textContent = err.message || 'Unable to create site. Please verify your permissions and try again.';
                    errBanner.style.display = 'block';
                }
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Create Site & Generate Code →';
                }
            }
        });
    }
};

window.openAddSiteModal = function() {
    const rawRole = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
    const role = normalizeUserRole(rawRole);
    if (role !== 'admin' && role !== 'engineer') return;

    window.injectAddSiteModalHTML();
    const modal = document.getElementById('siimAddSiteModal');
    if (modal) {
        const errBanner = document.getElementById('addSiteErrorBanner');
        if (errBanner) errBanner.style.display = 'none';
        modal.style.display = 'flex';
        modal.classList.add('active');
    }
};

window.closeAddSiteModal = function() {
    const modal = document.getElementById('siimAddSiteModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
    }
};

window.closeSiteCodeModal = function() {
    const modal = document.getElementById('siimSiteCodeModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('active');
    }
};

window.openSiteCodePopup = function(companyOrId, opts = {}) {
    let company = companyOrId;
    if (typeof companyOrId === 'string') {
        company = (window.siimCompaniesCache || []).find(c => String(c.id) === String(companyOrId));
    }
    if (!company) return;

    let modal = document.getElementById('siimSiteCodeModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'siimSiteCodeModal';
        modal.className = 'modal-overlay';
        modal.style.cssText = 'display: none; position: fixed; inset: 0; width: 100vw; height: 100vh; background: rgba(0, 17, 31, 0.86); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); z-index: 10001; align-items: center; justify-content: center; padding: 1.25rem; box-sizing: border-box;';
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) window.closeSiteCodeModal();
        });
    }

    const siteName = company.name || company.id || 'Registered Facility';
    const siteCode = company.site_code || 'Pending';
    const clientEmail = (company.client_email || '').trim();
    const locationStr = [company.sub_region, company.region, company.postcode].filter(Boolean).join(' • ');
    const isNew = !!opts.isNewlyCreated;

    const emailSectionHtml = clientEmail
        ? `
            <div style="background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(148, 163, 184, 0.2); border-radius: 10px; padding: 1rem; margin-bottom: 1.25rem;">
                <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; margin-bottom: 0.35rem;">Assigned Client Email</div>
                <div style="font-size: 0.95rem; font-weight: 600; color: #e2e8f0; margin-bottom: 0.85rem; word-break: break-all;">📧 ${escapeHtmlSafe(clientEmail)}</div>
                <a href="${buildSiteCodeMailtoHref(company)}" class="btn btn-primary" style="display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; width: 100%; padding: 0.7rem 1rem; border-radius: 8px; background: linear-gradient(135deg, #06b6d4, #0284c7); color: #ffffff; font-weight: 700; font-size: 0.9rem; text-decoration: none; box-sizing: border-box;">
                    ✉️ ${isNew ? 'Send via Email' : 'Send / Resend via Email'}
                </a>
            </div>
        `
        : `
            <div style="background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.3); border-radius: 10px; padding: 1rem; margin-bottom: 1.25rem;">
                <div style="font-size: 0.82rem; font-weight: 700; color: #fbbf24; margin-bottom: 0.55rem;">No Client Email Saved Yet</div>
                <form id="inlineAddClientEmailForm" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    <input type="email" id="inlineClientEmailInput" required placeholder="Enter client manager email..." style="flex: 1; min-width: 190px; height: 42px; padding: 0 12px; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.35); background: #0f172a; color: #f8fafc; font-size: 0.88rem; box-sizing: border-box;">
                    <button type="submit" id="saveInlineClientEmailBtn" style="height: 42px; padding: 0 1rem; border-radius: 8px; border: none; background: #FF5A00; color: #ffffff; font-weight: 700; font-size: 0.86rem; cursor: pointer;">Save Email</button>
                </form>
                <small id="inlineEmailFeedback" style="display: block; margin-top: 0.4rem; font-size: 0.78rem;"></small>
            </div>
        `;

    modal.innerHTML = `
        <div class="modal-content glass-modal" style="background: #0b1622; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 16px; width: 100%; max-width: 500px; padding: 2rem; box-shadow: 0 24px 60px rgba(0,0,0,0.8); position: relative; color: #f8fafc; box-sizing: border-box;">
            <button type="button" id="closeSiteCodeModalBtn" class="modal-close-btn" aria-label="Close modal" style="position: absolute; top: 1rem; right: 1.15rem; background: none; border: none; color: #94a3b8; font-size: 1.75rem; cursor: pointer; line-height: 1;">&times;</button>

            <span style="display: inline-block; padding: 0.3rem 0.7rem; border-radius: 20px; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; margin-bottom: 0.75rem; ${isNew ? 'background: rgba(34,197,94,0.16); color: #4ade80; border: 1px solid rgba(34,197,94,0.35);' : 'background: rgba(255,90,0,0.16); color: #ff7a33; border: 1px solid rgba(255,90,0,0.35);'}">
                ${isNew ? '✓ Site Created in Supabase' : 'Facility Access Code'}
            </span>

            <h2 style="font-size: 1.35rem; font-weight: 800; color: #ffffff; margin: 0 0 0.25rem 0;">${escapeHtmlSafe(siteName)}</h2>
            ${locationStr ? `<p style="font-size: 0.84rem; color: #94a3b8; margin: 0 0 1.25rem 0;">📍 ${escapeHtmlSafe(locationStr)}</p>` : '<div style="margin-bottom: 1.25rem;"></div>'}

            <div style="background: #0f172a; border: 1px solid rgba(0, 229, 255, 0.35); border-radius: 12px; padding: 1.15rem; text-align: center; margin-bottom: 1rem;">
                <div style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8; margin-bottom: 0.45rem;">Database-Generated Site Code</div>
                <div style="display: flex; align-items: center; justify-content: center; gap: 0.75rem; flex-wrap: wrap;">
                    <code id="siteCodeValueDisplay" style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 1.45rem; font-weight: 800; letter-spacing: 2px; color: #38bdf8;">${escapeHtmlSafe(siteCode)}</code>
                    <button type="button" id="copySiteCodeBtn" style="padding: 0.45rem 0.85rem; border-radius: 8px; border: 1px solid rgba(56, 189, 248, 0.5); background: rgba(56, 189, 248, 0.12); color: #38bdf8; font-weight: 700; font-size: 0.82rem; cursor: pointer;">Copy Code</button>
                </div>
            </div>

            <p style="font-size: 0.83rem; color: #94a3b8; line-height: 1.5; margin: 0 0 1.25rem 0;">
                Clients will use this <strong>Site Code</strong> when creating their SIIM account so their login links securely to this facility.
            </p>

            ${emailSectionHtml}

            <div style="display: flex; justify-content: flex-end;">
                <button type="button" id="doneSiteCodeBtn" style="padding: 0.6rem 1.35rem; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.2); background: transparent; color: #e2e8f0; font-weight: 600; cursor: pointer;">Done</button>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
    modal.classList.add('active');

    const closeBtn = document.getElementById('closeSiteCodeModalBtn');
    const doneBtn = document.getElementById('doneSiteCodeBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => window.closeSiteCodeModal());
    if (doneBtn) doneBtn.addEventListener('click', () => window.closeSiteCodeModal());

    const copyBtn = document.getElementById('copySiteCodeBtn');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(siteCode).catch(() => {});
            }
            copyBtn.textContent = '✓ Copied!';
            copyBtn.style.color = '#4ade80';
            copyBtn.style.borderColor = 'rgba(74, 222, 128, 0.55)';
            setTimeout(() => {
                copyBtn.textContent = 'Copy Code';
                copyBtn.style.color = '#38bdf8';
                copyBtn.style.borderColor = 'rgba(56, 189, 248, 0.5)';
            }, 2000);
        });
    }

    const inlineForm = document.getElementById('inlineAddClientEmailForm');
    if (inlineForm) {
        inlineForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const emailInp = document.getElementById('inlineClientEmailInput');
            const saveBtn = document.getElementById('saveInlineClientEmailBtn');
            const feedback = document.getElementById('inlineEmailFeedback');
            const newEmail = (emailInp?.value || '').trim();
            if (!newEmail) return;

            if (saveBtn) {
                saveBtn.disabled = true;
                saveBtn.textContent = 'Saving...';
            }
            if (feedback) feedback.innerHTML = '';

            try {
                if (!window.supabaseClient) throw new Error('Supabase client not initialized.');
                const { data: updated, error: updateErr } = await window.supabaseClient
                    .from('companies')
                    .update({ client_email: newEmail })
                    .eq('id', company.id)
                    .select()
                    .single();

                if (updateErr) throw updateErr;

                const refreshedCompany = updated || { ...company, client_email: newEmail };
                const idx = (window.siimCompaniesCache || []).findIndex(c => String(c.id) === String(company.id));
                if (idx >= 0) window.siimCompaniesCache[idx] = refreshedCompany;

                if (typeof window.showToast === 'function') {
                    window.showToast(`✓ Saved client email for ${siteName}`);
                }
                if (typeof window.loadSupabaseCompanies === 'function') {
                    window.loadSupabaseCompanies();
                }
                window.openSiteCodePopup(refreshedCompany, { isNewlyCreated: false });
            } catch (err) {
                console.error('SIIM update client_email error:', err);
                if (feedback) {
                    feedback.innerHTML = `<span style="color: #ef4444;">${escapeHtmlSafe(err.message || 'Failed to save client email.')}</span>`;
                }
                if (saveBtn) {
                    saveBtn.disabled = false;
                    saveBtn.textContent = 'Save Email';
                }
            }
        });
    }
};

window.loadSupabaseCompanies = async function() {
    const section = document.getElementById('registeredCompaniesSection');
    const grid = document.getElementById('registeredCompaniesGrid');
    const countEl = document.getElementById('registeredCompaniesCount');
    if (!section || !grid) return;

    const rawRole = localStorage.getItem('siim_user_role') || localStorage.getItem('heyServiceRole') || '';
    const role = normalizeUserRole(rawRole);

    // Strictly Admin & Engineer only
    if (role !== 'admin' && role !== 'engineer') {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';

    const addBtn = document.getElementById('systemsAddNewSiteBtn');
    if (addBtn && !addBtn.dataset.boundAddSite) {
        addBtn.dataset.boundAddSite = '1';
        addBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.openAddSiteModal();
        });
    }

    if (!window.supabaseClient) {
        grid.innerHTML = '<div style="grid-column: 1 / -1; color: #94a3b8; padding: 1.5rem; background: rgba(15,23,42,0.7); border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);">Connecting to Supabase registry...</div>';
        return;
    }

    try {
        let res = await window.supabaseClient
            .from('companies')
            .select('*')
            .order('created_at', { ascending: false });

        if (res.error) {
            res = await window.supabaseClient.from('companies').select('*');
        }

        if (res.error) throw res.error;

        const companies = Array.isArray(res.data) ? res.data : [];
        window.siimCompaniesCache = companies;
        if (countEl) countEl.textContent = companies.length;

        if (companies.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem 1.5rem; background: rgba(15, 23, 42, 0.75); border: 1px dashed rgba(148, 163, 184, 0.3); border-radius: 14px; color: #94a3b8;">
                    <p style="margin: 0 0 0.75rem 0; font-size: 0.98rem; color: #e2e8f0; font-weight: 600;">No registered client sites in Supabase yet.</p>
                    <p style="margin: 0; font-size: 0.85rem;">Click <strong>+ Add New Site</strong> above to register your first monitored facility and generate its Site Code.</p>
                </div>
            `;
            return;
        }

        const monMap = getSiteMonitoringTypesMap();

        grid.innerHTML = companies.map(company => {
            const name = company.name || company.id;
            const locParts = [company.sub_region, company.region, company.postcode].filter(Boolean);
            const locStr = locParts.length > 0 ? locParts.join(' • ') : 'UK Monitored Facility';
            const hasEmail = !!(company.client_email && String(company.client_email).trim());
            const monType = monMap[company.id] || 'Grease & Water';

            const emailBadgeHtml = hasEmail
                ? `<span style="display: inline-flex; align-items: center; gap: 0.3rem; font-size: 0.76rem; color: #94a3b8; word-break: break-all;">📧 ${escapeHtmlSafe(company.client_email)}</span>`
                : `<span style="display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.22rem 0.6rem; border-radius: 999px; font-size: 0.72rem; font-weight: 700; background: rgba(245, 158, 11, 0.14); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.35);">No Client Email</span>`;

            return `
                <div class="registered-company-card" style="background: rgba(15, 23, 42, 0.82); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 14px; padding: 1.35rem 1.4rem; display: flex; flex-direction: column; justify-content: space-between; gap: 1rem;">
                    <div>
                        <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.45rem;">
                            <h3 style="font-size: 1.12rem; font-weight: 800; color: #ffffff; margin: 0; line-height: 1.3;">${escapeHtmlSafe(name)}</h3>
                            <span style="flex-shrink: 0; padding: 0.22rem 0.55rem; border-radius: 6px; font-size: 0.7rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; background: rgba(6, 182, 212, 0.14); color: #38bdf8; border: 1px solid rgba(6, 182, 212, 0.3);">${escapeHtmlSafe(monType)}</span>
                        </div>
                        <p style="font-size: 0.84rem; color: #94a3b8; margin: 0 0 0.8rem 0;">📍 ${escapeHtmlSafe(locStr)}</p>
                        <div>${emailBadgeHtml}</div>
                    </div>

                    <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 0.9rem;">
                        <span style="font-size: 0.74rem; color: #64748b; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">ID: ${escapeHtmlSafe(company.id)}</span>
                        <button type="button" class="btn-view-site-code" data-company-id="${escapeHtmlSafe(company.id)}" style="padding: 0.48rem 0.9rem; border-radius: 8px; border: 1px solid rgba(255, 90, 0, 0.5); background: rgba(255, 90, 0, 0.14); color: #ff7a33; font-weight: 700; font-size: 0.8rem; cursor: pointer; white-space: nowrap;">
                            View / Copy Code
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        grid.querySelectorAll('.btn-view-site-code').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const cId = btn.getAttribute('data-company-id');
                if (cId) window.openSiteCodePopup(cId);
            });
        });

    } catch (err) {
        console.warn('SIIM loadSupabaseCompanies error:', err);
        grid.innerHTML = `<div style="grid-column: 1 / -1; color: #fca5a5; padding: 1.25rem; background: rgba(127, 29, 29, 0.25); border: 1px solid rgba(239, 68, 68, 0.35); border-radius: 12px; font-size: 0.88rem;">Unable to load registered companies from Supabase: ${escapeHtmlSafe(err.message || 'Check RLS policy on public.companies')}</div>`;
    }
};

// Auto-load registered Supabase companies on systems page for Admin/Engineer
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('registeredCompaniesSection')) {
            window.loadSupabaseCompanies();
        }
    });
} else {
    if (document.getElementById('registeredCompaniesSection')) {
        window.loadSupabaseCompanies();
    }
}



