export const WASTE_CATEGORIES = [
  {
    id: "cat-polymers",
    name: "Recyclable Polymers",
    code: "POLY",
    ratePerKg: 0.35,
    unit: "kg",
    active: true,
    recyclable: true,
    description:
      "Sorted PET bottles, HDPE jugs, and clean rigid food containers prepared for pelletizing.",
    acceptedItems: ["PET #1 Bottles", "HDPE #2 Jugs", "Clean Rigid Containers"],
    recyclingRate: 92,
  },
  {
    id: "cat-cardboard",
    name: "Cardboard & Pulp",
    code: "PULP",
    ratePerKg: 0.22,
    unit: "kg",
    active: true,
    recyclable: true,
    description:
      "Flattened corrugated shipping boxes, office paper, kraft bags, and dry paperboard.",
    acceptedItems: ["Corrugated Boxes", "Office Paper", "Kraft Packaging"],
    recyclingRate: 96,
  },
  {
    id: "cat-ewaste",
    name: "E-Waste & Batteries",
    code: "EWST",
    ratePerKg: 1.4,
    unit: "kg",
    active: true,
    recyclable: true,
    description:
      "Small appliances, circuit boards, power supplies, cables, and certified battery recovery.",
    acceptedItems: ["Laptops & Monitors", "Cables & Chargers", "Li-Ion Batteries"],
    recyclingRate: 88,
  },
  {
    id: "cat-metals",
    name: "Mixed Metals",
    code: "METL",
    ratePerKg: 0.48,
    unit: "kg",
    active: true,
    recyclable: true,
    description:
      "Aluminum cans, tin food containers, copper wiring, and clean household scrap metal.",
    acceptedItems: ["Aluminum Cans", "Tin Containers", "Scrap Copper & Steel"],
    recyclingRate: 95,
  },
  {
    id: "cat-organics",
    name: "Compostable Organics",
    code: "ORGN",
    ratePerKg: 0.28,
    unit: "kg",
    active: true,
    recyclable: true,
    description:
      "Kitchen food scraps, coffee grounds, and yard trimmings processed into municipal compost.",
    acceptedItems: ["Food Scraps", "Coffee Grounds", "Yard Trimmings"],
    recyclingRate: 84,
  },
  {
    id: "cat-glass",
    name: "Sorted Glass",
    code: "GLSS",
    ratePerKg: 0.3,
    unit: "kg",
    active: false,
    recyclable: true,
    description:
      "Clear, amber, and green beverage bottles and food jars separated for cullet remelting.",
    acceptedItems: ["Beverage Bottles", "Food Jars", "Clear Container Glass"],
    recyclingRate: 90,
  },
];

export const SERVICE_AREAS = [
  {
    id: "area-oakridge",
    name: "Oakridge Residential",
    code: "OAK-01",
    active: true,
    operatorsCount: 8,
    activeRequests: 14,
    scheduleDays: "Mon, Wed, Fri",
  },
  {
    id: "area-downtown",
    name: "Downtown Core",
    code: "DTN-02",
    active: true,
    operatorsCount: 10,
    activeRequests: 21,
    scheduleDays: "Daily (Mon–Sat)",
  },
  {
    id: "area-northside",
    name: "Northside Industrial",
    code: "NTH-03",
    active: true,
    operatorsCount: 6,
    activeRequests: 7,
    scheduleDays: "Tue, Thu, Sat",
  },
  {
    id: "area-riverside",
    name: "Riverside Commons",
    code: "RIV-04",
    active: true,
    operatorsCount: 4,
    activeRequests: 5,
    scheduleDays: "Mon, Thu",
  },
];

