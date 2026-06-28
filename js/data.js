// YAMA-NET Mock Database
// Passwords are PBKDF2-SHA256 hashed (100,000 iterations).
// Plain-text equivalents for demo login (never stored or logged):
//   u-1 (Kavita Sharma)  : Yama@SecOps#2026
//   u-2 (Rajan Mehta)    : Narco$Intel#2026
//   u-3 (Priya Nair)     : NCC@Ops$ecure26
//   u-4 (YAMA Admin)     : Admin@Yama#2026!
//
// Hashes generated via AuthService.hashPassword() at initialisation.
// The quick-login buttons bypass password entry for demo convenience only.
export const mockData = {
  users: [
    {
      id: "u-1",
      badgeNumber: "MH-CID-00123",
      fullName: "Kavita Sharma",
      designation: "ACP, Organized Crime Unit",
      agencyCode: "MH-CID",
      role: "SENIOR_ANALYST",
      email: "kavita.sharma@mahacid.gov.in",
      phone: "+91 98765 43210",
      dataAccessScope: { states: ["MH", "DL", "KA", "GJ"] },
      is_active: true,
      mfa_enabled: true,
      mfa_secret: "JBSWY3DPEHPK3PXP", // TOTP secret (base32) — demo only
      email_verified: true,
      failed_login_count: 0,
      locked_until: null,
      last_login_at: null,
      password_changed_at: "2026-06-01T00:00:00Z",
      // password_hash populated at runtime by auth.js init (see state.js)
      password_hash: null
    },
    {
      id: "u-2",
      badgeNumber: "NCB-OPS-00789",
      fullName: "Rajan Mehta",
      designation: "Inspector, Narcotics Bureau",
      agencyCode: "NCB-CENTRAL",
      role: "NARCOTICS_ANALYST",
      email: "rajan.mehta@ncb.gov.in",
      phone: "+91 98111 22233",
      dataAccessScope: { states: ["MH", "DL", "KA", "GJ", "UP", "HR"] },
      is_active: true,
      mfa_enabled: true,
      mfa_secret: "JBSWY3DPEHPK3PXQ",
      email_verified: true,
      failed_login_count: 0,
      locked_until: null,
      last_login_at: null,
      password_changed_at: "2026-06-01T00:00:00Z",
      password_hash: null
    },
    {
      id: "u-3",
      badgeNumber: "NCC-OPS-00001",
      fullName: "Priya Nair",
      designation: "Deputy Commissioner, NCC",
      agencyCode: "NCC-DELHI",
      role: "NCC_OPERATOR",
      email: "priya.nair@ncc.gov.in",
      phone: "+91 99999 88888",
      dataAccessScope: { states: ["*"] },
      is_active: true,
      mfa_enabled: true,
      mfa_secret: "JBSWY3DPEHPK3PXR",
      email_verified: true,
      failed_login_count: 0,
      locked_until: null,
      last_login_at: null,
      password_changed_at: "2026-06-01T00:00:00Z",
      password_hash: null
    },
    {
      id: "u-4",
      badgeNumber: "SYS-ADMIN-00001",
      fullName: "YAMA Tech Admin",
      designation: "Platform Operations Engineer",
      agencyCode: "YAMA-PMO",
      role: "NATIONAL_ADMIN",
      email: "admin@yama-net.gov.in",
      phone: "+91 90000 00000",
      dataAccessScope: { states: ["*"] },
      is_active: true,
      mfa_enabled: true,
      mfa_secret: "JBSWY3DPEHPK3PXS",
      email_verified: true,
      failed_login_count: 0,
      locked_until: null,
      last_login_at: null,
      password_changed_at: "2026-06-01T00:00:00Z",
      password_hash: null
    }
  ],

  entities: [
    {
      id: "ent-1",
      entity_type: "PERSON",
      canonical_name: "Vikram Desai",
      aliases: ["Vikki", "V.D.", "Desai Bhai"],
      photo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><circle cx='50' cy='35' r='20' fill='%231e7bdb'/><path d='M20 80c0-20 15-25 30-25s30 5 30 25z' fill='%231e7bdb'/><rect x='10' y='10' width='80' height='80' fill='none' stroke='%231e7bdb' stroke-width='2'/></svg>",
      classification: "SECRET",
      state_code: "MH",
      risk_score: 742,
      risk_level: "HIGH",
      risk_updated_at: "2026-06-23T06:00:00Z",
      is_active: true,
      is_verified: true,
      legal_hold: true,
      source_agency: { id: "a-1", code: "MH-CID", name: "Maharashtra CID" },
      created_by: { id: "u-1", full_name: "Kavita Sharma" },
      created_at: "2025-11-10T09:00:00Z",
      updated_at: "2026-06-22T08:00:00Z",
      overview: {
        dob: "1978-04-12",
        nationality: "Indian",
        placeOfBirth: "Mumbai, MH",
        physicalDesc: "Height: 5'10\", Build: Medium, Identifying Mark: Scar on left cheek",
        currentStatus: "Under active surveillance"
      },
      identifiers: [
        { id_type: "PAN", id_value: "BMYPDXXXXF", is_primary: true },
        { id_type: "PASSPORT", id_value: "Z1234567", is_primary: false },
        { id_type: "FIR", id_value: "FIR/MUM-DOCKS/2025/082", is_primary: false }
      ],
      criminal_history: [
        { date: "2025-08-14", charge: "Extortion & Criminal Conspiracy", status: "Charge Sheet Filed", FIR: "FIR/MUM/2025/112" },
        { date: "2023-11-02", charge: "Possession of Smuggled Goods", status: "Acquitted", FIR: "FIR/MUM/2023/452" },
        { date: "2020-04-19", charge: "Rioting & Assault", status: "Convicted (2 years suspended)", FIR: "FIR/MUM/2020/091" }
      ],
      financials: [
        { account: "HDFC Savings XXXXXX2389", holder: "Vikram Desai", type: "Bank Account", balance: "₹1,45,00,000", flagged: true },
        { account: "Shell Corp Western Imports LLC (Axis Bank)", holder: "Aliasgar Merchant (Nominee)", type: "Business Account", balance: "₹8,90,00,000", flagged: true },
        { account: "Crypto Wallet BTC", holder: "Anonymous (Linked via IP)", type: "Digital Asset", balance: "14.2 BTC", flagged: true }
      ],
      digital: [
        { device: "iPhone 15 Pro", identifier: "IMEI: 357482910492810", network: "Jio SIM (Linked: +91 98200 11223)", status: "Active" },
        { device: "Burner Phone (Nokia)", identifier: "IMEI: 449281048291840", network: "Airtel SIM (Linked: +91 99300 44556)", status: "Inactive since 3 days" },
        { device: "MacBook Pro", identifier: "MAC: 00:1A:2B:3C:4D:5E", network: "Home Broadband IP: 103.45.201.12", status: "Active" }
      ],
      travel: [
        { date: "2026-05-15", origin: "Mumbai (BOM)", destination: "Dubai (DXB)", carrier: "Emirates EK-501", status: "Returned 2026-05-22" },
        { date: "2026-02-10", origin: "Mumbai (BOM)", destination: "Bangkok (BKK)", carrier: "Thai Airways TG-318", status: "Returned 2026-02-17" }
      ],
      timeline: [
        { date: "2026-06-23 11:45", title: "Risk Score Escalation", description: "AI engine recalculated risk from 695 to 742 based on suspicious transaction webhook from FIU-IND.", type: "system" },
        { date: "2026-06-22 14:30", title: "Physical Surveillance Log", description: "Observed meeting with suspected associate Aliasgar Merchant at a cafe in Bandra.", type: "surveillance" },
        { date: "2026-06-15 09:12", title: "Financial Transaction Flagged", description: "Inbound wire transfer of ₹45,00,000 from Dubai shell company into Western Imports account.", type: "financial" },
        { date: "2026-05-22 18:22", title: "Border Crossing Event", description: "Arrived at BOM airport from DXB on flight EK-501. Cleared immigration.", type: "travel" }
      ]
    },
    {
      id: "ent-2",
      entity_type: "PERSON",
      canonical_name: "Rajan Mehta (Suspect)",
      aliases: ["Raja", "RM", "Mehta Ji"],
      photo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><circle cx='50' cy='35' r='20' fill='%23ea580c'/><path d='M20 80c0-20 15-25 30-25s30 5 30 25z' fill='%23ea580c'/><rect x='10' y='10' width='80' height='80' fill='none' stroke='%23ea580c' stroke-width='2'/></svg>",
      classification: "SECRET",
      state_code: "DL",
      risk_score: 912,
      risk_level: "CRITICAL",
      risk_updated_at: "2026-06-23T08:00:00Z",
      is_active: true,
      is_verified: true,
      legal_hold: true,
      source_agency: { id: "a-2", code: "NCB-CENTRAL", name: "Narcotics Control Bureau" },
      created_by: { id: "u-2", full_name: "Rajan Mehta" },
      created_at: "2025-05-14T11:00:00Z",
      updated_at: "2026-06-23T10:00:00Z",
      overview: {
        dob: "1983-09-21",
        nationality: "Indian",
        placeOfBirth: "Amritsar, PB",
        physicalDesc: "Height: 5'8\", Build: Heavy, Identifying Mark: Tattoo of a tiger on right forearm",
        currentStatus: "Wanted, actively evading arrest. Geofence active."
      },
      identifiers: [
        { id_type: "AADHAAR_TOKEN", id_value: "XXXX-XXXX-8921-TOKEN", is_primary: true },
        { id_type: "VEHICLE_REG", id_value: "DL-3C-AS-9812 (Toyota Fortuner)", is_primary: false },
        { id_type: "FIR", id_value: "FIR/NCB/2026-NIG-04", is_primary: false }
      ],
      criminal_history: [
        { date: "2026-04-12", charge: "Commercial drug smuggling (NDPS Act)", status: "FIR Registered / Absconding", FIR: "FIR/NCB-DELHI/2026/04" },
        { date: "2021-08-20", charge: "Illegal arms possession", status: "Convicted (3 years, on bail pending appeal)", FIR: "FIR/PB/2021/412" }
      ],
      financials: [
        { account: "ICICI Savings XXXXXX7712", holder: "Rajan Mehta", type: "Bank Account", balance: "₹4,12,000", flagged: false },
        { account: "Hawala Syndicate (Amritsar-Delhi Corridor)", holder: "Sardar Baldev Singh (Operator)", type: "Hawala Flow", balance: "Est. ₹12,00,00,000", flagged: true },
        { account: "Golden Transport Co. (Axis Bank)", holder: "Mehta Logistics", type: "Business Account", balance: "₹54,00,000", flagged: true }
      ],
      digital: [
        { device: "Sat Phone (Thuraya XT-LITE)", identifier: "SATID: 99482910482", network: "Satellite Link", status: "Last ping: India-Nepal Border" },
        { device: "Android Phone (Samsung S23)", identifier: "IMEI: 358104829104819", network: "Airtel SIM (Linked: +91 98111 88990)", status: "Switched off 48h ago" }
      ],
      travel: [
        { date: "2026-03-01", origin: "Delhi (DEL)", destination: "Kathmandu (KTM)", carrier: "Air India AI-213", status: "Returned 2026-03-10" }
      ],
      timeline: [
        { date: "2026-06-23 14:32", title: "Geofence Breach Alert", description: "Tracked satellite device entered restricted buffer zone near Indo-Nepal border (Sector 4, Uttarakhand).", type: "geofence" },
        { date: "2026-06-22 03:00", title: "Consignment Disruption Link", description: "Seizure of 45.5 kg Methamphetamine in Mizoram linked to Mehta's logistics network.", type: "narcotics" },
        { date: "2026-06-21 21:00", title: "Communication Intercept", description: "Satellite intercept of short audio message discussing 'consignment delivery delay'.", type: "intelligence" }
      ]
    },
    {
      id: "ent-3",
      entity_type: "ORGANIZATION",
      canonical_name: "Western Crime Syndicate",
      aliases: ["WCS", "Desai Gang", "Bandra Boys"],
      photo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><rect x='25' y='25' width='50' height='50' rx='5' fill='%23dc2626'/><text x='50' y='55' fill='white' font-family='sans-serif' font-size='14' text-anchor='middle'>WCS</text><rect x='10' y='10' width='80' height='80' fill='none' stroke='%23dc2626' stroke-width='2'/></svg>",
      classification: "SECRET",
      state_code: "MH",
      risk_score: 850,
      risk_level: "CRITICAL",
      risk_updated_at: "2026-06-23T01:00:00Z",
      is_active: true,
      is_verified: true,
      legal_hold: false,
      source_agency: { id: "a-1", code: "MH-CID", name: "Maharashtra CID" },
      created_by: { id: "u-1", full_name: "Kavita Sharma" },
      created_at: "2024-01-10T10:00:00Z",
      updated_at: "2026-06-23T01:00:00Z",
      overview: {
        dob: "N/A - Criminal Syndicate",
        nationality: "Indian / Transnational",
        placeOfBirth: "Mumbai, MH",
        physicalDesc: "Estimated Membership: 150+ active members. Primary activities: Extortion, Narcotics trafficking, Hawala, Real-estate land grabbing.",
        currentStatus: "Active, principal threat syndicate in western region."
      },
      identifiers: [
        { id_type: "REGISTRY", id_value: "MHA-OC-GANG-MH-012", is_primary: true }
      ],
      criminal_history: [
        { date: "2025-12-01", charge: "Organized Crime Syndicate Racketeering (MCOCA)", status: "Under active investigation", FIR: "FIR/CID/2025/MCOCA-03" }
      ],
      financials: [
        { account: "Multiple Shell company accounts (Axis & ICICI)", holder: "Front company: Western Imports LLC", type: "Network Wealth", balance: "Estimated ₹45,00,00,000", flagged: true }
      ],
      digital: [],
      travel: [],
      timeline: [
        { date: "2026-06-23 01:00", title: "KDE Re-ranking", description: "Kingpin Discovery Engine elevated WCS risk score due to consolidation of narcotics routes with northern syndicates.", type: "system" }
      ]
    },
    {
      id: "ent-4",
      entity_type: "LOCATION",
      canonical_name: "Safehouse Sector 7 Noida",
      aliases: ["Noida Safehouse", "The Farmhouse"],
      photo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><path d='M50 20 L20 50 L35 50 L35 80 L65 80 L65 50 L80 50 Z' fill='%2300c2d4'/><rect x='10' y='10' width='80' height='80' fill='none' stroke='%2300c2d4' stroke-width='2'/></svg>",
      classification: "CONFIDENTIAL",
      state_code: "UP",
      risk_score: 680,
      risk_level: "HIGH",
      risk_updated_at: "2026-06-20T12:00:00Z",
      is_active: true,
      is_verified: true,
      legal_hold: false,
      source_agency: { id: "a-3", code: "UP-POLICE", name: "Uttar Pradesh Police" },
      created_by: { id: "u-2", full_name: "Rajan Mehta" },
      created_at: "2025-08-20T12:00:00Z",
      updated_at: "2026-06-20T12:00:00Z",
      overview: {
        dob: "N/A - Location",
        nationality: "India",
        placeOfBirth: "Noida, UP",
        physicalDesc: "Coordinates: [28.6139, 77.3820]. Two-story isolated farmhouse, high boundary wall, CCTV equipped. Registered owner: Front company linked to Rajan Mehta.",
        currentStatus: "Under periodic physical and digital surveillance."
      },
      identifiers: [
        { id_type: "COORDINATES", id_value: "28.6139, 77.3820", is_primary: true }
      ],
      criminal_history: [
        { date: "2025-09-02", charge: "Seizure of illicit firearms from site", status: "FIR Registered", FIR: "FIR/NOIDA/2025/512" }
      ],
      financials: [],
      digital: [],
      travel: [],
      timeline: [
        { date: "2026-06-20 12:00", title: "Surveillance Update", description: "Camera feed shows Rajan Mehta's Toyota Fortuner entering the site at 01:14 AM.", type: "surveillance" }
      ]
    },
    {
      id: "ent-5",
      entity_type: "ASSET",
      canonical_name: "Western Imports LLC",
      aliases: ["WI Front Company"],
      photo: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='100' height='100'><path d='M20 20 H80 V40 H20 Z M20 40 H80 V80 H20 Z' fill='%238b5cf6'/><rect x='10' y='10' width='80' height='80' fill='none' stroke='%238b5cf6' stroke-width='2'/></svg>",
      classification: "SECRET",
      state_code: "MH",
      risk_score: 550,
      risk_level: "MEDIUM",
      risk_updated_at: "2026-06-23T06:00:00Z",
      is_active: true,
      is_verified: true,
      legal_hold: true,
      source_agency: { id: "a-1", code: "MH-CID", name: "Maharashtra CID" },
      created_by: { id: "u-1", full_name: "Kavita Sharma" },
      created_at: "2025-10-15T09:00:00Z",
      updated_at: "2026-06-23T06:00:00Z",
      overview: {
        dob: "N/A - Business Asset",
        nationality: "India",
        placeOfBirth: "Mumbai, MH",
        physicalDesc: "Registered cargo import/export business at Mumbai Docks. Suspected financial front company.",
        currentStatus: "Active, under financial auditing."
      },
      identifiers: [
        { id_type: "GSTIN", id_value: "27AAACW8912J1Z0", is_primary: true }
      ],
      criminal_history: [],
      financials: [
        { account: "Axis Bank Current XXXXXX4455", holder: "Western Imports LLC", type: "Bank Account", balance: "₹8,90,00,000", flagged: true }
      ],
      digital: [],
      travel: [],
      timeline: [
        { date: "2026-06-15 09:12", title: "Transaction Flagged", description: "Inbound wire transfer of ₹45,00,000 from Dubai shell company into Western Imports account.", type: "financial" }
      ]
    }
  ],

  relationships: [
    { id: "rel-1", source: "ent-1", target: "ent-3", type: "MEMBER_OF", properties: { role: "Syndicate Leader", since: "2022-04-01", confidence: 0.95 } },
    { id: "rel-2", source: "ent-1", target: "ent-5", type: "CONTROLS", properties: { control_type: "De-facto Owner", since: "2023-10-01", confidence: 0.90 } },
    { id: "rel-3", source: "ent-2", target: "ent-4", type: "OPERATES_IN", properties: { frequency: "Frequent safehouse user", last_seen: "2026-06-20", confidence: 0.88 } },
    { id: "rel-4", source: "ent-3", target: "ent-2", type: "LINKED_TO", properties: { link_type: "Narcotics Supplier", since: "2024-05-12", confidence: 0.85 } },
    { id: "rel-5", source: "ent-5", target: "ent-4", type: "FUNDS", properties: { amount_inr: 2500000, method: "Hawala/Cash", date: "2025-12-10", confidence: 0.75 } }
  ],

  incidents: [
    {
      id: "inc-1",
      type: "NARCOTICS_SEIZURE",
      severity: "CRITICAL",
      title: "Mizoram Border Meth Seizure",
      description: "NCB intercepted cargo truck at Mizoram border containing 45.5 kg high-grade Methamphetamine concealed in agriculture shipments. Origin: Myanmar.",
      location: [24.8170, 92.7376], // [lat, lng]
      state_code: "MZ",
      timestamp: "2026-06-22T03:00:00Z",
      linked_entities: ["ent-2"]
    },
    {
      id: "inc-2",
      type: "SHOOTING",
      severity: "HIGH",
      title: "Noida Safehouse Raid Exchange",
      description: "Noida police raid at Sector 7 farmhouse triggered gunfire. Suspects fled. Recovered 4 illicit automatic handguns and communication logs.",
      location: [28.6139, 77.3820],
      state_code: "UP",
      timestamp: "2026-06-20T01:14:00Z",
      linked_entities: ["ent-2", "ent-4"]
    },
    {
      id: "inc-3",
      type: "FINANCIAL_ANOMALY",
      severity: "MEDIUM",
      title: "Suspicious Wire Outflow",
      description: "FIU-IND flagged transaction of ₹45,00,000 from Dubai shell entity to Western Imports LLC account at Mumbai. No commercial justification.",
      location: [19.0760, 72.8777],
      state_code: "MH",
      timestamp: "2026-06-15T09:12:00Z",
      linked_entities: ["ent-1", "ent-5"]
    }
  ],

  cases: [
    {
      id: "case-1",
      case_number: "YAMA/2026/000102",
      title: "Operation Silent Hawk",
      case_type: "ORGANIZED_CRIME",
      status: "ACTIVE",
      classification: "SECRET",
      lead_agency: "MH-CID",
      lead_officer: "ACP Kavita Sharma",
      description: "Investigation targeting the financial infrastructure and hawala routes of the Western Crime Syndicate in Mumbai and Goa. Cross-border link verification active.",
      legal_authority: "Section 120B IPC read with MCOCA Section 3",
      linked_entities: ["ent-1", "ent-3", "ent-5"],
      notes: [
        { id: "n-1", author: "ACP Kavita Sharma", date: "2026-06-23 11:30", type: "INTELLIGENCE", content: "FIU transaction report added to evidence board. Confirming link between Dubai front entity and Vikram's local associates." },
        { id: "n-2", author: "ACP Kavita Sharma", date: "2026-06-22 10:15", type: "GENERAL", content: "Goa police department sent intelligence regarding WCS asset investments in hotel chains." }
      ],
      documents: [
        { id: "d-1", file_name: "FIU_Report_2026_1234.pdf", size: "1.2 MB", classification: "SECRET", uploaded_by: "Kavita Sharma", date: "2026-06-15" },
        { id: "d-2", file_name: "Surveillance_Photos_Bandra.zip", size: "45.0 MB", classification: "SECRET", uploaded_by: "Kavita Sharma", date: "2026-06-22" }
      ]
    },
    {
      id: "case-2",
      case_number: "YAMA/2026/000214",
      title: "Consignment Alpha Tracing",
      case_type: "NARCOTICS",
      status: "OPEN",
      classification: "SECRET",
      lead_agency: "NCB-CENTRAL",
      lead_officer: "Inspector Rajan Mehta",
      description: "Tracing supply chain routes, border points, and financial beneficiaries of the 45.5 kg Methamphetamine seized at the Mizoram border.",
      legal_authority: "NDPS Act 1985 Section 21 & 29",
      linked_entities: ["ent-2", "ent-4"],
      notes: [
        { id: "n-3", author: "Inspector Rajan Mehta", date: "2026-06-22 15:40", type: "OPERATIONAL", content: "Consignment markings match previous seizures linked to Golden Transport Co." }
      ],
      documents: [
        { id: "d-3", file_name: "Mizoram_Seizure_Record.pdf", size: "2.4 MB", classification: "SECRET", uploaded_by: "Rajan Mehta", date: "2026-06-22" }
      ]
    }
  ],

  alerts: [
    {
      id: "alt-1",
      alert_type: "GEOFENCE_BREACH",
      severity: "CRITICAL",
      title: "Geofence Breach - Satellite Link",
      description: "Tracked satellite device connected to Rajan Mehta breached the Indo-Nepal Border buffer zone near Uttarakhand.",
      entity_id: "ent-2",
      location: [30.1220, 80.1500], // Near Pithoragarh / border
      ai_confidence: 0.97,
      is_acknowledged: false,
      created_at: "2026-06-23T14:32:00Z"
    },
    {
      id: "alt-2",
      alert_type: "RISK_ESCALATION",
      severity: "HIGH",
      title: "Risk Score Increase: Vikram Desai",
      description: "Vikram Desai's risk score was elevated from 695 (High) to 742 (High) following a suspicious wire transfer alert from FIU-IND.",
      entity_id: "ent-1",
      location: [19.0760, 72.8777],
      ai_confidence: 0.89,
      is_acknowledged: false,
      created_at: "2026-06-23T11:45:00Z"
    },
    {
      id: "alt-3",
      alert_type: "FINANCIAL_ANOMALY",
      severity: "MEDIUM",
      title: "Suspicious Hawala Inflow",
      description: "Axis Bank flagged sudden transaction spike in accounts linked to Golden Transport Co. in Amritsar, suspecting cash flow integration.",
      entity_id: "ent-2",
      location: [31.6340, 74.8723],
      ai_confidence: 0.76,
      is_acknowledged: true,
      acknowledged_by: "Rajan Mehta",
      acknowledged_at: "2026-06-23T09:15:00Z",
      created_at: "2026-06-23T08:12:00Z"
    }
  ],

  kde: {
    generated_at: "2026-06-23T02:00:00Z",
    model_version: "kde-v1.1",
    results: [
      { rank: 1, entity_id: "ent-2", entity_name: "Rajan Mehta (Suspect)", organization: "Mehta Logistics / Northern Drug Grid", kde_score: 912, betweenness_centrality: 0.94, pagerank: 0.91, resource_control: 0.89, confidence: 0.92, evidence_count: 24 },
      { rank: 2, entity_id: "ent-1", entity_name: "Vikram Desai", organization: "Western Crime Syndicate", kde_score: 742, betweenness_centrality: 0.82, pagerank: 0.78, resource_control: 0.71, confidence: 0.85, evidence_count: 14 }
    ]
  },

  threatRadar: {
    generated_at: "2026-06-23T06:00:00Z",
    model_version: "threat-radar-v1.3",
    zones: [
      {
        id: "z-1",
        zone_name: "Indo-Nepal Border Sector 4 (Uttarakhand)",
        location: [30.1220, 80.1500],
        threat_score: 0.91,
        threat_type: "CROSS_BORDER_ESCAPE",
        confidence: 0.94,
        predicted_window: "24 hours",
        factors: ["Active satellite tracking breach", "Historical transit route", "Close proximity of principal target"]
      },
      {
        id: "z-2",
        zone_name: "Mumbai Port Trust Area (Maharashtra)",
        location: [18.9430, 72.8530],
        threat_score: 0.78,
        threat_type: "NARCOTICS_OFFLOADING",
        confidence: 0.82,
        predicted_window: "48 hours",
        factors: ["Suspicious financial flow in cargo company", "Active cell tower density anomalies", "Corrupt customs clearing agent alerts"]
      }
    ]
  },

  narcoticsSupplyChain: {
    id: "sc-1",
    substance: "Methamphetamine",
    is_active: true,
    nodes: [
      { id: "sc-n1", name: "Golden Triangle Source (Myanmar)", role: "ORIGIN", location: [21.56, 100.08] },
      { id: "sc-n2", name: "Mizoram Border Transit Point", role: "TRANSIT", location: [24.8170, 92.7376] },
      { id: "sc-n3", name: "Golden Transport Co (Delhi Hub)", role: "DISTRIBUTOR", location: [28.6139, 77.2090] },
      { id: "sc-n4", name: "Western Retail (Mumbai/Goa)", role: "STREET_DIST", location: [19.0760, 72.8777] }
    ],
    flows: [
      { from: "sc-n1", to: "sc-n2", quantity_kg: 120.0, mode: "Forest Trek / Border Crossing", date: "2026-Q1" },
      { from: "sc-n2", to: "sc-n3", quantity_kg: 80.0, mode: "Logistics Cargo Truck", date: "2026-Q2" },
      { from: "sc-n3", to: "sc-n4", quantity_kg: 45.5, mode: "Private Vehicle Transport", date: "2026-Q2" }
    ],
    financial_flows: [
      { from: "sc-n4", to: "sc-n3", amount: "₹2.5 Cr", method: "Cash Payments" },
      { from: "sc-n3", to: "sc-n1", amount: "₹6.0 Cr", method: "Hawala Syndicate (Amritsar-Dubai)" }
    ]
  }
};
