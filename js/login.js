/**
 * =============================================================================
 * SMART COMMUNITY INITIATIVES - FIREBASE LOGIN & REGISTRATION CONTROLLER
 * =============================================================================
 *
 * Uses Firebase Authentication + Cloud Firestore (`src/firebase.ts`) and
 * `js/auth.js` (`setCurrentUser`, `redirectToDashboard`) to support:
 *   1. Resident Login (`role = "resident"` -> `user-dashboard.html`)
 *   2. Administrator Login (`role = "admin"` -> `admin-dashboard.html`)
 *   3. Resident Registration (`createUserWithEmailAndPassword` + Firestore `users/{uid}`)
 * =============================================================================
 */

(function () {
  'use strict';

  let loadedUsers = [];
  let selectedRole = 'resident'; // 'resident' | 'admin'
  let isRegisterMode = false; // true when creating a new Resident account

  const elements = {
    residentRoleBtn: document.getElementById('role-card-resident'),
    adminRoleBtn: document.getElementById('role-card-admin'),
    authKicker: document.getElementById('auth-kicker'),
    roleHeading: document.getElementById('role-login-heading'),
    roleDescription: document.getElementById('role-login-description'),
    loginForm: document.getElementById('login-form'),
    registerNameGroup: document.getElementById('register-name-group'),
    fullNameInput: document.getElementById('full-name'),
    emailInput: document.getElementById('email'),
    passwordInput: document.getElementById('password'),
    errorMessage: document.getElementById('error-message'),
    errorText: document.getElementById('error-text'),
    loginBtn: document.getElementById('login-submit-btn'),
    demoFillBtn: document.getElementById('demo-fill-btn'),
    demoCredentialsBox: document.getElementById('demo-credentials-box'),
    authModeSwitchWrap: document.getElementById('auth-mode-switch-wrap'),
    authModePrompt: document.getElementById('auth-mode-prompt'),
    toggleRegisterModeBtn: document.getElementById('toggle-register-mode-btn')
  };

  function loadUsersData() {
    if (window.getUsers) {
      loadedUsers = window.getUsers();
    } else {
      loadedUsers = [
        {
          id: 'resident-001',
          name: 'Resident User',
          email: 'resident@example.com',
          password: 'resident123',
          role: 'resident'
        },
        {
          id: 'admin-001',
          name: 'Community Admin',
          email: 'admin@example.com',
          password: 'admin123',
          role: 'admin'
        }
      ];
    }
  }

  function updateHeaderAndModeUI() {
    // Update visual highlight on [ Resident ] [ Admin ] selector buttons
    if (elements.residentRoleBtn) {
      const isRes = selectedRole === 'resident';
      elements.residentRoleBtn.classList.toggle('is-selected', isRes);
      elements.residentRoleBtn.setAttribute('aria-selected', isRes ? 'true' : 'false');
    }

    if (elements.adminRoleBtn) {
      const isAdm = selectedRole === 'admin';
      elements.adminRoleBtn.classList.toggle('is-selected', isAdm);
      elements.adminRoleBtn.setAttribute('aria-selected', isAdm ? 'true' : 'false');
    }

    // Registration is for Resident accounts only
    if (selectedRole === 'admin') {
      isRegisterMode = false;
      if (elements.authModeSwitchWrap) {
        elements.authModeSwitchWrap.style.display = 'none';
      }
    } else if (elements.authModeSwitchWrap) {
      elements.authModeSwitchWrap.style.display = 'block';
    }

    if (elements.registerNameGroup) {
      elements.registerNameGroup.style.display = isRegisterMode ? 'block' : 'none';
    }

    if (elements.authKicker) {
      elements.authKicker.textContent = isRegisterMode ? 'Join Community' : 'Welcome Back';
    }

    if (elements.roleHeading) {
      if (isRegisterMode) {
        elements.roleHeading.textContent = 'Resident Registration';
      } else {
        elements.roleHeading.textContent =
          selectedRole === 'admin' ? 'Admin Login' : 'Resident Login';
      }
    }

    if (elements.roleDescription) {
      if (isRegisterMode) {
        elements.roleDescription.textContent =
          'Create a resident account to participate in community initiatives.';
      } else {
        elements.roleDescription.textContent =
          selectedRole === 'admin'
            ? 'Login to manage community initiatives.'
            : 'Login to access your community dashboard.';
      }
    }

    if (elements.loginBtn && !elements.loginBtn.disabled) {
      elements.loginBtn.textContent = isRegisterMode ? 'Register' : 'Login';
    }

    if (elements.authModePrompt && elements.toggleRegisterModeBtn) {
      if (isRegisterMode) {
        elements.authModePrompt.textContent = 'Already have a resident account?';
        elements.toggleRegisterModeBtn.textContent = 'Back to Login';
      } else {
        elements.authModePrompt.textContent = 'New resident in the community?';
        elements.toggleRegisterModeBtn.textContent = 'Create Resident Account';
      }
    }
  }

  /**
   * Switch between Resident Login and Admin Login
   * @param {'resident'|'admin'} role
   */
  function selectRole(role) {
    selectedRole = role === 'admin' ? 'admin' : 'resident';
    clearError();
    updateHeaderAndModeUI();
  }

  function toggleRegisterMode() {
    if (selectedRole !== 'resident') {
      selectedRole = 'resident';
    }
    isRegisterMode = !isRegisterMode;
    clearError();
    updateHeaderAndModeUI();
  }

  /**
   * Auto-fill demo credentials for the currently selected role
   */
  function fillDemoCredentials() {
    if (isRegisterMode) {
      isRegisterMode = false;
      updateHeaderAndModeUI();
    }
    const demoUser = loadedUsers.find((u) => u.role === selectedRole);
    if (demoUser && elements.emailInput && elements.passwordInput) {
      elements.emailInput.value = demoUser.email;
      elements.passwordInput.value = demoUser.password;
      clearError();
    }
  }

  function showError(msg) {
    if (elements.errorMessage && elements.errorText) {
      elements.errorText.textContent = msg;
      elements.errorMessage.style.display = 'flex';
    }
  }

  function clearError() {
    if (elements.errorMessage) {
      elements.errorMessage.style.display = 'none';
    }
  }

  function mapAuthErrorMessage(error) {
    const code = (error && error.code) || '';
    if (code === 'auth/role-mismatch') {
      return 'The selected account type does not match this account.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email address already exists.';
    }
    if (code === 'auth/weak-password') {
      return 'Password must be at least 6 characters long.';
    }
    if (code === 'auth/invalid-email') {
      return 'Please enter a valid email address.';
    }
    return 'Invalid email or password.';
  }

  async function handleLoginSubmit(e) {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    clearError();

    const fullName = elements.fullNameInput ? elements.fullNameInput.value.trim() : '';
    const email = elements.emailInput ? elements.emailInput.value.trim().toLowerCase() : '';
    const password = elements.passwordInput ? elements.passwordInput.value : '';

    if (isRegisterMode) {
      if (!fullName) {
        showError('Please enter your full name.');
        return false;
      }
      if (!email || !email.includes('@')) {
        showError('Please enter a valid email address.');
        return false;
      }
      if (!password || password.length < 6) {
        showError('Password must be at least 6 characters long.');
        return false;
      }

      if (elements.loginBtn) {
        elements.loginBtn.textContent = 'Creating account...';
        elements.loginBtn.disabled = true;
      }

      try {
        let profile;
        if (
          window.FirebaseService &&
          typeof window.FirebaseService.registerResident === 'function'
        ) {
          profile = await window.FirebaseService.registerResident(fullName, email, password);
        } else {
          profile = {
            id: `resident-${Date.now()}`,
            name: fullName,
            email: email,
            role: 'resident'
          };
          if (window.setCurrentUser) window.setCurrentUser(profile);
        }

        if (window.redirectToDashboard) {
          window.redirectToDashboard();
        } else {
          window.location.href = 'user-dashboard.html';
        }
        return true;
      } catch (err) {
        if (elements.loginBtn) {
          elements.loginBtn.textContent = 'Register';
          elements.loginBtn.disabled = false;
        }
        showError(mapAuthErrorMessage(err));
        return false;
      }
    }

    // Standard Login Flow (Resident or Admin)
    if (!email || !password) {
      showError('Invalid email or password.');
      return false;
    }

    if (elements.loginBtn) {
      elements.loginBtn.textContent = 'Logging in...';
      elements.loginBtn.disabled = true;
    }

    try {
      let profile;
      if (
        window.FirebaseService &&
        typeof window.FirebaseService.loginWithEmailPassword === 'function'
      ) {
        profile = await window.FirebaseService.loginWithEmailPassword(
          email,
          password,
          selectedRole
        );
      } else {
        // Fallback when running in headless Node unit tests without Firebase module
        const matchedAccount = loadedUsers.find(
          (u) => u.email.toLowerCase() === email && u.password === password
        );
        if (!matchedAccount) {
          throw { code: 'auth/invalid-credential' };
        }
        if (matchedAccount.role !== selectedRole) {
          throw { code: 'auth/role-mismatch' };
        }
        profile = {
          id: String(matchedAccount.id),
          name: matchedAccount.name,
          email: matchedAccount.email,
          role: matchedAccount.role
        };
        if (window.setCurrentUser) {
          window.setCurrentUser(profile);
        }
      }

      if (window.redirectToDashboard) {
        window.redirectToDashboard();
      } else if (profile.role === 'admin') {
        window.location.href = 'admin-dashboard.html';
      } else {
        window.location.href = 'user-dashboard.html';
      }

      return true;
    } catch (err) {
      if (elements.loginBtn) {
        elements.loginBtn.textContent = 'Login';
        elements.loginBtn.disabled = false;
      }
      showError(mapAuthErrorMessage(err));
      return false;
    }
  }

  function loadPageData() {
    loadUsersData();

    // Default to Resident selected on initial load
    selectRole('resident');

    if (elements.residentRoleBtn) {
      elements.residentRoleBtn.addEventListener('click', () => selectRole('resident'));
    }

    if (elements.adminRoleBtn) {
      elements.adminRoleBtn.addEventListener('click', () => selectRole('admin'));
    }

    if (elements.toggleRegisterModeBtn) {
      elements.toggleRegisterModeBtn.addEventListener('click', toggleRegisterMode);
    }

    if (elements.demoFillBtn) {
      elements.demoFillBtn.addEventListener('click', fillDemoCredentials);
    }

    if (elements.loginForm) {
      elements.loginForm.addEventListener('submit', handleLoginSubmit);
    }

    if (elements.fullNameInput) {
      elements.fullNameInput.addEventListener('input', clearError);
    }

    if (elements.emailInput) {
      elements.emailInput.addEventListener('input', clearError);
    }

    if (elements.passwordInput) {
      elements.passwordInput.addEventListener('input', clearError);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (window.initializeDataStore) window.initializeDataStore();
    loadPageData();
  });
})();
