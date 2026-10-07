/**
 * =============================================================================
 * SMART COMMUNITY INITIATIVES - UNIFIED AUTHENTICATION & ROLE ROUTER MODULE
 * =============================================================================
 *
 * Single source of truth for user authentication state and role-based routing
 * using the localStorage key `smartCommunityUser`.
 *
 * Supported Roles:
 *   1. "admin"    -> { id: "admin-001", name: "Community Admin", email: "admin@example.com", role: "admin" }
 *   2. "resident" -> { id: "resident-001", name: "Resident User", email: "resident@example.com", role: "resident" }
 *
 * IMPORTANT RULES:
 * 1. Store ONLY the current authentication session in `smartCommunityUser`.
 * 2. Do NOT use separate session keys for admin and resident.
 * 3. Navigation (Home, Logo, Hero Image, Explore, Dashboard links) NEVER calls logout().
 * 4. logout() ONLY removes `smartCommunityUser` and NEVER clears community data.
 * =============================================================================
 */

(function (global) {
  'use strict';

  const SESSION_KEY = 'smartCommunityUser';

  /**
   * Resolve relative path based on current directory depth
   * Supports both root pages (/index.html, /admin-dashboard.html, /user-dashboard.html)
   * and subfolder aliases (/admin/dashboard.html, /user/dashboard.html)
   */
  function resolvePath(targetPage) {
    if (typeof window === 'undefined' || !window.location) return targetPage;
    const pathname = window.location.pathname || '';
    const isInSubfolder = pathname.includes('/user/') || pathname.includes('/admin/');
    return isInSubfolder ? `../${targetPage}` : targetPage;
  }

  /**
   * Remove any deprecated legacy keys so `smartCommunityUser` is the sole session store
   */
  function clearLegacyKeys() {
    try {
      localStorage.removeItem('userRole');
      localStorage.removeItem('userName');
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userId');
      localStorage.removeItem('authToken');
      localStorage.removeItem('authTokenRole');
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('loginTimestamp');
    } catch (err) {
      // Ignore storage errors
    }
  }

  /**
   * Save the authenticated user session in `smartCommunityUser`
   * @param {Object} user - { id, name, email, role }
   */
  function setCurrentUser(user) {
    if (!user || typeof user !== 'object') return null;

    const role = String(user.role || '').toLowerCase() === 'admin' ? 'admin' : 'resident';
    const normalizedUser = {
      id: String(user.id || (role === 'admin' ? 'admin-001' : 'resident-001')),
      name: String(user.name || (role === 'admin' ? 'Community Admin' : 'Resident User')).trim(),
      email: String(
        user.email || (role === 'admin' ? 'admin@example.com' : 'resident@example.com')
      )
        .trim()
        .toLowerCase(),
      role: role,
      authenticated: true
    };

    try {
      clearLegacyKeys();
      localStorage.setItem(SESSION_KEY, JSON.stringify(normalizedUser));
    } catch (err) {
      console.error('Failed to persist user session:', err);
    }

    return normalizedUser;
  }

  /**
   * Retrieve the currently logged-in user from `smartCommunityUser`
   * @returns {Object|null} { id, name, email, role } or null
   */
  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      // Reject and clean up any legacy auto-seeded session from earlier builds
      if (
        !parsed ||
        parsed.authenticated !== true ||
        parsed.id === '1' ||
        parsed.id === '2' ||
        (parsed.role !== 'admin' && parsed.role !== 'resident')
      ) {
        localStorage.removeItem(SESSION_KEY);
        clearLegacyKeys();
        return null;
      }

      return {
        id: String(parsed.id || (parsed.role === 'admin' ? 'admin-001' : 'resident-001')),
        name: String(parsed.name || (parsed.role === 'admin' ? 'Community Admin' : 'Resident User')),
        email: String(
          parsed.email || (parsed.role === 'admin' ? 'admin@example.com' : 'resident@example.com')
        ).toLowerCase(),
        role: parsed.role
      };
    } catch (err) {
      console.warn('Error reading current user session:', err);
    }
    return null;
  }

  /**
   * Check whether a user is currently logged in
   * @returns {boolean}
   */
  function isLoggedIn() {
    const user = getCurrentUser();
    return Boolean(user && (user.role === 'resident' || user.role === 'admin'));
  }

  /**
   * Check whether the current user has the 'admin' role
   * @returns {boolean}
   */
  function isAdmin() {
    const user = getCurrentUser();
    return Boolean(user && user.role === 'admin');
  }

  /**
   * Check whether the current user has the 'resident' role
   * @returns {boolean}
   */
  function isResident() {
    const user = getCurrentUser();
    return Boolean(user && user.role === 'resident');
  }

  /**
   * Reusable Dashboard Router:
   * Redirects the user to the appropriate dashboard based on their role.
   * - Not logged in -> login.html
   * - Admin -> admin-dashboard.html (admin/dashboard.html)
   * - Resident -> user-dashboard.html (user/dashboard.html)
   */
  function redirectToDashboard() {
    const user = getCurrentUser();

    if (!user) {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('login.html');
      }
      return 'login.html';
    }

    if (user.role === 'admin') {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('admin-dashboard.html');
      }
      return 'admin-dashboard.html';
    }

    if (user.role === 'resident') {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('user-dashboard.html');
      }
      return 'user-dashboard.html';
    }

    if (typeof window !== 'undefined' && window.location) {
      window.location.href = resolvePath('login.html');
    }
    return 'login.html';
  }

  /**
   * Handler for "My Dashboard" / "Admin Dashboard" buttons
   */
  function goToDashboard(event) {
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    return redirectToDashboard();
  }

  /**
   * Protect Admin-only pages (admin-dashboard.html, admin-manage.html):
   * - If not logged in -> redirect to login.html
   * - If logged-in user is NOT an admin (e.g. resident) -> redirect to index.html
   * @returns {boolean} true if access is granted
   */
  function protectAdminPage() {
    const user = getCurrentUser();

    if (!user) {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('login.html');
      }
      return false;
    }

    if (user.role !== 'admin') {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('index.html');
      }
      return false;
    }

    return true;
  }

  /**
   * Protect Resident-only pages (user-dashboard.html, initiatives.html, polls.html,
   * damage-reports.html, projects.html, impact.html):
   * - If not logged in -> redirect to login.html
   * - If logged-in user is an ADMIN -> redirect to admin-dashboard.html
   * @returns {boolean} true if access is granted
   */
  function protectResidentPage() {
    const user = getCurrentUser();

    if (!user) {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('login.html');
      }
      return false;
    }

    if (user.role === 'admin') {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('admin-dashboard.html');
      }
      return false;
    }

    if (user.role !== 'resident') {
      if (typeof window !== 'undefined' && window.location) {
        window.location.href = resolvePath('login.html');
      }
      return false;
    }

    return true;
  }

  /**
   * Log out the current user using Firebase signOut().
   * Removes ONLY the current authentication session (`smartCommunityUser`)
   * and preserves all community data in localStorage.
   * @param {boolean} redirect - Whether to redirect to login.html (default: true)
   */
  async function logout(redirect = true) {
    try {
      if (
        typeof window !== 'undefined' &&
        window.FirebaseService &&
        typeof window.FirebaseService.signOutFromFirebase === 'function'
      ) {
        await window.FirebaseService.signOutFromFirebase();
      }
    } catch (fbErr) {
      console.warn('Firebase signOut error:', fbErr);
    }

    try {
      localStorage.removeItem(SESSION_KEY);
      clearLegacyKeys();
    } catch (err) {
      console.error('Error clearing user session during logout:', err);
    }

    if (redirect && typeof window !== 'undefined' && window.location) {
      window.location.href = resolvePath('login.html');
    }
  }

  function goToHome(event) {
    if (event && typeof event.preventDefault === 'function') {
      event.preventDefault();
    }
    if (typeof window !== 'undefined' && window.location) {
      window.location.href = resolvePath('index.html');
    }
    return 'index.html';
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      document
        .querySelectorAll(
          '.portal-brand .logo-link, .portal-mobile-bar .logo-link, .dashboard-header .logo-link'
        )
        .forEach((link) => {
          link.setAttribute('href', resolvePath('index.html'));
          link.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = resolvePath('index.html');
          });
        });

      document
        .querySelectorAll('.logout-item button, [onclick*="logout"]')
        .forEach((btn) => {
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            logout(true);
          });
        });
    });
  }

  const AuthAPI = {
    SESSION_KEY,
    setCurrentUser,
    getCurrentUser,
    isLoggedIn,
    isAdmin,
    isResident,
    goToHome,
    goToDashboard,
    redirectToDashboard,
    protectAdminPage,
    protectResidentPage,
    logout
  };

  global.Auth = AuthAPI;
  global.setCurrentUser = setCurrentUser;
  global.getCurrentUser = getCurrentUser;
  global.isLoggedIn = isLoggedIn;
  global.isAdmin = isAdmin;
  global.isResident = isResident;
  global.goToHome = goToHome;
  global.goToDashboard = goToDashboard;
  global.redirectToDashboard = redirectToDashboard;
  global.protectAdminPage = protectAdminPage;
  global.protectResidentPage = protectResidentPage;
  global.logout = logout;
})(typeof window !== 'undefined' ? window : globalThis);