export const SAMPLE_REQUESTS = [
  {
    id: "REQ-2026-0419",
    customerName: "Nadia Rahman",
    customerEmail: "nadia@greenbistro.org",
    address: "420 Oakridge Ave, Loading Dock B",
    serviceArea: "Oakridge Residential",
    preferredDate: "2026-12-21",
    timeSlot: "08:00 – 12:00",
    status: "AWAITING_PAYMENT",
    paymentStatus: "UNPAID",
    operatorName: "Tariq Hasan",
    operatorPhone: "+1 555-812-0934",
    estimatedFee: 8.99,
    finalFee: 9.74,
    notes:
      "Picked up from Oakridge Loading Dock B. Polymers cleanly rinsed; cardboard dry and bundled.",
    items: [
      {
        category: "Recyclable Polymers",
        rate: 0.35,
        estimatedKg: 15.0,
        actualKg: 16.5,
      },
      {
        category: "Cardboard & Pulp",
        rate: 0.22,
        estimatedKg: 17.0,
        actualKg: 18.0,
      },
    ],
  },
  {
    id: "REQ-2026-0412",
    customerName: "Nadia Rahman",
    customerEmail: "nadia@greenbistro.org",
    address: "420 Oakridge Ave, Loading Dock B",
    serviceArea: "Oakridge Residential",
    preferredDate: "2026-12-16",
    timeSlot: "13:00 – 17:00",
    status: "COMPLETED",
    paymentStatus: "PAID",
    operatorName: "Tariq Hasan",
    operatorPhone: "+1 555-812-0934",
    estimatedFee: 11.2,
    finalFee: 11.9,
    notes: "Weighed and logged at Northside Sorting Facility. 100% recycled.",
    items: [
      {
        category: "E-Waste & Batteries",
        rate: 1.4,
        estimatedKg: 8.0,
        actualKg: 8.5,
      },
    ],
  },
  {
    id: "REQ-2026-0424",
    customerName: "Farhan Chowdhury",
    customerEmail: "farhan@atelier.io",
    address: "88 Civic Plaza, Unit 4A",
    serviceArea: "Downtown Core",
    preferredDate: "2026-12-22",
    timeSlot: "08:00 – 12:00",
    status: "SCHEDULED",
    paymentStatus: "UNPAID",
    operatorName: "Kamrul Islam",
    operatorPhone: "+1 555-812-0988",
    estimatedFee: 9.6,
    finalFee: null,
    notes: "Call building reception on arrival for freight elevator access.",
    items: [
      {
        category: "Mixed Metals",
        rate: 0.48,
        estimatedKg: 20.0,
        actualKg: null,
      },
    ],
  },
  {
    id: "REQ-2026-0428",
    customerName: "Mehedi Hasan",
    customerEmail: "mehedi@urbanmarket.co",
    address: "19 Industrial Park Rd",
    serviceArea: "Northside Industrial",
    preferredDate: "2026-12-23",
    timeSlot: "13:00 – 17:00",
    status: "REQUESTED",
    paymentStatus: "UNPAID",
    operatorName: null,
    operatorPhone: null,
    estimatedFee: 14.0,
    finalFee: null,
    notes: "Organic produce crates ready behind rear gate.",
    items: [
      {
        category: "Compostable Organics",
        rate: 0.28,
        estimatedKg: 50.0,
        actualKg: null,
      },
    ],
  },
];

export const SAMPLE_OPERATORS = [
  {
    id: "op-1",
    name: "Tariq Hasan",
    email: "tariq.op@cycleledger.io",
    phone: "+1 555-812-0934",
    area: "Oakridge Residential",
    active: true,
    completedPickups: 342,
    vehicle: "CL-TRK-04",
  },
  {
    id: "op-2",
    name: "Kamrul Islam",
    email: "kamrul.op@cycleledger.io",
    phone: "+1 555-812-0988",
    area: "Downtown Core",
    active: true,
    completedPickups: 418,
    vehicle: "CL-TRK-09",
  },
  {
    id: "op-3",
    name: "Sajjad Hossain",
    email: "sajjad.op@cycleledger.io",
    phone: "+1 555-812-0412",
    area: "Northside Industrial",
    active: true,
    completedPickups: 279,
    vehicle: "CL-TRK-12",
  },
];

export const SAMPLE_PAYMENTS = [
  {
    id: "PAY-2026-881",
    requestId: "REQ-2026-0419",
    date: "2026-12-20",
    amount: 9.74,
    weightKg: 34.5,
    status: "UNPAID",
    method: "Stripe Checkout",
  },
  {
    id: "PAY-2026-842",
    requestId: "REQ-2026-0412",
    date: "2026-12-16",
    amount: 11.9,
    weightKg: 8.5,
    status: "PAID",
    method: "Visa •••• 4242",
  },
  {
    id: "PAY-2026-795",
    requestId: "REQ-2026-0398",
    date: "2026-12-04",
    amount: 14.3,
    weightKg: 42.0,
    status: "PAID",
    method: "Visa •••• 4242",
  },
];

export const STATUS_BADGE_STYLES = {
  REQUESTED:
    "bg-muted text-muted-foreground border border-border",
  APPROVED:
    "bg-accent text-accent-foreground border border-primary/30",
  REJECTED:
    "bg-destructive/15 text-destructive border border-destructive/30",
  SCHEDULED:
    "bg-accent text-primary border border-primary/30",
  COLLECTED:
    "bg-success-container text-on-success-container border border-success/30",
  AWAITING_PAYMENT:
    "bg-warning-container text-on-warning-container border border-warning/30",
  PAID:
    "bg-success-container text-on-success-container border border-success/30",
  COMPLETED:
    "bg-success-container text-on-success-container border border-success/30",
  CANCELLED:
    "bg-destructive/15 text-destructive border border-destructive/30",
  UNPAID:
    "bg-warning-container text-on-warning-container border border-warning/30",
  PENDING:
    "bg-warning-container text-on-warning-container border border-warning/30",
  FAILED:
    "bg-destructive/15 text-destructive border border-destructive/30",
};
