/**
 * SafeRoam Universal Authentication Modal & Firebase Service
 * Self-contained, auto-injecting module for site-wide consistency.
 * 
 * Works seamlessly on: index.html, explore.html, about.html, delhi.html, discover.html, hotlines.html
 */

import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

/* ==========================================================================
   1. Safe Firebase Configuration & App Initialization
   ========================================================================== */
const firebaseConfig = {
  apiKey: (window.ENV && window.ENV.FIREBASE_API_KEY) || "AIzaSyDemoKeySafeRoamMockAuthApi2026",
  authDomain: (window.ENV && window.ENV.FIREBASE_AUTH_DOMAIN) || "saferoam-app.firebaseapp.com",
  projectId: (window.ENV && window.ENV.FIREBASE_PROJECT_ID) || "saferoam-app",
  storageBucket: (window.ENV && window.ENV.FIREBASE_STORAGE_BUCKET) || "saferoam-app.appspot.com",
  messagingSenderId: (window.ENV && window.ENV.FIREBASE_MESSAGING_SENDER_ID) || "1029384756",
  appId: (window.ENV && window.ENV.FIREBASE_APP_ID) || "1:1029384756:web:8f9a2e3d4c5b6a7b"
};

let app = null;
let auth = null;
let googleProvider = null;
let appleProvider = null;

try {
  // Prevent duplicate initialization errors
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: "select_account" });
  appleProvider = new OAuthProvider("apple.com");
} catch (err) {
  console.info("SafeRoam Auth: Running in local auth mode with simulated fallback.", err);
}

// Global User State
window.currentUser = null;
let isSignUpMode = false;

/* ==========================================================================
   2. DOM Injection & Stylesheet Auto-Loader
   ========================================================================== */
function ensureAuthStylesheet() {
  if (!document.querySelector("link[href*='auth-modal.css']")) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "css/auth-modal.css";
    document.head.appendChild(link);
  }
}

