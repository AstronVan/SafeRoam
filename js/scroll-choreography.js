/**
 * SafeRoam - Lenis Smooth Scroll & Fluid Kinetic Hero Choreography
 * 
 * Features:
 * - Global Lenis smooth scrolling with GSAP ScrollTrigger & Ticker synchronization
 * - Clean, non-glitchy kinetic typography entrance on load (no discrete scroll toggling):
 *   - Line 1 ("Travel Smart."): Masked kinetic slide-up (y: 110% -> 0%) with snappy overshoot physics (back.out(1.4)) & 0.08s stagger
 *   - Line 2 ("Stay Safe."): Masked kinetic slide-up (y: 110% -> 0%) in vibrant terracotta with 0.08s stagger following Line 1 (+0.12s)
 *   - Subtitle, CTA buttons, and status badge: Smooth staggered fade-in & upward glide (y: 20px -> 0px, opacity: 0 -> 1)
 * - Smooth Scroll Parallax (During Scroll):
 *   - Left content block smoothly translates upward (y: 0 -> -50px) and gently fades (opacity: 1 -> 0.35) as user scrolls toward Our Tools
 * - Autonomous 3D Globe: Operates continuously on its own requestAnimationFrame idle rotation loop without stutter
 * - Clean teardown and reduced motion accessibility fallbacks
 */

