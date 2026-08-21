/**
 * SafeRoam Main Logic & Interactivity
 * Powers Leaflet Geospatial Risk Map, Pinterest Radar Grid, and Regional Trust Score Gauges.
 */

document.addEventListener("DOMContentLoaded", () => {
  initGlobalNav();
  initCard3DTilt();

  // Route page-specific initialization
  const path = window.location.pathname.toLowerCase();

  if (path.endsWith("delhi.html") || document.getElementById("delhi-scam-map")) {
    initDelhiDashboard();
  } else {
    if (document.getElementById("explore-city-grid")) {
      initExplorePage();
    }
    if (path.endsWith("index.html") || path === "/" || path.endsWith("") || document.getElementById("hero-globe-canvas")) {
      initHomePage();
    }
  }
});

/* ==========================================================================
   Global Navigation
   ========================================================================== */
function initGlobalNav() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentPath || (currentPath === "" && href === "index.html")) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // Mobile Menu Toggle if present
  const menuBtn = document.querySelector(".mobile-menu-btn");
  const mainNav = document.querySelector(".main-nav");
  if (menuBtn && mainNav) {
    menuBtn.addEventListener("click", () => {
      const isVisible = mainNav.style.display === "flex";
      mainNav.style.display = isVisible ? "none" : "flex";
      mainNav.style.flexDirection = "column";
      mainNav.style.position = "absolute";
      mainNav.style.top = "76px";
      mainNav.style.left = "0";
      mainNav.style.width = "100%";
      mainNav.style.background = "#12151B";
      mainNav.style.padding = "20px";
      mainNav.style.borderBottom = "1px solid #1e283d";
    });
  }
}

/* ==========================================================================
   Home Page Interactions & Bento Grid Micro-Interactions
   ========================================================================== */
function initHomePage() {
  const scrollBtn = document.querySelector(".scroll-indicator");
  if (scrollBtn) {
    scrollBtn.addEventListener("click", (e) => {
      e.preventDefault();
      const toolsSection = document.getElementById("our-tools-section");
      if (toolsSection) {
        toolsSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  initCard3DTilt();
  initBentoScoreAnimation();
  initMiniPricingWidget();
  initExplorePreview();
}

/**
 * Interactive 3D Card Tilt & Cursor Spotlight Glow
 * Applied across Bento Grid cards, Platform Architecture cards, and Roadmap cards.
 */
function initCard3DTilt() {
  const cards = document.querySelectorAll(".bento-card, .pillar-card, .arch-card, .teaser-card, .pricing-anomaly-card, .safety-score-card-wrapper, .radar-card, .heatmap-engine-card, .gauge-card");
  if (!cards.length) return;

  const isDelhiPage = document.body && (
    document.body.classList.contains("delhi-body-root") ||
    document.body.classList.contains("delhi-page-wrap") ||
    window.location.pathname.includes("delhi.html")
  );

  cards.forEach((card) => {
    let bounds = null;
    let isHovered = false;

    function onMouseMove(e) {
      if (!bounds) bounds = card.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const y = e.clientY - bounds.top;

      // Update cursor glow custom properties (keeps the component spotlight glow effect active)
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      // On delhi.html, keep glowing but remove physical 3D tilt and translateY motion
      if (isDelhiPage) {
        return;
      }

      // Calculate 3D tilt angles for other pages
      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;
      const rotateX = ((y - centerY) / centerY) * -7.5;
      const rotateY = ((x - centerX) / centerX) * 7.5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
    }

    card.addEventListener("mouseenter", () => {
      bounds = card.getBoundingClientRect();
      isHovered = true;
    });

    card.addEventListener("mousemove", onMouseMove, { passive: true });

    card.addEventListener("mouseleave", () => {
      isHovered = false;
      bounds = null;
      if (!isDelhiPage) {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)";
        setTimeout(() => {
          if (!isHovered) {
            card.style.transform = "";
          }
        }, 280);
      }
    });
  });
}

/**
 * Safety Score Card: 0 -> 93% Count-Up & Radial Stroke Animation
 */
function initBentoScoreAnimation() {
  const scoreCard = document.getElementById("card-bento-score");
  const scoreNum = document.getElementById("bento-score-num");
  const scoreCircle = document.getElementById("bento-score-circle");
  if (!scoreCard || !scoreNum || !scoreCircle) return;

  let hasAnimated = false;
  const targetScore = 93;
  const circumference = 314; // 2 * PI * 50
  const targetOffset = circumference * (1 - targetScore / 100); // 21.98

  function runScoreAnimation() {
    if (hasAnimated) return;
    hasAnimated = true;

    const duration = 1800; // ms
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);

      const currentScore = Math.round(ease * targetScore);
      scoreNum.textContent = currentScore;

      const currentOffset = circumference - (circumference - targetOffset) * ease;
      scoreCircle.style.strokeDashoffset = currentOffset;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        scoreNum.textContent = targetScore;
        scoreCircle.style.strokeDashoffset = targetOffset;
        scoreCircle.classList.add("gauge-complete");
      }
    }

    requestAnimationFrame(step);
  }

  // Trigger on scroll via IntersectionObserver
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runScoreAnimation();
          observer.unobserve(scoreCard);
        }
      });
    },
    { threshold: 0.35 }
  );

  observer.observe(scoreCard);
}

/**
 * Travel Pricing Checker Card: Live Route Simulation & Calculation Ticker
 */
