// CrimeIQ Mock Database
// Centered around "Metro City" (approximate Brooklyn/Manhattan coordinates)
// Lat: 40.7128, Lng: -74.0060

const METRO_CITY_CENTER = { lat: 40.7128, lng: -74.0060 };

const SECTORS = {
  'Sector A': { name: 'Sector A (Downtown / Financial)', lat: 40.7080, lng: -74.0100, radius: 0.012 },
  'Sector B': { name: 'Sector B (Industrial Waterfront)', lat: 40.7200, lng: -73.9600, radius: 0.015 },
  'Sector C': { name: 'Sector C (Residential East)', lat: 40.6850, lng: -73.9400, radius: 0.018 },
  'Sector D': { name: 'Sector D (Midtown North)', lat: 40.7580, lng: -73.9850, radius: 0.014 }
};

const CRIME_CATEGORIES = {
  'Violent': {
    types: ['Armed Robbery', 'Aggravated Assault', 'Homicide', 'Domestic Dispute'],
    severities: ['High', 'Critical'],
    color: '#ff3b30' // Bright Red
  },
  'Property': {
    types: ['Grand Theft Auto', 'Burglary', 'Larceny', 'Shoplifting'],
    severities: ['Low', 'Medium', 'High'],
    color: '#ff9500' // Bright Amber
  },
  'Narcotics': {
    types: ['Drug Possession', 'Drug Distribution', 'Smuggling'],
    severities: ['Medium', 'High'],
    color: '#af52de' // Vibrant Purple
  },
  'Cyber': {
    types: ['Ransomware Attack', 'Phishing Campaign', 'Identity Theft', 'Data Breach'],
    severities: ['Medium', 'High', 'Critical'],
    color: '#5ac8fa' // Cyan
  },
  'Public Disturbance': {
    types: ['Vandalism', 'Trespassing', 'Disorderly Conduct', 'Noise Complaint'],
    severities: ['Low', 'Medium'],
    color: '#34c759' // Neon Green
  }
};

const OFFICERS = [
  'Det. Sarah Jenkins', 'Sgt. Marcus Vance', 'Officer Alex Rivera',
  'Det. Kenji Takahashi', 'Officer Elena Rostova', 'Sgt. David Miller',
  'Officer Chloe Chen', 'Det. Liam O\'Connor', 'Officer Jamal Washington'
];

// Seed raw incidents to guarantee specific interesting cases
const seedIncidents = [
  {
    id: "CR-2026-0001",
    category: "Violent",
    type: "Armed Robbery",
    timestamp: "2026-06-08T02:14:00Z",
    latitude: 40.7589,
    longitude: -73.9851,
    sector: "Sector D",
    severity: "Critical",
    status: "Investigating",
    officerAssigned: "Det. Kenji Takahashi",
    description: "Armed robbery reported at convenience store. Suspect fled on foot holding a handgun. Local units dispatched."
  },
  {
    id: "CR-2026-0002",
    category: "Cyber",
    type: "Ransomware Attack",
    timestamp: "2026-06-08T09:30:00Z",
    latitude: 40.7075,
    longitude: -74.0112,
    sector: "Sector A",
    severity: "High",
    status: "Open",
    officerAssigned: "Det. Sarah Jenkins",
    description: "Financial group database locked. Attacker demanding 5 BTC. Cyber Crimes Unit assessing vector."
  },
  {
    id: "CR-2026-0003",
    category: "Narcotics",
    type: "Drug Distribution",
    timestamp: "2026-06-07T23:45:00Z",
    latitude: 40.7225,
    longitude: -73.9588,
    sector: "Sector B",
    severity: "High",
    status: "Resolved",
    officerAssigned: "Sgt. Marcus Vance",
    description: "Undercover sting operation resulted in arrest of two dealers and seizure of 500g of illegal stimulants."
  },
  {
    id: "CR-2026-0004",
    category: "Property",
    type: "Grand Theft Auto",
    timestamp: "2026-06-08T15:20:00Z",
    latitude: 40.6865,
    longitude: -73.9450,
    sector: "Sector C",
    severity: "Medium",
    status: "Investigating",
    officerAssigned: "Officer Alex Rivera",
    description: "2022 Silver Sedan stolen from driveway. Owner keys accounted for. Engine was started keyless."
  },
  {
    id: "CR-2026-0005",
    category: "Public Disturbance",
    type: "Vandalism",
    timestamp: "2026-06-08T12:05:00Z",
    latitude: 40.7212,
    longitude: -73.9634,
    sector: "Sector B",
    severity: "Low",
    status: "Resolved",
    officerAssigned: "Officer Elena Rostova",
    description: "Graffiti sprayed on side of historical warehouse. Suspect apprehended following citizen tip-off."
  }
];

