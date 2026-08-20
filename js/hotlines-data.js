/**
 * SafeRoam Emergency Hotlines Dataset
 * Structured directory of national emergency numbers, tourist helplines,
 * women & child safety, health services, and transit assistance for India / Delhi.
 */

const SafeRoamHotlines = [
  {
    category: "National Emergency Numbers",
    categoryId: "national-emergency",
    icon: "🚨",
    badgeColor: "#ef4444",
    description: "Universal emergency response lines with 24x7 immediate dispatch across India.",
    contacts: [
      {
        name: "National Unified Emergency Number",
        number: "112",
        telLink: "tel:112",
        description: "All-in-one emergency response service connecting to Police, Fire, and Ambulance.",
        website: "https://112.gov.in",
        websiteLabel: "112 India Portal",
        isPrimary: true
      },
      {
        name: "Police Emergency Control Room",
        number: "100",
        telLink: "tel:100",
        description: "Direct police dispatch and crime/incident reporting hotline (auto-routes to 112).",
        website: "https://delhipolice.gov.in",
        websiteLabel: "Delhi Police Portal"
      },
      {
        name: "Ambulance & Medical Emergency",
        number: "102 / 108",
        telLink: "tel:108",
        description: "National ambulance dispatch for urgent medical crises, trauma, and accidents.",
        website: "https://mohfw.gov.in",
        websiteLabel: "Ministry of Health"
      },
      {
        name: "Fire Service Rescue",
        number: "101",
        telLink: "tel:101",
        description: "Fire rescue, building evacuation, and hazardous material containment.",
        website: "https://dfs.delhigovt.nic.in",
        websiteLabel: "Delhi Fire Service"
      },
      {
        name: "National Disaster Management Authority (NDMA)",
        number: "1078 / 011-26701728",
        telLink: "tel:1078",
        description: "Natural disasters, extreme weather response, and flood/earthquake relief helpline.",
        website: "https://ndma.gov.in",
        websiteLabel: "NDMA Official"
      }
    ]
  },
  {
    category: "Tourist-Specific Helplines",
    categoryId: "tourist-helplines",
    icon: "🧭",
    badgeColor: "#10b981",
    description: "Dedicated assistance desks for domestic and international travelers in distress.",
    contacts: [
      {
        name: "Incredible India Tourist Helpline (24x7 Multi-Language)",
        number: "1363 / 1800-11-1363",
        telLink: "tel:1363",
        description: "Toll-free 24/7 tourist helpline offering support in English, Hindi, German, French, Spanish, Japanese, etc.",
        website: "https://tourism.gov.in",
        websiteLabel: "Ministry of Tourism",
        isPrimary: true
      },
      {
        name: "Delhi Tourist Police Assistance Unit",
        number: "011-23345151",
        telLink: "tel:01123345151",
        description: "Specialized unit stationed at major transit hubs and monuments to protect tourists from touts.",
        website: "https://delhipolice.gov.in/tourist_police.html",
        websiteLabel: "Tourist Police Wing"
      },
      {
        name: "Delhi International Airport (IGI) Passenger Helpline",
        number: "0124-4797300",
        telLink: "tel:01244797300",
        description: "24/7 Indira Gandhi International Airport terminal assistance, baggage lost & found, and transit queries.",
        website: "https://www.newdelhiairport.in",
        websiteLabel: "Delhi Airport Portal"
      },
      {
        name: "Delhi Tourism & Transportation Development (DTTDC)",
        number: "011-23365358",
        telLink: "tel:01123365358",
        description: "Official government tourism information desk located on Coffee Home 1, Baba Kharak Singh Marg.",
        website: "https://delhitourism.gov.in",
        websiteLabel: "DTTDC Portal"
      }
    ]
  },
  {
    category: "Women & Child Safety",
    categoryId: "women-child-safety",
    icon: "🛡️",
    badgeColor: "#a855f7",
    description: "Confidential, immediate protective assistance, legal support, and rescue services.",
    contacts: [
      {
        name: "Women's Helpline (National / Delhi)",
        number: "1091 / 181",
        telLink: "tel:181",
        description: "24/7 emergency response for women in distress, harassment, or safety crises.",
        website: "https://wcd.nic.in",
        websiteLabel: "Ministry of Women & Child Dev",
        isPrimary: true
      },
      {
        name: "National Commission for Women (NCW) 24x7 Helpline",
        number: "7827170170",
        telLink: "tel:7827170170",
        description: "Dedicated national helpline for women facing harassment, violence, or legal emergencies.",
        website: "https://ncw.nic.in",
        websiteLabel: "NCW Portal"
      },
      {
        name: "Childline India Emergency Rescue",
        number: "1098",
        telLink: "tel:1098",
        description: "24-hour toll-free emergency phone service for children in need of aid and protection.",
        website: "https://www.childlineindia.org",
        websiteLabel: "Childline India"
      },
      {
        name: "Delhi Commission for Women (DCW) Mobile Helpline",
        number: "011-23378044 / 181",
        telLink: "tel:181",
        description: "Rapid Action Cell for immediate on-site intervention for female travelers and residents in Delhi.",
        website: "http://dcw.delhigovt.nic.in",
        websiteLabel: "DCW Portal"
      }
    ]
  },
  {
    category: "Medical & Health",
    categoryId: "medical-health",
    icon: "🏥",
    badgeColor: "#38bdf8",
    description: "Trauma centers, poison control, crisis counselors, and emergency health resources.",
    contacts: [
      {
        name: "AIIMS National Poison Information Centre (NPIC)",
        number: "1800-116-117 / 011-26589391",
        telLink: "tel:1800116117",
        description: "24/7 toxicology guidance for accidental ingestion, contaminated food, or venomous bites.",
        website: "https://www.aiims.edu/en/departments-and-centers/central-facilities.html?id=255",
        websiteLabel: "AIIMS NPIC"
      },
      {
        name: "Tele-MANAS Mental Health & Crisis Counseling",
        number: "14416 / 1800-891-4416",
        telLink: "tel:14416",
        description: "Government-backed 24x7 free tele-mental health helpline for panic, anxiety, and trauma.",
        website: "https://telemanas.mohfw.gov.in",
        websiteLabel: "Tele-MANAS Official",
        isPrimary: true
      },
      {
        name: "Central Health Emergency & Blood Bank Coordination",
        number: "104 / 011-23359379",
        telLink: "tel:104",
        description: "Real-time hospital bed availability, blood donor registry, and medical guidance.",
        website: "https://eraktkosh.mohfw.gov.in",
        websiteLabel: "eRaktKosh Blood Registry"
      }
    ]
  },
  {
    category: "Other Support & Transit Desks",
    categoryId: "other-support",
    icon: "🚆",
    badgeColor: "#f97316",
    description: "Railway security, road incidents, cyber fraud reporting, and foreign national assistance.",
    contacts: [
      {
        name: "Railway Security & Assistance (RailMadad)",
        number: "139",
        telLink: "tel:139",
        description: "Integrated railway helpline for theft on trains, platform touts, medical aid on coach, or security.",
        website: "https://railmadad.indianrailways.gov.in",
        websiteLabel: "RailMadad Portal",
        isPrimary: true
      },
      {
        name: "National Cyber Crime Reporting Helpline",
        number: "1930",
        telLink: "tel:1930",
        description: "Instant reporting of travel booking fraud, SIM swap scams, ATM/UPI financial theft.",
        website: "https://cybercrime.gov.in",
        websiteLabel: "National Cyber Portal"
      },
      {
        name: "Delhi Traffic Police Road Emergency",
        number: "011-25844444 / 1073",
        telLink: "tel:1073",
        description: "Highway breakdown assistance, traffic congestion reports, and prepaid booth dispute resolution.",
        website: "https://traffic.delhipolice.gov.in",
        websiteLabel: "Delhi Traffic Police"
      },
      {
        name: "Foreigners Regional Registration Office (FRRO Delhi)",
        number: "011-26711443 / 011-26711384",
        telLink: "tel:01126711443",
        description: "Visa extensions, lost passport emergency documentation, and foreign embassy coordination.",
        website: "https://indianfrro.gov.in",
        websiteLabel: "e-FRRO India"
      }
    ]
  }
];

// Expose globally
if (typeof window !== "undefined") {
  window.SafeRoamHotlines = SafeRoamHotlines;
}
