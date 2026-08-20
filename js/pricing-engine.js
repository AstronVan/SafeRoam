/**
 * SafeRoam Pricing Anomaly & Route Sanity Engine (Upgraded)
 * - Multi-Modal Delhi Metro vs Auto/Cab comparison (Official DMRC Slabs + Last-Mile E-Rickshaw)
 * - Private Cab Surge Estimator (1.6x - 1.8x Multiplier)
 * - "Verify Live Fare on Uber" Deep Link Generator
 * - Driver "Show & Pay" Hindi Flashcard Modal
 * - Statistical Z-Scores against baseline rates per city in INR (₹)
 */

(function () {
  let currentCityKey = "delhi";
  let lastCalculatedGovtFare = 205;
  let lastPickupName = "IGI Airport T2 / T3";
  let lastDropName = "Connaught Place (Inner/Outer Circle)";
  let lastDistanceKm = 17.7;
  let lastPickupCoords = { lat: 28.5562, lng: 77.1000 };
  let lastDropCoords = { lat: 28.6280, lng: 77.2090 };

  document.addEventListener("DOMContentLoaded", () => {
    initPricingEngine();
    initDriverModalHandlers();
  });

  // Haversine formula to compute great-circle distance between coordinates
  function getHaversineDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Official DMRC Metro Fare Slabs
  function getDmrCFare(distanceKm) {
    if (distanceKm <= 2) return 10;
    if (distanceKm <= 5) return 20;
    if (distanceKm <= 12) return 30;
    if (distanceKm <= 21) return 40;
    if (distanceKm <= 32) return 50;
    return 60;
  }

  // Calculate Delhi Regulated Govt Meter Rates
  function calculateGovtMeterFare(serviceId, distanceKm) {
    const dist = Math.max(0.5, distanceKm);

    if (serviceId === "auto_rickshaw") {
      // Official Delhi Auto: ₹30 for first 1.5 km, ₹11 per km thereafter
      if (dist <= 1.5) return 30;
      return Math.round(30 + (dist - 1.5) * 11);
    } else if (serviceId === "airport_taxi") {
      // Official Delhi Taxi: ₹40 for first 1.0 km, ₹17 per km thereafter + airport parking toll allowance
      if (dist <= 1.0) return 40;
      return Math.round(40 + (dist - 1.0) * 17);
    } else if (serviceId === "private_day_cab") {
      // 8hr / 80km package base
      return 2000;
    } else if (serviceId === "heritage_guide") {
      return 1800;
    } else if (serviceId === "metro_express") {
      return 60;
    } else {
      // Default Taxi Meter Rate
      if (dist <= 1.0) return 40;
      return Math.round(40 + (dist - 1.0) * 17);
    }
  }

  function initPricingEngine() {
    const section = document.getElementById("pricing-engine-section");
    if (!section || typeof window.SafeRoamPricingData === "undefined") return;

    initCitySwitchers();
    populateServicesForCity(currentCityKey);

    const serviceSelect = document.getElementById("pricing-service-type");
    const priceInput = document.getElementById("pricing-quoted-price");
    const pickupSelect = document.getElementById("pricing-pickup-location");
    const dropSelect = document.getElementById("pricing-drop-location");
    const evalBtn = document.getElementById("btn-evaluate-pricing-risk");

    if (!evalBtn || !serviceSelect) return;

    // Change listeners
    serviceSelect.addEventListener("change", () => {
      updateRoutePlaceholder();
    });

    if (pickupSelect && dropSelect) {
      pickupSelect.addEventListener("change", () => {
        updateRouteFromDropdowns();
      });
      dropSelect.addEventListener("change", () => {
        updateRouteFromDropdowns();
      });

      // Initial route computation
      updateRouteFromDropdowns();
    }

    // Evaluate click handler
    evalBtn.addEventListener("click", () => {
      evaluatePricingRisk();
    });

    // Enter key support
    if (priceInput) {
      priceInput.addEventListener("keyup", (e) => {
        if (e.key === "Enter") evaluatePricingRisk();
      });
    }
  }

  function initCitySwitchers() {
    const pills = document.querySelectorAll(".pricing-city-pill");
    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");

        const cityKey = pill.getAttribute("data-city") || "delhi";
        currentCityKey = cityKey;
        populateServicesForCity(cityKey);

        // Hide old verdict when city changes
        const verdictBox = document.getElementById("pricing-verdict-box");
        if (verdictBox) verdictBox.style.display = "none";
      });
    });
  }

  function populateServicesForCity(cityKey) {
    const cityData = window.SafeRoamPricingData.cities[cityKey] || window.SafeRoamPricingData.cities.delhi;
    const serviceSelect = document.getElementById("pricing-service-type");
    if (!serviceSelect) return;

    serviceSelect.innerHTML = cityData.services
      .map((s) => `<option value="${s.id}">${s.name}</option>`)
      .join("");

    updateRoutePlaceholder();
  }

  function parseCoordinates(coordStr) {
    if (!coordStr || typeof coordStr !== "string") return null;
    const parts = coordStr.split(",");
    if (parts.length !== 2) return null;
    const lat = parseFloat(parts[0].trim());
    const lng = parseFloat(parts[1].trim());
    if (isNaN(lat) || isNaN(lng)) return null;
    return { lat, lng };
  }

  function updateRouteFromDropdowns() {
    const pickupSelect = document.getElementById("pricing-pickup-location");
    const dropSelect = document.getElementById("pricing-drop-location");
    const routeInput = document.getElementById("pricing-route-scope");
    const distanceChip = document.getElementById("route-distance-chip");

    if (!pickupSelect || !dropSelect) return;

    const pickupCoords = parseCoordinates(pickupSelect.value);
    const dropCoords = parseCoordinates(dropSelect.value);

    const pickupText = pickupSelect.options[pickupSelect.selectedIndex]
      ? pickupSelect.options[pickupSelect.selectedIndex].text
      : "Pickup";
    const dropText = dropSelect.options[dropSelect.selectedIndex]
      ? dropSelect.options[dropSelect.selectedIndex].text
      : "Drop";

    lastPickupName = pickupText;
    lastDropName = dropText;

    if (pickupCoords && dropCoords) {
      lastPickupCoords = pickupCoords;
      lastDropCoords = dropCoords;

      const straightKm = getHaversineDistanceKm(
        pickupCoords.lat,
        pickupCoords.lng,
        dropCoords.lat,
        dropCoords.lng
      );
      // Realistic road distance multiplier in urban Delhi (~1.28x)
      const roadKm = Math.max(0.8, Math.round(straightKm * 1.28 * 10) / 10);
      lastDistanceKm = roadKm;

      if (distanceChip) {
        distanceChip.textContent = `~${roadKm} km est. route`;
      }
      if (routeInput) {
        routeInput.placeholder = `${pickupText} to ${dropText} (~${roadKm} km)`;
      }
    }
  }

  function updateRoutePlaceholder() {
    const cityData = window.SafeRoamPricingData.cities[currentCityKey] || window.SafeRoamPricingData.cities.delhi;
    const serviceSelect = document.getElementById("pricing-service-type");
    const routeInput = document.getElementById("pricing-route-scope");

    if (!serviceSelect || !routeInput) return;

    const selectedServiceId = serviceSelect.value;
    const serviceObj = cityData.services.find((s) => s.id === selectedServiceId) || cityData.services[0];

    const pickupSelect = document.getElementById("pricing-pickup-location");
    const dropSelect = document.getElementById("pricing-drop-location");

    if (pickupSelect && dropSelect) {
      updateRouteFromDropdowns();
    } else {
      routeInput.placeholder = `e.g. ${serviceObj.sampleRoute || cityData.defaultRoute}`;
    }
  }

  function evaluatePricingRisk() {
    const cityData = window.SafeRoamPricingData.cities[currentCityKey] || window.SafeRoamPricingData.cities.delhi;
    const serviceSelect = document.getElementById("pricing-service-type");
    const priceInput = document.getElementById("pricing-quoted-price");
    const verdictBox = document.getElementById("pricing-verdict-box");
    const pickupSelect = document.getElementById("pricing-pickup-location");
    const dropSelect = document.getElementById("pricing-drop-location");

    if (!serviceSelect || !verdictBox) return;

    // Refresh route distances and names
    if (pickupSelect && dropSelect) {
      updateRouteFromDropdowns();
    }

    const selectedServiceId = serviceSelect.value;
    const service = cityData.services.find((s) => s.id === selectedServiceId) || cityData.services[0];

    // Compute route distance & official meter rates
    const distanceKm = lastDistanceKm || 15.0;
    const govtAutoFare = calculateGovtMeterFare("auto_rickshaw", distanceKm);
    const govtTaxiFare = calculateGovtMeterFare("airport_taxi", distanceKm);

    let govtMeterFare = govtAutoFare;
    if (selectedServiceId === "airport_taxi" || selectedServiceId === "private_day_cab") {
      govtMeterFare = govtTaxiFare;
    }

    lastCalculatedGovtFare = govtMeterFare;

    // Private Cab Surge Estimation (1.6x - 1.8x multiplier)
    const surgeMin = Math.round(govtMeterFare * 1.6);
    const surgeMax = Math.round(govtMeterFare * 1.8);

    // Multi-Modal Delhi Metro Fare (Official DMRC Slabs + ₹15 Last-Mile E-Rickshaw/Auto)
    const metroBaseFare = getDmrCFare(distanceKm);
    const lastMileFare = 15;
    const totalMetroCost = metroBaseFare + lastMileFare;

    // Money Saved by taking Metro instead of Auto/Taxi
    const comparisonBaseline = selectedServiceId === "airport_taxi" ? govtTaxiFare : govtAutoFare;
    const moneySaved = Math.max(0, comparisonBaseline - totalMetroCost);
    const savingsPct = Math.max(0, Math.round((moneySaved / comparisonBaseline) * 100));

    // Uber Deep Link Generation
    let uberUrl = "https://m.uber.com/";
    if (
      lastPickupCoords &&
      lastDropCoords &&
      typeof lastPickupCoords.lat === "number" &&
      typeof lastDropCoords.lat === "number"
    ) {
      uberUrl = `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${lastPickupCoords.lat}&pickup[longitude]=${lastPickupCoords.lng}&dropoff[latitude]=${lastDropCoords.lat}&dropoff[longitude]=${lastDropCoords.lng}`;
    }

    // Statistical Anomaly Risk Assessment
    const quotedInrRaw = priceInput ? parseFloat(priceInput.value) : NaN;
    const hasQuotedPrice = !isNaN(quotedInrRaw) && quotedInrRaw > 0;
    const evalPrice = hasQuotedPrice ? quotedInrRaw : govtMeterFare;

    // Use service baseline or dynamic distance baseline
    let baselineMean = service.mean;
    let baselineStdDev = service.stdDev;

    // If auto/taxi with distance, scale mean proportionally
    if (selectedServiceId === "auto_rickshaw" && distanceKm > 3) {
      baselineMean = govtAutoFare;
      baselineStdDev = Math.max(25, Math.round(govtAutoFare * 0.22));
    } else if (selectedServiceId === "airport_taxi" && distanceKm > 5) {
      baselineMean = govtTaxiFare;
      baselineStdDev = Math.max(60, Math.round(govtTaxiFare * 0.2));
    }

    const zScore = (evalPrice - baselineMean) / baselineStdDev;
    const markupPct = Math.round(((evalPrice - baselineMean) / baselineMean) * 100);

    let riskLevel = "Normal";
    let badgeClass = "badge-risk-normal";
    let statusText = "Normal — Fair Baseline Rate";
    let adviceBorderColor = "#10b981";

    if (hasQuotedPrice) {
      if (zScore >= 3.5 || markupPct >= 160) {
        riskLevel = "Severe Anomaly";
        badgeClass = "badge-risk-high";
        statusText = "Severe Anomaly — Likely Travel Scam";
        adviceBorderColor = "#ef4444";
      } else if (zScore >= 1.8 || markupPct >= 50) {
        riskLevel = "Likely Overcharged";
        badgeClass = "badge-risk-high";
        statusText = "Likely Overcharged (+High Deviation)";
        adviceBorderColor = "#ef4444";
      } else if (zScore >= 0.8 || markupPct >= 20) {
        riskLevel = "Slightly High";
        badgeClass = "badge-risk-slight";
        statusText = "Slightly High (+Above Average)";
        adviceBorderColor = "#f59e0b";
      }
    } else {
      statusText = "Regulated Govt Meter Baseline";
      riskLevel = "Govt Regulated";
      badgeClass = "badge-risk-normal";
    }

    const currSymbol = cityData.currencySymbol || "₹";
    const formattedPrice = `${currSymbol}${evalPrice.toLocaleString("en-IN")}`;
    const expectedRangeStr = `${currSymbol}${Math.round(baselineMean * 0.9)} – ${currSymbol}${Math.round(baselineMean * 1.25)}`;

    // Build Comprehensive Verdict Output
    verdictBox.style.display = "flex";
    verdictBox.innerHTML = `
      <!-- Verdict Top Header -->
      <div class="verdict-status-header">
        <div>
          <div class="verdict-city-service-tag">
            ${cityData.name} • ${service.name} • ~${distanceKm} km
          </div>
          <div class="verdict-title-tag">${statusText}</div>
        </div>
        <span class="verdict-risk-badge ${badgeClass}">${riskLevel}</span>
      </div>

      <!-- Route Overview Subtext -->
      <div class="verdict-route-banner">
        <span>📍 <strong>From:</strong> ${lastPickupName}</span>
        <span>➔</span>
        <span>🎯 <strong>To:</strong> ${lastDropName}</span>
      </div>

      <!-- Core Metrics Row -->
      <div class="verdict-metrics-row">
        <div class="metric-cell">
          <span class="metric-label">${hasQuotedPrice ? "Quoted Price" : "Govt Meter Rate"}</span>
          <span class="metric-val" style="color: ${hasQuotedPrice && markupPct > 50 ? "#ef4444" : "#ffffff"}">
            ${formattedPrice} INR
          </span>
        </div>
        <div class="metric-cell">
          <span class="metric-label">Expected Fair Range</span>
          <span class="metric-val" style="color: #10b981">${expectedRangeStr}</span>
        </div>
        <div class="metric-cell">
          <span class="metric-label">Route Deviation</span>
          <span class="metric-val" style="color: ${hasQuotedPrice && markupPct > 20 ? (markupPct > 50 ? "#ef4444" : "#f59e0b") : "#10b981"}">
            ${hasQuotedPrice ? (markupPct >= 0 ? `+${markupPct}% (Z=${zScore.toFixed(1)}σ)` : `${markupPct}%`) : "0% (Govt Standard)"}
          </span>
        </div>
      </div>

      <!-- 1. Govt Meter vs Private Cab Surge Estimator & Uber Deep Link -->
      <div class="verdict-surge-estimator-card">
        <div class="surge-card-header">
          <div class="surge-header-title">
            <span class="surge-bolt-icon">⚡</span>
            <span>Private Cab Surge & Live Fare Estimator</span>
          </div>
          <span class="surge-badge-pill">1.6× – 1.8× Peak Multiplier</span>
        </div>

        <div class="surge-comparison-grid">
          <div class="surge-rate-box govt-box">
            <span class="surge-rate-label">Govt Metered Fare</span>
            <span class="surge-rate-amount">₹${govtMeterFare}</span>
            <span class="surge-rate-sub">Official Regulated Rate</span>
          </div>

          <div class="surge-rate-box cab-surge-box">
            <span class="surge-rate-label">Est. Uber / Ola Surge</span>
            <span class="surge-rate-amount surge-highlight">₹${surgeMin} – ₹${surgeMax}</span>
            <span class="surge-rate-sub">App Cab Dynamic Pricing</span>
          </div>
        </div>

        <!-- Action Row: Uber Deep Link + Hindi Driver Flashcard Button -->
        <div class="surge-actions-row">
          <a href="${uberUrl}" target="_blank" rel="noopener noreferrer" class="uber-deeplink-btn" id="btn-uber-deeplink">
            <span class="uber-icon-symbol">UBER</span>
            <span>Verify Live Fare on Uber</span>
            <span class="uber-arrow">↗</span>
          </a>

          <button type="button" class="btn-show-driver-flashcard" id="btn-show-driver-flashcard">
            <span>📱</span>
            <span>Show Fare Card to Driver (हिंदी में)</span>
          </button>
        </div>
      </div>

      <!-- 2. Multi-Modal Transport Comparison Card (Auto vs Delhi Metro) -->
      <div class="verdict-metro-comparison-card">
        <div class="metro-card-header">
          <div class="metro-header-title">
            <span class="metro-logo-icon">🚇</span>
            <span>Multi-Modal Comparison: Auto/Taxi vs Delhi Metro</span>
          </div>
          <span class="metro-eco-badge">DMRC Verified Slabs</span>
        </div>

        <div class="metro-columns-grid">
          <!-- Left Column: Auto / Taxi -->
          <div class="metro-column auto-column">
            <div class="metro-col-title">Auto / Taxi (Road)</div>
            <div class="metro-col-price">₹${govtAutoFare}</div>
            <div class="metro-col-breakdown">
              <span>• Regulated Auto Fare: ₹${govtAutoFare}</span>
              <span>• High traffic risk & tout negotiations</span>
            </div>
          </div>

          <!-- Divider -->
          <div class="metro-vs-divider">VS</div>

          <!-- Right Column: Delhi Metro + Last-Mile -->
          <div class="metro-column metro-column-best">
            <div class="metro-col-title-highlight">
              <span>Delhi Metro + E-Rickshaw</span>
              <span class="recommended-mini-tag">SMART CHOICE</span>
            </div>
            <div class="metro-col-price metro-price-green">₹${totalMetroCost}</div>
            <div class="metro-col-breakdown">
              <span>• Metro Slab (DMRC): <strong>₹${metroBaseFare}</strong></span>
              <span>• Last-Mile E-Rickshaw: <strong>₹${lastMileFare}</strong></span>
            </div>
          </div>
        </div>

        <!-- Savings Callout Banner -->
        <div class="metro-savings-callout">
          <div class="savings-callout-icon">💰</div>
          <div class="savings-callout-text">
            <strong>Save ₹${moneySaved} (${savingsPct}%)</strong> by taking the Delhi Metro transit network for this ~${distanceKm} km route!
          </div>
        </div>
      </div>

      <!-- Ground Reality Guidance Box -->
      <div class="verdict-explanation-box" style="border-left-color: ${adviceBorderColor}">
        <strong>Ground Reality Guidance:</strong> ${service.advice}
      </div>
    `;

    // Attach dynamic handler for Driver Flashcard button inside verdict box
    const flashcardBtn = document.getElementById("btn-show-driver-flashcard");
    if (flashcardBtn) {
      flashcardBtn.addEventListener("click", () => {
        openDriverFlashcard(govtMeterFare, lastPickupName, lastDropName, distanceKm);
      });
    }

    verdictBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // Driver Flashcard Modal Handlers
  function openDriverFlashcard(fareAmount, pickup, drop, distance) {
    const modal = document.getElementById("driver-flashcard-modal");
    const fareHindiEl = document.getElementById("driver-flashcard-fare");
    const fareEnEl = document.getElementById("driver-flashcard-fare-en");
    const routeSubEl = document.getElementById("driver-flashcard-route");

    if (!modal) return;

    const fareVal = fareAmount || lastCalculatedGovtFare || 205;
    if (fareHindiEl) fareHindiEl.textContent = fareVal;
    if (fareEnEl) fareEnEl.textContent = fareVal;
    if (routeSubEl) {
      const p = pickup || lastPickupName;
      const d = drop || lastDropName;
      const dist = distance || lastDistanceKm;
      routeSubEl.textContent = `Route: ${p} ➔ ${d} (~${dist} km)`;
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeDriverFlashcard() {
    const modal = document.getElementById("driver-flashcard-modal");
    if (!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function initDriverModalHandlers() {
    const modal = document.getElementById("driver-flashcard-modal");
    const closeBtn = document.getElementById("btn-close-driver-modal");
    const dismissBtn = document.getElementById("btn-dismiss-driver-modal");
    const backdrop = document.getElementById("driver-modal-backdrop");

    if (!modal) return;

    if (closeBtn) closeBtn.addEventListener("click", closeDriverFlashcard);
    if (dismissBtn) dismissBtn.addEventListener("click", closeDriverFlashcard);
    if (backdrop) backdrop.addEventListener("click", closeDriverFlashcard);

    // ESC key listener
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("active")) {
        closeDriverFlashcard();
      }
    });
  }

  // Expose global API for integrations
  window.SafeRoamPricingEngine = {
    evaluatePricingRisk,
    openDriverFlashcard,
    closeDriverFlashcard,
    getDmrCFare,
    calculateGovtMeterFare,
    getHaversineDistanceKm
  };
})();

