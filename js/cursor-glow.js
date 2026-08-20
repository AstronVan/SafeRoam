/**
 * SafeRoam - Universal Global Dynamic Cursor-Following Ambient Spotlight & Interactive Travel Cursor
 * 
 * Features:
 * - Root-Level Persistent Mounting:
 *   - Singleton architecture ensures seamless operation across all pages (Home, Explore, About, Delhi, Hotlines)
 *   - Prevents duplicate DOM nodes or duplicate event listener attachments on dynamic transitions
 * - Universal Background & Theme Detection:
 *   - Automatic hierarchical inspection of `data-theme` attributes, dark container classes, and computed RGB luminance
 *   - Dark Backgrounds: Glowing vibrant terracotta halo (`rgba(231, 111, 81, 0.18)` with `mix-blend-mode: screen`)
 *   - Light Backgrounds: Rich burnt-terracotta tint (`rgba(184, 80, 56, 0.22)` with `mix-blend-mode: multiply`)
 *   - Smooth 0.3s CSS transition when moving between light and dark sections on any page
 * - High-Performance 60-120fps LERP Animation Loop:
 *   - Ambient spotlight LERP = 0.06
 *   - Micro-cursor dot LERP = 0.65
 *   - Directional micro-plane trailing ring LERP = 0.16
 * - Touch & Mobile Device Protection:
 *   - Fully disabled on `(pointer: coarse)` and touch devices
 *   - Non-blocking `pointer-events: none` across all layers
 */

