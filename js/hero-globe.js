/**
 * SafeRoam - Interactive 3D Canvas Hero Globe
 * Built with Three.js (Vanilla)
 * Features:
 * - Warm travel theme palette: Ivory base sphere (#FFFDF9), Terracotta (#E76F51) & Teal (#2A9D8F) landmasses
 * - Atmospheric outer glow halo (Fresnel rim shader with additive blending)
 * - Smooth idle auto-rotation & prefers-reduced-motion media query respect
 * - Full pointer/touch drag with spring-damped momentum release physics
 * - 3D orbiting airplane with fading flight trail
 * - 4 interactive safety hotspot pins (Tokyo, Paris, Cape Town, Vancouver) with pulsing radar rings
 * - 2D Screen-projected HTML tooltips with backside silhouette occlusion culling
 * - Clean teardown & graceful WebGL fallback
 */

(function () {
  "use strict";

  // Hotspots definition across key global tourism corridors
  const HOTSPOTS = [
    {
      id: "delhi",
      name: "Delhi, India",
      lat: 28.6139,
      lng: 77.2090,
      score: 82,
      badgeColor: "#E76F51",
      copy: "SafeRoam Live Radar • Safety Index: 82% • 7 Zones Monitored",
      desc: "Live NCT Heatmap & 31 tourist landmarks monitored. 24/7 tourist police assistance active.",
      status: "Live Heatmap Active"
    },
    {
      id: "tokyo",
      name: "Tokyo, Japan",
      lat: 35.6762,
      lng: 139.6503,
      score: 97,
      badgeColor: "#2A9D8F",
      copy: "SafeRoam Verified • Safety Index: 97% • 24/7 Hotline Active",
      desc: "Dense 24/7 Police Kōban network, zero tout cartels, and verified transit corridors.",
      status: "SafeRoam Verified Corridor"
    },
    {
      id: "paris",
      name: "Paris, France",
      lat: 48.8566,
      lng: 2.3522,
      score: 89,
      badgeColor: "#E9C46A",
      copy: "SafeRoam Verified • Safety Index: 89% • 24/7 Hotline Active",
      desc: "Active scam radar around Champ de Mars & Gare du Nord. Metro pickpocket alerts active.",
      status: "Live Scam Radar Active"
    },
    {
      id: "vancouver",
      name: "Vancouver, Canada",
      lat: 49.2827,
      lng: -123.1207,
      score: 95,
      badgeColor: "#2A9D8F",
      copy: "SafeRoam Verified • Safety Index: 95% • 24/7 Hotline Active",
      desc: "SafeRoam certified green corridor with integrated multi-language support.",
      status: "SafeRoam Certified Hub"
    },
    {
      id: "capetown",
      name: "Cape Town, South Africa",
      lat: -33.9249,
      lng: 18.4241,
      score: 84,
      badgeColor: "#E76F51",
      copy: "SafeRoam Verified • Safety Index: 84% • 24/7 Hotline Active",
      desc: "Scenic coastal corridors monitored. Verified taxi dispatch and escort support available.",
      status: "24/7 Tourist Support Active"
    }
  ];

  class HeroGlobe {
    constructor(canvasId, containerId, popoverId) {
      this.canvas = document.getElementById(canvasId);
      this.container = document.getElementById(containerId);
      this.popover = document.getElementById(popoverId);

      if (!this.canvas || !this.container) {
        return;
      }

      // Check WebGL availability
      if (!this.isWebGLAvailable()) {
        this.fallbackToStatic();
        return;
      }

      // Extract colors from CSS tokens if available
      const computed = getComputedStyle(document.documentElement);
      this.colors = {
        terracotta: computed.getPropertyValue("--accent-terracotta").trim() || "#E76F51",
        teal: computed.getPropertyValue("--accent-azure-teal").trim() || "#2A9D8F",
        amber: computed.getPropertyValue("--accent-amber-gold").trim() || "#E9C46A",
        ivory: "#FFFDF9"
      };

      // Motion preference
      this.motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.prefersReducedMotion = this.motionQuery.matches;
      this.baseAutoRotateSpeed = this.prefersReducedMotion ? 0 : 0.002;

      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.globeGroup = null;
      this.globeMesh = null;
      this.haloMesh = null;
      this.airplane = null;
      this.flightCurve = null;
      this.flightPathLine = null;
      this.flightTrail = null;
      this.trailPointsCount = 45;
      this.pinMeshes = [];
      this.pulseRings = [];
      this.disposables = [];

      this.raycaster = new THREE.Raycaster();
      this.mouse = new THREE.Vector2(-999, -999);

      // Drag and Spring-Damped Physics
      this.isDragging = false;
      this.lastPointerX = 0;
      this.lastPointerY = 0;
      this.targetRotationY = 0;
      this.targetRotationX = 0.2;
      this.rotationY = 0;
      this.rotationX = 0.2;
      this.velocityY = 0;
      this.velocityX = 0;
      this.isInteracting = false;
      this.idleTimer = null;

      // Plane animation
      this.planeProgress = 0;
      this.planeSpeed = this.prefersReducedMotion ? 0.0008 : 0.0018;

      // Active hotspot
      this.activeHotspot = null;
      this.hoveredPin = null;

      try {
        this.init();
      } catch (err) {
        console.warn("WebGL initialization failed, falling back to static visual:", err);
        this.fallbackToStatic();
      }
    }

    isWebGLAvailable() {
      try {
        const canvas = document.createElement("canvas");
        return !!(
          window.WebGLRenderingContext &&
          (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")) &&
          typeof THREE !== "undefined"
        );
      } catch (e) {
        return false;
      }
    }

    fallbackToStatic() {
      if (this.container) {
        const existingFallback = this.container.querySelector(".globe-fallback-img");
        if (!existingFallback) {
          const img = document.createElement("img");
          img.src = "logo.png";
          img.alt = "SafeRoam Global Intelligence";
          img.className = "globe-fallback-img";
          img.style.cssText =
            "width:80%;height:80%;object-fit:contain;filter:invert(0.88) brightness(0.2);position:relative;z-index:2;";
          this.container.appendChild(img);
        }
        if (this.canvas) this.canvas.style.display = "none";
      }
    }

    init() {
      const width = this.container.clientWidth || 480;
      const height = this.container.clientHeight || 480;

      // 1. Scene
      this.scene = new THREE.Scene();

      // 2. Camera: Natural perspective ensuring full sphere, pins, and outer airplane orbit fit comfortably
      this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
      this.camera.position.set(0, 0, 3.1);

      // 3. Renderer with capped pixel ratio (smooth 60fps)
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;

      // 4. Globe Root Group
      this.globeGroup = new THREE.Group();
      this.scene.add(this.globeGroup);

      // 5. Lighting
      this.setupLights();

      // 6. Build Globe Sphere with Warm Procedural Texture
      this.buildGlobeSphere();

      // 7. Atmospheric Outer Halo (Fresnel Rim Glow)
      this.buildAtmosphericHalo();

      // 8. Flight Trajectory & Orbiting 3D Airplane with Fading Trail
      this.buildFlightPathAndAirplane();

      // 9. Interactive Safety Hotspot Pins
      this.buildHotspotPins();

      // 10. Event Listeners
      this.bindEvents();

      // 11. Start Render Loop
      this.animate = this.animate.bind(this);
      this.animationFrameId = requestAnimationFrame(this.animate);
    }

    setupLights() {
      // Warm Sunlight
      const sunLight = new THREE.DirectionalLight(0xfff6ea, 1.4);
      sunLight.position.set(5, 4, 4);
      this.scene.add(sunLight);

      // Soft ambient light
      const ambientLight = new THREE.AmbientLight(0xfbf9f5, 0.85);
      this.scene.add(ambientLight);

      // Warm Amber rim fill light
      const rimLight = new THREE.DirectionalLight(0xe9c46a, 0.55);
      rimLight.position.set(-5, -2, -3);
      this.scene.add(rimLight);

      // Cool teal fill
      const coolLight = new THREE.DirectionalLight(0x2a9d8f, 0.35);
      coolLight.position.set(0, -4, 2);
      this.scene.add(coolLight);
    }

    buildGlobeSphere() {
      const radius = 1.0;
      const sphereGeometry = new THREE.SphereGeometry(radius, 64, 64);
      this.disposables.push(sphereGeometry);

      // Generate Procedural High-Res Canvas Texture for Warm Continents
      const globeTexture = this.generateProceduralWorldTexture();
      const bumpTexture = this.generateBumpMap();
      this.disposables.push(globeTexture);
      this.disposables.push(bumpTexture);

      const globeMaterial = new THREE.MeshStandardMaterial({
        map: globeTexture,
        bumpMap: bumpTexture,
        bumpScale: 0.015,
        roughness: 0.65,
        metalness: 0.05,
        color: 0xffffff,
        transparent: true,
        opacity: 0.98
      });
      this.disposables.push(globeMaterial);

      this.globeMesh = new THREE.Mesh(sphereGeometry, globeMaterial);
      this.globeGroup.add(this.globeMesh);

      // Subtle longitude/latitude wireframe ring cage
      const cageGeometry = new THREE.SphereGeometry(radius * 1.002, 24, 16);
      const cageMaterial = new THREE.MeshBasicMaterial({
        color: 0xe76f51,
        wireframe: true,
        transparent: true,
        opacity: 0.05
      });
      this.disposables.push(cageGeometry);
      this.disposables.push(cageMaterial);
      const cageMesh = new THREE.Mesh(cageGeometry, cageMaterial);
      this.globeGroup.add(cageMesh);
    }

    generateProceduralWorldTexture() {
      const canvas = document.createElement("canvas");
      canvas.width = 2048;
      canvas.height = 1024;
      const ctx = canvas.getContext("2d");

      // 1. Ocean Background: Soft warm ivory / cream
      ctx.fillStyle = this.colors.ivory;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Graticule Lines (Lat/Long grid)
      ctx.strokeStyle = "rgba(220, 210, 195, 0.45)";
      ctx.lineWidth = 1.2;

      // Latitudes
      for (let lat = -80; lat <= 80; lat += 20) {
        const y = ((90 - lat) / 180) * canvas.height;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Longitudes
      for (let lng = -180; lng <= 180; lng += 30) {
        const x = ((lng + 180) / 360) * canvas.width;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // 3. Equator highlight
      ctx.strokeStyle = "rgba(231, 111, 81, 0.25)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      // 4. Draw Continents with Terracotta & Teal Accents
      const drawContinent = (pathPoints, fillStyle = this.colors.terracotta) => {
        ctx.fillStyle = fillStyle;
        ctx.beginPath();
        for (let i = 0; i < pathPoints.length; i++) {
          const [lng, lat] = pathPoints[i];
          const x = ((lng + 180) / 360) * canvas.width;
          const y = ((90 - lat) / 180) * canvas.height;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      };

      // North America
      drawContinent([
        [-165, 68], [-140, 70], [-100, 75], [-60, 60], [-55, 48],
        [-75, 38], [-80, 25], [-95, 18], [-105, 20], [-120, 34],
        [-125, 48], [-140, 58], [-168, 65]
      ], this.colors.terracotta);

      // Greenland
      drawContinent([
        [-50, 82], [-20, 80], [-25, 70], [-45, 60], [-55, 72]
      ], this.colors.teal);

      // South America
      drawContinent([
        [-78, 10], [-55, -2], [-35, -6], [-40, -22], [-55, -38],
        [-68, -54], [-75, -45], [-72, -20], [-80, -2]
      ], this.colors.terracotta);

      // Europe
      drawContinent([
        [-10, 36], [0, 44], [10, 54], [25, 60], [30, 70],
        [15, 68], [5, 60], [-5, 52], [-10, 42]
      ], this.colors.teal);

      // UK & Ireland
      drawContinent([
        [-5, 58], [2, 52], [-4, 50], [-6, 55]
      ], this.colors.teal);

      // Africa
      drawContinent([
        [-16, 32], [10, 37], [32, 31], [42, 12], [50, 10],
        [40, -10], [32, -30], [20, -35], [12, -20], [8, 4],
        [-14, 12], [-17, 22]
      ], this.colors.terracotta);

      // Asia
      drawContinent([
        [30, 70], [60, 75], [100, 76], [140, 72], [170, 65],
        [140, 50], [130, 35], [120, 22], [105, 10], [90, 22],
        [80, 10], [70, 24], [60, 25], [50, 30], [35, 36],
        [40, 48], [30, 60]
      ], this.colors.terracotta);

      // Indian Subcontinent
      drawContinent([
        [68, 24], [78, 32], [88, 26], [82, 14], [78, 8],
        [74, 15], [70, 20]
      ], "#F26440");

      // Southeast Asia
      drawContinent([[100, 15], [108, 12], [105, 0], [98, 4]], this.colors.teal);
      drawContinent([[110, -5], [120, -8], [115, 2]], this.colors.teal);
      drawContinent([[120, 14], [125, 8], [122, 18]], this.colors.teal);

      // Japan
      drawContinent([
        [140, 44], [142, 38], [136, 34], [132, 32], [138, 40]
      ], this.colors.teal);

      // Australia
      drawContinent([
        [114, -22], [128, -14], [142, -10], [152, -24],
        [150, -38], [138, -38], [118, -34], [114, -26]
      ], this.colors.terracotta);

      // New Zealand
      drawContinent([[172, -35], [178, -38], [174, -44], [168, -42]], this.colors.teal);

      // Dotted Matrix Grid Overlay on Landmasses
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      for (let x = 0; x < canvas.width; x += 14) {
        for (let y = 0; y < canvas.height; y += 14) {
          const pixel = ctx.getImageData(x, y, 1, 1).data;
          if (pixel[0] < 250 || pixel[1] < 250) {
            ctx.beginPath();
            ctx.arc(x, y, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      return texture;
    }

    generateBumpMap() {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 512;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const texture = new THREE.CanvasTexture(canvas);
      return texture;
    }

    buildAtmosphericHalo() {
      const haloGeometry = new THREE.SphereGeometry(1.15, 48, 48);
      this.disposables.push(haloGeometry);

      const haloMaterial = new THREE.ShaderMaterial({
        uniforms: {
          glowColor: { value: new THREE.Color(0xe9c46a) },
          viewVector: { value: this.camera.position }
        },
        vertexShader: `
          uniform vec3 viewVector;
          varying float intensity;
          void main() {
            vec3 vNormal = normalize(normalMatrix * normal);
            vec3 vNormel = normalize(normalMatrix * viewVector);
            intensity = pow(0.65 - dot(vNormal, vNormel), 2.2);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 glowColor;
          varying float intensity;
          void main() {
            vec3 glow = glowColor * intensity;
            gl_FragColor = vec4(glow, intensity * 0.35);
          }
        `,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false
      });
      this.disposables.push(haloMaterial);

      this.haloMesh = new THREE.Mesh(haloGeometry, haloMaterial);
      this.scene.add(this.haloMesh);
    }

    generatePaperAirplaneTexture() {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");

      // Solid glossy orange gradient from bright peach/orange at nose to rich amber/terracotta at tail
      const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
      grad.addColorStop(0.0, "#FFAA5A"); // Bright light orange (Nose tip)
      grad.addColorStop(0.25, "#FF7E33"); // Vibrant warm orange
      grad.addColorStop(0.65, "#E75B28"); // Rich terracotta orange
      grad.addColorStop(1.0, "#C2410C");  // Deep warm amber orange (Tail/folds)

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle fold sheen highlight
      const topSheen = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.4);
      topSheen.addColorStop(0.0, "rgba(255, 255, 255, 0.45)");
      topSheen.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
      ctx.fillStyle = topSheen;
      ctx.fillRect(0, 0, canvas.width, canvas.height * 0.4);

      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.ClampToEdgeWrapping;
      texture.wrapT = THREE.ClampToEdgeWrapping;
      this.disposables.push(texture);
      return texture;
    }

    buildFlightPathAndAirplane() {
      // 3D Smooth Elliptical Flight Path looping around globe
      const points = [];
      const numPoints = 80;
      const pathRadius = 1.22;

      for (let i = 0; i <= numPoints; i++) {
        const theta = (i / numPoints) * Math.PI * 2;
        const x = Math.cos(theta) * pathRadius;
        const z = Math.sin(theta) * pathRadius;
        const y = Math.sin(theta * 2) * 0.28 + Math.cos(theta) * 0.35;
        points.push(new THREE.Vector3(x, y, z));
      }

      this.flightCurve = new THREE.CatmullRomCurve3(points, true);

      // Base Dashed Flight Path (Warm Terracotta line)
      const pathGeometry = new THREE.BufferGeometry().setFromPoints(
        this.flightCurve.getPoints(160)
      );
      this.disposables.push(pathGeometry);

      const pathMaterial = new THREE.LineDashedMaterial({
        color: 0xe76f51,
        dashSize: 0.08,
        gapSize: 0.05,
        transparent: true,
        opacity: 0.45,
        linewidth: 1.5
      });
      this.disposables.push(pathMaterial);

      this.flightPathLine = new THREE.Line(pathGeometry, pathMaterial);
      this.flightPathLine.computeLineDistances();
      this.globeGroup.add(this.flightPathLine);

      // Dynamic Fading Flight Trail following the paper airplane
      const trailPositions = new Float32Array(this.trailPointsCount * 3);
      const trailColors = new Float32Array(this.trailPointsCount * 4); // RGBA

      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
      trailGeo.setAttribute("color", new THREE.BufferAttribute(trailColors, 4));
      this.disposables.push(trailGeo);

      const trailMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: THREE.AdditiveBlending,
        linewidth: 2.5
      });
      this.disposables.push(trailMat);

      this.flightTrail = new THREE.Line(trailGeo, trailMat);
      this.globeGroup.add(this.flightTrail);

      // Build 3D Low-Poly Glossy Orange Paper Airplane Mesh
      this.airplane = new THREE.Group();

      const paperTexture = this.generatePaperAirplaneTexture();

      // Key 3D folded paper-airplane vertices
      const P_NOSE = [0, 0.015, 0.145];            // Sharp nose apex pointing in +Z
      const P_SPINE_BACK = [0, 0.040, -0.125];      // Raised center top spine at tail
      const P_WING_R = [0.160, 0.012, -0.125];       // Right wing trailing corner
      const P_WING_L = [-0.160, 0.012, -0.125];      // Left wing trailing corner
      const P_KEEL_BACK = [0, -0.060, -0.110];      // Center bottom keel fold at tail
      const P_CREASE_R = [0.035, -0.010, -0.118];   // Right wing-to-keel fold crease
      const P_CREASE_L = [-0.035, -0.010, -0.118];  // Left wing-to-keel fold crease
      const P_FLAP_L = [-0.042, -0.048, -0.105];    // Folded side flap accent (asymmetric hand-fold look)

      // Flat-shaded triangular facets
      const triangles = [
        // 1. Top Right Main Wing
        ...P_NOSE, ...P_SPINE_BACK, ...P_WING_R,
        // 2. Top Left Main Wing
        ...P_NOSE, ...P_WING_L, ...P_SPINE_BACK,
        // 3. Right Wing Underside Crease
        ...P_NOSE, ...P_WING_R, ...P_CREASE_R,
        // 4. Left Wing Underside Crease
        ...P_NOSE, ...P_CREASE_L, ...P_WING_L,
        // 5. Right Keel Wall
        ...P_NOSE, ...P_CREASE_R, ...P_KEEL_BACK,
        // 6. Left Keel Wall (Visible folded side flap matching reference)
        ...P_NOSE, ...P_KEEL_BACK, ...P_CREASE_L,
        // 7. Left Asymmetric Hand-Fold Flap Accent
        ...P_NOSE, ...P_FLAP_L, ...P_KEEL_BACK,
        // 8. Rear Caps (Closing trailing edges)
        ...P_SPINE_BACK, ...P_CREASE_R, ...P_WING_R,
        ...P_SPINE_BACK, ...P_WING_L, ...P_CREASE_L,
        ...P_SPINE_BACK, ...P_KEEL_BACK, ...P_CREASE_R,
        ...P_SPINE_BACK, ...P_CREASE_L, ...P_KEEL_BACK
      ];

      const posArray = new Float32Array(triangles);
      const uvsArray = new Float32Array((triangles.length / 3) * 2);
      const colorsArray = new Float32Array(triangles.length);

      for (let i = 0, uIdx = 0; i < triangles.length; i += 3, uIdx += 2) {
        const x = triangles[i];
        const y = triangles[i + 1];
        const z = triangles[i + 2];

        // UV mapping
        uvsArray[uIdx] = Math.max(0, Math.min(1, (0.145 - z) / 0.270));
        uvsArray[uIdx + 1] = Math.max(0, Math.min(1, (x + 0.16) / 0.32));

        // Vertex color gradient: brighter orange at nose tip, rich terracotta at tail & keel
        const t = Math.max(0, Math.min(1, (0.145 - z) / 0.270));
        colorsArray[i] = 1.0 - t * 0.22;                                    // R
        colorsArray[i + 1] = Math.max(0.12, 0.68 - t * 0.38 - (y < -0.01 ? 0.08 : 0)); // G
        colorsArray[i + 2] = Math.max(0.04, 0.35 - t * 0.28);               // B
      }

      const paperGeo = new THREE.BufferGeometry();
      paperGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
      paperGeo.setAttribute("uv", new THREE.BufferAttribute(uvsArray, 2));
      paperGeo.setAttribute("color", new THREE.BufferAttribute(colorsArray, 3));
      paperGeo.computeVertexNormals();
      this.disposables.push(paperGeo);

      // Glossy semi-reflective finish with flat-shaded paper creases
      const paperMat = new THREE.MeshPhysicalMaterial({
        map: paperTexture,
        vertexColors: true,
        roughness: 0.20,
        metalness: 0.15,
        clearcoat: 0.90,
        clearcoatRoughness: 0.10,
        reflectivity: 0.80,
        flatShading: true,
        side: THREE.DoubleSide
      });
      this.disposables.push(paperMat);

      const paperPlaneMesh = new THREE.Mesh(paperGeo, paperMat);
      this.airplane.add(paperPlaneMesh);

      this.globeGroup.add(this.airplane);
    }

    updateFlightTrail() {
      if (!this.flightTrail || !this.flightCurve) return;

      const positions = this.flightTrail.geometry.attributes.position.array;
      const colors = this.flightTrail.geometry.attributes.color.array;
      const trailSpan = 0.22; // 22% of full loop trailing behind plane

      for (let i = 0; i < this.trailPointsCount; i++) {
        const ratio = i / (this.trailPointsCount - 1);
        // t progresses backwards from current plane position
        let t = (this.planeProgress - ratio * trailSpan) % 1.0;
        if (t < 0) t += 1.0;

        const pt = this.flightCurve.getPointAt(t);
        positions[i * 3] = pt.x;
        positions[i * 3 + 1] = pt.y;
        positions[i * 3 + 2] = pt.z;

        // Fading opacity along trail length
        const alpha = Math.pow(1 - ratio, 1.6) * 0.9;
        // Warm terracotta to amber gradient matching paper plane
        colors[i * 4] = 0.95; // R
        colors[i * 4 + 1] = 0.48 + ratio * 0.35; // G (Terracotta to Amber)
        colors[i * 4 + 2] = 0.18; // B
        colors[i * 4 + 3] = alpha; // A
      }

      this.flightTrail.geometry.attributes.position.needsUpdate = true;
      this.flightTrail.geometry.attributes.color.needsUpdate = true;
    }

    latLngToVector3(lat, lng, radius, height = 0) {
      const phi = (90 - lat) * (Math.PI / 180);
      const theta = (lng + 180) * (Math.PI / 180);
      const r = radius + height;
      const x = -(r * Math.sin(phi) * Math.cos(theta));
      const z = r * Math.sin(phi) * Math.sin(theta);
      const y = r * Math.cos(phi);
      return new THREE.Vector3(x, y, z);
    }

    buildHotspotPins() {
      const pinSphereGeo = new THREE.SphereGeometry(0.024, 16, 16);
      this.disposables.push(pinSphereGeo);

      HOTSPOTS.forEach((spot) => {
        const pinPos = this.latLngToVector3(spot.lat, spot.lng, 1.0, 0.035);
        const surfacePos = this.latLngToVector3(spot.lat, spot.lng, 1.0, 0.0);

        const pinGroup = new THREE.Group();
        pinGroup.position.copy(pinPos);

        // Pin Head Mesh
        const isTeal = spot.badgeColor === "#2A9D8F";
        const pinMat = new THREE.MeshStandardMaterial({
          color: isTeal ? 0x2a9d8f : 0xe76f51,
          emissive: isTeal ? 0x2a9d8f : 0xe76f51,
          emissiveIntensity: 0.65,
          roughness: 0.3
        });
        this.disposables.push(pinMat);

        const pinMesh = new THREE.Mesh(pinSphereGeo, pinMat);
        pinMesh.userData = { hotspot: spot };
        pinGroup.add(pinMesh);
        this.pinMeshes.push(pinMesh);

        // Pin Stem Line
        const stemGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          surfacePos.clone().sub(pinPos)
        ]);
        this.disposables.push(stemGeo);
        const stemMat = new THREE.LineBasicMaterial({
          color: isTeal ? 0x2a9d8f : 0xe76f51,
          transparent: true,
          opacity: 0.8
        });
        this.disposables.push(stemMat);
        const stemLine = new THREE.Line(stemGeo, stemMat);
        pinGroup.add(stemLine);

        // Pulsing Radar Rings
        const ringGeo = new THREE.RingGeometry(0.025, 0.048, 24);
        this.disposables.push(ringGeo);
        const ringMat = new THREE.MeshBasicMaterial({
          color: isTeal ? 0x2a9d8f : 0xe76f51,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.85
        });
        this.disposables.push(ringMat);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.lookAt(surfacePos.clone().multiplyScalar(2));
        pinGroup.add(ring);

        this.pulseRings.push({
          mesh: ring,
          scale: 1,
          opacity: 0.85,
          speed: 0.012
        });

        this.globeGroup.add(pinGroup);
      });
    }

    bindEvents() {
      // Bound handlers
      this.handlers = {
        pointerdown: this.onPointerDown.bind(this),
        pointermove: this.onPointerMove.bind(this),
        pointerup: this.onPointerUp.bind(this),
        click: this.onCanvasClick.bind(this),
        resize: this.onWindowResize.bind(this),
        outsideClick: (e) => {
          if (!this.container.contains(e.target)) {
            this.hidePopover();
          }
        },
        motionChange: (e) => {
          this.prefersReducedMotion = e.matches;
          this.baseAutoRotateSpeed = this.prefersReducedMotion ? 0 : 0.002;
          this.planeSpeed = this.prefersReducedMotion ? 0.0008 : 0.0018;
        }
      };

      this.canvas.addEventListener("pointerdown", this.handlers.pointerdown);
      window.addEventListener("pointermove", this.handlers.pointermove);
      window.addEventListener("pointerup", this.handlers.pointerup);
      this.canvas.addEventListener("click", this.handlers.click);
      window.addEventListener("resize", this.handlers.resize);
      document.addEventListener("click", this.handlers.outsideClick);
      this.motionQuery.addEventListener("change", this.handlers.motionChange);
    }

    onPointerDown(e) {
      this.isDragging = true;
      this.isInteracting = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.velocityX = 0;
      this.velocityY = 0;
      if (this.idleTimer) clearTimeout(this.idleTimer);
    }

    onPointerMove(e) {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!this.isDragging) {
        this.checkHover();
        return;
      }

      const deltaX = e.clientX - this.lastPointerX;
      const deltaY = e.clientY - this.lastPointerY;

      this.velocityX = deltaX * 0.005;
      this.velocityY = deltaY * 0.005;

      this.targetRotationY += this.velocityX;
      this.targetRotationX += this.velocityY;

      // Clamp vertical tilt
      this.targetRotationX = Math.max(-1.1, Math.min(1.1, this.targetRotationX));

      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    }

    onPointerUp() {
      this.isDragging = false;
      if (this.idleTimer) clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        this.isInteracting = false;
      }, 1600);
    }

    checkHover() {
      if (this.isDragging) return;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.pinMeshes);

      if (intersects.length > 0) {
        const hitPin = intersects[0].object;
        const spot = hitPin.userData.hotspot;
        this.canvas.style.cursor = "pointer";
        this.hoveredPin = hitPin;
        this.showPopover(spot, hitPin);
      } else {
        this.canvas.style.cursor = this.isDragging ? "grabbing" : "grab";
        if (!this.activeHotspot) {
          this.hoveredPin = null;
        }
      }
    }

    onCanvasClick(e) {
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.pinMeshes);

      if (intersects.length > 0) {
        const hitPin = intersects[0].object;
        const spot = hitPin.userData.hotspot;
        this.activeHotspot = spot;
        this.hoveredPin = hitPin;
        this.showPopover(spot, hitPin);

        // Smoothly rotate globe towards clicked pin
        const targetLng = spot.lng;
        const targetLat = spot.lat;
        this.targetRotationY = -(targetLng * Math.PI) / 180 - Math.PI / 2;
        this.targetRotationX = (targetLat * Math.PI) / 180;
        this.isInteracting = true;
      }
    }

    showPopover(spot, pinMesh) {
      if (!this.popover) {
        this.popover = document.getElementById("globe-hotspot-popover");
        if (!this.popover && this.container) {
          const pop = document.createElement("div");
          pop.className = "globe-hotspot-popover";
          pop.id = "globe-hotspot-popover";
          pop.innerHTML = `
            <div class="popover-badge-row">
              <span class="popover-shield-icon">🛡️</span>
              <span class="popover-verified-tag">SafeRoam Intelligence</span>
              <span class="popover-score-chip" id="popover-score-chip">82% Safe</span>
            </div>
            <div class="popover-city-title" id="popover-city-title">Delhi, India</div>
            <div class="popover-city-desc" id="popover-city-desc">Live NCT Heatmap & 31 tourist landmarks monitored. 24/7 tourist police assistance active.</div>
            <div class="popover-footer-row">
              <span class="popover-status-dot"></span>
              <span class="popover-status-text" id="popover-status-text">Live Heatmap Active</span>
            </div>
          `;
          this.container.appendChild(pop);
          this.popover = pop;
        }
      }
      if (!this.popover) return;

      // Project 3D vector to 2D screen coordinates
      const worldPos = new THREE.Vector3();
      pinMesh.getWorldPosition(worldPos);

      // Occlusion Check: Hide tooltip if pin is facing away from camera
      const cameraDir = this.camera.position.clone().normalize();
      const pinNormal = worldPos.clone().normalize();
      const facingRatio = pinNormal.dot(cameraDir);

      if (facingRatio < 0.15) {
        this.hidePopover();
        return;
      }

      const titleElem = document.getElementById("popover-city-title");
      const descElem = document.getElementById("popover-city-desc");
      const scoreElem = document.getElementById("popover-score-chip");
      const statusElem = document.getElementById("popover-status-text");

      if (titleElem) titleElem.textContent = spot.name;
      if (descElem) descElem.textContent = spot.desc;
      if (scoreElem) {
        scoreElem.textContent = `${spot.score}% Safe`;
        scoreElem.style.background =
          spot.badgeColor === "#2A9D8F"
            ? "rgba(42, 157, 143, 0.18)"
            : "rgba(231, 111, 81, 0.18)";
        scoreElem.style.color = spot.badgeColor;
      }
      if (statusElem) statusElem.textContent = spot.copy || spot.status;

      const screenPos = worldPos.clone().project(this.camera);
      const rect = this.container.getBoundingClientRect();

      const x = ((screenPos.x + 1) / 2) * rect.width;
      const y = ((-screenPos.y + 1) / 2) * rect.height;

      this.popover.style.left = `${Math.min(rect.width - 230, Math.max(10, x - 115))}px`;
      this.popover.style.top = `${Math.max(10, y - 135)}px`;
      this.popover.classList.add("visible");
    }

    hidePopover() {
      if (this.popover) {
        this.popover.classList.remove("visible");
      }
      this.activeHotspot = null;
    }

    onWindowResize() {
      if (!this.container || !this.renderer || !this.camera) return;
      const width = this.container.clientWidth || 480;
      const height = this.container.clientHeight || 480;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    }

    setScrollProgress(progress, isActive) {
      // Globe rotation and plane orbit run autonomously on their own requestAnimationFrame loop
    }

    animate() {
      this.animationFrameId = requestAnimationFrame(this.animate);

      // 1. Autonomous smooth idle auto-rotation or spring-damped drag physics
      if (!this.isDragging) {
        if (!this.isInteracting) {
          this.targetRotationY += this.baseAutoRotateSpeed;
        } else {
          // Momentum decay after user drag/flick
          this.targetRotationY += this.velocityX;
          this.targetRotationX += this.velocityY;
          this.velocityX *= 0.92;
          this.velocityY *= 0.92;
        }
      }

      // Smooth lerp
      this.rotationY += (this.targetRotationY - this.rotationY) * 0.08;
      this.rotationX += (this.targetRotationX - this.rotationX) * 0.08;

      if (this.globeGroup) {
        this.globeGroup.rotation.y = this.rotationY;
        this.globeGroup.rotation.x = this.rotationX;
      }

      // 2. Animate Orbiting Airplane along Flight Curve autonomously
      if (this.airplane && this.flightCurve) {
        this.planeProgress = (this.planeProgress + this.planeSpeed) % 1.0;
        const planePos = this.flightCurve.getPointAt(this.planeProgress);
        const tangent = this.flightCurve.getTangentAt(this.planeProgress);

        this.airplane.position.copy(planePos);
        const lookTarget = planePos.clone().add(tangent);
        this.airplane.lookAt(lookTarget);

        // Update trailing flight path
        this.updateFlightTrail();
      }

      // 3. Animate Pulsing Radar Rings
      this.pulseRings.forEach((p) => {
        p.scale += p.speed;
        p.opacity -= p.speed * 0.9;
        if (p.scale > 2.8) {
          p.scale = 1.0;
          p.opacity = 0.85;
        }
        p.mesh.scale.set(p.scale, p.scale, 1);
        p.mesh.material.opacity = Math.max(0, p.opacity);
      });

      // 4. Update Popover Position & Occlusion Culling if active
      if (this.activeHotspot && this.hoveredPin) {
        this.showPopover(this.activeHotspot, this.hoveredPin);
      }

      // 5. Render Scene
      this.renderer.render(this.scene, this.camera);
    }

    destroy() {
      if (this.animationFrameId) {
        cancelAnimationFrame(this.animationFrameId);
      }

      // Remove event listeners
      if (this.handlers) {
        this.canvas.removeEventListener("pointerdown", this.handlers.pointerdown);
        window.removeEventListener("pointermove", this.handlers.pointermove);
        window.removeEventListener("pointerup", this.handlers.pointerup);
        this.canvas.removeEventListener("click", this.handlers.click);
        window.removeEventListener("resize", this.handlers.resize);
        document.removeEventListener("click", this.handlers.outsideClick);
        if (this.motionQuery) {
          this.motionQuery.removeEventListener("change", this.handlers.motionChange);
        }
      }

      // Dispose geometries, materials, and textures
      this.disposables.forEach((item) => {
        if (item && typeof item.dispose === "function") {
          item.dispose();
        }
      });

      if (this.renderer) {
        this.renderer.dispose();
      }
    }
  }

  // Initialize on DOM ready
  document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("hero-globe-canvas")) {
      window.SafeRoamHeroGlobe = new HeroGlobe(
        "hero-globe-canvas",
        "globe-3d-container",
        "globe-hotspot-popover"
      );
    }
  });
})();