function initMiniPricingWidget() {
  const pricingCard = document.getElementById("card-bento-pricing");
  const tabs = document.querySelectorAll("#pricing-demo-tabs .pricing-tab");
  const fairPriceEl = document.getElementById("pricing-demo-fair");
  const toutPriceEl = document.getElementById("pricing-demo-tout");
  const savingsPill = document.getElementById("pricing-savings-pill");
  const statusPill = document.getElementById("pricing-live-status");
  const statusDot = document.getElementById("pricing-status-dot");
  const statusText = document.getElementById("pricing-status-text");

  if (!tabs.length || !fairPriceEl || !toutPriceEl) return;

  const routes = {
    airport: {
      fairTarget: 450,
      toutTarget: 1450,
      fairDisplay: "₹450",
      toutDisplay: "₹1,450",
      savings: "SAVE UP TO 70%",
      trapBadge: "⚠️ TOURIST TRAP (3.2x)",
      statusLabel: "Airport Terminal 3 Corridor Verified"
    },
    autorickshaw: {
      fairTarget: 95,
      toutTarget: 380,
      fairDisplay: "₹95",
      toutDisplay: "₹380",
      savings: "SAVE UP TO 75%",
      trapBadge: "⚠️ TOURIST TRAP (4.0x)",
      statusLabel: "Connaught Place to Old Delhi Verified"
    },
    monument: {
      fairTarget: 500,
      toutTarget: 2200,
      fairDisplay: "₹500 / person",
      toutDisplay: "₹2,200 / person",
      savings: "SAVE UP TO 77%",
      trapBadge: "⚠️ TOURIST TRAP (4.4x)",
      statusLabel: "Official ASI Monument Pass Verified"
    }
  };

  let isSimulating = false;

  function runSimulation(routeKey) {
    const data = routes[routeKey] || routes.airport;

    // 1. Phase 1: Analyzing Status
    if (statusDot) {
      statusDot.className = "status-indicator-dot analyzing";
    }
    if (statusText) {
      statusText.textContent = "Analyzing Route GPS & Traffic Density...";
    }
    if (savingsPill) {
      savingsPill.textContent = "CALCULATING...";
    }

    // 2. Animated Price Ticker Counting Down from High Tout to Fair Rate
    const duration = 1400; // ms
    const startTime = performance.now();
    const startTout = data.toutTarget;
    const targetFair = data.fairTarget;

    function stepPrice(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - progress, 3);

      const currentVal = Math.round(startTout - (startTout - targetFair) * ease);
      fairPriceEl.textContent = `₹${currentVal.toLocaleString()}`;

      if (progress < 1) {
        requestAnimationFrame(stepPrice);
      } else {
        fairPriceEl.textContent = data.fairDisplay;
        toutPriceEl.textContent = data.toutDisplay;
        if (savingsPill) savingsPill.textContent = data.savings;

        // 3. Phase 2: Verified Status
        if (statusDot) {
          statusDot.className = "status-indicator-dot verified";
        }
        if (statusText) {
          statusText.textContent = `🟢 ${data.statusLabel} ✓`;
        }
        isSimulating = false;
      }
    }

    requestAnimationFrame(stepPrice);
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.preventDefault();
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      const routeKey = tab.getAttribute("data-route");
      runSimulation(routeKey);
    });
  });

  // Trigger initial live simulation when scrolled into view
  if (pricingCard) {
    let triggered = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !triggered) {
            triggered = true;
            runSimulation("airport");
            observer.unobserve(pricingCard);
          }
        });
      },
      { threshold: 0.35 }
    );
    observer.observe(pricingCard);
  }
}

/* ==========================================================================
   Explore Page Interactions
   ========================================================================== */
function initExplorePage() {
  const cityGrid = document.getElementById("explore-city-grid");

  // Render City Cards from SafeRoamData
  if (cityGrid && window.SafeRoamData && window.SafeRoamData.exploreCities) {
    cityGrid.innerHTML = window.SafeRoamData.exploreCities
      .map((city) => {
        const isLive = city.active;
        return `
          <a href="${city.href}" class="city-card ${isLive ? "active-city" : "disabled-city"}" data-city-id="${city.id}">
            <img src="${city.image}" alt="${city.name}" class="city-card-bg" loading="lazy" />
            <div class="city-card-overlay">
              <div class="city-card-top">
                <span class="city-name-serif">${city.name}</span>
                <span class="arrow-circle-badge">↗</span>
              </div>
              <div class="city-card-bottom">
                <span class="city-status-badge ${isLive ? "badge-live" : "badge-soon"}">${city.badge}</span>
              </div>
            </div>
          </a>
        `;
      })
      .join("");

    // Attach click feedback for disabled cities
    const disabledCards = cityGrid.querySelectorAll(".disabled-city");
    disabledCards.forEach((card) => {
      card.addEventListener("click", (e) => {
        e.preventDefault();
        showToast("📍 Baseline data gathering in progress for this city. Explore Delhi for live data.");
      });
    });
  }
}

/**
 * Homepage: Horizontally Scrollable Explore Preview Carousel & Filter Pills
 */
function initExplorePreview() {
  const track = document.getElementById("home-explore-track");
  const prevBtn = document.getElementById("explore-scroll-prev");
  const nextBtn = document.getElementById("explore-scroll-next");
  const pills = document.querySelectorAll(".explore-pills-bar .explore-pill");

  if (!track || !window.SafeRoamData || !window.SafeRoamData.exploreCities) return;

  // Render City Cards from shared SafeRoamData dataset
  track.innerHTML = window.SafeRoamData.exploreCities
    .map((city) => {
      const isLive = city.active;
      return `
        <a href="${city.href}" class="city-card ${isLive ? "active-city" : "disabled-city"}" data-city-id="${city.id}">
          <img src="${city.image}" alt="${city.name}" class="city-card-bg" loading="lazy" />
          <div class="city-card-overlay">
            <div class="city-card-top">
              <span class="city-name-serif">${city.name}</span>
              <span class="arrow-circle-badge">↗</span>
            </div>
            <div class="city-card-bottom">
              <span class="city-status-badge ${isLive ? "badge-live" : "badge-soon"}">${city.badge}</span>
            </div>
          </div>
        </a>
      `;
    })
    .join("");

  // Disabled city card click feedback
  const disabledCards = track.querySelectorAll(".disabled-city");
  disabledCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      e.preventDefault();
      showToast("📍 Baseline data gathering in progress for this city. Explore Delhi for live data.");
    });
  });

  // Carousel navigation buttons (Smooth scroll by 320px)
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      track.scrollBy({ left: -320, behavior: "smooth" });
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      track.scrollBy({ left: 320, behavior: "smooth" });
    });
  }

  // Category filter pills toggle (Places, Food, Activities, Events)
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => {
        p.classList.remove("active");
        p.setAttribute("aria-selected", "false");
      });
      pill.classList.add("active");
      pill.setAttribute("aria-selected", "true");
    });
  });

  // Mouse drag-to-scroll support for desktop
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  track.addEventListener("mousedown", (e) => {
    isDown = true;
    startX = e.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;
  });
  track.addEventListener("mouseleave", () => {
    isDown = false;
  });
  track.addEventListener("mouseup", () => {
    isDown = false;
  });
  track.addEventListener("mousemove", (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.5;
    track.scrollLeft = scrollLeft - walk;
  });
}