// Generate synthetic incidents to complete the dataset
function generateDatabase() {
  const list = [...seedIncidents];
  const totalIncidents = 160;
  const now = new Date("2026-06-08T18:35:00Z"); // Anchored to current user time
  
  // Deterministic random generator so that it produces consistent stats
  let seed = 42;
  function random() {
    let x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  function randomRange(min, max) {
    return min + random() * (max - min);
  }

  function randomChoice(arr) {
    return arr[Math.floor(random() * arr.length)];
  }

  // Populate synthetic data
  for (let i = 6; i <= totalIncidents; i++) {
    // Determine category with weighted distribution
    // Cyber is rarer, Property & Disturbance are more common
    const r = random();
    let category;
    if (r < 0.25) category = 'Violent';
    else if (r < 0.55) category = 'Property';
    else if (r < 0.70) category = 'Narcotics';
    else if (r < 0.82) category = 'Public Disturbance';
    else category = 'Cyber';

    const catData = CRIME_CATEGORIES[category];
    const type = randomChoice(catData.types);
    const severity = randomChoice(catData.severities);
    
    // Choose sector (weighted distribution to create patterns)
    // Violent -> Sector D & B
    // Property -> Sector A & C
    // Narcotics -> Sector B (Waterfront)
    // Cyber -> Sector A (Financial)
    let sectorKey;
    const secRand = random();
    if (category === 'Cyber') {
      sectorKey = secRand < 0.7 ? 'Sector A' : randomChoice(Object.keys(SECTORS));
    } else if (category === 'Narcotics') {
      sectorKey = secRand < 0.6 ? 'Sector B' : randomChoice(Object.keys(SECTORS));
    } else if (category === 'Violent') {
      sectorKey = secRand < 0.5 ? 'Sector D' : (secRand < 0.8 ? 'Sector B' : 'Sector C');
    } else {
      sectorKey = randomChoice(Object.keys(SECTORS));
    }

    const sectorInfo = SECTORS[sectorKey];
    
    // Generate location inside sector radius with polar coordinates for normal-ish distribution
    const theta = random() * 2 * Math.PI;
    const distance = random() * sectorInfo.radius;
    const latitude = sectorInfo.lat + distance * Math.sin(theta);
    const longitude = sectorInfo.lng + distance * Math.cos(theta);

    // Create timestamp within the last 30 days
    const daysOffset = Math.floor(random() * 30);
    const hoursOffset = Math.floor(random() * 24);
    const minsOffset = Math.floor(random() * 60);
    
    const incidentTime = new Date(now.getTime());
    incidentTime.setDate(now.getDate() - daysOffset);
    incidentTime.setHours(hoursOffset);
    incidentTime.setMinutes(minsOffset);

    // Filter time of day trends (violent and narcotics peak at night 20:00 - 04:00)
    if ((category === 'Violent' || category === 'Narcotics') && (hoursOffset > 4 && hoursOffset < 18)) {
      // 70% chance to shift hours to night time to create visual temporal hot hours
      if (random() < 0.7) {
        const nightHours = [20, 21, 22, 23, 0, 1, 2, 3, 4];
        incidentTime.setHours(randomChoice(nightHours));
      }
    }

    // Determine status (older incidents are mostly resolved, newer are open/investigating)
    let status = 'Resolved';
    if (daysOffset < 2) {
      status = random() < 0.4 ? 'Open' : (random() < 0.7 ? 'Investigating' : 'Resolved');
    } else if (daysOffset < 7) {
      status = random() < 0.2 ? 'Investigating' : 'Resolved';
    }

    const officer = randomChoice(OFFICERS);
    
    // Quick descriptions
    let description = '';
    switch (type) {
      case 'Armed Robbery':
        description = `Armed suspect robbed commercial property. Fled on a motorcycle. Value taken: $${Math.floor(randomRange(500, 3000))}.`;
        break;
      case 'Aggravated Assault':
        description = "Physical altercation outside a bar escalated to violence. One hospital casualty reported.";
        break;
      case 'Homicide':
        description = "Shooting reported in residential alley. Crime scene cordoned. Investigation underway.";
        break;
      case 'Domestic Dispute':
        description = "Verbal dispute escalated to minor assault. Officers intervened and defused the conflict.";
        break;
      case 'Grand Theft Auto':
        description = `Vehicle theft reported. Target vehicle: ${randomChoice(['SUV', 'Sports Sedan', 'Electric hatchback'])}. Tracked heading north.`;
        break;
      case 'Burglary':
        description = "Residental break-in via rear window. Tech equipment and jewelry reported missing.";
        break;
      case 'Larceny':
        description = "Shoplifting incident reported at grocery store. Suspect detained by security.";
        break;
      case 'Shoplifting':
        description = "Unattended bag stolen from restaurant dining area containing laptop and wallet.";
        break;
      case 'Drug Possession':
        description = "Routine patrol stop revealed possession of narcotics in packaging indicating personal consumption.";
        break;
      case 'Drug Distribution':
        description = "Suspicious vehicle handoffs observed. Narcotics division notified; tracking active.";
        break;
      case 'Smuggling':
        description = "Unmarked shipping container found at docks containing unregulated pharmaceuticals.";
        break;
      case 'Ransomware Attack':
        description = "Hopsital systems compromised by payload. Backups offline. IT task force investigating.";
        break;
      case 'Phishing Campaign':
        description = "Mass spoofed emails targeted municipal employees. 3 credentials compromised, access revoked.";
        break;
      case 'Identity Theft':
        description = "Citizen reported multiple credit cards opened in their name using compromised SSN.";
        break;
      case 'Data Breach':
        description = "E-commerce retailer reported database leak. Customer hash passwords exposed.";
        break;
      case 'Vandalism':
        description = "Vandalism on public monument. Security cameras reviewing footage for ID.";
        break;
      case 'Trespassing':
        description = "Intruder detected in restricted rail yard area. Escorted off property with citation.";
        break;
      case 'Disorderly Conduct':
        description = "Intoxicated group causing disturbance in public square. Dispersed by patrol units.";
        break;
      case 'Noise Complaint':
        description = "Loud music complaint at residential unit. Verbal warning issued, noise lowered.";
        break;
      default:
        description = "Standard incident report logged for dispatcher review.";
    }

    list.push({
      id: `CR-2026-${String(i).padStart(4, '0')}`,
      category,
      type,
      timestamp: incidentTime.toISOString(),
      latitude: parseFloat(latitude.toFixed(6)),
      longitude: parseFloat(longitude.toFixed(6)),
      sector: sectorKey,
      severity,
      status,
      officerAssigned: officer,
      description
    });
  }

  // Sort list chronologically descending (newest first)
  return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

const CRIME_DATABASE = generateDatabase();
