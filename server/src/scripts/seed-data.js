import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { WasteCategory } from "../models/WasteCategory.js";
import { ServiceArea } from "../models/ServiceArea.js";

const INITIAL_CATEGORIES = [
  {
    name: "Recyclable Polymers",
    code: "POLY",
    ratePerKg: 0.35,
    description:
      "Sorted PET bottles, HDPE jugs, and clean rigid food containers prepared for pelletizing.",
    acceptedItems: ["PET #1 Bottles", "HDPE #2 Jugs", "Clean Rigid Containers"],
    recyclingRate: 92,
    isActive: true,
  },
  {
    name: "Cardboard & Pulp",
    code: "PULP",
    ratePerKg: 0.22,
    description:
      "Flattened corrugated shipping boxes, office paper, kraft bags, and dry paperboard.",
    acceptedItems: ["Corrugated Boxes", "Office Paper", "Kraft Packaging"],
    recyclingRate: 96,
    isActive: true,
  },
  {
    name: "E-Waste & Batteries",
    code: "EWST",
    ratePerKg: 1.4,
    description:
      "Small appliances, circuit boards, power supplies, cables, and certified battery recovery.",
    acceptedItems: ["Laptops & Monitors", "Cables & Chargers", "Li-Ion Batteries"],
    recyclingRate: 88,
    isActive: true,
  },
  {
    name: "Mixed Metals",
    code: "METL",
    ratePerKg: 0.48,
    description:
      "Aluminum cans, tin food containers, copper wiring, and clean household scrap metal.",
    acceptedItems: ["Aluminum Cans", "Tin Containers", "Scrap Copper & Steel"],
    recyclingRate: 95,
    isActive: true,
  },
  {
    name: "Compostable Organics",
    code: "ORGN",
    ratePerKg: 0.28,
    description:
      "Kitchen food scraps, coffee grounds, and yard trimmings processed into municipal compost.",
    acceptedItems: ["Food Scraps", "Coffee Grounds", "Yard Trimmings"],
    recyclingRate: 84,
    isActive: true,
  },
];

const INITIAL_AREAS = [
  {
    name: "Oakridge Residential",
    code: "OAK-01",
    scheduleDays: "Mon, Wed, Fri",
    isActive: true,
  },
  {
    name: "Downtown Core",
    code: "DTN-02",
    scheduleDays: "Daily (Mon–Sat)",
    isActive: true,
  },
  {
    name: "Northside Industrial",
    code: "NTH-03",
    scheduleDays: "Tue, Thu, Sat",
    isActive: true,
  },
  {
    name: "Riverside Commons",
    code: "RIV-04",
    scheduleDays: "Mon, Thu",
    isActive: true,
  },
];

async function seedData() {
  await connectDB();

  for (const cat of INITIAL_CATEGORIES) {
    await WasteCategory.updateOne(
      { code: cat.code },
      { $setOnInsert: cat },
      { upsert: true }
    );
  }

  for (const area of INITIAL_AREAS) {
    await ServiceArea.updateOne(
      { code: area.code },
      { $setOnInsert: area },
      { upsert: true }
    );
  }

  console.log(
    `Seeded ${INITIAL_CATEGORIES.length} waste categories and ${INITIAL_AREAS.length} service areas.`
  );
  await mongoose.disconnect();
}

seedData().catch((err) => {
  console.error("Failed to seed initial data:", err.message);
  process.exit(1);
});