/* ==========================================================================
   Delhi Dashboard: Heatmap, Pinterest Radar, & Regional Trust Scores
   ========================================================================== */
let delhiMap = null;
let activeZoneCircles = [];
let landmarkLayerGroup = null;

function initDelhiDashboard() {
  computeLandmarkSafetyScores();
  initLeafletHeatmap();
  renderCommunityRadar("ALL");
  initRadarCategoryFilter();
  renderRegionalSafetyScores();
  renderLandmarkSafetyIndex("ALL");
  initLandmarkIndexFilter();
}

/**
 * 1. Leaflet Map with CARTO Voyager (Google Maps Style) Tiles, NCT Delhi Boundary, & Zoom Landmark POIs
 */
function initLeafletHeatmap() {
  const mapElem = document.getElementById("delhi-scam-map");
  if (!mapElem || typeof L === "undefined") return;

  const delhiCenter = [28.6139, 77.2090];
  delhiMap = L.map("delhi-scam-map", {
    center: delhiCenter,
    zoom: 11,
    zoomControl: true,
    attributionControl: true
  });

  // CARTO Voyager Basemap Tiles (Colorful roads, green terrain, water bodies, place labels)
  L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://carto.com/">CARTO</a>, &copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors',
    subdomains: "abcd",
    maxZoom: 20
  }).addTo(delhiMap);

  // 1. Add Dashed NCT of Delhi Administrative Boundary (Image 2 style)
  let boundaryLayer = null;
  if (typeof window.DELHI_BOUNDARY_GEOJSON !== "undefined") {
    boundaryLayer = L.geoJSON(window.DELHI_BOUNDARY_GEOJSON, {
      style: {
        color: "#e5544a",
        weight: 2.2,
        dashArray: "6 6",
        fillColor: "#e5544a",
        fillOpacity: 0.018
      },
      interactive: false
    }).addTo(delhiMap);

    // Frame the map to the full Delhi administrative boundary
    try {
      delhiMap.fitBounds(boundaryLayer.getBounds(), {
        padding: [24, 24],
        maxZoom: 11
      });
    } catch (e) {
      console.warn("Could not fit bounds to Delhi boundary:", e);
    }
  }

  // 2. Custom Icon marker generator for Risk Zones (Severity Indicators)
  // 2. Custom Icon marker generator for Risk Zones (Severity Indicators with Glowing Rings)
  const createRiskMarkerIcon = (riskLevel) => {
    let color = "#E76F51"; // Terracotta / Severe
    let pulseGlow = "rgba(231, 111, 81, 0.45)";
    if (riskLevel === "moderate") {
      color = "#E9C46A"; // Amber
      pulseGlow = "rgba(233, 196, 106, 0.45)";
    }
    if (riskLevel === "low") {
      color = "#2A9D8F"; // Azure Teal / Safe
      pulseGlow = "rgba(42, 157, 143, 0.45)";
    }

    return L.divIcon({
      className: "custom-map-pin",
      html: `<div class="glowing-map-pin pin-${riskLevel}" style="
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background-color: ${color};
        border: 2.5px solid #ffffff;
        box-shadow: 0 0 14px ${pulseGlow}, 0 2px 8px rgba(0, 0, 0, 0.6);
        transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      "></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
  };

  // 3. Add Risk Zones & Radius Circles from SafeRoamData
  const zones = (window.SafeRoamData && window.SafeRoamData.heatmapZones) || [];

  zones.forEach((zone) => {
    let fillColor = zone.strokeColor || "#E76F51";
    let badgeClass = "popup-badge-severe";

    if (zone.riskLevel === "moderate") {
      fillColor = "#E9C46A";
      badgeClass = "popup-badge-moderate";
    } else if (zone.riskLevel === "low") {
      fillColor = "#2A9D8F";
      badgeClass = "popup-badge-low";
    }

    // Risk Radius Circle
    const circle = L.circle([zone.lat, zone.lng], {
      color: fillColor,
      fillColor: fillColor,
      fillOpacity: 0.22,
      weight: 1.5,
      radius: zone.radius
    }).addTo(delhiMap);

    // Center Marker Pin
    const marker = L.marker([zone.lat, zone.lng], {
      icon: createRiskMarkerIcon(zone.riskLevel)
    }).addTo(delhiMap);

    const popupHtml = `
      <div class="map-popup-card">
        <div class="popup-header">
          <div class="popup-title">${zone.name}</div>
          <span class="popup-badge ${badgeClass}">${zone.riskLabel}</span>
        </div>
        <div class="popup-tip"><strong>Top Threat:</strong> ${zone.primaryScams[0]}</div>
        <div class="popup-tip"><strong>Ground Reality:</strong> ${zone.wikivoyageTip}</div>
        <div class="popup-police-row">
          <span class="police-icon">🚨</span>
          <span><strong>Emergency Police Desk:</strong> 112 / +91-11-23345678 (Tourist Cell)</span>
        </div>
        <button class="popup-btn-filter" onclick="highlightZoneCard('${zone.id}')">
          View Safety Score (${zone.trustScore}/100) &amp; Radar
        </button>
      </div>
    `;

    circle.bindPopup(popupHtml);
    marker.bindPopup(popupHtml);

    activeZoneCircles.push({ circle, marker, zone });
  });

  // 4. Curated Tourist Landmarks POIs (Appear dynamically when zoom >= 13)
  initLandmarkPOILayer();

  // Simulated GPS Coordinate live ticker
  simulateGpsHUD();
}

/**
 * Landmark Safety Calculation & POI Layer
 * Computes deterministic safety scores derived from proximity to monitored risk zones.
 * - Severe risk zones: ~20–45
 * - Moderate risk zones: ~50–75
 * - Low risk zones: ~85–98
 */
let majorLandmarksLayerGroup = null;
let allLandmarksLayerGroup = null;

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function scoreForRisk(riskLevel, seedVal, distanceKm, baseScore) {
  if (riskLevel === "severe") {
    return Math.min(45, Math.max(20, Math.round(27 + (seedVal % 15))));
  } else if (riskLevel === "moderate") {
    return Math.min(75, Math.max(50, Math.round(56 + (seedVal % 17))));
  } else {
    return Math.min(98, Math.max(85, Math.round(88 + (seedVal % 9))));
  }
}

function computeLandmarkSafetyScores() {
  const zones = (window.SafeRoamData && window.SafeRoamData.heatmapZones) || [];
  const landmarks = window.DELHI_LANDMARKS || [];
  if (!landmarks.length) return landmarks;

  landmarks.forEach((landmark) => {
    let nearestZone = null;
    let minDistance = Infinity;

    zones.forEach((zone) => {
      const dist = getDistanceKm(landmark.lat, landmark.lng, zone.lat, zone.lng);
      if (dist < minDistance) {
        minDistance = dist;
        nearestZone = zone;
      }
    });

    const risk = nearestZone ? nearestZone.riskLevel : "moderate";
    const seed = hashString(landmark.name);
    const score = scoreForRisk(risk, seed, minDistance, nearestZone ? nearestZone.trustScore : 65);

    landmark.nearestZone = nearestZone ? (nearestZone.shortName || nearestZone.name) : "Central Delhi";
    landmark.nearestZoneObj = nearestZone;
    landmark.risk = risk;
    landmark.riskLevel = risk;
    landmark.riskLabel =
      risk === "severe" ? "Severe Risk" : risk === "moderate" ? "Moderate Risk" : "Low Risk";
    landmark.safetyScore = score;
    landmark.distanceToZoneKm = minDistance;
  });

  return landmarks;
}

function getLandmarkSvgIcon(iconType) {
  switch (iconType) {
    case "fort":
      return `<svg viewBox="0 0 24 24"><path d="M2 19V9l3 2V9l3 2V9l4-3 4 3v2l3-2v2l3-2v10H2zm8-4h4v4h-4v-4z"/></svg>`;
    case "memorial":
      return `<svg viewBox="0 0 24 24"><path d="M4 21h16v-2H4v2zm2-4h12V5c0-1.1-.9-2-2-2h-8c-1.1 0-2 .9-2 2v12zm3-10h6v8H9V7z"/></svg>`;
    case "mosque":
    case "tomb":
    case "shrine":
      return `<svg viewBox="0 0 24 24"><path d="M12 2C9.5 5 7 7.5 7 10.5c0 2.8 2.2 5 5 5s5-2.2 5-5C17 7.5 14.5 5 12 2zm-8 9h2v10H4V11zm14 0h2v10h-2V11zM8 17h8v4H8v-4z"/></svg>`;
    case "palace":
    case "museum":
      return `<svg viewBox="0 0 24 24"><path d="M12 1L2 6v2h20V6L12 1zM4 10v8h3v-8H4zm6 0v8h3v-8h-3zm6 0v8h3v-8h-3zM2 20v2h20v-2H2z"/></svg>`;
    case "park":
      return `<svg viewBox="0 0 24 24"><path d="M12 2C7.5 2 4 5.5 4 10c0 4.5 5.5 10.5 7.5 11.8.3.2.7.2 1 0C14.5 20.5 20 14.5 20 10c0-4.5-3.5-8-8-8zm-1 14h2v3h-2v-3z"/></svg>`;
    case "market":
      return `<svg viewBox="0 0 24 24"><path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h14v12z"/></svg>`;
    case "temple":
    default:
      return `<svg viewBox="0 0 24 24"><path d="M12 2L4 9v12h16V9l-8-7zm0 3.2L17.5 10H6.5L12 5.2zM10 19v-5h4v5h-4z"/></svg>`;
  }
}

function initLandmarkPOILayer() {
  if (!delhiMap || typeof window.DELHI_LANDMARKS === "undefined") return;

  majorLandmarksLayerGroup = L.layerGroup();
  allLandmarksLayerGroup = L.layerGroup();
  const landmarks = window.DELHI_LANDMARKS || [];

  const createLandmarkDivIcon = (landmark) => {
    const iconSvg = getLandmarkSvgIcon(landmark.iconType);
    const subName = landmark.localName || landmark.hindiName || "";

    return L.divIcon({
      className: "landmark-poi-marker",
      html: `
        <div class="landmark-poi-wrap" title="${landmark.name} (${subName}) • Trust Score: ${landmark.safetyScore}/100">
          <div class="landmark-poi-chip">
            <div class="landmark-poi-icon-box">${iconSvg}</div>
            <div class="landmark-poi-text">
              <span class="landmark-poi-name">${landmark.name}</span>
              ${subName ? `<span class="landmark-poi-sub">${subName}</span>` : ""}
            </div>
          </div>
          <div class="landmark-poi-pointer"></div>
        </div>
      `,
      iconSize: [140, 36],
      iconAnchor: [70, 36],
      popupAnchor: [0, -38]
    });
  };

  const createLandmarkPopupHtml = (landmark) => {
    const subName = landmark.localName || landmark.hindiName || "";
    const learnMoreUrl = landmark.link || `https://www.google.com/search?q=${encodeURIComponent(landmark.name + " Delhi")}`;
    const risk = landmark.risk || "moderate";
    const score = landmark.safetyScore || 70;

    let badgeClass = "popup-badge-moderate";
    if (risk === "severe") badgeClass = "popup-badge-severe";
    if (risk === "low") badgeClass = "popup-badge-low";

    return `
      <div class="landmark-popup-card">
        <div class="landmark-popup-header">
          <div class="landmark-popup-title-group">
            <span class="landmark-popup-title">${landmark.name}</span>
            ${subName ? `<span class="landmark-popup-hindi">${subName}</span>` : ""}
          </div>
          <span class="popup-badge ${badgeClass}">🛡️ ${score}/100 • ${landmark.riskLabel}</span>
        </div>
        <p class="landmark-popup-desc">${landmark.description || "Prominent historic landmark and cultural attraction in Delhi."}</p>
        <div class="landmark-popup-meta-grid">
          <div class="landmark-meta-item">
            <span class="landmark-meta-label">Nearest Threat Cluster</span>
            <span class="landmark-meta-val" style="color: ${risk === 'severe' ? '#ef4444' : risk === 'moderate' ? '#f59e0b' : '#10b981'}; font-weight: 700;">
              ${landmark.nearestZone} (${landmark.distanceToZoneKm ? landmark.distanceToZoneKm.toFixed(1) + ' km' : 'Direct'})
            </span>
          </div>
          <div class="landmark-meta-item">
            <span class="landmark-meta-label">Visiting Timings</span>
            <span class="landmark-meta-val">${landmark.timing || "Check schedule"}</span>
          </div>
          <div class="landmark-meta-item" style="grid-column: span 2;">
            <span class="landmark-meta-label">Entry & Ticketing Protocol</span>
            <span class="landmark-meta-val">${landmark.ticketNote || "Public Access / ASI"}</span>
          </div>
        </div>
        <div class="landmark-popup-footer">
          <a href="${learnMoreUrl}" target="_blank" rel="noopener noreferrer" class="landmark-learn-more-link">
            <span>Learn more</span>
            <span class="link-arrow">↗</span>
          </a>
        </div>
      </div>
    `;
  };

  // Build markers for both tiers
  landmarks.forEach((landmark) => {
    const icon = createLandmarkDivIcon(landmark);
    const popupHtml = createLandmarkPopupHtml(landmark);

    // Add to all landmarks group
    const markerAll = L.marker([landmark.lat, landmark.lng], { icon });
    markerAll.bindPopup(popupHtml);
    allLandmarksLayerGroup.addLayer(markerAll);

    // If marked as major/iconic, add to major landmarks group
    if (landmark.isMajor) {
      const markerMajor = L.marker([landmark.lat, landmark.lng], { icon });
      markerMajor.bindPopup(popupHtml);
      majorLandmarksLayerGroup.addLayer(markerMajor);
    }
  });

  // Dynamic zoom listener: tiered reveal
  const updateLandmarksVisibility = () => {
    const currentZoom = delhiMap.getZoom();

    if (currentZoom >= 13) {
      // Zoom >= 13: Show all 31 landmarks
      if (delhiMap.hasLayer(majorLandmarksLayerGroup)) {
        delhiMap.removeLayer(majorLandmarksLayerGroup);
      }
      if (!delhiMap.hasLayer(allLandmarksLayerGroup)) {
        delhiMap.addLayer(allLandmarksLayerGroup);
      }
    } else if (currentZoom >= 12) {
      // Zoom 12 - 12.9: Show iconic tier only
      if (delhiMap.hasLayer(allLandmarksLayerGroup)) {
        delhiMap.removeLayer(allLandmarksLayerGroup);
      }
      if (!delhiMap.hasLayer(majorLandmarksLayerGroup)) {
        delhiMap.addLayer(majorLandmarksLayerGroup);
      }
    } else {
      // Zoom < 12: Hide all landmarks to keep overview clean
      if (delhiMap.hasLayer(majorLandmarksLayerGroup)) {
        delhiMap.removeLayer(majorLandmarksLayerGroup);
      }
      if (delhiMap.hasLayer(allLandmarksLayerGroup)) {
        delhiMap.removeLayer(allLandmarksLayerGroup);
      }
    }
  };

  delhiMap.on("zoomend", updateLandmarksVisibility);
  updateLandmarksVisibility();
}

function simulateGpsHUD() {
  const hud = document.getElementById("gps-hud-coordinates");
  if (!hud) return;

  setInterval(() => {
    const latDelta = (Math.random() - 0.5) * 0.0004;
    const lngDelta = (Math.random() - 0.5) * 0.0004;
    const lat = (28.6139 + latDelta).toFixed(4);
    const lng = (77.2090 + lngDelta).toFixed(4);
    hud.innerHTML = `<span class="pulse-dot"></span> Simulated GPS: ${lat}° N, ${lng}° E`;
  }, 4000);
}

/**
 * 2. Community Radar — Supabase Live Query & Pinterest Multi-Column Grid Rendering
 * 
 * Features:
 * - Direct Live Supabase Query against 'community_radar' table
 * - Ordered by created_at DESC (newest first)
/**
 * ============================================================================
 * SafeRoam Community Radar Data Pipeline & Supabase Pagination Controller
 * ============================================================================
 * - Paginated loading: fetches initial 6 cards ordered by published_at DESC
 * - "Show More" button with live loading state & range-based appending
 * - Category filter reset: switches category and resets back to 6 items
 * - Complete Loading Skeleton, Error Diagnostics, and Empty State Handling
 */

let currentRadarCategory = "ALL";
let currentRadarOffset = 0;
const RADAR_PAGE_SIZE = 6;
let isRadarFetching = false;
let hasMoreRadarReports = true;

/**
 * Generate HTML string for an individual Community Radar card
 */
function createRadarCardHtml(report) {
  let tagClass = "tag-tools";
  if (report.category === "SCAMS") tagClass = "tag-scams";
  if (report.category === "ACTIVITIES") tagClass = "tag-activities";
  if (report.category === "PLACES") tagClass = "tag-places";
  if (report.category === "FOOD") tagClass = "tag-food";

  const safetyTipHtml = report.safetyTip
    ? `
    <div class="radar-safety-tip">
      <span class="tip-shield-icon">🛡️</span>
      <div class="tip-content-box">
        <span class="tip-label">Safety Tip</span>
        <span class="tip-text">${report.safetyTip}</span>
      </div>
    </div>
  `
    : "";

  const hashtagsHtml = (report.hashtags || [])
    .map((tag) => `<span class="radar-hashtag">${tag.startsWith("#") ? tag : `#${tag}`}</span>`)
    .join("");

  const authorInitial = ((report.author && report.author.name) ? report.author.name : "Community Traveler").charAt(0).toUpperCase();

  return `
    <article class="radar-card pillar-card" data-category="${report.category}" data-id="${report.id}">
      <div class="card-spotlight-glow"></div>
      <div class="radar-card-body">
        <div class="radar-card-header">
          <span class="radar-tag-left ${tagClass}">${report.category}</span>
          <span class="radar-tag-right">📍 ${report.location}</span>
        </div>
        <h3 class="radar-post-title">${report.title}</h3>
        <p class="radar-post-desc">${report.description}</p>
        ${safetyTipHtml}
        <div class="radar-hashtags-wrap">${hashtagsHtml}</div>
        <div class="radar-post-footer">
          <div class="post-author-info">
            <span class="author-avatar-initial">${authorInitial}</span>
            <div class="author-name-time">
              <span class="author-name">${report.author?.name || 'Community Traveler'}</span>
              <span>•</span>
              <span>${report.author?.timeAgo || 'Recently'}</span>
            </div>
          </div>
          <div class="post-actions-right">
            <button type="button" class="btn-like-heart" onclick="handleLikeClick(this, '${report.id}')" aria-label="Like report">
              <span class="heart-icon">❤️</span>
              <span class="like-count">${report.likes || 0}</span>
            </button>
            <button type="button" class="btn-share-icon" onclick="copyReportLink('${report.title.replace(/'/g, "\\'")}')" title="Share incident" aria-label="Share incident">
              🔗
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

/**
 * Ensure the Show More pagination button container exists in DOM
 */
function ensureRadarPaginationContainer() {
  let paginationWrap = document.getElementById("radar-pagination-wrap");
  const container = document.getElementById("radar-feed-container");
  if (!container) return null;

  if (!paginationWrap) {
    paginationWrap = document.createElement("div");
    paginationWrap.id = "radar-pagination-wrap";
    paginationWrap.className = "radar-pagination-wrap";
    paginationWrap.style.display = "none";
    paginationWrap.innerHTML = `
      <button type="button" class="btn-radar-show-more" id="btn-radar-show-more">
        <span class="btn-text">Show More</span>
      </button>
    `;
    container.parentNode.insertBefore(paginationWrap, container.nextSibling);

    const btn = paginationWrap.querySelector("#btn-radar-show-more");
    if (btn) {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        loadMoreCommunityRadar();
      });
    }
  } else {
    // Ensure listener is bound
    const btn = paginationWrap.querySelector("#btn-radar-show-more");
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = "true";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        loadMoreCommunityRadar();
      });
    }
  }

  return paginationWrap;
}

/**
 * Render initial 6 Community Radar items or reset on filter tab change
 */
async function renderCommunityRadar(filterCategory = "ALL", isReset = true) {
  const container = document.getElementById("radar-feed-container");
  if (!container) return;

  const paginationWrap = ensureRadarPaginationContainer();

  if (isReset) {
    currentRadarCategory = filterCategory;
    currentRadarOffset = 0;
    hasMoreRadarReports = true;

    if (paginationWrap) paginationWrap.style.display = "none";

    // 1. Render Loading State (Shimmer Skeleton Cards)
    container.innerHTML = `
      <div class="radar-skeleton-card" aria-hidden="true">
        <div class="skeleton-media"></div>
        <div class="skeleton-body">
          <div class="skeleton-line skeleton-title"></div>
          <div class="skeleton-line skeleton-desc-1"></div>
          <div class="skeleton-line skeleton-desc-2"></div>
        </div>
      </div>
      <div class="radar-skeleton-card" aria-hidden="true">
        <div class="skeleton-media"></div>
        <div class="skeleton-body">
          <div class="skeleton-line skeleton-title"></div>
          <div class="skeleton-line skeleton-desc-1"></div>
          <div class="skeleton-line skeleton-desc-2"></div>
        </div>
      </div>
    `;
  }

  let reports = [];
  let fetchError = null;
  let sourceTableName = "radar_items";
  let hasMore = false;

  // 2. Query Supabase Data Layer with .range(0, 5)
  try {
    if (!window.SafeRoamSupabase && window.SafeRoamSupabaseReady) {
      try {
        await Promise.race([
          window.SafeRoamSupabaseReady,
          new Promise((resolve) => setTimeout(resolve, 2500))
        ]);
      } catch (e) {}
    }

    if (!window.SafeRoamSupabase || typeof window.SafeRoamSupabase.fetchCommunityRadar !== "function") {
      for (let i = 0; i < 30; i++) {
        if (window.SafeRoamSupabase && typeof window.SafeRoamSupabase.fetchCommunityRadar === "function") {
          break;
        }
        await new Promise((r) => setTimeout(r, 60));
      }
    }

    if (window.SafeRoamSupabase && typeof window.SafeRoamSupabase.fetchCommunityRadar === "function") {
      const result = await window.SafeRoamSupabase.fetchCommunityRadar(currentRadarCategory, 0, RADAR_PAGE_SIZE);
      if (result && !result.error && Array.isArray(result.data)) {
        reports = result.data;
        sourceTableName = result.tableName || "radar_items";
        hasMore = Boolean(result.hasMore);
      } else if (result && result.error) {
        fetchError = result.error;
      }
    } else {
      fetchError = new Error("Supabase bridge module (js/supabase-client.js) could not load. Please check your internet connection or browser console for script loading blocks.");
    }
  } catch (err) {
    fetchError = err;
  }

  // 3. Handle Error State
  if (fetchError) {
    const errorDetails = fetchError.message || JSON.stringify(fetchError);
    const errorCode = fetchError.code ? `[Code: ${fetchError.code}] ` : "";
    const errorHint = fetchError.hint ? `\nHint: ${fetchError.hint}` : "";

    console.error("[SafeRoam Supabase] Community Radar fetch failed:", fetchError);
    if (paginationWrap) paginationWrap.style.display = "none";

    container.innerHTML = `
      <div class="radar-state-box state-error">
        <span class="radar-state-icon">⚠️</span>
        <h3 class="radar-state-title">Supabase Live Connection Error</h3>
        <p class="radar-state-desc">
          Failed to fetch live Community Radar items from Supabase database.
        </p>
        <div class="radar-error-code">
          <strong>Error:</strong> ${errorCode}${errorDetails}${errorHint}
        </div>
        <div class="radar-state-desc" style="font-size: 12px; color: #cbd5e1; text-align: left; max-width: 540px;">
          <strong>Troubleshooting checklist:</strong>
          <ul style="margin: 6px 0 0 16px; padding: 0;">
            <li>Ensure <code>SUPABASE_URL</code> and <code>SUPABASE_ANON_KEY</code> are populated in your <code>js/env.js</code> or <code>.env</code> file.</li>
            <li>Verify table <code>radar_items</code> exists in your Supabase SQL editor.</li>
            <li>Confirm Row Level Security (RLS) has a public SELECT policy enabled: <br/><code>CREATE POLICY "Allow public read" ON radar_items FOR SELECT USING (true);</code></li>
          </ul>
        </div>
        <div class="radar-state-actions">
          <button type="button" class="radar-state-retry-btn" onclick="renderCommunityRadar('${currentRadarCategory}', true)">
            🔄 Retry Live Fetch
          </button>
          <button type="button" class="radar-state-secondary-btn" onclick="renderCommunityRadarMock('${currentRadarCategory}')">
            📦 Load Local Mock Data (Dev Preview)
          </button>
        </div>
      </div>
    `;
    return;
  }

  // 4. Handle Empty State
  if (!reports || reports.length === 0) {
    if (paginationWrap) paginationWrap.style.display = "none";
    container.innerHTML = `
      <div class="radar-state-box">
        <span class="radar-state-icon">📡</span>
        <h3 class="radar-state-title">0 Community Reports Found</h3>
        <p class="radar-state-desc">
          Connected to Supabase table "<code>${sourceTableName}</code>", but 0 rows were found for category "<strong>${currentRadarCategory}</strong>".
        </p>
        <p class="radar-state-desc" style="font-size: 12px; color: #94a3b8;">
          Insert flashcard rows into the <code>radar_items</code> table via Supabase Dashboard to populate this feed.
        </p>
        <div class="radar-state-actions">
          <button type="button" class="radar-state-retry-btn" onclick="renderCommunityRadar('ALL', true)">
            View All Categories
          </button>
          <button type="button" class="radar-state-secondary-btn" onclick="renderCommunityRadar('${currentRadarCategory}', true)">
            🔄 Refresh
          </button>
        </div>
      </div>
    `;
    return;
  }

  // 5. Render Initial 6 Flashcards
  container.innerHTML = reports.map(createRadarCardHtml).join("");
  currentRadarOffset = reports.length;
  hasMoreRadarReports = hasMore;

  // 6. Update Show More Button Visibility
  if (paginationWrap) {
    const btn = paginationWrap.querySelector("#btn-radar-show-more");
    if (btn) {
      btn.innerHTML = `<span class="btn-text">Show More</span>`;
      btn.disabled = false;
    }
    paginationWrap.style.display = hasMoreRadarReports ? "flex" : "none";
  }

  // Re-attach 3D Spotlight Tilt
  initCard3DTilt();
}

/**
 * Load Next 6 Community Radar Cards and Append to Grid
 */
async function loadMoreCommunityRadar() {
  if (isRadarFetching || !hasMoreRadarReports) return;

  const container = document.getElementById("radar-feed-container");
  const paginationWrap = ensureRadarPaginationContainer();
  const showMoreBtn = paginationWrap ? paginationWrap.querySelector("#btn-radar-show-more") : null;

  isRadarFetching = true;

  // Show Loading State on Button
  if (showMoreBtn) {
    showMoreBtn.disabled = true;
    showMoreBtn.innerHTML = `
      <span class="btn-spinner">⏳</span>
      <span class="btn-text">Loading...</span>
    `;
  }

  try {
    if (!window.SafeRoamSupabase || typeof window.SafeRoamSupabase.fetchCommunityRadar !== "function") {
      throw new Error("Supabase client is not available.");
    }

    const result = await window.SafeRoamSupabase.fetchCommunityRadar(
      currentRadarCategory,
      currentRadarOffset,
      RADAR_PAGE_SIZE
    );

    if (result && !result.error && Array.isArray(result.data)) {
      const newReports = result.data;

      if (newReports.length > 0) {
        const newCardsHtml = newReports.map(createRadarCardHtml).join("");
        container.insertAdjacentHTML("beforeend", newCardsHtml);

        currentRadarOffset += newReports.length;
        hasMoreRadarReports = Boolean(result.hasMore && newReports.length === RADAR_PAGE_SIZE);

        initCard3DTilt();
      } else {
        hasMoreRadarReports = false;
      }
    } else if (result && result.error) {
      console.error("[SafeRoam Supabase] Show More fetch failed:", result.error);
      if (typeof window.showToastNotification === "function") {
        window.showToastNotification("Failed to load more reports. Please try again.");
      }
    }
  } catch (err) {
    console.error("[SafeRoam Supabase] Error loading more reports:", err);
  } finally {
    isRadarFetching = false;

    if (showMoreBtn) {
      showMoreBtn.disabled = false;
      showMoreBtn.innerHTML = `<span class="btn-text">Show More</span>`;
    }

    if (paginationWrap) {
      paginationWrap.style.display = hasMoreRadarReports ? "flex" : "none";
    }
  }
}

window.loadMoreCommunityRadar = loadMoreCommunityRadar;

/**
 * Optional Helper for Local Mock Preview if requested by user
 */
function renderCommunityRadarMock(filterCategory = "ALL") {
  const container = document.getElementById("radar-feed-container");
  if (!container || !window.SafeRoamData || !window.SafeRoamData.radarReports) return;

  const mockReports = window.SafeRoamData.radarReports.filter((rep) => {
    if (filterCategory === "ALL") return true;
    return rep.category.toUpperCase() === filterCategory.toUpperCase();
  });

  const cardsHtml = mockReports.slice(0, 6).map(createRadarCardHtml).join("");
  container.innerHTML = cardsHtml;

  const paginationWrap = ensureRadarPaginationContainer();
  if (paginationWrap) {
    paginationWrap.style.display = mockReports.length > 6 ? "flex" : "none";
  }

  initCard3DTilt();
}

window.renderCommunityRadarMock = renderCommunityRadarMock;

function initRadarCategoryFilter() {
  const filterChips = document.querySelectorAll(".cat-filter-chip");
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filterChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      const cat = chip.getAttribute("data-category") || "ALL";
      renderCommunityRadar(cat, true); // Reset pagination to initial 6
    });
  });
}

window.renderCommunityRadar = renderCommunityRadar;

window.highlightZoneCard = function (zoneId) {
  // Highlight regional safety score card
  const scoreCards = document.querySelectorAll(".gauge-card");
  scoreCards.forEach((c) => c.classList.remove("highlighted-zone"));

  const targetCard = document.getElementById(`score-card-${zoneId}`);
  if (targetCard) {
    targetCard.classList.add("highlighted-zone");
    targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
    showToast(`📍 Focused on ${zoneId.replace("_", " ").toUpperCase()} Trust Score`);
  }
};

window.handleLikeClick = function (btn, reportId) {
  const countSpan = btn.querySelector(".like-count");
  if (!countSpan) return;

  const isLiked = btn.classList.contains("liked");
  let currentCount = parseInt(countSpan.textContent, 10);

  if (isLiked) {
    btn.classList.remove("liked");
    countSpan.textContent = currentCount - 1;
  } else {
    btn.classList.add("liked");
    countSpan.textContent = currentCount + 1;
  }
};

window.copyReportLink = function (title) {
  showToast(`📋 Copied report link: "${title.slice(0, 30)}..."`);
};

/**
 * 3. Regional Safety Score Circular Gauges (Image 3 Style)
 */
function renderRegionalSafetyScores() {
  const container = document.getElementById("regional-scores-grid");
  if (!container || !window.SafeRoamData || !window.SafeRoamData.heatmapZones) return;

  const zones = window.SafeRoamData.heatmapZones;
  const radius = 60;
  const circumference = 2 * Math.PI * radius; // approx 377

  container.innerHTML = zones
    .map((zone) => {
      const score = zone.trustScore;
      const offset = circumference - (score / 100) * circumference;
      let strokeColor = "#E76F51"; // Terracotta
      let captionClass = "caption-severe";

      if (zone.riskLevel === "moderate") {
        strokeColor = "#E9C46A"; // Amber
        captionClass = "caption-moderate";
      } else if (zone.riskLevel === "low") {
        strokeColor = "#2A9D8F"; // Teal
        captionClass = "caption-low";
      }

      return `
        <div class="gauge-card pillar-card" id="score-card-${zone.id}">
          <div class="card-spotlight-glow"></div>
          <div class="gauge-card-header">
            <h3 class="gauge-zone-name">${zone.shortName || zone.name}</h3>
            <span class="gauge-incidents-chip">${zone.reportedIncidents} Reports</span>
          </div>

          <div class="gauge-visual-wrap">
            <svg class="gauge-svg" viewBox="0 0 160 160">
              <!-- Background Track -->
              <circle
                class="gauge-track-circle"
                cx="80"
                cy="80"
                r="${radius}"
              />
              <!-- Progress Meter Arc -->
              <circle
                class="gauge-meter-circle"
                cx="80"
                cy="80"
                r="${radius}"
                stroke="${strokeColor}"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${offset}"
              />
            </svg>

            <!-- Center Content -->
            <div class="gauge-center-content">
              <span class="gauge-number">${score}</span>
              <span class="gauge-label">TRUST SCORE</span>
            </div>
          </div>

          <!-- Bottom Risk Caption Pill (Image 3) -->
          <div class="gauge-caption-pill ${captionClass}">
            ${zone.statusCaption}
          </div>

          <p class="gauge-summary-text">
            <strong>Key Threat:</strong> ${zone.primaryScams[0]}
          </p>
        </div>
      `;
    })
    .join("");

  // Re-attach 3D Tilt & Cursor Glow
  initCard3DTilt();
}

/**
 * 4. Landmark Safety Index Subsection Rendering (Compact scannable list)
 * Sorted by safetyScore (lowest / riskiest first) to highlight caution-worthy landmarks.
 */
function renderLandmarkSafetyIndex(filterCategory = "ALL") {
  const container = document.getElementById("landmark-safety-list-container");
  if (!container || typeof window.DELHI_LANDMARKS === "undefined") return;

  let landmarks = [...window.DELHI_LANDMARKS];

  // Filter by risk tier if specified
  if (filterCategory !== "ALL") {
    landmarks = landmarks.filter((l) => l.risk === filterCategory);
  }

  // Sort ascending by safety score (lowest / highest threat first)
  landmarks.sort((a, b) => (a.safetyScore || 0) - (b.safetyScore || 0));

  if (landmarks.length === 0) {
    container.innerHTML = `
      <div style="padding: 24px; text-align: center; color: #94a3b8; font-size: 12.5px; background: #12151B; border: 1px solid rgba(255,255,255,0.08); border-radius: 8px;">
        No landmarks found matching filter "<strong>${filterCategory}</strong>".
      </div>
    `;
    return;
  }

  container.innerHTML = landmarks
    .map((landmark) => {
      const iconSvg = getLandmarkSvgIcon(landmark.iconType);
      const subName = landmark.localName || landmark.hindiName || "";
      const risk = landmark.risk || "moderate";
      const score = landmark.safetyScore || 70;
      const distStr = landmark.distanceToZoneKm ? `${landmark.distanceToZoneKm.toFixed(1)} km` : "Direct";

      return `
        <div class="landmark-index-row" onclick="focusLandmarkOnMap('${landmark.name.replace(/'/g, "\\'")}')" title="Click to locate ${landmark.name} on the map">
          <div class="landmark-row-left">
            <div class="landmark-row-icon-chip">${iconSvg}</div>
            <div class="landmark-row-names">
              <div class="landmark-row-primary">
                <span class="landmark-row-title">${landmark.name}</span>
                ${subName ? `<span class="landmark-row-local">(${subName})</span>` : ""}
              </div>
              <div class="landmark-row-zone-tag">
                <span>📍 Near ${landmark.nearestZone}</span>
                <span>•</span>
                <span>${distStr} away</span>
              </div>
            </div>
          </div>
          <div class="landmark-row-right">
            <span class="risk-chip ${risk}">${landmark.riskLabel}</span>
            <div class="landmark-row-score-pill score-${risk}">
              <strong>${score}</strong>
              <small>/100</small>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function initLandmarkIndexFilter() {
  const filterBtns = document.querySelectorAll("[data-landmark-filter]");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.getAttribute("data-landmark-filter") || "ALL";
      renderLandmarkSafetyIndex(filter);
    });
  });
}

