/**
 * SafeRoam Mascot Chatbot Widget ("Roamie")
 * A self-contained, rule-based guide offering interactive regional scam safety,
 * fare anomaly verification, emergency hotlines, and incident reporting.
 */

(function () {
  "use strict";

  /* ==========================================================================
     1. Fallback & Ground Truth Datasets
     ========================================================================== */
  const FALLBACK_ZONES = [
    {
      id: "paharganj_ndls",
      name: "Paharganj & NDLS (Ajmeri Gate)",
      shortName: "Paharganj / NDLS",
      riskLevel: "severe",
      riskLabel: "Severe Risk",
      trustScore: 32,
      primaryScams: [
        "'Train Cancelled / Platform 1 Closed' fake officer redirection",
        "Fake Government Tourist Office taxi cartel",
        "Fake hotel fire / sealed district claims"
      ],
      wikivoyageTip: "Never show your train ticket or passport to unauthorized men outside Ajmeri Gate. Go straight to the 1st floor International Tourist Bureau inside the station."
    },
    {
      id: "connaught_place",
      name: "Connaught Place (Inner & Outer Circle)",
      shortName: "Connaught Place",
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 66,
      primaryScams: [
        "Friendly student tea shop / conversation trap",
        "Counterfeit Kashmir shawl/gem commission emporiums",
        "Fake 'official state emporium' tuk-tuk diversions"
      ],
      wikivoyageTip: "The genuine Central Cottage Industries Emporium is on Janpath. Any auto driver claiming it is closed for a 'government holiday' is lying to earn commission."
    },
    {
      id: "chandni_chowk",
      name: "Chandni Chowk & Red Fort",
      shortName: "Chandni Chowk",
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 59,
      primaryScams: [
        "Cycle rickshaw quote switch (₹50 turning into ₹500/hr)",
        "Spilled spice / shoe-shining distraction theft",
        "Unofficial spice market 'rooftop guide' fee traps"
      ],
      wikivoyageTip: "Clarify total cycle rickshaw fare upfront before sitting: 'Pura trip ka ₹50 hai ya per person/hour?'. Prefer Delhi Metro (Yellow Line - Chandni Chowk)."
    },
    {
      id: "karol_bagh",
      name: "Karol Bagh Market & Metro",
      shortName: "Karol Bagh",
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 71,
      primaryScams: [
        "Gold jewelry purity deception",
        "Unregistered SIM card street vendors cloning KYC data"
      ],
      wikivoyageTip: "Buy SIM cards only from official company flagship stores (Airtel/Jio) with biometric passport KYC."
    },
    {
      id: "jama_masjid",
      name: "Jama Masjid Surrounds (Gate 1 & 3)",
      shortName: "Jama Masjid",
      riskLevel: "moderate",
      riskLabel: "Moderate Risk",
      trustScore: 64,
      primaryScams: [
        "Illegitimate 'camera fee' demanded on personal phones",
        "Extortionate robes/sarong rental at entrance",
        "Unauthorized prayer guides demanding heavy donations"
      ],
      wikivoyageTip: "Entry to Jama Masjid is 100% free. Mobile cameras have NO fee; only commercial video gear pays ₹300 at the official counter."
    },
    {
      id: "india_gate",
      name: "India Gate & Kartavya Path",
      shortName: "India Gate",
      riskLevel: "low",
      riskLabel: "Low Risk / Safe Zone",
      trustScore: 93,
      primaryScams: [
        "Photographers demanding upfront deposit without sending files",
        "Aggressive peacock feather & souvenir vendors"
      ],
      wikivoyageTip: "Heavily policed and safe for night walks. Pay street photographers only after they WhatsApp/Airdrop high-res photos to your phone."
    },
    {
      id: "hauz_khas",
      name: "Hauz Khas Village & Deer Park",
      shortName: "Hauz Khas Village",
      riskLevel: "low",
      riskLabel: "Low Risk / Safe Zone",
      trustScore: 89,
      primaryScams: [
        "Inflated nightclub cover charges with hidden service tax",
        "Late-night cab cartel meter refusal"
      ],
      wikivoyageTip: "Book Uber/Ola pickup from Hauz Khas Main Market rather than hailing stranded autos in the narrow village alley at midnight."
    }
  ];

  const FALLBACK_LANDMARKS = [
    { name: "Red Fort (Lal Qila)", risk: "moderate", score: 62, tip: "Official ASI QR ticket ₹50 (Indians) / ₹600 (Foreigners). Beware of fake guides at parking." },
    { name: "Qutub Minar Complex", risk: "low", score: 88, tip: "Well-regulated UNESCO park. Buy online entry via ASI portal to skip tout lines." },
    { name: "Humayun's Tomb", risk: "low", score: 91, tip: "Serene Mughal heritage site. Excellent security and verified electronic ticketing." },
    { name: "Lotus Temple (Bahá'í)", risk: "low", score: 94, tip: "Free entry for all. Strict silence zone. Beware of street parking scams outside." },
    { name: "Akshardham Temple", risk: "low", score: 95, tip: "Free entry. High security; all mobile phones and electronics must be locked at the cloakroom." },
    { name: "National Museum (Janpath)", risk: "low", score: 90, tip: "Official entry ₹20. High security area near Rajpath." }
  ];

  const FARE_SERVICES = [
    {
      id: "auto_rickshaw",
      name: "Auto Rickshaw / Tuk-Tuk",
      icon: "🛺",
      mean: 95,
      stdDev: 30,
      expectedRange: "₹65 – ₹130",
      sample: "3 km city transit (e.g. NDLS to Connaught Place)",
      advice: "Legally required to run on meter in Delhi. If driver refuses meter, use Uber Auto or Delhi Police Prepaid Booths."
    },
    {
      id: "app_cab",
      name: "App Cab / Metered Taxi",
      icon: "🚕",
      mean: 700,
      stdDev: 150,
      expectedRange: "₹550 – ₹850",
      sample: "IGI Airport T3 to Central Delhi (18 km)",
      advice: "Always use Delhi Traffic Police prepaid booth outside Pillar 10 or Uber/Ola pickup at multi-level parking."
    },
    {
      id: "cycle_rickshaw",
      name: "Cycle Rickshaw (Old Delhi)",
      icon: "🚲",
      mean: 50,
      stdDev: 15,
      expectedRange: "₹30 – ₹70",
      sample: "Chandni Chowk Metro to Jama Masjid (1 km)",
      advice: "Agree on total fare explicitly beforehand: confirm 'total trip', not per-minute or per-passenger."
    },
    {
      id: "metro_transit",
      name: "Airport Express Metro",
      icon: "🚇",
      mean: 60,
      stdDev: 5,
      expectedRange: "₹60 Flat",
      sample: "IGI Airport T3 to New Delhi Station (19 mins non-stop)",
      advice: "Fastest and safest transit option. Buy tickets directly via DMRC WhatsApp (+91 9650855800) or vending machines."
    },
    {
      id: "monument_entry",
      name: "ASI Monument Entry Ticket",
      icon: "🎟️",
      mean: 50,
      stdDev: 10,
      expectedRange: "₹50 (Indian) / ₹600 (Foreigner)",
      sample: "Red Fort, Qutub Minar, Humayun's Tomb",
      advice: "Never buy paper tickets from men outside gates. Buy strictly at official ASI ticket windows or asi.payumoney.com."
    },
    {
      id: "heritage_guide",
      name: "Licensed Walking Guide",
      icon: "🗣️",
      mean: 1800,
      stdDev: 450,
      expectedRange: "₹1,300 – ₹2,300",
      sample: "2.5 hr Old Delhi heritage historical tour",
      advice: "Always verify Ministry of Tourism photo identity badge. Touts lingering at gates often steer you to commission shops."
    },
    {
      id: "street_food",
      name: "Street Food & Chai Baseline",
      icon: "🍲",
      mean: 120,
      stdDev: 40,
      expectedRange: "₹60 – ₹180",
      sample: "Paratha, Chole Bhature, Lassi, or Snack Platter",
      advice: "Check menu prices before eating. High-volume busy stalls are fresher and less prone to tourist surcharge."
    }
  ];

  const HOTLINES_DATA = [
    {
      catId: "emergency",
      catName: "🚨 Police & National Emergency",
      contacts: [
        { name: "National Emergency (All-in-One)", number: "112", tel: "tel:112", desc: "Universal 24x7 dispatch for Police, Fire, and Ambulance across India." },
        { name: "Police Emergency Control Room", number: "100", tel: "tel:100", desc: "Direct police dispatch & crime reporting." },
        { name: "Ambulance & Medical Emergency", number: "102 / 108", tel: "tel:108", desc: "Urgent medical crises, accidents, and trauma dispatch." }
      ]
    },
    {
      catId: "tourist",
      catName: "🧭 Tourist Helplines",
      contacts: [
        { name: "Incredible India Tourist Helpline (24x7)", number: "1363", tel: "tel:1363", desc: "Toll-free multi-language tourist assistance (English, Hindi, German, French, Spanish, etc.)." },
        { name: "Delhi Tourist Police Assistance Unit", number: "011-23345151", tel: "tel:01123345151", desc: "Specialized tourist protection unit stationed at major transit hubs & monuments." },
        { name: "Delhi Airport (IGI) Passenger Desk", number: "0124-4797300", tel: "tel:01244797300", desc: "Terminal assistance, transit disputes, and lost & found." }
      ]
    },
    {
      catId: "women_child",
      catName: "🛡️ Women & Child Safety",
      contacts: [
        { name: "Women's Helpline (National / Delhi)", number: "1091 / 181", tel: "tel:181", desc: "24/7 confidential safety, harassment, and emergency crisis intervention." },
        { name: "National Commission for Women (NCW)", number: "7827170170", tel: "tel:7827170170", desc: "Dedicated round-the-clock women's protection cell." },
        { name: "Childline India Emergency Rescue", number: "1098", tel: "tel:1098", desc: "24-hour toll-free rescue for children in distress." }
      ]
    },
    {
      catId: "medical_mental",
      catName: "🏥 Medical & Mental Health",
      contacts: [
        { name: "AIIMS National Poison Centre", number: "1800-116-117", tel: "tel:1800116117", desc: "24/7 toxicology guidance for contaminated food or toxic bites." },
        { name: "Tele-MANAS Mental Health Counseling", number: "14416", tel: "tel:14416", desc: "Free government 24x7 mental health & panic distress hotline." }
      ]
    },
    {
      catId: "transit_other",
      catName: "🚆 Transit & Other Support",
      contacts: [
        { name: "RailMadad (Railway Security)", number: "139", tel: "tel:139", desc: "Integrated railway assistance for theft, touts, or emergency on trains." },
        { name: "National Cyber Crime Helpline", number: "1930", tel: "tel:1930", desc: "Instant financial freeze & reporting for travel booking/UPI fraud." },
        { name: "Delhi Traffic Police Helpline", number: "1073 / 011-25844444", tel: "tel:1073", desc: "Prepaid booth disputes & breakdown assistance." },
        { name: "FRRO Delhi (Foreigners Registration)", number: "011-26711443", tel: "tel:01126711443", desc: "Emergency visa assistance & lost passport coordination." }
      ]
    }
  ];

  /* ==========================================================================
     1b. "What Should I Do Next?" Decision Recommendation Dataset
     ========================================================================== */
  const DECISION_RECOMMENDATIONS = [
    // --- CONNAUGHT PLACE ---
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "CP Heritage Quick Bites & Filter Coffee",
      spots: [
        "Wenger's Deli (A Block) – Historic 1926 bakery for chicken patties & hazelnut mousse",
        "Keventers / Shake Square (Inner Circle) – Classic thick cold coffee in vintage glass bottles",
        "Saravana Bhavan (Janpath / Radial 1) – Fast, authentic South Indian mini tiffin & filter kaapi"
      ],
      transportTips: "Walk or take Delhi Metro (Yellow/Blue Line - Rajiv Chowk). Within CP blocks, walking through the colonnade is faster and tout-free than hailing short auto rides.",
      scamAlert: "Friendly stranger / student asking 'Which country are you from?' who invites you to an artist cafe or tea ceremony. It's an extortionate bill scam.",
      safeAdvice: "Stay in well-lit Inner and Outer circle corridors. Use Rajiv Chowk Metro Gate 7 for Janpath or Gate 2 for Inner Circle Block A/B."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Agrasen ki Baoli Stepwell & Janpath Flea Walk",
      spots: [
        "Agrasen ki Baoli (Hailey Road) – 14th-century architectural stepwell (Free entry, 25 mins)",
        "Janpath Tibetan Market & Street Stalls – Brass artifacts, handicrafts, and block-print bags"
      ],
      transportTips: "Walk 8 mins down Hailey Road from Barakhamba Metro. Autos should cost no more than ₹40-50 for this short hop.",
      scamAlert: "Auto drivers claiming Janpath is 'closed today for VIP inspection' and offering to take you to a 'government emporium' in Karol Bagh. It's a high-commission trap.",
      safeAdvice: "The genuine Central Cottage Industries Emporium is situated at Jawahar Vyapar Bhawan on Janpath. Always check Google Maps yourself."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Central Park Green Oasis & Oxford Bookstore",
      spots: [
        "Central Park CP – Fountain lawns and giant tricolor flag above Rajiv Chowk Metro",
        "Cha Bar at Oxford Bookstore (N Block) – 60+ tea varieties with quiet reading corners"
      ],
      transportTips: "Rajiv Chowk Metro is located directly underneath Central Park. Exit via Gates 1-4 for instant park entry.",
      scamAlert: "Shoe-polish touts who surreptitiously drop mustard/dung on your footwear, point it out, and demand ₹300+ to clean it.",
      safeAdvice: "Firmly say 'No thank you, nahi chahiye' and keep walking. Security guards patrol Central Park perimeter regularly."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Central Delhi Iconic Food Trail & Bengali Market",
      spots: [
        "Bengali Sweet House (Bengali Market) – Fresh chaat, rasgullas, and chole bhature",
        "United Coffee House (E Block) – 1942 colonial dining with signature keema samosas",
        "Nathu's Sweets (Sundar Nagar / Bengali Market) – Authentic North Indian savory platters"
      ],
      transportTips: "Take Blue Line metro to Mandi House (1 stop from Rajiv Chowk) to reach Bengali Market in 3 minutes without road traffic.",
      scamAlert: "Unofficial restaurant promoters lingering near CP outer radial roads claiming certain top restaurants have 'shifted address'.",
      safeAdvice: "Always verify restaurant location on Google Maps or Zomato before following street promoters."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "State Emporiums on Baba Kharak Singh Marg & National Museum",
      spots: [
        "State Emporiums Complex – Official state-run handicraft emporiums (Kashmir, Rajasthan, Kerala, Gujarat)",
        "National Museum (Janpath) – 5,000 years of Indian art & Indus Valley relics (Entry ₹20)"
      ],
      transportTips: "Baba Kharak Singh Marg is a 5-minute walk from Rajiv Chowk Gate 7. Standard auto fare to National Museum is ~₹50–70 on meter.",
      scamAlert: "Private touts disguised with laminated fake badges steering you to fake 'cottage industries' stores with inflated export pricing.",
      safeAdvice: "Only purchase from shops with official state government signage and computer-generated GST tax receipts."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Heritage Art Galleries & Lodhi Garden Heritage Walk",
      spots: [
        "India International Centre / Lodhi Gardens – 90 acres of lush Mughal tombs and shaded green trails",
        "All India Fine Arts & Crafts Society (Rafi Marg) – Contemporary exhibitions and quiet gardens"
      ],
      transportTips: "Take Yellow Line from Rajiv Chowk to Jor Bagh Metro Station (10 mins), then walk 4 mins into Lodhi Gardens.",
      scamAlert: "Unauthorized 'tour guides' offering paid history tours inside Lodhi Garden.",
      safeAdvice: "Lodhi Garden is a 100% free municipal public park. Information plaques are provided at all major tombs."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Pandara Road Mughlai Feast & CP Microbrewery Dining",
      spots: [
        "Gulati / Havemore (Pandara Road Market) – World-famous Butter Chicken, Dal Makhani & Kakori Kebabs",
        "Connaught Clubhouse / Odeon Social (Inner Circle) – Curated live music, artisanal mocktails & fusion bites"
      ],
      transportTips: "Pandara Road is a 7-minute Uber/Ola ride from CP (~₹90–130). Avoid hailing unregistered roadside autos after 10 PM.",
      scamAlert: "Overpriced night auto drivers demanding flat ₹300-500 without meters outside CP pubs.",
      safeAdvice: "Book app cabs (Uber/Ola) directly to the venue curb. Pandara Market is open until 12:30 AM and is heavily policed and safe."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Kartavya Path & Illuminated India Gate Walk",
      spots: [
        "India Gate Canopy & War Memorial – Breathtaking evening floodlighting and peaceful landscaped plazas",
        "Handicrafts Pavilion Janpath – Evening street souvenir browsing under fairy lights"
      ],
      transportTips: "Take Yellow Line to Central Secretariat Metro (Gate 3), or a 10-minute metered auto (₹60–80).",
      scamAlert: "Street photographers who ask for upfront payment without delivering photos via AirDrop or WhatsApp.",
      safeAdvice: "Pay street photographers only AFTER high-resolution photos have arrived on your phone. Area has dedicated tourist police booths."
    },
    {
      location: "connaught_place",
      locationName: "Connaught Place (CP)",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Skyline Rooftop Lounges & Live Acoustic Sessions",
      spots: [
        "Lord of the Drinks / Farzi Cafe (Outer Circle) – Atmospheric terrace seating with CP heritage views",
        "Central Park Fountain Illumination – Musical water fountain show in the evening (Seasonal)"
      ],
      transportTips: "Use Rajiv Chowk Metro Gate 3 or 4. Last metro departs around 11:15 PM towards all lines.",
      scamAlert: "Hidden 20% 'service charge' added to bills. By Indian consumer law (CCPA guidelines), service charge is voluntary.",
      safeAdvice: "You can politely request removal of discretionary service charge if service was unsatisfactory."
    },

    // --- CHANDNI CHOWK ---
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Paranthe Wali Gali & Iconic Jalebi Tasting",
      spots: [
        "Old Famous Jalebi Wala (Dariba Kalan Corner) – Giant piping hot jalebis fried in pure desi ghee",
        "Pt. Kanhaiyalal Durgaprasad (Paranthe Wali Gali) – Stuffed rabri, paneer, and lemon parathas since 1875",
        "Natraj Dahi Bhalla Corner – Melt-in-mouth lentil dumplings with spiced curd"
      ],
      transportTips: "Exit Chandni Chowk Metro Station (Yellow Line, Gate 5) and walk down pedestrianized Chandni Chowk road. Avoid motor vehicles.",
      scamAlert: "Cycle rickshaw quote switch: '₹50' quoted upfront turns into '₹50 per person' or '₹500 per hour' when you arrive.",
      safeAdvice: "Always clarify: 'Bhaiya, ₹50 poori trip ka hai na?' before getting into any cycle rickshaw."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Dariba Kalan Silver Alley & Gurudwara Sis Ganj",
      spots: [
        "Gurudwara Sis Ganj Sahib – Peaceful 17th-century Sikh shrine with community kitchen (Langhar)",
        "Dariba Kalan Market – 400-year-old silver jewelry, antique coins, and traditional attar (perfumes)"
      ],
      transportTips: "Walkable in 4 minutes from Town Hall plaza. Keep valuables secured in front crossbody bags.",
      scamAlert: "Fake jewelry sellers claiming 'pure 92.5 silver' with stamped counterfeit hallmark cards in narrow lanes.",
      safeAdvice: "Buy silver only from established heritage showrooms with computerized bills and proper BIS hallmark testing."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Haveli Dharampura Heritage Courtyard & Rooftop",
      spots: [
        "Haveli Dharampura – UNESCO award-winning restored 200-year-old Mughal haveli with courtyard tea & snacks",
        "Rooftop Panorama – 360° view of Jama Masjid minarets, Red Fort, and traditional Old Delhi kite flying"
      ],
      transportTips: "Located inside Gali Guliyan. Take an electric rickshaw from Jama Masjid Gate 3 for ₹20-30.",
      scamAlert: "Street touts claiming Haveli Dharampura is 'closed for renovation' to redirect you to an overpriced souvenir store.",
      safeAdvice: "Haveli Dharampura is open daily for visitors and dining. Book in advance or walk in directly at the main entrance."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Grand Old Delhi Food Odyssey (Jama Masjid to Fatehpuri)",
      spots: [
        "Karim's & Al Jawahar (Matia Mahal, Gate 1 Jama Masjid) – Legendary Mutton Korma, Nihari & Sheermal",
        "Kuremal Mohan Lal Kulfi (Chawri Bazar) – Natural stuffed fruit kulfi (mango, pomegranate, jamun)",
        "Giani's Di Hatti (Fatehpuri) – Pure rabri falooda and sweet lassi"
      ],
      transportTips: "Take Heritage Line Metro (Violet Line) to Jama Masjid Station (Gate 2). Walk through Matia Mahal lane.",
      scamAlert: "Unofficial 'porters' or 'waitlist guides' asking for tips to get you a table at Karim's.",
      safeAdvice: "Wait in the official line inside the courtyard. Karim's staff will seat you directly without third-party fees."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Red Fort (Lal Qila) & Khari Baoli Spice Market",
      spots: [
        "Red Fort Complex – UNESCO World Heritage fortress, Diwan-i-Aam, and museum halls (ASI QR entry ₹50/₹600)",
        "Khari Baoli (Asia's Largest Spice Market) – Aromatic mountain of cardamom, saffron, and herbal teas"
      ],
      transportTips: "Lal Qila Metro Station (Violet Line, Gate 4) brings you directly to the monument entrance.",
      scamAlert: "Unofficial 'spice market rooftop guides' demanding ₹200-500 entrance fee for terrace views of Khari Baoli.",
      safeAdvice: "Buy Red Fort tickets strictly online via the official ASI portal or counter. Gadodia Market terrace is accessible for free."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Jama Masjid Courtyard Peace & Mirza Ghalib's Haveli",
      spots: [
        "Jama Masjid – Vast 17th-century marble courtyard with panoramic city views (100% Free Entry)",
        "Ghalib ki Haveli (Ballimaran) – Restored 19th-century residence and museum of legendary Urdu poet Mirza Ghalib"
      ],
      transportTips: "Chawri Bazar or Jama Masjid Metro Station. Walking through Ballimaran lane takes ~7 mins.",
      scamAlert: "Entrance gate touts claiming mobile phones require a ₹300 'camera fee'. Entry is free; only commercial video gear pays a fee.",
      safeAdvice: "Dress modestly (shoulders & knees covered). Free robes are available if needed; avoid paying rogue robe rentals."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Matia Mahal Night Street Feast & Aslam Butter Chicken",
      spots: [
        "Aslam Butter Chicken (Jama Masjid) – Unique roasted chicken bathed in melted Amul butter and special spice blend",
        "Babu Bhai Kebab Wale – Softest dahi mutton seekh kebabs on skewers for ₹30 each",
        "Cool Point (Bazaar Matia Mahal) – Shahi Tukda with homemade rabri & cold badam milk"
      ],
      transportTips: "Walk from Jama Masjid Metro Gate 2. Avoid bringing four-wheelers as streets are pedestrian-only.",
      scamAlert: "Pickpocketing in tight evening crowds around Matia Mahal entrance.",
      safeAdvice: "Keep wallet, passport, and phone in front pockets. The street is bustling and vibrant until 1:00 AM."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Red Fort Sound & Light Show (Jai Hind) & Evening Bazaar",
      spots: [
        "Red Fort 'Jai Hind' Light & Sound Show – Dramatic projection mapping narrating India's 5,000-year history",
        "Meena Bazaar / Chatta Chowk – Covered 17th-century arcade selling brassware and crafts"
      ],
      transportTips: "Book light & sound show tickets on bookmyshow or official ASI counter beforehand. Lal Qila Metro is open till 11 PM.",
      scamAlert: "Unauthorized touts selling fake printed show tickets outside parking gate.",
      safeAdvice: "Always enter through the official ASI security gate with electronic barcode scanning."
    },
    {
      location: "chandni_chowk",
      locationName: "Chandni Chowk & Old Delhi",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Illuminated Town Hall Plaza Walk & Chai Reflections",
      spots: [
        "Chandni Chowk Pedestrian Promenade – Warm lantern lighting, red sandstone plazas, and gentle evening strolls",
        "Fatehpuri Masjid Courtyard – Quiet twilight prayer atmosphere and herbal tea stalls"
      ],
      transportTips: "Chandni Chowk promenade is closed to motor traffic from 9 AM to 9 PM, making it extremely pleasant for walking.",
      scamAlert: "Cycle rickshaws offering to take you 'across the city' for cheap prices at night.",
      safeAdvice: "Take the Yellow Line metro for fast, air-conditioned return transit to your hotel."
    },

    // --- PAHARGANJ & NDLS ---
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Main Bazaar International Cafes & Sitaram Chole Bhature",
      spots: [
        "Sita Ram Diwan Chand (Chuna Mandi) – Delhi's most celebrated paneer-stuffed chole bhature",
        "Sam's Cafe / Everest Bakery (Main Bazaar) – German bakery pastries, Israeli shakshuka, and fresh espresso"
      ],
      transportTips: "Walk 6 mins from New Delhi Metro Station (Yellow/Airport Line) into Main Bazaar entrance.",
      scamAlert: "Paharganj is a Severe Risk zone: Men pretending to be station railway officers claiming 'your train is cancelled' or 'Paharganj is sealed by police'.",
      safeAdvice: "Never listen to anyone outside New Delhi Station. All train platforms are operating normally; verify on RailMadad or IRCTC app."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Main Bazaar Bohemian Leather & Hippie Handicrafts",
      spots: [
        "Paharganj Main Bazaar – Hand-stitched leather journals, camel-leather bags, incense sticks, and tie-dye harem pants",
        "Vintage Book Exchanges – Pre-loved international travel guides and novels"
      ],
      transportTips: "Bargain respectfully (start around 50-60% of first quoted price). Cash or UPI preferred.",
      scamAlert: "Touts offering to guide you to 'special wholesale export houses' with high hidden commissions.",
      safeAdvice: "Shop independently in open storefronts along the main strip. Do not follow strangers into secluded back alleys."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "1_2_hours",
      timeLabel: "1–2 Hours",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Rooftop Oasis Away from the Street Buzz",
      spots: [
        "My Bar / Metropole Rooftop – Shaded rooftop patio with budget-friendly beverages and travelers' exchange",
        "Brown Bread Bakery – Organic bakery with rooftop reading nooks and continental breakfast"
      ],
      transportTips: "Located in the heart of Main Bazaar. 5-minute walk from RK Ashram Marg Metro (Blue Line).",
      scamAlert: "Fake hotel bookings scam: Taxis claiming your reserved hotel 'burned down last night' to take you to their commission lodge.",
      safeAdvice: "Call your booked hotel directly. Never let an auto or taxi driver change your hotel destination."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Trans-Regional Culinary Discovery (Old Station to CP Edge)",
      spots: [
        "Radhey Shyam Subhash Kumar Special Chole Bhature (Opp. Railway Station Gate 2)",
        "Amritsari Lassi Corner – Thick churning sweet lassi with heavy malai topping",
        "Shimla Butter Puff Bakery – Crispy stuffed savory patties"
      ],
      transportTips: "Use the NDLS Skywalk bridge connecting New Delhi Railway Station to the Airport Express & Yellow Line Metro.",
      scamAlert: "Fake ticket examiners demanding to inspect your passport and train ticket on the footbridge.",
      safeAdvice: "Only official TTEs inside train coaches or uniformed officers at ticket gates are authorized to check tickets."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Wholesale Textile & Janpath Crafts Link",
      spots: [
        "Paharganj Leather Guild Workshops – Custom made-to-measure leather jackets and bags",
        "Janpath Flea Market (Connected 10 min walk via Panchkuian Road furniture market)"
      ],
      transportTips: "Walk or take a quick metered auto (₹40-50) down Panchkuian Marg to reach Connaught Place Outer Circle.",
      scamAlert: "Fake travel agencies claiming to be the 'Official Delhi Tourism Office' on Panchkuian Marg.",
      safeAdvice: "The only official Delhi Tourism (DTTDC) offices are at N-34 Connaught Place and Coffee Home Baba Kharak Singh Marg."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "half_day",
      timeLabel: "Half Day (3–5 Hours)",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Day Pass Spa & Airport Express Quick Getaway",
      spots: [
        "Ayurvedic Massage & Herbal Wellness Centers in Main Bazaar",
        "Airport Express Lounge transit access at New Delhi Metro Concourse"
      ],
      transportTips: "Airport Express Metro reaches IGI Airport Terminal 3 in just 19 minutes flat for ₹60.",
      scamAlert: "Airport taxi cartels demanding ₹1,500-2,000 for airport rides.",
      safeAdvice: "Take the Airport Express Metro from New Delhi station for the fastest, cheapest, and safest airport transit."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "food",
      vibeLabel: "Food & Culinary",
      title: "Night Street Stalls & Rooftop Barbecue",
      spots: [
        "The Shimla Dhaba – Late night Punjabi tandoori platters and garlic naans",
        "Kitchen Cafe Roof Top – Candle-lit rooftop dinner overlooking Delhi's skyline"
      ],
      transportTips: "Stay on well-lit Main Bazaar road after 10 PM. RK Ashram Marg Metro operates until 11:15 PM.",
      scamAlert: "Aggressive touts offering 'cheap weed' or illegal substances which is an extortion/police trap.",
      safeAdvice: "Strictly avoid any illicit street offers. Paharganj has active Delhi Police patrolling along Main Bazaar."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "shopping_history",
      vibeLabel: "Shopping & Heritage",
      title: "Night Market Souvenir Hunt & Brass Lamps",
      spots: [
        "Paharganj Night Bazaar – Intricately carved brass oil lamps, handmade singing bowls, and tapestry wall hangings",
        "Shree Ram Center / Mandi House Theatres (15 min transit for live evening drama)"
      ],
      transportTips: "Use Blue Line metro from RK Ashram Marg to Mandi House (3 stops).",
      scamAlert: "Auto drivers quoting 3x higher fares at night.",
      safeAdvice: "Always book Uber Auto or use Delhi Traffic Police prepaid auto booth at Ajmeri Gate."
    },
    {
      location: "paharganj",
      locationName: "Paharganj & NDLS Hub",
      time: "evening",
      timeLabel: "Evening / Night Out",
      vibe: "chill",
      vibeLabel: "Chill & Unwind",
      title: "Chill Backpacker Terrace Gatherings & Board Games",
      spots: [
        "Zostel Delhi Rooftop Common Room – Friendly backpacker hub, acoustic jam nights, and travel story exchanges",
        "Cafe Festa Rooftop – Herbal teas, ambient music, and quiet night views"
      ],
      transportTips: "Walking distance within 5-8 mins from New Delhi Railway Station (Paharganj side).",
      scamAlert: "Strangers offering unsealed bottled water or open drinks.",
      safeAdvice: "Always drink sealed bottled water (Bisleri/Kinley) with intact tamper-evident ring."
    }
  ];

  /* ==========================================================================
     2. Mascot SVG Generator (Roamie)
     ========================================================================== */
  function getMascotSvgHtml(size = 42) {
    return `
      <svg class="roamie-mascot-svg" width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Roamie the SafeRoam Mascot">
        <defs>
          <radialGradient id="roamieBodyGrad" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#FFA885"/>
            <stop offset="55%" stop-color="#E76F51"/>
            <stop offset="100%" stop-color="#C84F32"/>
          </radialGradient>
          <linearGradient id="roamieWingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="100%" stop-color="#E2E8F0"/>
          </linearGradient>
          <filter id="roamieSoftShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000000" flood-opacity="0.25"/>
          </filter>
        </defs>

        <!-- Aviator Paper Wing (Left) -->
        <g class="roamie-wing">
          <path d="M 22 48 L 4 36 C 8 52 20 62 26 56 Z" fill="url(#roamieWingGrad)" opacity="0.95" filter="url(#roamieSoftShadow)"/>
          <path d="M 22 48 L 10 38" stroke="#CBD5E1" stroke-width="1.5" stroke-linecap="round"/>
        </g>

        <!-- Globe Base Body -->
        <circle cx="50" cy="50" r="38" fill="url(#roamieBodyGrad)" filter="url(#roamieSoftShadow)"/>

        <!-- Latitude & Longitude Friendly Grid Lines -->
        <ellipse cx="50" cy="50" rx="36" ry="18" stroke="rgba(255,255,255,0.32)" stroke-width="1.8" fill="none"/>
        <path d="M 50 12 C 34 26 34 74 50 88" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" fill="none"/>
        <path d="M 50 12 C 66 26 66 74 50 88" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" fill="none"/>

        <!-- Rosy Blush Cheeks -->
        <ellipse cx="32" cy="56" rx="6" ry="3.5" fill="#FFA588" opacity="0.75"/>
        <ellipse cx="68" cy="56" rx="6" ry="3.5" fill="#FFA588" opacity="0.75"/>

        <!-- Expressive Friendly Eyes with Blink Animation -->
        <g class="roamie-eye">
          <!-- Left Eye -->
          <ellipse cx="38" cy="46" rx="4.8" ry="6.2" fill="#1B1B1E"/>
          <circle cx="36.5" cy="44" r="2.2" fill="#FFFFFF"/>
          <circle cx="39.5" cy="48" r="1.1" fill="#FFFFFF"/>

          <!-- Right Eye -->
          <ellipse cx="62" cy="46" rx="4.8" ry="6.2" fill="#1B1B1E"/>
          <circle cx="60.5" cy="44" r="2.2" fill="#FFFFFF"/>
          <circle cx="63.5" cy="48" r="1.1" fill="#FFFFFF"/>
        </g>

        <!-- Happy Smile -->
        <path d="M 44 57 Q 50 63 56 57" stroke="#1B1B1E" stroke-width="2.6" stroke-linecap="round" fill="none"/>

        <!-- Mini Explorer Navigator Compass Star on Forehead -->
        <path d="M 50 22 L 52 27 L 57 29 L 52 31 L 50 36 L 48 31 L 43 29 L 48 27 Z" fill="#E9C46A" filter="drop-shadow(0 1px 2px rgba(0,0,0,0.3))"/>

        <!-- Aviator Paper Wing (Right) -->
        <g>
          <path d="M 78 48 L 96 36 C 92 52 80 62 74 56 Z" fill="url(#roamieWingGrad)" opacity="0.95" filter="url(#roamieSoftShadow)"/>
          <path d="M 78 48 L 90 38" stroke="#CBD5E1" stroke-width="1.5" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  /* ==========================================================================
     3. State Management & Navigation Stack
     ========================================================================== */
  const AppState = {
    isOpen: false,
    history: [], // Stack of { view: string, data: any, crumb: string }
    incidentReportsStorageKey: "saferoam_incident_reports",
    seenStorageKey: "saferoam_chat_seen"
  };

  /* ==========================================================================
     4. Incident Reporting Hook (Local Prototype)
     ========================================================================== */
  function submitIncidentReport(reportData) {
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const refCode = `SR-DEL-${new Date().getFullYear()}-${randomDigits}`;

    const record = {
      referenceId: refCode,
      timestamp: new Date().toISOString(),
      location: reportData.location || "Delhi General",
      scamType: reportData.scamType || "General Incident",
      description: reportData.description || "",
      status: "Logged (Front-End Prototype)"
    };

    try {
      const existingStr = localStorage.getItem(AppState.incidentReportsStorageKey);
      const existing = existingStr ? JSON.parse(existingStr) : [];
      existing.push(record);
      localStorage.setItem(AppState.incidentReportsStorageKey, JSON.stringify(existing));
    } catch (e) {
      console.warn("SafeRoam: LocalStorage report save failed", e);
    }

    return record;
  }

  // Expose globally for testing/future backend integration
  window.submitSafeRoamIncidentReport = submitIncidentReport;

  /* ==========================================================================
     5. DOM Injection & UI Builder
     ========================================================================== */
  function ensureStylesheet() {
    if (!document.getElementById("saferoam-chatbot-css")) {
      const link = document.createElement("link");
      link.id = "saferoam-chatbot-css";
      link.rel = "stylesheet";
      link.href = "css/chatbot.css";
      document.head.appendChild(link);
    }
  }

  function createWidgetDom() {
    if (document.getElementById("saferoam-chatbot-root")) return;

    const root = document.createElement("div");
    root.id = "saferoam-chatbot-root";

    const hasSeen = localStorage.getItem(AppState.seenStorageKey) === "true";

    root.innerHTML = `
      <!-- Backdrop for Click-Out -->
      <div class="roamie-backdrop" id="roamie-backdrop"></div>

      <!-- Floating Action Button -->
      <div class="roamie-fab-wrap">
        <div class="roamie-fab-tooltip">Chat with Roamie • Travel Guide</div>
        <button class="roamie-fab" id="roamie-fab-btn" aria-label="Open SafeRoam Chatbot Guide" title="Open SafeRoam Guide">
          <div class="roamie-fab-pulse-ring"></div>
          ${getMascotSvgHtml(44)}
          <span class="roamie-unread-badge ${hasSeen ? "hidden" : ""}" id="roamie-unread-dot"></span>
        </button>
      </div>

      <!-- Main Chat Panel -->
      <div class="roamie-chat-panel" id="roamie-chat-panel" role="dialog" aria-modal="true" aria-label="SafeRoam Mascot Assistant">
        <!-- Header -->
        <header class="roamie-header">
          <div class="roamie-header-brand">
            <div class="roamie-header-avatar">
              ${getMascotSvgHtml(28)}
              <span class="roamie-online-dot"></span>
            </div>
            <div class="roamie-header-meta">
              <div class="roamie-header-title">
                Roamie <span class="roamie-header-badge">GUIDE</span>
              </div>
              <div class="roamie-header-sub">SafeRoam Safety Assistant</div>
            </div>
          </div>

          <div class="roamie-header-actions">
            <button class="roamie-header-btn" id="roamie-btn-reset" title="Restart conversation" aria-label="Restart conversation">↺</button>
            <button class="roamie-header-btn btn-close" id="roamie-btn-close" title="Close chat" aria-label="Close chat">✕</button>
          </div>
        </header>

        <!-- Breadcrumb Bar -->
        <div class="roamie-breadcrumb-bar" id="roamie-breadcrumbs">
          <span class="crumb-root">🧭 Roamie</span>
          <span class="crumb-sep">›</span>
          <span class="crumb-curr">Main Menu</span>
        </div>

        <!-- Chat Conversation Messages Body -->
        <div class="roamie-chat-body" id="roamie-chat-body">
          <!-- Dynamically populated -->
        </div>

        <!-- Keyword Matcher & User Text Input Bar -->
        <form class="roamie-text-input-row" id="roamie-text-input-form" autocomplete="off">
          <input
            type="text"
            id="roamie-text-input"
            class="roamie-user-text-field"
            placeholder="Ask Roamie (e.g. fare, scam, help, next)..."
            aria-label="Ask Roamie anything"
          />
          <button type="submit" class="roamie-send-btn" id="roamie-send-btn" aria-label="Send message" title="Send message">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </form>

        <!-- Footer Navigation Controls -->
        <footer class="roamie-footer-nav">
          <button class="roamie-nav-btn" id="roamie-nav-back" disabled>
            <span>←</span> Back
          </button>
          <div class="roamie-footer-indicator">
            <span>●</span> Safety Assistant
          </div>
          <button class="roamie-nav-btn" id="roamie-nav-menu">
            <span>⌂</span> Main Menu
          </button>
        </footer>
      </div>
    `;

    document.body.appendChild(root);
  }

  /* ==========================================================================
     6. Navigation & View Rendering Logic
     ========================================================================== */
  function pushState(view, data = {}, userResponseText = null, crumbText = "Menu") {
    AppState.history.push({ view, data, crumbText });
    updateFooterNav();
    updateBreadcrumbs(crumbText);
    renderCurrentState(userResponseText);
  }

  function popState() {
    if (AppState.history.length <= 1) return;
    AppState.history.pop();
    const current = AppState.history[AppState.history.length - 1];
    updateFooterNav();
    updateBreadcrumbs(current.crumbText);
    renderCurrentState(null, false);
  }

  function resetState() {
    AppState.history = [];
    pushState("MAIN_MENU", {}, null, "Main Menu");
  }

  function updateFooterNav() {
    const backBtn = document.getElementById("roamie-nav-back");
    if (backBtn) {
      backBtn.disabled = AppState.history.length <= 1;
    }
  }

  function updateBreadcrumbs(currText) {
    const bar = document.getElementById("roamie-breadcrumbs");
    if (!bar) return;
    bar.innerHTML = `
      <span class="crumb-root">🧭 Roamie</span>
      <span class="crumb-sep">›</span>
      <span class="crumb-curr">${currText}</span>
    `;
  }

  function scrollToBottom() {
    const body = document.getElementById("roamie-chat-body");
    if (body) {
      setTimeout(() => {
        body.scrollTop = body.scrollHeight;
      }, 30);
    }
  }

  /* ==========================================================================
     7. Render Views
     ========================================================================== */
  function renderCurrentState(userResponseText = null, append = true) {
    const chatBody = document.getElementById("roamie-chat-body");
    if (!chatBody) return;

    if (!append) {
      chatBody.innerHTML = "";
    }

    const current = AppState.history[AppState.history.length - 1];
    if (!current) return;

    // Render User reply tag if provided
    if (userResponseText) {
      const userRow = document.createElement("div");
      userRow.className = "roamie-msg-row user";
      userRow.innerHTML = `
        <div class="roamie-msg-content">
          <div class="roamie-bubble">${escapeHtml(userResponseText)}</div>
        </div>
      `;
      chatBody.appendChild(userRow);
    }

    const botRow = document.createElement("div");
    botRow.className = "roamie-msg-row bot";

    let botContentHtml = "";

    switch (current.view) {
      case "MAIN_MENU":
        botContentHtml = renderMainMenu();
        break;

      case "DECISION_HELPER_LOC":
        botContentHtml = renderDecisionHelperLoc();
        break;

      case "DECISION_HELPER_TIME":
        botContentHtml = renderDecisionHelperTime(current.data.location);
        break;

      case "DECISION_HELPER_VIBE":
        botContentHtml = renderDecisionHelperVibe(current.data.location, current.data.time);
        break;

      case "DECISION_HELPER_RESULT":
        botContentHtml = renderDecisionHelperResult(current.data.location, current.data.time, current.data.vibe);
        break;

      case "KEYWORD_FARE_RESPONSE":
        botContentHtml = renderKeywordFareResponse(current.data.query);
        break;

      case "KEYWORD_SCAM_RESPONSE":
        botContentHtml = renderKeywordScamResponse(current.data.query);
        break;

      case "KEYWORD_HELP_RESPONSE":
        botContentHtml = renderKeywordHelpResponse(current.data.query);
        break;

      case "KEYWORD_GENERAL_FALLBACK":
        botContentHtml = renderKeywordFallback(current.data.query);
        break;

      case "SAFETY_CITIES":
        botContentHtml = renderSafetyCities();
        break;

      case "SAFETY_DELHI_CHOICE":
        botContentHtml = renderDelhiChoice();
        break;

      case "SAFETY_DELHI_ZONES":
        botContentHtml = renderDelhiZonesList();
        break;

      case "SAFETY_DELHI_ZONE_DETAIL":
        botContentHtml = renderZoneDetail(current.data.zoneId);
        break;

      case "SAFETY_DELHI_LANDMARKS":
        botContentHtml = renderLandmarksList();
        break;

      case "SAFETY_DELHI_LANDMARK_DETAIL":
        botContentHtml = renderLandmarkDetail(current.data.landmarkName);
        break;

      case "FARE_SERVICES":
        botContentHtml = renderFareServices();
        break;

      case "FARE_INPUT":
        botContentHtml = renderFareInput(current.data.serviceId);
        break;

      case "FARE_VERDICT":
        botContentHtml = renderFareVerdict(current.data.serviceId, current.data.price);
        break;

      case "HOTLINES_CATEGORIES":
        botContentHtml = renderHotlinesCategories();
        break;

      case "HOTLINES_LIST":
        botContentHtml = renderHotlinesList(current.data.catId);
        break;

      case "INCIDENT_FORM":
        botContentHtml = renderIncidentForm();
        break;

      case "INCIDENT_CONFIRMATION":
        botContentHtml = renderIncidentConfirmation(current.data);
        break;

      case "TALK_HUMAN":
        botContentHtml = renderTalkHuman();
        break;

      default:
        botContentHtml = `<div class="roamie-bubble">I'm sorry, I couldn't find that option. Let's return to the main menu.</div>`;
        break;
    }

    botRow.innerHTML = `
      <div class="roamie-msg-avatar">
        ${getMascotSvgHtml(20)}
      </div>
      <div class="roamie-msg-content">
        ${botContentHtml}
      </div>
    `;

    chatBody.appendChild(botRow);
    bindDynamicEvents(botRow);
    scrollToBottom();
  }

  /* --- View 1: Main Menu --- */
  function renderMainMenu() {
    return `
      <div class="roamie-bubble">
        👋 Hi there! I'm <strong>Roamie</strong>, your SafeRoam travel companion. What would you like help with today?
      </div>
      <div class="roamie-action-stack">
        <!-- Decision Helper 3-Step Feature -->
        <button class="roamie-action-btn" data-action="goto" data-target="DECISION_HELPER_LOC" data-crumb="Decision Helper" data-user-text="✨ What Should I Do Next?" style="border: 1.5px solid rgba(231, 111, 81, 0.4); background: #FFF8F5;">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">✨</span>
            <div>
              <strong style="color:var(--roamie-primary)">What Should I Do Next?</strong>
              <div style="font-size:10px; color:var(--roamie-ink-slate);">3-Step Decision Helper & Plan</div>
            </div>
          </div>
          <span class="roamie-action-arrow" style="color:var(--roamie-primary)">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_CITIES" data-crumb="Safety Radar" data-user-text="1. Regional Scam & Safety Check">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🛡️</span>
            <span>Check Regional Scam / Safety</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="FARE_SERVICES" data-crumb="Fare Verifier" data-user-text="2. Fare & Price Verifier">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">⚖️</span>
            <span>Fare / Price Verifier</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="HOTLINES_CATEGORIES" data-crumb="Emergency Hotlines" data-user-text="3. Emergency Help & Hotlines">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🚨</span>
            <span>Emergency Help & Hotlines</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="INCIDENT_FORM" data-crumb="Report Incident" data-user-text="4. Report an Incident">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">📝</span>
            <span>Report an Incident</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="TALK_HUMAN" data-crumb="More Help" data-user-text="5. Talk to a human / More help">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">💬</span>
            <span>Talk to a Human / More Help</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* --- View 2: Regional Safety Cities --- */
  function renderSafetyCities() {
    return `
      <div class="roamie-bubble">
        Select a city to check active tourist scam alerts and safety scores:
      </div>
      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_DELHI_CHOICE" data-crumb="Delhi Safety" data-user-text="Delhi (Live Radar)">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">📍</span>
            <strong>Delhi</strong>
          </div>
          <span class="roamie-live-badge"><span style="color:#10b981">●</span> LIVE RADAR</span>
        </button>

        <button class="roamie-action-btn" disabled>
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🏙️</span>
            <span>Mumbai</span>
          </div>
          <span class="roamie-coming-soon-badge">Coming Soon</span>
        </button>

        <button class="roamie-action-btn" disabled>
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🏰</span>
            <span>Jaipur</span>
          </div>
          <span class="roamie-coming-soon-badge">Coming Soon</span>
        </button>

        <button class="roamie-action-btn" disabled>
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🕌</span>
            <span>Agra</span>
          </div>
          <span class="roamie-coming-soon-badge">Coming Soon</span>
        </button>

        <button class="roamie-action-btn" disabled>
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🏖️</span>
            <span>Goa</span>
          </div>
          <span class="roamie-coming-soon-badge">Coming Soon</span>
        </button>

        <button class="roamie-action-btn" disabled>
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🌳</span>
            <span>Bengaluru</span>
          </div>
          <span class="roamie-coming-soon-badge">Coming Soon</span>
        </button>
      </div>
    `;
  }

  /* --- View 3: Delhi Choice --- */
  function renderDelhiChoice() {
    return `
      <div class="roamie-bubble">
        📍 <strong>Delhi Live Radar</strong>: Choose whether you'd like to inspect specific neighborhood risk zones or tourist landmarks:
      </div>
      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_DELHI_ZONES" data-crumb="Delhi Zones" data-user-text="Browse Risk Zones">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🗺️</span>
            <span>7 Monitored Neighborhood Zones</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_DELHI_LANDMARKS" data-crumb="Delhi Landmarks" data-user-text="Browse Major Landmarks">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🏛️</span>
            <span>Major Tourist Landmarks & Monuments</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* --- View 4: Delhi Zones List --- */
  function renderDelhiZonesList() {
    const zones = (window.SafeRoamData && window.SafeRoamData.heatmapZones) || FALLBACK_ZONES;

    const buttonsHtml = zones
      .map((z) => {
        let chipClass = "low";
        if (z.riskLevel === "severe") chipClass = "severe";
        else if (z.riskLevel === "moderate") chipClass = "moderate";

        return `
          <button class="roamie-action-btn" data-action="goto-zone" data-zone-id="${z.id}" data-user-text="${escapeHtml(z.shortName || z.name)}">
            <div class="roamie-action-btn-left">
              <span class="roamie-action-icon">📍</span>
              <span>${escapeHtml(z.shortName || z.name)}</span>
            </div>
            <span class="roamie-risk-chip ${chipClass}">${escapeHtml(z.riskLabel || z.riskLevel)}</span>
          </button>
        `;
      })
      .join("");

    return `
      <div class="roamie-bubble">
        Pick a neighborhood to view its safety score and primary scam warnings:
      </div>
      <div class="roamie-action-stack">
        ${buttonsHtml}
      </div>
    `;
  }

  /* --- View 5: Delhi Zone Detail --- */
  function renderZoneDetail(zoneId) {
    const zones = (window.SafeRoamData && window.SafeRoamData.heatmapZones) || FALLBACK_ZONES;
    const zone = zones.find((z) => z.id === zoneId) || zones[0];

    let chipClass = "low";
    let scoreClass = "score-low";
    if (zone.riskLevel === "severe") {
      chipClass = "severe";
      scoreClass = "score-severe";
    } else if (zone.riskLevel === "moderate") {
      chipClass = "moderate";
      scoreClass = "score-moderate";
    }

    const scamsHtml = (zone.primaryScams || [])
      .map((s) => `<div class="roamie-scam-item">⚠️ ${escapeHtml(s)}</div>`)
      .join("");

    return `
      <div class="roamie-info-card">
        <div class="roamie-card-header">
          <div class="roamie-card-title-group">
            <div class="roamie-card-title">${escapeHtml(zone.name)}</div>
            <div class="roamie-card-sub">Neighborhood Risk Profile</div>
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <span class="roamie-risk-chip ${chipClass}">${escapeHtml(zone.riskLabel || zone.riskLevel)}</span>
            <span class="roamie-score-pill ${scoreClass}">${zone.trustScore}/100</span>
          </div>
        </div>

        <div style="font-size:11px; font-weight:700; color:var(--roamie-ink-slate); text-transform:uppercase; margin-top:2px;">
          Active Scam Patterns:
        </div>
        <div class="roamie-scam-list">
          ${scamsHtml}
        </div>

        <div class="roamie-tip-box">
          <strong>💡 Ground Truth Tip:</strong> ${escapeHtml(zone.wikivoyageTip || "Stay alert and use official prepaid transport.")}
        </div>
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_DELHI_ZONES" data-crumb="Delhi Zones" data-user-text="Check another zone">
          <div class="roamie-action-btn-left">
            <span>🔍 Check another zone</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* --- View 6: Landmarks List --- */
  function renderLandmarksList() {
    const list = window.DELHI_LANDMARKS || FALLBACK_LANDMARKS;
    const majorItems = list.slice(0, 6);

    const buttonsHtml = majorItems
      .map((lm) => {
        let chipClass = "low";
        if (lm.risk === "severe") chipClass = "severe";
        else if (lm.risk === "moderate") chipClass = "moderate";

        return `
          <button class="roamie-action-btn" data-action="goto-landmark" data-landmark-name="${escapeHtml(lm.name)}" data-user-text="${escapeHtml(lm.name)}">
            <div class="roamie-action-btn-left">
              <span class="roamie-action-icon">🏛️</span>
              <span>${escapeHtml(lm.name)}</span>
            </div>
            <span class="roamie-risk-chip ${chipClass}">${lm.risk ? lm.risk.toUpperCase() : "SAFE"}</span>
          </button>
        `;
      })
      .join("");

    return `
      <div class="roamie-bubble">
        Select a tourist site to review entry guidelines and tout risks:
      </div>
      <div class="roamie-action-stack">
        ${buttonsHtml}
      </div>
    `;
  }

  /* --- View 7: Landmark Detail --- */
  function renderLandmarkDetail(landmarkName) {
    const list = window.DELHI_LANDMARKS || FALLBACK_LANDMARKS;
    const lm = list.find((item) => item.name === landmarkName) || list[0];

    const risk = lm.risk || (lm.isMajor ? "moderate" : "low");
    const score = lm.score || (risk === "severe" ? 38 : risk === "moderate" ? 64 : 92);
    let chipClass = risk === "severe" ? "severe" : risk === "moderate" ? "moderate" : "low";
    let scoreClass = risk === "severe" ? "score-severe" : risk === "moderate" ? "score-moderate" : "score-low";

    return `
      <div class="roamie-info-card">
        <div class="roamie-card-header">
          <div class="roamie-card-title-group">
            <div class="roamie-card-title">${escapeHtml(lm.name)}</div>
            <div class="roamie-card-sub">${escapeHtml(lm.category || "Heritage Monument")}</div>
          </div>
          <div style="display:flex; align-items:center; gap:6px;">
            <span class="roamie-risk-chip ${chipClass}">${risk.toUpperCase()}</span>
            <span class="roamie-score-pill ${scoreClass}">${score}/100</span>
          </div>
        </div>

        <div class="roamie-tip-box" style="margin-top:2px;">
          <strong>🎟️ Official Ticketing / SOP:</strong> ${escapeHtml(lm.ticketNote || lm.tip || "Purchase tickets strictly through official ASI counters or digital QR.")}
        </div>

        ${lm.timing ? `<div style="font-size:11px; color:var(--roamie-ink-slate);">🕒 <strong>Timings:</strong> ${escapeHtml(lm.timing)}</div>` : ""}
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_DELHI_LANDMARKS" data-crumb="Delhi Landmarks" data-user-text="Check another landmark">
          <div class="roamie-action-btn-left">
            <span>🏛️ Check another landmark</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* --- View 8: Fare Services Menu --- */
  function renderFareServices() {
    const buttonsHtml = FARE_SERVICES.map((s) => {
      return `
        <button class="roamie-action-btn" data-action="goto-fare-input" data-service-id="${s.id}" data-user-text="${s.icon} ${escapeHtml(s.name)}">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">${s.icon}</span>
            <span>${escapeHtml(s.name)}</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      `;
    }).join("");

    return `
      <div class="roamie-bubble">
        ⚖️ <strong>Fare / Price Verifier</strong>: Select the service or ride you were quoted to analyze whether the rate is fair:
      </div>
      <div class="roamie-action-stack">
        ${buttonsHtml}
      </div>
    `;
  }

  /* --- View 9: Fare Input --- */
  function renderFareInput(serviceId) {
    const service = FARE_SERVICES.find((s) => s.id === serviceId) || FARE_SERVICES[0];

    return `
      <div class="roamie-fare-input-box">
        <div style="display:flex; align-items:center; gap:8px;">
          <span style="font-size:22px;">${service.icon}</span>
          <div>
            <div style="font-family:var(--roamie-font-heading); font-size:13px; font-weight:700;">${escapeHtml(service.name)}</div>
            <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Sample: ${escapeHtml(service.sample)}</div>
          </div>
        </div>

        <div class="roamie-input-label">Enter Quoted Price in INR (₹)</div>

        <div class="roamie-price-input-row">
          <div class="roamie-price-field-wrap">
            <span class="roamie-currency-prefix">₹</span>
            <input type="number" class="roamie-price-input" id="roamie-fare-price-val" placeholder="e.g. 150" min="1" step="10" />
          </div>
          <button class="roamie-btn-calc" id="roamie-btn-verify-fare" data-service-id="${service.id}">Verify Fare</button>
        </div>

        <div style="font-size:10.5px; color:var(--roamie-ink-slate); margin-top:2px;">Quick suggestions:</div>
        <div class="roamie-quick-chips">
          <button class="roamie-quick-chip" data-quick-val="50">₹50</button>
          <button class="roamie-quick-chip" data-quick-val="100">₹100</button>
          <button class="roamie-quick-chip" data-quick-val="250">₹250</button>
          <button class="roamie-quick-chip" data-quick-val="500">₹500</button>
          <button class="roamie-quick-chip" data-quick-val="1200">₹1,200</button>
        </div>
      </div>
    `;
  }

  /* --- View 10: Fare Verdict --- */
  function renderFareVerdict(serviceId, quotedPrice) {
    const service = FARE_SERVICES.find((s) => s.id === serviceId) || FARE_SERVICES[0];
    const quoted = parseFloat(quotedPrice) || service.mean;

    const mean = service.mean;
    const stdDev = service.stdDev;
    const zScore = (quoted - mean) / stdDev;
    const markupPct = Math.round(((quoted - mean) / mean) * 100);

    let riskLevel = "Normal Baseline";
    let cardClass = "verdict-normal";
    let riskChipClass = "low";
    let verdictTitle = "Fair Baseline Rate";

    if (zScore >= 3.5 || markupPct >= 160) {
      riskLevel = "Severe Anomaly";
      cardClass = "verdict-high";
      riskChipClass = "severe";
      verdictTitle = "Severe Anomaly — Likely Travel Scam";
    } else if (zScore >= 1.8 || markupPct >= 60) {
      riskLevel = "Likely Overcharged";
      cardClass = "verdict-high";
      riskChipClass = "severe";
      verdictTitle = "Likely Overcharged (+High Deviation)";
    } else if (zScore >= 0.8 || markupPct >= 20) {
      riskLevel = "Slightly High";
      cardClass = "verdict-slight";
      riskChipClass = "moderate";
      verdictTitle = "Slightly High (+Above Average)";
    }

    return `
      <div class="roamie-verdict-card ${cardClass}">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:10px; font-weight:700; color:var(--roamie-ink-slate); text-transform:uppercase;">
              ${service.icon} ${escapeHtml(service.name)}
            </div>
            <div style="font-family:var(--roamie-font-heading); font-size:13px; font-weight:800; margin-top:2px;">
              ${verdictTitle}
            </div>
          </div>
          <span class="roamie-risk-chip ${riskChipClass}">${riskLevel}</span>
        </div>

        <div class="roamie-verdict-stats-grid">
          <div class="roamie-stat-cell">
            <span class="roamie-stat-label">Quoted Price</span>
            <span class="roamie-stat-val">₹${quoted.toLocaleString("en-IN")}</span>
          </div>
          <div class="roamie-stat-cell">
            <span class="roamie-stat-label">Expected Range</span>
            <span class="roamie-stat-val" style="color:#059669">${escapeHtml(service.expectedRange)}</span>
          </div>
          <div class="roamie-stat-cell">
            <span class="roamie-stat-label">Markup / Deviation</span>
            <span class="roamie-stat-val" style="color:${markupPct > 50 ? "#ef4444" : markupPct > 15 ? "#d97706" : "#059669"}">
              ${markupPct >= 0 ? `+${markupPct}%` : `${markupPct}%`}
            </span>
          </div>
          <div class="roamie-stat-cell">
            <span class="roamie-stat-label">Statistical Sanity</span>
            <span class="roamie-stat-val" style="font-size:11.5px;">Z = ${zScore.toFixed(1)}σ</span>
          </div>
        </div>

        <div class="roamie-tip-box" style="margin-top:2px;">
          <strong>💡 Negotiation Guidance:</strong> ${escapeHtml(service.advice)}
        </div>
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="FARE_SERVICES" data-crumb="Fare Verifier" data-user-text="Verify another service">
          <div class="roamie-action-btn-left">
            <span>⚖️ Verify another fare</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* --- View 11: Hotlines Categories --- */
  function renderHotlinesCategories() {
    const buttonsHtml = HOTLINES_DATA.map((cat) => {
      return `
        <button class="roamie-action-btn" data-action="goto-hotline-cat" data-cat-id="${cat.catId}" data-user-text="${escapeHtml(cat.catName)}">
          <div class="roamie-action-btn-left">
            <span>${escapeHtml(cat.catName)}</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      `;
    }).join("");

    return `
      <div class="roamie-bubble">
        🚨 <strong>Emergency Helplines Directory</strong>: Select a category for verified 24x7 emergency contacts:
      </div>
      <div class="roamie-action-stack">
        ${buttonsHtml}

        <a href="hotlines.html" class="roamie-action-btn" style="text-decoration:none;">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">📖</span>
            <span style="color:var(--roamie-primary)">See Full Hotlines Directory Page</span>
          </div>
          <span class="roamie-action-arrow">↗</span>
        </a>
      </div>
    `;
  }

  /* --- View 12: Hotlines List --- */
  function renderHotlinesList(catId) {
    const category = HOTLINES_DATA.find((c) => c.catId === catId) || HOTLINES_DATA[0];

    const contactsHtml = category.contacts
      .map((item) => {
        return `
          <div class="roamie-contact-row">
            <div class="roamie-contact-left">
              <span class="roamie-contact-name">${escapeHtml(item.name)}</span>
              <span class="roamie-contact-num">${escapeHtml(item.number)}</span>
              <span style="font-size:10.5px; color:var(--roamie-ink-slate); line-height:1.3;">${escapeHtml(item.desc)}</span>
            </div>
            <a href="${item.tel}" class="roamie-dial-btn" title="Call ${item.number}">
              <span>📞</span> Call
            </a>
          </div>
        `;
      })
      .join("");

    return `
      <div class="roamie-hotlines-card">
        <div style="font-family:var(--roamie-font-heading); font-size:12.5px; font-weight:700; border-bottom:1px solid var(--roamie-border-subtle); padding-bottom:6px;">
          ${escapeHtml(category.catName)}
        </div>
        ${contactsHtml}
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="HOTLINES_CATEGORIES" data-crumb="Emergency Hotlines" data-user-text="View other categories">
          <div class="roamie-action-btn-left">
            <span>🚨 Check other helplines</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <a href="hotlines.html" class="roamie-action-btn" style="text-decoration:none;">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">📖</span>
            <span style="color:var(--roamie-primary)">See Full Hotlines Page</span>
          </div>
          <span class="roamie-action-arrow">↗</span>
        </a>
      </div>
    `;
  }

  /* --- View 13: Incident Form --- */
  function renderIncidentForm() {
    const zones = (window.SafeRoamData && window.SafeRoamData.heatmapZones) || FALLBACK_ZONES;

    const locationOptionsHtml = zones
      .map((z) => `<option value="${escapeHtml(z.shortName || z.name)}">${escapeHtml(z.shortName || z.name)}</option>`)
      .join("");

    return `
      <div class="roamie-bubble">
        📝 <strong>Incident Log</strong>: Submit a report to alert fellow travelers. Submissions are stored locally in the browser prototype.
      </div>

      <form class="roamie-form" id="roamie-incident-form">
        <div class="roamie-form-group">
          <label class="roamie-input-label" for="incident-loc">Location / Area</label>
          <select class="roamie-select" id="incident-loc" required>
            ${locationOptionsHtml}
            <option value="IGI Airport T3">IGI Airport T3</option>
            <option value="Old Delhi Railway Station">Old Delhi Railway Station</option>
            <option value="Other Location">Other / Non-listed Area</option>
          </select>
        </div>

        <div class="roamie-form-group">
          <label class="roamie-input-label" for="incident-type">Scam / Incident Type</label>
          <select class="roamie-select" id="incident-type" required>
            <option value="Overcharging / Fare Rigging">Overcharging / Fare Rigging</option>
            <option value="Fake Ticket / Station Tout">Fake Ticket / Station Tout ('Platform Closed')</option>
            <option value="Aggressive Street Vendor">Aggressive Street Vendor / Unofficial Guide</option>
            <option value="Counterfeit Store Diversion">Counterfeit Store / Commission Emporium</option>
            <option value="Unsafe Situation / Harassment">Unsafe Situation / Harassment</option>
            <option value="Other Incident">Other Incident</option>
          </select>
        </div>

        <div class="roamie-form-group">
          <label class="roamie-input-label" for="incident-desc">Optional Details (Free text)</label>
          <textarea class="roamie-textarea" id="incident-desc" placeholder="e.g. Tout outside gate claimed train was cancelled and tried to push a taxi..."></textarea>
        </div>

        <button type="submit" class="roamie-btn-submit">Submit Incident Report</button>
      </form>
    `;
  }

  /* --- View 14: Incident Confirmation --- */
  function renderIncidentConfirmation(report) {
    return `
      <div class="roamie-info-card" style="border-left:4px solid #10b981;">
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="font-size:18px;">✅</span>
          <div style="font-family:var(--roamie-font-heading); font-size:14px; font-weight:800; color:#166534;">
            Report Logged Successfully
          </div>
        </div>

        <div style="font-size:12px; color:var(--roamie-ink-dark); margin-top:2px;">
          Thank you for helping keep the SafeRoam community secure.
        </div>

        <div style="background:#FAF7F2; border:1px solid var(--roamie-border-medium); border-radius:8px; padding:8px 10px; display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:11px; color:var(--roamie-ink-slate); font-weight:600;">Reference ID:</span>
          <span class="roamie-report-ref-badge">${escapeHtml(report.referenceId)}</span>
        </div>

        <div style="font-size:11px; color:var(--roamie-ink-slate); line-height:1.4;">
          📍 <strong>Location:</strong> ${escapeHtml(report.location)}<br/>
          ⚠️ <strong>Type:</strong> ${escapeHtml(report.scamType)}
        </div>

        <div class="roamie-tip-box">
          <strong>ℹ️ Prototype Note:</strong> This report is securely stored in your browser's local sandbox (<code>localStorage['${AppState.incidentReportsStorageKey}']</code>) and ready for future API ingestion.
        </div>
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="MAIN_MENU" data-crumb="Main Menu" data-user-text="Return to Main Menu">
          <div class="roamie-action-btn-left">
            <span>⌂ Return to Main Menu</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* --- View 15: Talk to a Human / More Help --- */
  function renderTalkHuman() {
    return `
      <div class="roamie-info-card">
        <div class="roamie-card-header">
          <div class="roamie-card-title">SafeRoam Support & Human Guidance</div>
          <span class="roamie-header-badge">PROTOTYPE</span>
        </div>

        <div style="font-size:12px; line-height:1.45; color:var(--roamie-ink-dark);">
          Roamie is an automated, rule-based guide designed to orient travelers rapidly during urban transit and tourism in Delhi.
        </div>

        <div class="roamie-tip-box">
          🚨 <strong>Urgent Situations:</strong> If you are in immediate physical danger, experiencing harassment, or facing crime, do not wait for chat support — dial <strong>112</strong> or contact the Delhi Tourist Police at <strong>011-23345151</strong> immediately.
        </div>
      </div>

      <div class="roamie-action-stack">
        <a href="about.html" class="roamie-action-btn" style="text-decoration:none;">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">📖</span>
            <span>About SafeRoam & Methodology</span>
          </div>
          <span class="roamie-action-arrow">↗</span>
        </a>

        <a href="hotlines.html" class="roamie-action-btn" style="text-decoration:none;">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🚨</span>
            <span>Emergency Hotlines Directory</span>
          </div>
          <span class="roamie-action-arrow">↗</span>
        </a>

        <button class="roamie-action-btn" data-action="goto" data-target="MAIN_MENU" data-crumb="Main Menu" data-user-text="Back to Main Menu">
          <div class="roamie-action-btn-left">
            <span>⌂ Back to Main Menu</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* ==========================================================================
     7b. "What Should I Do Next?" Decision Helper Views
     ========================================================================== */

  /* Step 1: Location Selection */
  function renderDecisionHelperLoc() {
    return `
      <div class="roamie-bubble">
        ✨ <strong>Decision Helper (Step 1 of 3)</strong><br />
        Where are you currently located or planning to head next?
      </div>
      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto-decision-time" data-loc="connaught_place" data-crumb="CP Plan" data-user-text="📍 Connaught Place (CP)">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🏛️</span>
            <div>
              <strong>Connaught Place (CP)</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Central Delhi • Metro Hub • Dining & Colonnades</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto-decision-time" data-loc="chandni_chowk" data-crumb="Old Delhi Plan" data-user-text="📍 Chandni Chowk & Old Delhi">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🕌</span>
            <div>
              <strong>Chandni Chowk & Old Delhi</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Heritage • Street Food • Red Fort • Bazaars</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto-decision-time" data-loc="paharganj" data-crumb="Paharganj Plan" data-user-text="📍 Paharganj & NDLS">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🚆</span>
            <div>
              <strong>Paharganj & NDLS Hub</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Backpacker Strip • Station Gateway • Rooftops</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* Step 2: Time Selection */
  function renderDecisionHelperTime(location) {
    let locLabel = "Delhi";
    if (location === "connaught_place") locLabel = "Connaught Place";
    else if (location === "chandni_chowk") locLabel = "Chandni Chowk";
    else if (location === "paharganj") locLabel = "Paharganj";

    return `
      <div class="roamie-bubble">
        ⏱️ <strong>Decision Helper (Step 2 of 3)</strong><br />
        How much free time do you have in <strong>${escapeHtml(locLabel)}</strong>?
      </div>
      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto-decision-vibe" data-loc="${escapeHtml(location)}" data-time="1_2_hours" data-crumb="1-2h Plan" data-user-text="⚡ 1–2 Hours (Quick Stop)">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">⚡</span>
            <div>
              <strong>1–2 Hours (Quick Stop)</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Fast bites, walking landmark or tea break</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto-decision-vibe" data-loc="${escapeHtml(location)}" data-time="half_day" data-crumb="Half Day Plan" data-user-text="☀️ Half Day (3–5 Hours)">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">☀️</span>
            <div>
              <strong>Half Day (3–5 Hours)</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Deep exploration, monument tour & market crawl</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto-decision-vibe" data-loc="${escapeHtml(location)}" data-time="evening" data-crumb="Evening Plan" data-user-text="🌙 Evening / Night Out">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🌙</span>
            <div>
              <strong>Evening / Night Out</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Dinner feasts, illuminated walks & night vibes</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* Step 3: Vibe Selection */
  function renderDecisionHelperVibe(location, time) {
    let timeLabel = "your visit";
    if (time === "1_2_hours") timeLabel = "1–2 hours";
    else if (time === "half_day") timeLabel = "half day";
    else if (time === "evening") timeLabel = "evening";

    return `
      <div class="roamie-bubble">
        🎯 <strong>Decision Helper (Step 3 of 3)</strong><br />
        What vibe or activity are you in the mood for (${escapeHtml(timeLabel)})?
      </div>
      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto-decision-result" data-loc="${escapeHtml(location)}" data-time="${escapeHtml(time)}" data-vibe="food" data-crumb="Food Plan" data-user-text="🍲 Street Food & Culinary">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🍲</span>
            <div>
              <strong>Street Food & Culinary</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Iconic eats, historic bakeries & specialty dishes</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto-decision-result" data-loc="${escapeHtml(location)}" data-time="${escapeHtml(time)}" data-vibe="shopping_history" data-crumb="Heritage Plan" data-user-text="🛍️ Shopping & Heritage / History">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🛍️</span>
            <div>
              <strong>Shopping & Heritage / History</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Bazaars, stepwells, monuments & handicrafts</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto-decision-result" data-loc="${escapeHtml(location)}" data-time="${escapeHtml(time)}" data-vibe="chill" data-crumb="Chill Plan" data-user-text="🌿 Chill, Cafe & Unwind">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🌿</span>
            <div>
              <strong>Chill, Cafe & Unwind</strong>
              <div style="font-size:10.5px; color:var(--roamie-ink-slate);">Gardens, rooftop sanctuaries & cozy book cafes</div>
            </div>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* Recommendation Engine Output Card */
  function renderDecisionHelperResult(location, time, vibe) {
    const match = DECISION_RECOMMENDATIONS.find(
      (item) => item.location === location && item.time === time && item.vibe === vibe
    ) || DECISION_RECOMMENDATIONS[0];

    const spotsListHtml = match.spots
      .map((s) => `<li class="roamie-rec-spot-item">📍 ${escapeHtml(s)}</li>`)
      .join("");

    return `
      <div class="roamie-rec-card">
        <!-- Header -->
        <div class="roamie-rec-header">
          <div class="roamie-rec-title">✨ ${escapeHtml(match.title)}</div>
          <div class="roamie-rec-meta">
            <span>📍 ${escapeHtml(match.locationName)}</span>
            <span>•</span>
            <span>⏱️ ${escapeHtml(match.timeLabel)}</span>
            <span>•</span>
            <span>${escapeHtml(match.vibeLabel)}</span>
          </div>
        </div>

        <!-- Section 1: Suggested Spots -->
        <div class="roamie-rec-section">
          <div class="roamie-rec-sec-title">🎯 Verified Suggested Spots</div>
          <ul class="roamie-rec-spots-list">
            ${spotsListHtml}
          </ul>
        </div>

        <!-- Section 2: Fair-Fare Transport Tips -->
        <div class="roamie-rec-section">
          <div class="roamie-rec-sec-title">🛺 Fair-Fare Transit Tips</div>
          <div class="roamie-rec-transport-box">
            ${escapeHtml(match.transportTips)}
          </div>
        </div>

        <!-- Section 3: Local Scam Alerts -->
        <div class="roamie-rec-section">
          <div class="roamie-rec-sec-title" style="color:#b91c1c;">⚠️ Local Scam Alert</div>
          <div class="roamie-scam-item">
            ${escapeHtml(match.scamAlert)}
          </div>
        </div>

        <!-- Section 4: Safe Advice -->
        <div class="roamie-rec-section">
          <div class="roamie-rec-sec-title" style="color:#15803d;">🛡️ Verified Safe Advice</div>
          <div class="roamie-tip-box">
            ${escapeHtml(match.safeAdvice)}
          </div>
        </div>
      </div>

      <!-- Follow-up Quick Action Stack -->
      <div class="roamie-action-stack" style="margin-top:10px;">
        <button class="roamie-action-btn" data-action="goto" data-target="DECISION_HELPER_LOC" data-crumb="Decision Helper" data-user-text="Try Another Recommendation">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">↺</span>
            <span>Try Another Choice / Location</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="FARE_SERVICES" data-crumb="Fare Verifier" data-user-text="Verify Transit Fare">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">⚖️</span>
            <span>Verify Specific Auto/Cab Fare</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="MAIN_MENU" data-crumb="Main Menu" data-user-text="Back to Main Menu">
          <div class="roamie-action-btn-left">
            <span>⌂ Back to Main Menu</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* ==========================================================================
     7c. Keyword Matcher Pre-Written Response Views
     ========================================================================== */

  /* Keyword Response: Fare & Transport */
  function renderKeywordFareResponse(query) {
    return `
      <div class="roamie-info-card">
        <div class="roamie-card-header">
          <div class="roamie-card-title">⚖️ Fair-Fare Delhi Transport Guidelines</div>
          <span class="roamie-header-badge">BENCHMARKS</span>
        </div>

        <div style="font-size:12px; line-height:1.45; color:var(--roamie-ink-dark);">
          Here are the official standard government rate benchmarks for Delhi transit:
        </div>

        <div class="roamie-scam-list">
          <div class="roamie-scam-item" style="color:#1e3a8a; background:#eff6ff; border-color:#3b82f6;">
            <strong>🛺 Auto Rickshaws:</strong> Base fare ₹30 (first 1.5 km), then ₹11/km. Legally must run on meter. If driver refuses, book Uber Auto or use Delhi Traffic Police prepaid booth.
          </div>
          <div class="roamie-scam-item" style="color:#1e3a8a; background:#eff6ff; border-color:#3b82f6;">
            <strong>🚕 Airport Cabs (T3 to Central Delhi):</strong> Normal range ₹550–₹850. Always use Traffic Police Prepaid Booth (outside Pillar 10) or official Uber/Ola pickup zone.
          </div>
          <div class="roamie-scam-item" style="color:#1e3a8a; background:#eff6ff; border-color:#3b82f6;">
            <strong>🚇 Airport Express Metro:</strong> ₹60 flat from IGI Airport T3 to New Delhi Railway Station in 19 minutes non-stop.
          </div>
          <div class="roamie-scam-item" style="color:#1e3a8a; background:#eff6ff; border-color:#3b82f6;">
            <strong>🚲 Cycle Rickshaws (Old Delhi):</strong> ₹30–₹70 for 1-2 km. Always confirm total trip fare before getting on.
          </div>
        </div>

        <div class="roamie-tip-box">
          💡 <strong>Pro-Tip:</strong> Check your route distance on Google Maps. Multiply km × ₹12 + ₹30 to estimate the fair auto meter cost.
        </div>
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="FARE_SERVICES" data-crumb="Fare Verifier" data-user-text="Calculate / Verify a Price">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🧮</span>
            <span>Calculate / Test a Quoted Price</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="MAIN_MENU" data-crumb="Main Menu" data-user-text="Back to Main Menu">
          <div class="roamie-action-btn-left">
            <span>⌂ Back to Main Menu</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* Keyword Response: Scam Radar */
  function renderKeywordScamResponse(query) {
    return `
      <div class="roamie-info-card">
        <div class="roamie-card-header">
          <div class="roamie-card-title">🛡️ Top 4 Active Delhi Tourist Scams</div>
          <span class="roamie-header-badge" style="background:#ef4444; color:#fff;">ALERTS</span>
        </div>

        <div class="roamie-scam-list">
          <div class="roamie-scam-item">
            <strong>1. "Train Cancelled / Station Sealed" (NDLS / Paharganj):</strong> Touts claiming your train was cancelled to divert you to expensive commission travel agencies. <em>Defense:</em> Never show tickets to men outside station gates.
          </div>
          <div class="roamie-scam-item">
            <strong>2. Fake Government Tourist Office:</strong> Auto drivers claiming Janpath/monuments are closed for VIP holiday and taking you to a fake cottage emporium. <em>Defense:</em> Official DTTDC is only at N-34 Connaught Place.
          </div>
          <div class="roamie-scam-item">
            <strong>3. Friendly Student / Tea Conversation Trap (CP):</strong> Stranger initiating conversation and inviting you for tea at an artist cafe with a ₹5,000+ extortion bill. <em>Defense:</em> Decline unsolicited tea/cafe offers from strangers.
          </div>
          <div class="roamie-scam-item">
            <strong>4. Cycle Rickshaw Quote Switch (Old Delhi):</strong> ₹50 quote turning into ₹50 per minute or ₹500/hr. <em>Defense:</em> Clarify 'Poori trip ka ₹50' before sitting.
          </div>
        </div>

        <div class="roamie-tip-box">
          🛡️ <strong>Safety Rule:</strong> Never believe any driver or tout who tells you your hotel or destination is closed, burned down, or inaccessible. Always check yourself.
        </div>
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_DELHI_ZONES" data-crumb="Risk Zones" data-user-text="View 7 Delhi Risk Zones">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🗺️</span>
            <span>View 7 Monitored Neighborhood Zones</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="DECISION_HELPER_LOC" data-crumb="Decision Helper" data-user-text="What Should I Do Next?">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">✨</span>
            <span>What Should I Do Next? (Decision Helper)</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="MAIN_MENU" data-crumb="Main Menu" data-user-text="Back to Main Menu">
          <div class="roamie-action-btn-left">
            <span>⌂ Back to Main Menu</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* Keyword Response: Emergency Help */
  function renderKeywordHelpResponse(query) {
    return `
      <div class="roamie-info-card" style="border-color:rgba(239,68,68,0.4);">
        <div class="roamie-card-header">
          <div class="roamie-card-title" style="color:#b91c1c;">🚨 Emergency Hotlines Directory</div>
          <span class="roamie-header-badge" style="background:#b91c1c; color:#fff;">URGENT</span>
        </div>

        <div style="font-size:12px; line-height:1.45; color:var(--roamie-ink-dark); margin-bottom:6px;">
          One-tap emergency dispatches across Delhi & India:
        </div>

        <div class="roamie-hotlines-card">
          <div class="roamie-contact-row">
            <div class="roamie-contact-left">
              <span class="roamie-contact-name">National Emergency (All-in-One)</span>
              <span class="roamie-contact-num">112</span>
            </div>
            <a href="tel:112" class="roamie-dial-btn">📞 Call 112</a>
          </div>

          <div class="roamie-contact-row">
            <div class="roamie-contact-left">
              <span class="roamie-contact-name">Delhi Police Control Room</span>
              <span class="roamie-contact-num">100</span>
            </div>
            <a href="tel:100" class="roamie-dial-btn">📞 Call 100</a>
          </div>

          <div class="roamie-contact-row">
            <div class="roamie-contact-left">
              <span class="roamie-contact-name">Incredible India 24x7 Tourist Desk</span>
              <span class="roamie-contact-num">1363</span>
            </div>
            <a href="tel:1363" class="roamie-dial-btn">📞 Call 1363</a>
          </div>

          <div class="roamie-contact-row">
            <div class="roamie-contact-left">
              <span class="roamie-contact-name">Women's Safety Helpline</span>
              <span class="roamie-contact-num">1091 / 181</span>
            </div>
            <a href="tel:181" class="roamie-dial-btn">📞 Call 181</a>
          </div>

          <div class="roamie-contact-row">
            <div class="roamie-contact-left">
              <span class="roamie-contact-name">Delhi Tourist Police Desk</span>
              <span class="roamie-contact-num">011-23345151</span>
            </div>
            <a href="tel:01123345151" class="roamie-dial-btn">📞 Call Desk</a>
          </div>
        </div>
      </div>

      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="HOTLINES_CATEGORIES" data-crumb="Emergency Hotlines" data-user-text="Browse All Helplines">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">📋</span>
            <span>Browse All 14 Emergency Contacts</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="INCIDENT_FORM" data-crumb="Report Incident" data-user-text="Report an Incident">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">📝</span>
            <span>Report an Incident Log</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="MAIN_MENU" data-crumb="Main Menu" data-user-text="Back to Main Menu">
          <div class="roamie-action-btn-left">
            <span>⌂ Back to Main Menu</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* Keyword General Fallback */
  function renderKeywordFallback(query) {
    return `
      <div class="roamie-bubble">
        I found safety information related to <em>"${escapeHtml(query)}"</em>! Here are the most relevant quick guides:
      </div>
      <div class="roamie-action-stack">
        <button class="roamie-action-btn" data-action="goto" data-target="DECISION_HELPER_LOC" data-crumb="Decision Helper" data-user-text="✨ What Should I Do Next?">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">✨</span>
            <strong>What Should I Do Next? (Decision Helper)</strong>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="SAFETY_CITIES" data-crumb="Safety Radar" data-user-text="Check Regional Scam / Safety">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🛡️</span>
            <span>Check Regional Scam / Safety</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="FARE_SERVICES" data-crumb="Fare Verifier" data-user-text="Fare / Price Verifier">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">⚖️</span>
            <span>Fare / Price Verifier</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>

        <button class="roamie-action-btn" data-action="goto" data-target="HOTLINES_CATEGORIES" data-crumb="Emergency Hotlines" data-user-text="Emergency Help & Hotlines">
          <div class="roamie-action-btn-left">
            <span class="roamie-action-icon">🚨</span>
            <span>Emergency Help & Hotlines</span>
          </div>
          <span class="roamie-action-arrow">›</span>
        </button>
      </div>
    `;
  }

  /* ==========================================================================
     8. Event Listeners & Interaction Binding
     ========================================================================== */
  function bindDynamicEvents(container) {
    // Navigation Action Buttons
    const actionBtns = container.querySelectorAll("[data-action='goto']");
    actionBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-target");
        const crumb = btn.getAttribute("data-crumb") || "Menu";
        const userText = btn.getAttribute("data-user-text") || btn.innerText;
        pushState(target, {}, userText, crumb);
      });
    });

    // Decision Helper: Step 1 -> Step 2 (Location selected)
    const decTimeBtns = container.querySelectorAll("[data-action='goto-decision-time']");
    decTimeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const location = btn.getAttribute("data-loc");
        const crumb = btn.getAttribute("data-crumb") || "Time";
        const userText = btn.getAttribute("data-user-text") || "Location Selected";
        pushState("DECISION_HELPER_TIME", { location }, userText, crumb);
      });
    });

    // Decision Helper: Step 2 -> Step 3 (Time selected)
    const decVibeBtns = container.querySelectorAll("[data-action='goto-decision-vibe']");
    decVibeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const location = btn.getAttribute("data-loc");
        const time = btn.getAttribute("data-time");
        const crumb = btn.getAttribute("data-crumb") || "Vibe";
        const userText = btn.getAttribute("data-user-text") || "Time Selected";
        pushState("DECISION_HELPER_VIBE", { location, time }, userText, crumb);
      });
    });

    // Decision Helper: Step 3 -> Result (Vibe selected)
    const decResultBtns = container.querySelectorAll("[data-action='goto-decision-result']");
    decResultBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const location = btn.getAttribute("data-loc");
        const time = btn.getAttribute("data-time");
        const vibe = btn.getAttribute("data-vibe");
        const crumb = btn.getAttribute("data-crumb") || "Recommendation";
        const userText = btn.getAttribute("data-user-text") || "Vibe Selected";
        pushState("DECISION_HELPER_RESULT", { location, time, vibe }, userText, crumb);
      });
    });

    // Zone Detail jump
    const zoneBtns = container.querySelectorAll("[data-action='goto-zone']");
    zoneBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const zoneId = btn.getAttribute("data-zone-id");
        const userText = btn.getAttribute("data-user-text") || "Zone Details";
        pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId }, userText, "Zone Safety");
      });
    });

    // Landmark Detail jump
    const landmarkBtns = container.querySelectorAll("[data-action='goto-landmark']");
    landmarkBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const landmarkName = btn.getAttribute("data-landmark-name");
        const userText = btn.getAttribute("data-user-text") || "Landmark Details";
        pushState("SAFETY_DELHI_LANDMARK_DETAIL", { landmarkName }, userText, "Landmark Safety");
      });
    });

    // Fare input view jump
    const fareServiceBtns = container.querySelectorAll("[data-action='goto-fare-input']");
    fareServiceBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const serviceId = btn.getAttribute("data-service-id");
        const userText = btn.getAttribute("data-user-text") || "Fare Check";
        pushState("FARE_INPUT", { serviceId }, userText, "Fare Input");
      });
    });

    // Hotline category jump
    const hotlineCatBtns = container.querySelectorAll("[data-action='goto-hotline-cat']");
    hotlineCatBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const catId = btn.getAttribute("data-cat-id");
        const userText = btn.getAttribute("data-user-text") || "Category Helplines";
        pushState("HOTLINES_LIST", { catId }, userText, "Hotlines List");
      });
    });

    // Fare calculation submission
    const verifyBtn = container.querySelector("#roamie-btn-verify-fare");
    const priceInput = container.querySelector("#roamie-fare-price-val");
    if (verifyBtn && priceInput) {
      const execCalc = () => {
        const val = parseFloat(priceInput.value);
        if (isNaN(val) || val <= 0) {
          priceInput.focus();
          return;
        }
        const serviceId = verifyBtn.getAttribute("data-service-id");
        pushState("FARE_VERDICT", { serviceId, price: val }, `Quoted Rate: ₹${val}`, "Fare Verdict");
      };

      verifyBtn.addEventListener("click", execCalc);
      priceInput.addEventListener("keyup", (e) => {
        if (e.key === "Enter") execCalc();
      });
    }

    // Quick chip buttons in fare input
    const quickChips = container.querySelectorAll(".roamie-quick-chip");
    quickChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = chip.getAttribute("data-quick-val");
        if (priceInput) {
          priceInput.value = val;
          priceInput.focus();
        }
      });
    });

    // Incident Form submission
    const incidentForm = container.querySelector("#roamie-incident-form");
    if (incidentForm) {
      incidentForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const loc = incidentForm.querySelector("#incident-loc").value;
        const scamType = incidentForm.querySelector("#incident-type").value;
        const desc = incidentForm.querySelector("#incident-desc").value;

        const report = submitIncidentReport({
          location: loc,
          scamType: scamType,
          description: desc
        });

        pushState("INCIDENT_CONFIRMATION", report, `Report Incident: ${scamType} at ${loc}`, "Report Confirmation");
      });
    }
  }

  /* Keyword Matcher Logic */
  function handleUserQuery(rawText) {
    const q = rawText.toLowerCase().trim();

    // 1. Decision Helper trigger
    if (
      q.includes("next") ||
      q.includes("what to do") ||
      q.includes("recommend") ||
      q.includes("suggest") ||
      q.includes("plan") ||
      q.includes("itinerary") ||
      q.includes("where to go") ||
      q.includes("activity") ||
      q.includes("what should i do")
    ) {
      pushState("DECISION_HELPER_LOC", {}, rawText, "Decision Helper");
      return;
    }

    // 2. Fare & Transport Pricing trigger ("fare", "price", "rate", "meter", etc.)
    if (
      q.includes("fare") ||
      q.includes("price") ||
      q.includes("rate") ||
      q.includes("meter") ||
      q.includes("cost") ||
      q.includes("auto") ||
      q.includes("taxi") ||
      q.includes("cab") ||
      q.includes("rickshaw") ||
      q.includes("metro") ||
      q.includes("uber") ||
      q.includes("ola") ||
      q.includes("charge")
    ) {
      pushState("KEYWORD_FARE_RESPONSE", { query: rawText }, rawText, "Fare Safety");
      return;
    }

    // 3. Scam & Fraud trigger ("scam", "fraud", "cheat", "tout", etc.)
    if (
      q.includes("scam") ||
      q.includes("fraud") ||
      q.includes("cheat") ||
      q.includes("tout") ||
      q.includes("fake") ||
      q.includes("trap") ||
      q.includes("safe") ||
      q.includes("safety") ||
      q.includes("danger") ||
      q.includes("threat") ||
      q.includes("warning") ||
      q.includes("stolen") ||
      q.includes("theft")
    ) {
      pushState("KEYWORD_SCAM_RESPONSE", { query: rawText }, rawText, "Scam Radar");
      return;
    }

    // 4. Emergency & Help trigger ("help", "emergency", "police", "hotline", etc.)
    if (
      q.includes("help") ||
      q.includes("emergency") ||
      q.includes("police") ||
      q.includes("ambulance") ||
      q.includes("hotline") ||
      q.includes("number") ||
      q.includes("contact") ||
      q.includes("hospital") ||
      q.includes("harass") ||
      q.includes("women") ||
      q.includes("lost") ||
      q.includes("sos") ||
      q.includes("112")
    ) {
      pushState("KEYWORD_HELP_RESPONSE", { query: rawText }, rawText, "Emergency Help");
      return;
    }

    // 5. Specific location direct shortcuts
    if (q.includes("paharganj") || q.includes("ndls") || (q.includes("station") && !q.includes("metro"))) {
      pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId: "paharganj_ndls" }, rawText, "Paharganj Safety");
      return;
    }
    if (q.includes("connaught") || q.includes("cp") || q.includes("rajiv chowk") || q.includes("janpath")) {
      pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId: "connaught_place" }, rawText, "CP Safety");
      return;
    }
    if (q.includes("chandni") || q.includes("old delhi") || q.includes("spice market") || q.includes("khari baoli")) {
      pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId: "chandni_chowk" }, rawText, "Chandni Chowk");
      return;
    }
    if (q.includes("red fort") || q.includes("lal qila")) {
      pushState("SAFETY_DELHI_LANDMARK_DETAIL", { landmarkName: "Red Fort (Lal Qila)" }, rawText, "Red Fort");
      return;
    }
    if (q.includes("qutub") || q.includes("qutab")) {
      pushState("SAFETY_DELHI_LANDMARK_DETAIL", { landmarkName: "Qutub Minar Complex" }, rawText, "Qutub Minar");
      return;
    }
    if (q.includes("india gate")) {
      pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId: "india_gate" }, rawText, "India Gate");
      return;
    }
    if (q.includes("hauz khas") || q.includes("hkv")) {
      pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId: "hauz_khas" }, rawText, "Hauz Khas");
      return;
    }
    if (q.includes("jama masjid")) {
      pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId: "jama_masjid" }, rawText, "Jama Masjid");
      return;
    }
    if (q.includes("karol bagh")) {
      pushState("SAFETY_DELHI_ZONE_DETAIL", { zoneId: "karol_bagh" }, rawText, "Karol Bagh");
      return;
    }
    if (q.includes("report") || q.includes("incident") || q.includes("complaint")) {
      pushState("INCIDENT_FORM", {}, rawText, "Report Incident");
      return;
    }

    // 6. Greetings
    if (q === "hi" || q === "hello" || q === "hey" || q === "namaste" || q === "start" || q === "menu") {
      pushState("MAIN_MENU", {}, rawText, "Main Menu");
      return;
    }

    // 7. General fallback
    pushState("KEYWORD_GENERAL_FALLBACK", { query: rawText }, rawText, "Assistant Search");
  }

  function bindGlobalEvents() {
    const fab = document.getElementById("roamie-fab-btn");
    const panel = document.getElementById("roamie-chat-panel");
    const backdrop = document.getElementById("roamie-backdrop");
    const closeBtn = document.getElementById("roamie-btn-close");
    const resetBtn = document.getElementById("roamie-btn-reset");
    const backBtn = document.getElementById("roamie-nav-back");
    const menuBtn = document.getElementById("roamie-nav-menu");
    const unreadDot = document.getElementById("roamie-unread-dot");

    function toggleChat(open) {
      AppState.isOpen = typeof open === "boolean" ? open : !AppState.isOpen;

      if (AppState.isOpen) {
        panel.classList.add("open");
        backdrop.classList.add("open");

        // Mark chat as seen in localStorage
        localStorage.setItem(AppState.seenStorageKey, "true");
        if (unreadDot) unreadDot.classList.add("hidden");

        // Initialize state if first open
        if (AppState.history.length === 0) {
          resetState();
        } else {
          scrollToBottom();
        }
      } else {
        panel.classList.remove("open");
        backdrop.classList.remove("open");
      }
    }

    if (fab) fab.addEventListener("click", () => toggleChat());
    if (closeBtn) closeBtn.addEventListener("click", () => toggleChat(false));
    if (backdrop) backdrop.addEventListener("click", () => toggleChat(false));

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        resetState();
      });
    }

    if (backBtn) {
      backBtn.addEventListener("click", () => {
        popState();
      });
    }

    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        resetState();
      });
    }

    // Text Input Form / Keyword Matcher submission
    const textForm = document.getElementById("roamie-text-input-form");
    const textInput = document.getElementById("roamie-text-input");
    if (textForm && textInput) {
      textForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const rawText = textInput.value.trim();
        if (!rawText) return;
        textInput.value = "";
        handleUserQuery(rawText);
      });
    }

    // Keyboard support: Escape closes chat
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && AppState.isOpen) {
        toggleChat(false);
      }
    });
  }

  /* ==========================================================================
     9. Utility Functions
     ========================================================================== */
  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /* ==========================================================================
     10. Bootstrap on DOM Ready
     ========================================================================== */
  function init() {
    ensureStylesheet();
    createWidgetDom();
    bindGlobalEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
