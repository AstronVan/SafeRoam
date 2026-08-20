/**
 * SafeRoam Data Store
 * Structured data for Delhi Tourism Risk, Crowd-sourced Radar, and Regional Safety Scores.
 */

const SafeRoamData = {
  // City Overview Metadata
  city: {
    id: "delhi",
    name: "Delhi",
    country: "India",
    tagline: "National Capital Territory",
    riskScore: 68, // Out of 100 (SafeRoam Safety Index)
    status: "Active Monitoring",
    gps: { lat: 28.6139, lng: 77.2090 },
    stats: {
      activeScamsTracked: 14,
      verifiedLocalTips: 128,
      safetyZonesAudited: 7,
      incidentReportsMonth: 412
    }
  },

  // Explore Cities Directory
  exploreCities: [
    {
      id: "delhi",
      name: "DELHI",
      subtitle: "Heritage, Bustling Bazaars & Transit Hubs",
      image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80",
      active: true,
      badge: "LIVE RADAR",
      statusText: "Full Data Available",
      href: "delhi.html"
    },
    {
      id: "mumbai",
      name: "MUMBAI",
      subtitle: "Coastal Metropolis & Colonial Landmarks",
      image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
      active: false,
      badge: "COMING SOON",
      statusText: "Baseline Gathering",
      href: "#"
    },
    {
      id: "jaipur",
      name: "JAIPUR",
      subtitle: "The Pink City, Forts & Gem Markets",
      image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
      active: false,
      badge: "COMING SOON",
      statusText: "Mapping Scams",
      href: "#"
    },
    {
      id: "agra",
      name: "AGRA",
      subtitle: "Mughal Splendor & Monument Corridors",
      image: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=800&q=80",
      active: false,
      badge: "COMING SOON",
      statusText: "Tout Cluster Audit",
      href: "#"
    },
    {
      id: "goa",
      name: "GOA",
      subtitle: "Beaches, Scooter Rentals & Nightlife",
      image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80",
      active: false,
      badge: "COMING SOON",
      statusText: "Taxi Union Baseline",
      href: "#"
    },
    {
      id: "bangalore",
      name: "BENGALURU",
      subtitle: "Garden City, Craft Breweries & Tech Corridors",
      image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
      active: false,
      badge: "COMING SOON",
      statusText: "Airport Transit Audit",
      href: "#"
    }
  ],

  // Heatmap Risk Zones & Regional Safety Scores
  heatmapZones: [
    {
      id: "paharganj_ndls",
      name: "Paharganj & NDLS (Ajmeri Gate)",
      shortName: "Paharganj / NDLS",
      lat: 28.6428,
      lng: 77.2185,
      radius: 520,
      riskLevel: "severe", // severe | moderate | low
      riskLabel: "Severe Risk",
      trustScore: 32, // Computed from risk model
      statusCaption: "SEVERE RISK — EXERCISE CAUTION",
      strokeColor: "#ef4444",
      reportedIncidents: 184,
      primaryScams: [
        "'Train Cancelled / Platform 1 Closed' touts",
        "Fake Government Tourist Office redirection",
        "Overpriced taxi cartel & fake hotel fire claims"
      ],
      wikivoyageTip: "Never show your train ticket or passport to unauthorized men standing on the footbridge or outside Ajmeri Gate. Go straight to the 1st floor International Tourist Bureau inside the station.",
      safecityPattern: "Concentrated clustering of aggressive touts posing as railway officers between 06:00 and 23:00."
    },
    {
      id: "connaught_place",
      name: "Connaught Place (Inner & Outer Circle)",
      shortName: "Connaught Place",
      lat: 28.6315,
      lng: 77.2167,
      radius: 460,
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 66,
      statusCaption: "MODERATE RISK — STAY ALERT",
      strokeColor: "#f59e0b",
      reportedIncidents: 96,
      primaryScams: [
        "Friendly student asking for directions / tea shop trap",
        "Counterfeit Kashmir shawl/gem emporiums",
        "Fake 'official state emporium' tuk-tuk diversions"
      ],
      wikivoyageTip: "The genuine Central Cottage Industries Emporium is on Janpath. Any auto driver claiming it is closed for a 'government holiday' is lying to take you to a commission shop.",
      safecityPattern: "Young men approaching solo tourists near Block B & F offering casual conversation before guiding to isolated cafés."
    },
    {
      id: "chandni_chowk",
      name: "Chandni Chowk & Red Fort",
      shortName: "Chandni Chowk",
      lat: 28.6562,
      lng: 77.2345,
      radius: 600,
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 59,
      statusCaption: "MODERATE RISK — STAY ALERT",
      strokeColor: "#f59e0b",
      reportedIncidents: 112,
      primaryScams: [
        "Cycle rickshaw quote switch (₹50 turning into ₹500/hr)",
        "Spilled spice / shoe-shining distraction theft",
        "Unofficial spice market 'rooftop guide' fee traps"
      ],
      wikivoyageTip: "Clarify total cycle rickshaw fare upfront before sitting: 'Pura trip ka ₹50 hai ya per person/per minute?'. Use Delhi Metro (Yellow Line - Chandni Chowk).",
      safecityPattern: "Pickpocketing hotspots at Sis Ganj Gurudwara crossing and Red Fort pedestrian underpasses during festival hours."
    },
    {
      id: "karol_bagh",
      name: "Karol Bagh Market & Metro",
      shortName: "Karol Bagh",
      lat: 28.6514,
      lng: 77.1907,
      radius: 420,
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 71,
      statusCaption: "MODERATE RISK — STAY ALERT",
      strokeColor: "#f59e0b",
      reportedIncidents: 64,
      primaryScams: [
        "Gold jewelry purity deception",
        "Unregistered SIM card street vendors cloning KYC data"
      ],
      wikivoyageTip: "Buy Airtel/Jio SIM cards only from company-owned flagship stores with biometric KYC.",
      safecityPattern: "Overcharging on street electronics and fake branded luggage."
    },
    {
      id: "jama_masjid",
      name: "Jama Masjid Surrounds (Gate 1 & 3)",
      shortName: "Jama Masjid",
      lat: 28.6507,
      lng: 77.2334,
      radius: 350,
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 64,
      statusCaption: "MODERATE RISK — STAY ALERT",
      strokeColor: "#f59e0b",
      reportedIncidents: 78,
      primaryScams: [
        "Illegitimate 'camera fee' demanded on mobile phones",
        "Robes/sarong rental extortion at mosque entry",
        "Unauthorized prayer guides demanding hefty donations"
      ],
      wikivoyageTip: "Entry to Jama Masjid is 100% free. Mobile cameras have no fee; only commercial video gear pays ₹300 at the official counter. Modest dress avoids robe fees.",
      safecityPattern: "Touts stationed near Gate 1 intercepting tourists before the official archway."
    },
    {
      id: "india_gate",
      name: "India Gate & Kartavya Path",
      shortName: "India Gate",
      lat: 28.6129,
      lng: 77.2295,
      radius: 380,
      riskLevel: "low",
      riskLabel: "Low Risk / Safe Zone",
      trustScore: 93,
      statusCaption: "LOW RISK — GENERALLY SAFE",
      strokeColor: "#10b981",
      reportedIncidents: 24,
      primaryScams: [
        "Photographers demanding upfront deposit and not sending files",
        "Aggressive peacock feather / trinket sellers"
      ],
      wikivoyageTip: "Heavily policed and safe for night walks. Pay street photographers only after they WhatsApp/Airdrop high-res photos to your phone.",
      safecityPattern: "Well-lit public promenade with heavy PCR van presence. Minor petty hustling after 22:00."
    },
    {
      id: "hauz_khas",
      name: "Hauz Khas Village & Deer Park",
      shortName: "Hauz Khas Village",
      lat: 28.5535,
      lng: 77.1945,
      radius: 360,
      riskLevel: "low",
      riskLabel: "Low Risk / Safe Zone",
      trustScore: 89,
      statusCaption: "LOW RISK — GENERALLY SAFE",
      strokeColor: "#10b981",
      reportedIncidents: 31,
      primaryScams: [
        "Inflated nightclub cover charges with hidden service tax",
        "Late-night cab cartel refusal of meters"
      ],
      wikivoyageTip: "Book Uber/Ola pickup from Hauz Khas Main Market rather than hailing stranded autos in the narrow village alley at midnight.",
      safecityPattern: "Generally vibrant youth and nightlife district. Check bill itemization for compulsory 10% service charge additions."
    }
  ],

  // Community Radar Flashcard Feed (Pinterest Multi-Column Grid Style)
  radarReports: [
    {
      id: "radar-1",
      category: "TOOLS",
      categoryColor: "#10b981",
      location: "General Delhi",
      title: "One Delhi App / DMRC Travel: QR Tickets on your Phone",
      image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=700&q=80",
      description: "Download the 'DMRC Travel' app or text 'Hi' to WhatsApp +91 9650855800 to buy metro QR tickets in 10 seconds. Never stand in token queues or fall for token touts overcharging at Rajiv Chowk & New Delhi stations.",
      safetyTip: null,
      hashtags: ["#DMRCApp", "#DelhiMetro", "#TechHacks", "#TravelSmart"],
      author: {
        name: "Ananya Iyer",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
        initials: "AI",
        timeAgo: "2d ago"
      },
      likes: 430
    },
    {
      id: "radar-2",
      category: "SCAMS",
      categoryColor: "#ef4444",
      location: "Paharganj / NDLS",
      title: "Watch out for 'Platform 1 Cancelled' Guys at NDLS Ajmeri Gate",
      image: "https://images.unsplash.com/photo-1598977123118-4e30ba3c4f5b?auto=format&fit=crop&w=700&q=80",
      description: "A guy with a fake badge claims your train is cancelled and directs you to a fake 'Govt Tourist Office' in CP. Total scam! Walk straight to security check.",
      safetyTip: "Railway staff will NEVER redirect you outside the station or check tickets on footbridges.",
      hashtags: ["#NDLS", "#RailwayStation", "#ScamAlert", "#PaharganjSafe"],
      author: {
        name: "Marcus Vance",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
        initials: "MV",
        timeAgo: "1d ago"
      },
      likes: 245
    },
    {
      id: "radar-3",
      category: "ACTIVITIES",
      categoryColor: "#a855f7",
      location: "Chandni Chowk",
      title: "Heritage Haveli Walking Tour in Old Delhi Gali",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80",
      description: "Early 7:00 AM walk of Gali Guliyan before crowds wake up. Safe, peaceful Mughal archways with verified local historians.",
      safetyTip: null,
      hashtags: ["#OldDelhiWalk", "#HeritageTour", "#StreetPhotography", "#MorningVibes"],
      author: {
        name: "Marcus Vance",
        avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
        initials: "MV",
        timeAgo: "1d ago"
      },
      likes: 188
    },
    {
      id: "radar-4",
      category: "PLACES",
      categoryColor: "#3b82f6",
      location: "Humayun's Tomb",
      title: "Humayun's Tomb Sunset Walk — Scan QR at Booth",
      image: "https://images.unsplash.com/photo-1597042034827-0cfc34e00508?auto=format&fit=crop&w=700&q=80",
      description: "Never buy physical tickets from individuals lingering outside. Use the official ASI QR code for ₹50 (Indians) / ₹600 (Foreigners).",
      safetyTip: "Official ASI monument tickets are cashless and paperless. Never buy laminated entry passes from street vendors.",
      hashtags: ["#HumayunsTomb", "#HeritageWalk", "#DelhiMonuments", "#ASITickets"],
      author: {
        name: "Elena Rostova",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
        initials: "ER",
        timeAgo: "12h ago"
      },
      likes: 180
    },
    {
      id: "radar-5",
      category: "FOOD",
      categoryColor: "#f97316",
      location: "Paharganj / NDLS",
      title: "Authentic Chole Bhature at Sita Ram Diwan Chand",
      image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=700&q=80",
      description: "Looking for iconic street food without tourist stomach bugs? Sita Ram in Chuna Mandi has pristine filtered RO water preparation and sizzling fresh paneer-stuffed bhature for ₹90 per plate.",
      safetyTip: null,
      hashtags: ["#DelhiFoodie", "#CholeBhature", "#HygienicEats", "#Paharganj"],
      author: {
        name: "Devendra Rathore",
        avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80",
        initials: "DR",
        timeAgo: "18h ago"
      },
      likes: 312
    },
    {
      id: "radar-6",
      category: "SCAMS",
      categoryColor: "#ef4444",
      location: "Connaught Place",
      title: "The 'DTTDC Tourism Office Moved' Rickshaw Hustle",
      image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=700&q=80",
      description: "Auto driver insisted the Janpath tourist office was burned down and took us to 'Incredible India Travel' near Gole Market. Quoted ₹45,000 for an Agra taxi trip! Walk away immediately.",
      safetyTip: "Official Delhi Tourism (DTTDC) offices never operate private commission counters in back alleys.",
      hashtags: ["#ConnaughtPlace", "#FakeTravelAgent", "#ScamWatch", "#DTTDC"],
      author: {
        name: "Sarah Jenkins",
        avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80",
        initials: "SJ",
        timeAgo: "3d ago"
      },
      likes: 521
    },
    {
      id: "radar-7",
      category: "PLACES",
      categoryColor: "#3b82f6",
      location: "Hauz Khas Village",
      title: "Hauz Khas Fort Reservoir & Deer Park Sunset Escape",
      image: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=700&q=80",
      description: "14th-century madrasa ruins overlooking a calm lake. Great vibe for art galleries and designer boutiques. Best visited around 4:30 PM before sunset.",
      safetyTip: "Avoid solo walks deep into the unlit Deer Park forest trails after dark (post 19:30).",
      hashtags: ["#HauzKhas", "#DelhiSunsets", "#HeritageDelhi", "#Cafes"],
      author: {
        name: "Tariq Mansoor",
        avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80",
        initials: "TM",
        timeAgo: "2d ago"
      },
      likes: 194
    },
    {
      id: "radar-8",
      category: "TOOLS",
      categoryColor: "#10b981",
      location: "IGI Airport (T3)",
      title: "Delhi Traffic Police Prepaid Taxi Booth at IGI T3",
      image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=700&q=80",
      description: "Ignore touts inside the arrival terminal whispering 'taxi sir?'. Walk outside Pillar 10 for the official Delhi Traffic Police prepaid counter or use the Uber/Ola multi-level car park.",
      safetyTip: "Keep the pink receipt slip until you reach your hotel safely. Hand it to the driver ONLY at destination.",
      hashtags: ["#AirportTransit", "#IGIAirport", "#PrepaidTaxi", "#NoOvercharging"],
      author: {
        name: "Vikram Malhotra",
        avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
        initials: "VM",
        timeAgo: "4d ago"
      },
      likes: 389
    }
  ]
};

// Helper: Calculate or return trust score for any zone
SafeRoamData.getZoneTrustScore = function(zone) {
  if (typeof zone.trustScore === "number") return zone.trustScore;
  if (zone.riskLevel === "low") return Math.round(88 + Math.random() * 8);
  if (zone.riskLevel === "moderate") return Math.round(58 + Math.random() * 15);
  return Math.round(25 + Math.random() * 15);
};

// Expose globally
if (typeof window !== "undefined") {
  window.SafeRoamData = SafeRoamData;
}