/**
 * Click to Pan Map to Landmark and Open Popup
 */
window.focusLandmarkOnMap = function (landmarkName) {
  const landmarks = window.DELHI_LANDMARKS || [];
  const target = landmarks.find((l) => l.name === landmarkName);
  if (!target || !delhiMap) return;

  // Scroll to map card
  const mapCard = document.getElementById("delhi-scam-map-card");
  if (mapCard) {
    mapCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Pan and zoom to landmark (zoom >= 13 so landmark layer is active)
  delhiMap.setView([target.lat, target.lng], 14, { animate: true });

  setTimeout(() => {
    if (allLandmarksLayerGroup) {
      allLandmarksLayerGroup.eachLayer((layer) => {
        const latLng = layer.getLatLng();
        if (
          Math.abs(latLng.lat - target.lat) < 0.0002 &&
          Math.abs(latLng.lng - target.lng) < 0.0002
        ) {
          layer.openPopup();
        }
      });
    }
  }, 450);

  showToast(`📍 Focused on ${target.name} (${target.safetyScore}/100 Trust Score)`);
};

/* ==========================================================================
   Toast Notification Utility
   ========================================================================== */
function showToast(message) {
  let toast = document.getElementById("saferoam-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "saferoam-toast";
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: #12151B;
      color: #ffffff;
      border: 1px solid #2e3d59;
      padding: 12px 20px;
      border-radius: 10px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.6);
      font-size: 13.5px;
      font-family: var(--font-body);
      z-index: 9999;
      transition: all 0.3s ease;
      opacity: 0;
      transform: translateY(10px);
    `;
    document.body.appendChild(toast);
  }

  toast.innerHTML = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateY(0)";

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
  }, 3500);
}