function ensureAuthModalDom() {
  if (document.getElementById("auth-modal")) return;

  const modalWrapper = document.createElement("div");
  modalWrapper.id = "auth-modal";
  modalWrapper.className = "auth-modal-overlay";
  modalWrapper.setAttribute("aria-hidden", "true");
  modalWrapper.setAttribute("role", "dialog");
  modalWrapper.setAttribute("aria-modal", "true");
  modalWrapper.setAttribute("aria-labelledby", "authModalTitle");

  modalWrapper.innerHTML = `
    <div class="auth-modal-card" id="authModalCard">
      <!-- Top-Right Close Button in Orange #D96236 -->
      <button type="button" class="auth-modal-close-btn" id="authModalCloseBtn" aria-label="Close modal">&times;</button>
      
      <!-- Header -->
      <div class="auth-modal-header">
        <h2 class="auth-modal-title" id="authModalTitle">Create Your Account / Login</h2>
        <p class="auth-modal-subtitle" id="authModalSubtitle">Join SafeRoam to unlock real-time safety radars and verified alerts</p>
      </div>

      <!-- Live Feedback Alert Message Box -->
      <div class="auth-status-alert" id="authStatusAlert" role="alert" style="display: none;"></div>

      <!-- Social Authentication Stack -->
      <div class="auth-social-stack">
        <!-- Google Sign-In Button -->
        <button type="button" class="social-auth-pill-btn" id="googleLoginBtn">
          <span class="social-icon-badge">
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
              <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.3 9 5 12 5z"/>
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"/>
              <path fill="#FBBC05" d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.9 7.3C.7 9.7 0 12 0 12s.7 2.3 1.9 4.7l3.7-2.9z"/>
              <path fill="#34A853" d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.3-6.4-5.2L1.9 16C3.7 19.7 7.5 23 12 23z"/>
            </svg>
          </span>
          <span>Continue with Google</span>
        </button>

        <!-- Apple Sign-In Button -->
        <button type="button" class="social-auth-pill-btn" id="appleLoginBtn">
          <span class="social-icon-badge">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="#000000" aria-hidden="true">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.61-.75 1.04-1.8 0.92-2.85-.92.04-2.06.62-2.73 1.39-.58.67-1.1 1.74-.96 2.77 1.03.08 2.11-.53 2.77-1.31z"/>
            </svg>
          </span>
          <span>Continue with Apple</span>
        </button>
      </div>

      <!-- Text Divider -->
      <div class="auth-divider-row">
        <span>or use email</span>
      </div>

      <!-- Email / Password Form Stack -->
      <form id="authForm" class="auth-form-stack" novalidate>
        <!-- Email Input with User Icon Wrapper -->
        <div class="auth-input-wrap">
          <span class="auth-input-icon">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </span>
          <input
            type="email"
            id="authEmail"
            class="auth-text-input"
            placeholder="Email address"
            required
            autocomplete="email"
          />
        </div>

        <!-- Password Input with Lock Icon Wrapper -->
        <div class="auth-input-wrap">
          <span class="auth-input-icon">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
          </span>
          <input
            type="password"
            id="authPassword"
            class="auth-text-input"
            placeholder="Password"
            required
            autocomplete="current-password"
            minlength="6"
          />
        </div>

        <!-- Orange Submit Button -->
        <button type="submit" class="auth-submit-btn" id="authSubmitBtn">
          <span>Sign Up / Login</span>
        </button>
      </form>

      <!-- Footer Navigation & Mode Toggles -->
      <div class="auth-modal-footer">
        <a href="#" class="auth-link" id="authForgotPasswordLink">Forgot Password?</a>
        <div class="auth-toggle-row">
          <span class="auth-toggle-text" id="authTogglePrompt">New to SafeRoam?</span>
          <button type="button" class="auth-link-btn" id="authModeToggleBtn">Sign Up</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalWrapper);
}

export function ensureProfileModalDom() {
  if (document.getElementById("profileOverlay")) return;

  const profileWrapper = document.createElement("div");
  profileWrapper.id = "profileOverlay";
  profileWrapper.className = "profile-overlay";
  profileWrapper.setAttribute("aria-hidden", "true");
  profileWrapper.setAttribute("role", "dialog");
  profileWrapper.setAttribute("aria-modal", "true");
  profileWrapper.setAttribute("aria-labelledby", "profileUserName");

  profileWrapper.innerHTML = `
    <div class="profile-modal-sheet" id="profileModalSheet">
      <!-- Top Bar -->
      <div class="profile-sheet-top">
        <div class="profile-brand-pill">
          <span class="profile-brand-dot"></span>
          <span>SafeRoam Verified Profile</span>
        </div>
        <button type="button" class="profile-close-btn" id="btnCloseProfileModal" aria-label="Close Profile Modal">&times;</button>
      </div>

      <!-- Profile Hero Card -->
      <div class="profile-hero-card">
        <div class="profile-hero-left">
          <div class="profile-avatar-large" id="profileAvatarLarge">
            <span id="profileAvatarLetter">S</span>
            <div class="profile-verified-badge" title="Verified Sentinel">✓</div>
          </div>
          <div class="profile-details-stack">
            <h2 class="profile-user-name" id="profileUserName">SafeRoam Explorer</h2>
            <div class="profile-handle-row">
              <span class="profile-user-handle" id="profileUserHandle">@explorer.delhi</span>
              <span class="profile-dot-sep">•</span>
              <span class="profile-badge-chip">Verified Sentinel</span>
            </div>
            <p class="profile-bio" id="profileBio">
              Curating hyper-local safety radar reports, verified street food trails, and GPS risk navigation across Delhi NCT.
            </p>
          </div>
        </div>

        <div class="profile-hero-right">
          <div class="profile-stats-grid">
            <div class="profile-stat-box">
              <span class="stat-number" id="profileStatSpots">12</span>
              <span class="stat-label">Spots</span>
            </div>
            <div class="profile-stat-box">
              <span class="stat-number" id="profileStatReputation">99%</span>
              <span class="stat-label">Trust</span>
            </div>
            <div class="profile-stat-box">
              <span class="stat-number" id="profileStatAlerts">24</span>
              <span class="stat-label">Alerts</span>
            </div>
          </div>
          <button type="button" class="btn-coral-pill btn-upload-trigger" id="btnOpenUploadModal" aria-label="Upload Video">
            <span class="btn-icon">📹</span>
            <span>Upload Video</span>
          </button>
        </div>
      </div>

      <!-- User Videos Section inside Profile -->
      <div class="profile-section">
        <div class="profile-section-header">
          <div>
            <h3 class="profile-section-title">Verified Community Videos</h3>
            <p class="profile-section-sub">Geo-tagged recordings &amp; safety walk reviews</p>
          </div>
          <span class="profile-video-badge">3 Published</span>
        </div>

        <div class="profile-video-grid" id="profileVideoGrid">
          <div class="profile-video-card">
            <div class="video-preview-wrap">
              <video class="profile-video-player" loop muted playsinline poster="https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=500&q=80">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-chef-cooking-vegetables-in-a-pan-43093-large.mp4" type="video/mp4" />
              </video>
              <div class="video-play-indicator">▶</div>
              <span class="video-duration-tag">0:18</span>
            </div>
            <h4 class="profile-card-title">Heritage Paranthe Wali Gali</h4>
            <span class="profile-card-loc">📍 Chandni Chowk</span>
          </div>

          <div class="profile-video-card">
            <div class="video-preview-wrap">
              <video class="profile-video-player" loop muted playsinline poster="https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=500&q=80">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-woman-doing-yoga-in-a-garden-42686-large.mp4" type="video/mp4" />
              </video>
              <div class="video-play-indicator">▶</div>
              <span class="video-duration-tag">0:12</span>
            </div>
            <h4 class="profile-card-title">Morning Lodhi Garden Yoga</h4>
            <span class="profile-card-loc">📍 Lodhi Estate</span>
          </div>

          <div class="profile-video-card">
            <div class="video-preview-wrap">
              <video class="profile-video-player" loop muted playsinline poster="https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80">
                <source src="https://assets.mixkit.co/videos/preview/mixkit-pouring-hot-tea-into-a-glass-42867-large.mp4" type="video/mp4" />
              </video>
              <div class="video-play-indicator">▶</div>
              <span class="video-duration-tag">0:28</span>
            </div>
            <h4 class="profile-card-title">Khari Baoli Spice Trail</h4>
            <span class="profile-card-loc">📍 Old Delhi</span>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(profileWrapper);
}