(function () {
  "use strict";

  let lenisInstance = null;
  let heroScrollTriggerInstance = null;
  let heroEntranceTimeline = null;

  /**
   * 1. Initialize Lenis Smooth Scrolling & Bind to GSAP Ticker
   */
  function initSmoothScroll() {
    if (typeof Lenis === "undefined") {
      console.warn("Lenis library not detected. Falling back to native scrolling.");
      return null;
    }

    // Check for user reduced motion preference
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    lenisInstance = new Lenis({
      duration: prefersReducedMotion ? 0.01 : 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: !prefersReducedMotion,
      wheelMultiplier: 1,
      touchMultiplier: 1.8,
      infinite: false
    });

    // Synchronize Lenis scroll position with GSAP ScrollTrigger
    if (typeof ScrollTrigger !== "undefined") {
      lenisInstance.on("scroll", ScrollTrigger.update);
    }

    // Link GSAP ticker to Lenis requestAnimationFrame loop
    if (typeof gsap !== "undefined") {
      gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
      });
      // Disable lag smoothing to prevent stuttering on rapid scroll interactions
      gsap.ticker.lagSmoothing(0);
    }

    // Handle internal anchor clicks smoothly (e.g. #our-tools-section, #explore-section, #about-section)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", function (e) {
        const targetId = this.getAttribute("href");
        if (targetId && targetId !== "#") {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            lenisInstance.scrollTo(targetEl, { offset: -30, duration: 1.4 });
          }
        }
      });
    });

    return lenisInstance;
  }

  /**
   * 2. Hero Section Kinetic Entrance & Scroll Parallax
   */
  function initHeroChoreography() {
    if (typeof gsap === "undefined") {
      return;
    }

    const heroSection = document.querySelector(".hero-section");
    const heroContent = document.querySelector(".hero-content");
    if (!heroSection || !heroContent) return;

    // Elements to choreograph
    const kickerBadge = document.getElementById("hero-eyebrow");
    const line1Words = document.querySelectorAll(".jitter-line-1 .jitter-word");
    const line2Words = document.querySelectorAll(".jitter-line-2 .jitter-word");
    const heroSubtext = document.querySelector(".hero-subtext, .hero-subheading");
    const heroActions = document.querySelector(".hero-cta-group, .hero-actions-group");

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animTargets = [line1Words, line2Words, kickerBadge, heroActions].filter(Boolean);
    if (heroSubtext) animTargets.push(heroSubtext);

    if (prefersReducedMotion) {
      // Immediate full visibility for reduced motion preference
      gsap.set(animTargets, {
        opacity: 1,
        y: "0%",
        scale: 1,
        rotateX: 0,
        filter: "none"
      });
      return;
    }

    // Set initial masked positions for clean entrance
    gsap.set([line1Words, line2Words], {
      y: "115%",
      scale: 0.95,
      rotateX: 16,
      transformOrigin: "50% 100%",
      opacity: 1
    });

    if (kickerBadge) {
      gsap.set(kickerBadge, {
        opacity: 0,
        y: -10
      });
    }

    if (heroSubtext) {
      gsap.set(heroSubtext, {
        opacity: 0,
        y: 20
      });
    }

    if (heroActions) {
      gsap.set(heroActions, {
        opacity: 0,
        y: 24,
        scale: 0.97
      });
    }

    // Create high-impact kinetic entrance timeline on page load
    heroEntranceTimeline = gsap.timeline({
      delay: 0.1,
      defaults: { ease: "power3.out" }
    });

    if (kickerBadge) {
      heroEntranceTimeline.to(kickerBadge, {
        opacity: 1,
        y: 0,
        duration: 0.5
      });
    }

    // 2. Line 1 ("Travel Smart."): Snappy kinetic masked reveal
    heroEntranceTimeline.to(
      line1Words,
      {
        y: "0%",
        scale: 1.0,
        rotateX: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "back.out(1.4)"
      },
      "-=0.25"
    );

    // 3. Line 2 ("Stay Safe."): Follows with staggered slide-up & subtle overshoot
    heroEntranceTimeline.to(
      line2Words,
      {
        y: "0%",
        scale: 1.0,
        rotateX: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "back.out(1.3)"
      },
      "-=0.55"
    );

    // 4. Subtitle (if present)
    if (heroSubtext) {
      heroEntranceTimeline.to(
        heroSubtext,
        {
          opacity: 1,
          y: 0,
          duration: 0.6
        },
        "-=0.45"
      );
    }

    // 5. CTA action buttons
    if (heroActions) {
      heroEntranceTimeline.to(
        heroActions,
        {
          opacity: 1,
          y: 0,
          scale: 1.0,
          duration: 0.6,
          ease: "back.out(1.2)"
        },
        "-=0.45"
      );
    }

    // 7. Smooth Scroll Parallax (During Natural Page Scroll)
    if (typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);

      heroScrollTriggerInstance = gsap.to(heroContent, {
        scrollTrigger: {
          trigger: heroSection,
          start: "top top",
          end: "bottom top",
          scrub: 1, // Smooth catch-up with scroll
          invalidateOnRefresh: true
        },
        y: -50,
        opacity: 0.35,
        ease: "power1.out"
      });

      // Globe visual soft parallax shift
      const globeWrapper = document.getElementById("hero-3d-globe-wrapper");
      if (globeWrapper) {
        gsap.to(globeWrapper, {
          scrollTrigger: {
            trigger: heroSection,
            start: "top top",
            end: "bottom top",
            scrub: 1,
            invalidateOnRefresh: true
          },
          y: 35,
          ease: "power1.out"
        });
      }
    }
  }

  /**
   * 3. Interactive Floating Motion & Magnetic 3D Tilt for Hero Headline
   */
  function initHeroHeadlineInteractivity() {
    const headlineWrap = document.getElementById("hero-headline-interactive") || document.querySelector(".hero-headline");
    if (!headlineWrap) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    // Start ambient floating loop after initial kinetic entrance settles
    setTimeout(() => {
      headlineWrap.classList.add("hero-headline-float");
    }, 1100);

    let bounds = null;
    let isHovering = false;
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;
    let targetScale = 1;
    let currentScale = 1;
    let targetY = 0;
    let currentY = 0;
    let animFrameId = null;

    function updateSpring() {
      // Return to baseline floating loop when close enough to resting state
      if (!isHovering && Math.abs(currentRotX) < 0.02 && Math.abs(currentRotY) < 0.02 && Math.abs(currentScale - 1) < 0.002 && Math.abs(currentY) < 0.05) {
        headlineWrap.style.transform = "";
        headlineWrap.classList.remove("is-hovered");
        headlineWrap.classList.add("hero-headline-float");
        animFrameId = null;
        return;
      }

      // Spring damping interpolation (0.12)
      currentRotX += (targetRotX - currentRotX) * 0.12;
      currentRotY += (targetRotY - currentRotY) * 0.12;
      currentScale += (targetScale - currentScale) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      headlineWrap.style.transform = `perspective(1000px) rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg) translateY(${currentY.toFixed(2)}px) scale(${currentScale.toFixed(3)})`;

      animFrameId = requestAnimationFrame(updateSpring);
    }

    headlineWrap.addEventListener("mouseenter", () => {
      isHovering = true;
      bounds = headlineWrap.getBoundingClientRect();
      headlineWrap.classList.remove("hero-headline-float");
      headlineWrap.classList.add("is-hovered");
      targetScale = 1.02;
      targetY = -4;

      if (!animFrameId) {
        animFrameId = requestAnimationFrame(updateSpring);
      }
    });

    headlineWrap.addEventListener("mousemove", (e) => {
      if (!bounds) bounds = headlineWrap.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;

      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;

      // Magnetic 3D tilt calculation (-4deg to +4deg)
      targetRotX = ((y - centerY) / centerY) * -4;
      targetRotY = ((x - centerX) / centerX) * 4;

      if (!animFrameId) {
        animFrameId = requestAnimationFrame(updateSpring);
      }
    }, { passive: true });

    headlineWrap.addEventListener("mouseleave", () => {
      isHovering = false;
      bounds = null;
      targetRotX = 0;
      targetRotY = 0;
      targetScale = 1;
      targetY = 0;
    });
  }

  /**
   * 4. Global Initialization on DOM Ready
   */
  function init() {
    initSmoothScroll();
    initHeroChoreography();
    initHeroHeadlineInteractivity();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /**
   * 4. Expose clean public interface for teardown / routing
   */
  window.SafeRoamScroll = {
    getLenis: () => lenisInstance,
    getTimeline: () => heroEntranceTimeline,
    destroy: function () {
      if (heroEntranceTimeline) {
        heroEntranceTimeline.kill();
        heroEntranceTimeline = null;
      }
      if (heroScrollTriggerInstance && heroScrollTriggerInstance.scrollTrigger) {
        heroScrollTriggerInstance.scrollTrigger.kill();
      }
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      }
      if (lenisInstance) {
        lenisInstance.destroy();
        lenisInstance = null;
      }
    }
  };
})();