(function () {
  "use strict";

  // Prevent multiple initializations in the same session
  if (window.__safeRoamCursorInitialized) {
    return;
  }
  window.__safeRoamCursorInitialized = true;

  // Check for touch / coarse pointer devices or reduced motion preference
  const isTouchDevice = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (isTouchDevice || prefersReducedMotion) {
    return; // Fall back cleanly to native browser cursor
  }

  let spotlightEl = null;
  let cursorContainer = null;
  let cursorDot = null;
  let cursorRing = null;
  let planeIcon = null;

  // Active theme tracking ('dark' | 'light')
  let currentTheme = "light";

  // Target mouse coordinates
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;

  // Smooth interpolated coordinates
  let spotlightX = mouseX;
  let spotlightY = mouseY;
  let dotX = mouseX;
  let dotY = mouseY;
  let ringX = mouseX;
  let ringY = mouseY;

  // Velocity and rotation
  let prevX = mouseX;
  let prevY = mouseY;
  let currentAngle = 45; // Default 45deg (facing top-right)
  let targetAngle = 45;

  let isHovering = false;
  let isVisible = false;
  let rafId = null;

  /**
   * 1. Create and mount cursor and spotlight DOM elements at Root Level
   */
  function createCursorElements() {
    // 1. Ambient Spotlight Follower (Root Layout Fixed Layer)
    spotlightEl = document.getElementById("ambient-spotlight-follower");
    if (!spotlightEl) {
      spotlightEl = document.createElement("div");
      spotlightEl.id = "ambient-spotlight-follower";
      spotlightEl.className = "ambient-spotlight theme-light";
      spotlightEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(spotlightEl);
    }

    // 2. Interactive Travel Micro-Cursor (Root Layout Fixed Layer)
    cursorContainer = document.getElementById("travel-cursor-follower");
    if (!cursorContainer) {
      cursorContainer = document.createElement("div");
      cursorContainer.id = "travel-cursor-follower";
      cursorContainer.className = "travel-cursor-container cursor-theme-light";
      cursorContainer.setAttribute("aria-hidden", "true");

      cursorContainer.innerHTML = `
        <div class="cursor-dot"></div>
        <div class="cursor-ring">
          <div class="cursor-plane-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2" stroke="#E76F51" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      `;

      document.body.appendChild(cursorContainer);
    }

    cursorDot = cursorContainer.querySelector(".cursor-dot");
    cursorRing = cursorContainer.querySelector(".cursor-ring");
    planeIcon = cursorContainer.querySelector(".cursor-plane-icon");
  }

  /**
   * 2. Helper to compute background luminance for dynamic fallback
   */
  function getLuminance(rgbStr) {
    const match = rgbStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return null;
    const r = parseInt(match[1], 10);
    const g = parseInt(match[2], 10);
    const b = parseInt(match[3], 10);
    const a = match[4] !== undefined ? parseFloat(match[4]) : 1;
    if (a < 0.15) return null; // Transparent, check parent
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  /**
   * 3. Determine universal section theme under pointer (Light vs Dark context)
   */
  function updateThemeContext(targetEl) {
    if (!targetEl || !spotlightEl) return;

    let newTheme = "light";

    // 1. Explicit data-theme check on hierarchy
    const themeAncestor = targetEl.closest("[data-theme]");
    if (themeAncestor) {
      newTheme = themeAncestor.getAttribute("data-theme") === "dark" ? "dark" : "light";
    } else {
      // 2. Class-based dark container fallback
      const darkContainer = targetEl.closest(`
        .tools-section,
        .about-section-home,
        .about-hero,
        .about-pillars-section,
        .about-coming-soon-section,
        .about-page-wrap,
        .about-page-body,
        .delhi-page-wrap,
        .delhi-dashboard-layout,
        .site-footer,
        .bento-card,
        .pillar-card,
        .arch-card,
        .teaser-card
      `);

      if (darkContainer) {
        newTheme = "dark";
      } else {
        // 3. Computed RGB background luminance check
        let curr = targetEl;
        while (curr && curr !== document.body && curr !== document.documentElement) {
          const bg = window.getComputedStyle(curr).backgroundColor;
          const lum = getLuminance(bg);
          if (lum !== null) {
            newTheme = lum < 128 ? "dark" : "light";
            break;
          }
          curr = curr.parentElement;
        }
      }
    }

    // Apply smooth theme transition
    if (newTheme !== currentTheme) {
      currentTheme = newTheme;

      if (newTheme === "dark") {
        spotlightEl.classList.remove("theme-light");
        spotlightEl.classList.add("theme-dark");
        if (cursorContainer) {
          cursorContainer.classList.remove("cursor-theme-light");
          cursorContainer.classList.add("cursor-theme-dark");
        }
      } else {
        spotlightEl.classList.remove("theme-dark");
        spotlightEl.classList.add("theme-light");
        if (cursorContainer) {
          cursorContainer.classList.remove("cursor-theme-dark");
          cursorContainer.classList.add("cursor-theme-light");
        }
      }
    }
  }

  /**
   * 4. Animation loop using requestAnimationFrame and smooth LERP
   */
  function render() {
    // Smooth LERP calculations
    spotlightX += (mouseX - spotlightX) * 0.06;
    spotlightY += (mouseY - spotlightY) * 0.06;

    dotX += (mouseX - dotX) * 0.65;
    dotY += (mouseY - dotY) * 0.65;

    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;

    // Calculate mouse velocity
    const vx = mouseX - prevX;
    const vy = mouseY - prevY;
    const speed = Math.sqrt(vx * vx + vy * vy);

    if (speed > 1.2) {
      // Calculate angle from velocity vector + 45 deg to align SVG tip
      const angleRad = Math.atan2(vy, vx);
      targetAngle = (angleRad * 180) / Math.PI + 45;
    }

    // Smooth angle interpolation (handling 360 wrap)
    let diff = (targetAngle - currentAngle) % 360;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    currentAngle += diff * 0.15;

    prevX = mouseX;
    prevY = mouseY;

    // Apply hardware-accelerated 3D transforms
    if (spotlightEl) {
      spotlightEl.style.transform = `translate3d(${spotlightX}px, ${spotlightY}px, 0)`;
    }

    if (cursorDot) {
      cursorDot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
    }

    if (cursorRing) {
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    }

    if (planeIcon) {
      planeIcon.style.transform = `rotate(${currentAngle}deg)`;
    }

    rafId = requestAnimationFrame(render);
  }

  /**
   * 5. Single Global Event Listeners for Movement, Context Adaptation & Hover States
   */
  function setupEventListeners() {
    // Mouse Move & Theme Detection (Single Global Listener)
    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        if (spotlightEl) spotlightEl.style.opacity = "1";
        if (cursorContainer) cursorContainer.style.opacity = "1";
      }

      updateThemeContext(e.target);
    }, { passive: true });

    // Window Mouse Leave & Enter
    document.addEventListener("mouseleave", () => {
      isVisible = false;
      if (spotlightEl) spotlightEl.style.opacity = "0";
      if (cursorContainer) cursorContainer.style.opacity = "0";
    });

    document.addEventListener("mouseenter", () => {
      isVisible = true;
      if (spotlightEl) spotlightEl.style.opacity = "1";
      if (cursorContainer) cursorContainer.style.opacity = "1";
    });

    // Delegated Hover Detection for Interactive Elements
    const interactiveSelector = `
      a, button, input, textarea, select, [role="button"],
      .bento-card, .pillar-card, .arch-card, .teaser-card,
      .btn-hero-primary, .btn-hero-secondary, .btn-auth-pill,
      .landmark-card, .hotline-row, .pricing-tab,
      .map-control-btn, .hud-tag, .clickable, .hero-headline-wrap,
      .city-card, .hotline-card, .tab-btn
    `;

    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest(interactiveSelector);
      if (target && !isHovering) {
        isHovering = true;
        if (cursorContainer) cursorContainer.classList.add("travel-cursor-hover");
      }
    }, { passive: true });

    document.addEventListener("mouseout", (e) => {
      const target = e.target.closest(interactiveSelector);
      if (target && isHovering) {
        // Check if leaving to another interactive element
        const related = e.relatedTarget ? e.relatedTarget.closest(interactiveSelector) : null;
        if (!related) {
          isHovering = false;
          if (cursorContainer) cursorContainer.classList.remove("travel-cursor-hover");
        }
      }
    }, { passive: true });
  }

  /**
   * 6. Universal Initialization
   */
  function init() {
    createCursorElements();

    // Immediate initial theme detection based on body / main data-theme / page classes
    const bodyTheme = document.body ? document.body.getAttribute("data-theme") : null;
    const mainTheme = document.querySelector("main") ? document.querySelector("main").getAttribute("data-theme") : null;
    const isDarkPage = (document.body && (document.body.classList.contains("about-page-body") || document.body.classList.contains("delhi-page-wrap"))) ||
                       bodyTheme === "dark" || 
                       mainTheme === "dark";

    currentTheme = isDarkPage ? "dark" : "light";
    if (spotlightEl) {
      spotlightEl.className = `ambient-spotlight theme-${currentTheme}`;
      spotlightEl.style.opacity = "1";
    }
    if (cursorContainer) {
      cursorContainer.className = `travel-cursor-container cursor-theme-${currentTheme}`;
      cursorContainer.style.opacity = "1";
    }

    setupEventListeners();
    rafId = requestAnimationFrame(render);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Global Public API for teardown / programmatic theme control
  window.SafeRoamCursor = {
    destroy: function () {
      if (rafId) cancelAnimationFrame(rafId);
      if (spotlightEl && spotlightEl.parentNode) spotlightEl.parentNode.removeChild(spotlightEl);
      if (cursorContainer && cursorContainer.parentNode) cursorContainer.parentNode.removeChild(cursorContainer);
      window.__safeRoamCursorInitialized = false;
    },
    setTheme: function (theme) {
      if (theme === "dark" || theme === "light") {
        currentTheme = theme;
        if (spotlightEl) {
          spotlightEl.className = `ambient-spotlight theme-${theme}`;
        }
        if (cursorContainer) {
          cursorContainer.className = `travel-cursor-container cursor-theme-${theme}${isHovering ? " travel-cursor-hover" : ""}`;
        }
      }
    }
  };
})();