/* ==========================================================================
   3. Modal Controllers & Global Event Listeners
   ========================================================================== */
export function initAuthModal() {
  ensureAuthStylesheet();
  ensureAuthModalDom();
  ensureProfileModalDom();

  const authModal = document.getElementById("auth-modal");
  const btnCloseModal = document.getElementById("authModalCloseBtn");
  const authForm = document.getElementById("authForm");
  const authEmailInput = document.getElementById("authEmail");
  const authPasswordInput = document.getElementById("authPassword");
  const authSubmitBtn = document.getElementById("authSubmitBtn");
  const authModeToggleBtn = document.getElementById("authModeToggleBtn");
  const authTogglePrompt = document.getElementById("authTogglePrompt");
  const authModalTitle = document.getElementById("authModalTitle");
  const authModalSubtitle = document.getElementById("authModalSubtitle");
  const authStatusAlert = document.getElementById("authStatusAlert");
  const googleLoginBtn = document.getElementById("googleLoginBtn");
  const appleLoginBtn = document.getElementById("appleLoginBtn");
  const authForgotPasswordLink = document.getElementById("authForgotPasswordLink");

  // Expose global window helpers
  window.openSafeRoamAuthModal = (mode = "login") => {
    ensureAuthStylesheet();
    ensureAuthModalDom();
    setAuthMode(mode === "signup");
    clearAuthAlert();
    const modal = document.getElementById("auth-modal");
    if (modal) {
      modal.classList.add("active");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      setTimeout(() => {
        const emailInput = document.getElementById("authEmail");
        if (emailInput) emailInput.focus();
      }, 150);
    }
  };

  window.closeSafeRoamAuthModal = () => {
    const modal = document.getElementById("auth-modal");
    if (modal) {
      modal.classList.remove("active");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      clearAuthAlert();
    }
  };

  window.openSafeRoamProfileModal = () => {
    ensureAuthStylesheet();
    ensureProfileModalDom();
    const overlay = document.getElementById("profileOverlay");
    if (!overlay) return;

    const userNameEl = document.getElementById("profileUserName");
    const userHandleEl = document.getElementById("profileUserHandle");
    const avatarLetterEl = document.getElementById("profileAvatarLetter");
    const bioEl = document.getElementById("profileBio");

    if (window.currentUser) {
      const name = window.currentUser.displayName || (window.currentUser.email ? window.currentUser.email.split("@")[0] : "Explorer");
      if (userNameEl) userNameEl.textContent = name;
      if (userHandleEl) userHandleEl.textContent = `@${name.toLowerCase().replace(/\s+/g, '')}`;
      if (avatarLetterEl) avatarLetterEl.textContent = name.charAt(0).toUpperCase();
      if (bioEl) bioEl.textContent = `Verified SafeRoam member (${window.currentUser.email || 'active session'}). Safe travels across Delhi NCT.`;
    } else {
      if (userNameEl) userNameEl.textContent = "SafeRoam Explorer (Demo)";
      if (userHandleEl) userHandleEl.textContent = "@explorer.delhi";
      if (avatarLetterEl) avatarLetterEl.textContent = "S";
      if (bioEl) bioEl.textContent = "Curating hyper-local safety radar reports, verified street food trails, and GPS risk navigation across Delhi NCT.";
    }

    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  window.closeSafeRoamProfileModal = () => {
    const overlay = document.getElementById("profileOverlay");
    if (overlay) {
      overlay.classList.remove("active");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      overlay.querySelectorAll("video").forEach((v) => {
        try { v.pause(); } catch (_) {}
      });
    }
  };

  // Global Delegated Click Listener for Maximum Reliability across all pages
  if (!document._safeRoamModalDelegated) {
    document._safeRoamModalDelegated = true;
    document.addEventListener("click", (e) => {
      // 1. Auth triggers
      const authTrigger = e.target.closest("#btn-login-signup, .btn-auth-pill, [data-auth-trigger]");
      if (authTrigger) {
        e.preventDefault();
        if (window.currentUser) {
          handleUserLogout();
        } else {
          window.openSafeRoamAuthModal("login");
        }
        return;
      }

      // 2. Profile triggers
      const profileTrigger = e.target.closest(".avatar-badge, #userAvatarBtn, [data-profile-trigger]");
      if (profileTrigger) {
        e.preventDefault();
        window.openSafeRoamProfileModal();
        return;
      }

      // 3. Upload Video triggers (inside Profile modal or anywhere)
      const uploadTrigger = e.target.closest("#btnOpenUploadModal, .btn-upload-trigger, [data-upload-trigger]");
      if (uploadTrigger) {
        e.preventDefault();
        if (window.openSafeRoamUploadModal) {
          window.openSafeRoamUploadModal();
        }
        return;
      }

      // 4. Profile modal close button
      const closeProfileBtn = e.target.closest("#btnCloseProfileModal, [data-close-profile]");
      if (closeProfileBtn) {
        e.preventDefault();
        window.closeSafeRoamProfileModal();
        return;
      }

      // 5. Auth modal close button
      const closeAuthBtn = e.target.closest("#authModalCloseBtn, [data-close-auth]");
      if (closeAuthBtn) {
        e.preventDefault();
        window.closeSafeRoamAuthModal();
        return;
      }

      // 6. Profile overlay backdrop click
      const profileOverlay = document.getElementById("profileOverlay");
      if (profileOverlay && e.target === profileOverlay) {
        window.closeSafeRoamProfileModal();
        return;
      }

      // 7. Auth modal backdrop click
      const authOverlay = document.getElementById("auth-modal");
      if (authOverlay && e.target === authOverlay) {
        window.closeSafeRoamAuthModal();
        return;
      }
    });
  }

  // Global Escape Key Listener
  if (!document._safeRoamModalEscapeAttached) {
    document._safeRoamModalEscapeAttached = true;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        const authModal = document.getElementById("auth-modal");
        const profileOverlay = document.getElementById("profileOverlay");
        if (authModal && authModal.classList.contains("active")) {
          window.closeSafeRoamAuthModal();
        }
        if (profileOverlay && profileOverlay.classList.contains("active")) {
          window.closeSafeRoamProfileModal();
        }
      }
    });
  }

  // Mode Toggle (Login vs Sign Up)
  if (authModeToggleBtn) {
    authModeToggleBtn.addEventListener("click", (e) => {
      e.preventDefault();
      setAuthMode(!isSignUpMode);
    });
  }

  function setAuthMode(signUp) {
    isSignUpMode = signUp;
    clearAuthAlert();

    if (isSignUpMode) {
      if (authModalTitle) authModalTitle.textContent = "Create Your Account";
      if (authModalSubtitle) authModalSubtitle.textContent = "Join SafeRoam to unlock real-time safety radars and verified alerts";
      if (authSubmitBtn) authSubmitBtn.innerHTML = "<span>Sign Up</span>";
      if (authTogglePrompt) authTogglePrompt.textContent = "Already have an account?";
      if (authModeToggleBtn) authModeToggleBtn.textContent = "Log In";
      if (authForgotPasswordLink) authForgotPasswordLink.style.display = "none";
    } else {
      if (authModalTitle) authModalTitle.textContent = "Welcome Back / Log In";
      if (authModalSubtitle) authModalSubtitle.textContent = "Sign in to access your saved routes, zone radars, and safety reports";
      if (authSubmitBtn) authSubmitBtn.innerHTML = "<span>Log In</span>";
      if (authTogglePrompt) authTogglePrompt.textContent = "New to SafeRoam?";
      if (authModeToggleBtn) authModeToggleBtn.textContent = "Sign Up";
      if (authForgotPasswordLink) authForgotPasswordLink.style.display = "block";
    }
  }

  function showAuthAlert(type, message) {
    if (!authStatusAlert) return;
    authStatusAlert.className = `auth-status-alert alert-${type}`;
    authStatusAlert.textContent = message;
    authStatusAlert.style.display = "block";
  }

  function clearAuthAlert() {
    if (!authStatusAlert) return;
    authStatusAlert.style.display = "none";
    authStatusAlert.textContent = "";
  }

  // Google OAuth
  if (googleLoginBtn) {
    googleLoginBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      clearAuthAlert();
      showAuthAlert("info", "Connecting to Google Authentication...");

      try {
        if (auth && googleProvider) {
          const result = await signInWithPopup(auth, googleProvider);
          onAuthSuccess(result.user, "Logged in with Google!");
        } else {
          simulateDemoAuth("Google User", "google.user@gmail.com");
        }
      } catch (error) {
        console.warn("Google Auth note:", error);
        if (error.code === "auth/popup-closed-by-user" || error.code === "auth/cancelled-popup-request") {
          showAuthAlert("info", "Google sign-in popup was closed.");
        } else if (error.code === "auth/invalid-api-key" || error.code === "auth/api-key-not-valid.pleas" || error.code === "auth/network-request-failed") {
          simulateDemoAuth("Google Traveler", "traveler@gmail.com");
        } else {
          showAuthAlert("error", error.message || "Failed to sign in with Google.");
        }
      }
    });
  }

  // Apple OAuth
  if (appleLoginBtn) {
    appleLoginBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      clearAuthAlert();
      showAuthAlert("info", "Connecting to Apple ID...");

      try {
        if (auth && appleProvider) {
          const result = await signInWithPopup(auth, appleProvider);
          onAuthSuccess(result.user, "Logged in with Apple!");
        } else {
          simulateDemoAuth("Apple User", "apple.user@icloud.com");
        }
      } catch (error) {
        console.warn("Apple Auth note:", error);
        if (error.code === "auth/invalid-api-key" || error.code === "auth/network-request-failed") {
          simulateDemoAuth("Apple Explorer", "explorer@icloud.com");
        } else {
          showAuthAlert("error", error.message || "Failed to sign in with Apple.");
        }
      }
    });
  }

  // Form Submit Handler (Email & Password)
  if (authForm) {
    authForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearAuthAlert();

      const email = (authEmailInput?.value || "").trim();
      const password = (authPasswordInput?.value || "").trim();

      if (!email) {
        showAuthAlert("error", "Please enter your email address.");
        authEmailInput?.focus();
        return;
      }

      if (!password || password.length < 6) {
        showAuthAlert("error", "Password must be at least 6 characters long.");
        authPasswordInput?.focus();
        return;
      }

      if (authSubmitBtn) {
        authSubmitBtn.disabled = true;
        authSubmitBtn.innerHTML = "<span>Processing...</span>";
      }

      try {
        if (isSignUpMode) {
          if (auth) {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            onAuthSuccess(userCredential.user, "Account created successfully! Welcome to SafeRoam.");
          } else {
            simulateDemoAuth(email.split("@")[0], email);
          }
        } else {
          if (auth) {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            onAuthSuccess(userCredential.user, "Welcome back to SafeRoam!");
          } else {
            simulateDemoAuth(email.split("@")[0], email);
          }
        }
      } catch (error) {
        console.warn("Auth error:", error);
        handleAuthError(error, email);
      } finally {
        if (authSubmitBtn) {
          authSubmitBtn.disabled = false;
          authSubmitBtn.innerHTML = `<span>${isSignUpMode ? "Sign Up" : "Log In"}</span>`;
        }
      }
    });
  }

  // Forgot Password
  if (authForgotPasswordLink) {
    authForgotPasswordLink.addEventListener("click", async (e) => {
      e.preventDefault();
      const email = (authEmailInput?.value || "").trim();
      if (!email) {
        showAuthAlert("error", "Please enter your email address above to reset password.");
        authEmailInput?.focus();
        return;
      }

      try {
        if (auth) {
          await sendPasswordResetEmail(auth, email);
          showAuthAlert("success", `Password reset instructions sent to ${email}. Check your inbox!`);
        } else {
          showAuthAlert("success", `[Demo] Password reset email simulated for ${email}.`);
        }
      } catch (error) {
        showAuthAlert("error", error.message || "Could not send password reset email.");
      }
    });
  }

  function handleAuthError(error, email) {
    const code = error.code || "";
    switch (code) {
      case "auth/email-already-in-use":
        showAuthAlert("error", "This email is already registered. Switching to Log In...");
        setTimeout(() => setAuthMode(false), 1400);
        break;
      case "auth/invalid-email":
        showAuthAlert("error", "Please provide a valid email format (e.g., user@example.com).");
        break;
      case "auth/user-not-found":
      case "auth/invalid-credential":
        showAuthAlert("error", "No account found with these credentials. Would you like to Sign Up?");
        break;
      case "auth/wrong-password":
        showAuthAlert("error", "Incorrect password. Click 'Forgot Password?' to reset it.");
        break;
      case "auth/weak-password":
        showAuthAlert("error", "Password is too weak. Please use at least 6 characters.");
        break;
      case "auth/invalid-api-key":
      case "auth/network-request-failed":
        simulateDemoAuth(email.split("@")[0], email);
        break;
      default:
        showAuthAlert("error", error.message || "An authentication error occurred.");
    }
  }

  function simulateDemoAuth(displayName, email) {
    const simulatedUser = {
      uid: "demo_" + Math.random().toString(36).substring(2, 9),
      displayName: displayName || email.split("@")[0],
      email: email,
      photoURL: null
    };
    onAuthSuccess(simulatedUser, `Welcome, ${simulatedUser.displayName}! (Demo Session)`);
  }

  function onAuthSuccess(user, successMessage) {
    window.currentUser = user;
    localStorage.setItem("saferoam_auth_user", JSON.stringify({
      uid: user.uid,
      displayName: user.displayName,
      email: user.email
    }));

    updateSiteWideNavbarAuthState(user);
    showAuthAlert("success", successMessage);

    setTimeout(() => {
      window.closeSafeRoamAuthModal();
      showToastNotification(`🎉 ${successMessage}`);
    }, 800);
  }

  async function handleUserLogout() {
    const userName = window.currentUser?.displayName || window.currentUser?.email || "User";
    if (confirm(`You are signed in as ${userName}.\n\nDo you want to log out?`)) {
      try {
        if (auth) await signOut(auth);
      } catch (err) {}

      window.currentUser = null;
      localStorage.removeItem("saferoam_auth_user");
      updateSiteWideNavbarAuthState(null);
      showToastNotification("👋 You have been logged out.");
    }
  }

  // Restore stored session immediately on page load
  const savedUser = localStorage.getItem("saferoam_auth_user");
  if (savedUser) {
    try {
      const parsed = JSON.parse(savedUser);
      window.currentUser = parsed;
      updateSiteWideNavbarAuthState(parsed);
    } catch (e) {}
  }

  // Firebase Live Auth State Observer
  if (auth) {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        window.currentUser = user;
        updateSiteWideNavbarAuthState(user);
      }
    });
  }
}

