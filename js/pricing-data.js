/**
 * SafeRoam Pricing Engine Dataset
 * Baseline rates in INR (₹), standard deviations, and sample routes per city for statistical anomaly detection.
 */

const SafeRoamPricingData = {
  cities: {
    delhi: {
      name: "Delhi",
      country: "India",
      currencySymbol: "₹",
      currencyCode: "INR",
      defaultRoute: "IGI Airport T3 to Connaught Place (approx 18km)",
      services: [
        {
          id: "airport_taxi",
          name: "Metered Airport Taxi",
          mean: 700,
          stdDev: 150,
          expectedRange: "₹550 – ₹850",
          sampleRoute: "IGI Airport T3 to Connaught Place / Paharganj (18km)",
          advice: "Use the official Delhi Traffic Police prepaid booth outside Pillar 10 or Uber/Ola pickup at the multi-level parking."
        },
        {
          id: "auto_rickshaw",
          name: "Tuk-Tuk / Auto Rickshaw",
          mean: 95,
          stdDev: 30,
          expectedRange: "₹65 – ₹130",
          sampleRoute: "New Delhi Railway Station to Connaught Place (approx 3km)",
          advice: "Legally required to run on meter. If they refuse, use Uber Auto for a fixed regulated fare."
        },
        {
          id: "private_day_cab",
          name: "Private Day Cab (8hr / 80km)",
          mean: 2000,
          stdDev: 400,
          expectedRange: "₹1,600 – ₹2,500",
          sampleRoute: "Full day Delhi Heritage tour (Red Fort, Qutub Minar, India Gate)",
          advice: "Book through verified platforms (MakeMyTrip, Savaari, Uber Hourly). Avoid drivers offering suspiciously cheap rates (₹800) who force emporium visits."
        },
        {
          id: "heritage_guide",
          name: "Licensed Heritage Tour Guide",
          mean: 1800,
          stdDev: 450,
          expectedRange: "₹1,300 – ₹2,300",
          sampleRoute: "Old Delhi Chandni Chowk historical walking tour (2.5 hrs)",
          advice: "Verify Ministry of Tourism photo badge. Touts lingering at gates often lead to commission spice shops."
        },
        {
          id: "metro_express",
          name: "Airport Express Metro Transit",
          mean: 60,
          stdDev: 5,
          expectedRange: "₹60 Flat",
          sampleRoute: "IGI Airport T3 to New Delhi Station (19 mins non-stop)",
          advice: "Fastest and safest transit option. Buy tickets directly via DMRC WhatsApp or automatic vending machines."
        }
      ]
    },
    mumbai: {
      name: "Mumbai",
      country: "India",
      currencySymbol: "₹",
      currencyCode: "INR",
      defaultRoute: "BOM Airport to South Mumbai / Colaba (approx 26km)",
      services: [
        {
          id: "airport_taxi",
          name: "Metered Airport Taxi",
          mean: 750,
          stdDev: 150,
          expectedRange: "₹600 – ₹900",
          sampleRoute: "Chhatrapati Shivaji Airport to Colaba via Sea Link (26km)",
          advice: "Use the prepaid black-and-yellow or Cool Cab counters inside arrivals, or Uber/Ola."
        },
        {
          id: "auto_rickshaw",
          name: "Tuk-Tuk / Auto Rickshaw",
          mean: 120,
          stdDev: 40,
          expectedRange: "₹80 – ₹160",
          sampleRoute: "Bandra Station to Bandstand / Linking Road (approx 4km)",
          advice: "Mumbai auto drivers strictly run on meters in the suburbs. Note: Autos are prohibited in South Mumbai (past Mahim)."
        },
        {
          id: "private_day_cab",
          name: "Private Day Cab (8hr / 80km)",
          mean: 2300,
          stdDev: 500,
          expectedRange: "₹1,800 – ₹2,800",
          sampleRoute: "Gateway of India, Marine Drive, Haji Ali & Dharavi Tour",
          advice: "Pre-book through hotel or trusted aggregators with toll inclusion explicitly clarified."
        }
      ]
    },
    jaipur: {
      name: "Jaipur",
      country: "India",
      currencySymbol: "₹",
      currencyCode: "INR",
      defaultRoute: "Jaipur Junction to Amer Fort (approx 13km)",
      services: [
        {
          id: "airport_taxi",
          name: "Metered Airport Taxi",
          mean: 600,
          stdDev: 150,
          expectedRange: "₹450 – ₹750",
          sampleRoute: "Jaipur International Airport to Pink City / MI Road (12km)",
          advice: "Use the prepaid booth inside arrivals or app cabs to avoid commission touts."
        },
        {
          id: "auto_rickshaw",
          name: "Tuk-Tuk / Auto Rickshaw",
          mean: 150,
          stdDev: 50,
          expectedRange: "₹100 – ₹200",
          sampleRoute: "Hawa Mahal to City Palace & Jantar Mantar (approx 2km)",
          advice: "Agree on total fare beforehand; drivers may offer ₹40 rides to trap you in gem cutting shops."
        },
        {
          id: "heritage_guide",
          name: "Licensed Heritage Tour Guide",
          mean: 1600,
          stdDev: 400,
          expectedRange: "₹1,200 – ₹2,000",
          sampleRoute: "Amer Fort & Jaigarh Fort comprehensive historical tour",
          advice: "Book official Rajasthan Tourism Development Corporation (RTDC) guides at the fort booking window."
        }
      ]
    },
    bangkok: {
      name: "Bangkok",
      country: "Thailand",
      currencySymbol: "₹",
      currencyCode: "INR",
      defaultRoute: "BKK Suvarnabhumi Airport to Sukhumvit (approx 30km)",
      services: [
        {
          id: "airport_taxi",
          name: "Metered Airport Taxi",
          mean: 1000,
          stdDev: 250,
          expectedRange: "₹750 – ₹1,250",
          sampleRoute: "BKK Suvarnabhumi Airport to Sukhumvit / Silom (30km)",
          advice: "Take a queue ticket at Level 1 taxi kiosks. Insist on the meter + airport surcharge + highway tolls."
        },
        {
          id: "auto_rickshaw",
          name: "Tuk-Tuk / Auto Rickshaw",
          mean: 300,
          stdDev: 100,
          expectedRange: "₹200 – ₹400",
          sampleRoute: "Grand Palace to Wat Pho & Khao San Road (approx 2km)",
          advice: "Beware of the 'Grand Palace is closed today' tuk-tuk scam offering cheap tours to tailor shops."
        },
        {
          id: "private_day_cab",
          name: "Private Day Cab (8hr / 80km)",
          mean: 3750,
          stdDev: 700,
          expectedRange: "₹3,000 – ₹4,500",
          sampleRoute: "Ayutthaya Historical Park or Floating Market full day excursion",
          advice: "Book via Grab or verified local agency with fuel and expressway tolls included."
        }
      ]
    }
  }
};

// Expose globally
if (typeof window !== "undefined") {
  window.SafeRoamPricingData = SafeRoamPricingData;
}