/**
 * Updates navbar authentication button and avatar badge across the page
 */
export function updateSiteWideNavbarAuthState(user) {
  const navBtns = document.querySelectorAll("#btn-login-signup, .btn-auth-pill");
  const avatarBadges = document.querySelectorAll(".avatar-badge, #userAvatarBtn");

  const userNameEl = document.getElementById("profileUserName");
  const userHandleEl = document.getElementById("profileUserHandle");
  const avatarLetterEl = document.getElementById("profileAvatarLetter");
  const bioEl = document.getElementById("profileBio");

  if (user) {
    const name = user.displayName || (user.email ? user.email.split("@")[0] : "User");
    navBtns.forEach((btn) => {
      btn.textContent = `HI, ${name.toUpperCase()} (LOGOUT)`;
      btn.title = "Click to Log Out";
      btn.style.background = "#E76F51";
      btn.style.color = "#FFFFFF";
    });

    avatarBadges.forEach((badge) => {
      badge.textContent = name.charAt(0).toUpperCase();
      badge.title = `${name} (${user.email || 'Verified SafeRoam Member'})`;
    });

    if (userNameEl) userNameEl.textContent = name;
    if (userHandleEl) userHandleEl.textContent = `@${name.toLowerCase().replace(/\s+/g, '')}`;
    if (avatarLetterEl) avatarLetterEl.textContent = name.charAt(0).toUpperCase();
    if (bioEl) bioEl.textContent = `Verified SafeRoam member (${user.email || 'active session'}). Safe travels across Delhi NCT.`;
  } else {
    navBtns.forEach((btn) => {
      btn.textContent = "LOGIN / SIGN UP";
      btn.title = "Login or Create SafeRoam Account";
      btn.style.background = "";
      btn.style.color = "";
    });

    avatarBadges.forEach((badge) => {
      badge.textContent = "S";
      badge.title = "Demo User Profile";
    });

    if (userNameEl) userNameEl.textContent = "SafeRoam Explorer (Demo)";
    if (userHandleEl) userHandleEl.textContent = "@explorer.delhi";
    if (avatarLetterEl) avatarLetterEl.textContent = "S";
    if (bioEl) bioEl.textContent = "Curating hyper-local safety radar reports, verified street food trails, and GPS risk navigation across Delhi NCT.";
  }
}

/**
 * Toast Notification Utility
 */
function showToastNotification(message) {
  let toast = document.getElementById("safeRoamToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "safeRoamToast";
    toast.className = "saferoam-toast";
    toast.innerHTML = `<span class="toast-icon">✨</span><span class="toast-message" id="toastMessage"></span>`;
    document.body.appendChild(toast);
  }

  const toastMessage = document.getElementById("toastMessage");
  if (toastMessage) toastMessage.textContent = message;

  toast.classList.add("active");
  setTimeout(() => {
    toast.classList.remove("active");
  }, 4000);
}

// Auto-bootstrap on DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuthModal);
} else {
  initAuthModal();
}
