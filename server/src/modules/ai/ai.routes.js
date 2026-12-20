import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { WasteCategory } from "../../models/WasteCategory.js";
import { ServiceArea } from "../../models/ServiceArea.js";
import { validate } from "../../middlewares/validate.js";

const router = Router();

const chatSchema = z.object({
  message: z.string().min(1).max(1000),
});

let cachedContext = null;
let cachedContextAt = 0;
const CONTEXT_TTL_MS = 5 * 60 * 1000;

async function getPlatformContext() {
  if (cachedContext && Date.now() - cachedContextAt < CONTEXT_TTL_MS) {
    return cachedContext;
  }

  const [categories, areas] = await Promise.all([
    WasteCategory.find({ isActive: true }).lean(),
    ServiceArea.find({ isActive: true }).lean(),
  ]);

  const categorySummary = categories.length
    ? categories
        .map((c) => `- ${c.name} (${c.code}): $${c.ratePerKg.toFixed(2)}/kg`)
        .join("\n")
    : "- Recyclable Polymers: $0.35/kg\n- Cardboard & Pulp: $0.22/kg\n- E-Waste & Batteries: $1.40/kg\n- Mixed Metals: $0.48/kg";

  const areaSummary = areas.length
    ? areas.map((a) => `${a.name} (${a.scheduleDays})`).join(", ")
    : "Oakridge Residential, Downtown Core, Northside Industrial, Riverside Commons";

  cachedContext = { categorySummary, areaSummary };
  cachedContextAt = Date.now();
  return cachedContext;
}

router.post("/chat", validate(chatSchema), async (req, res) => {
  const { message } = req.body;
  const { categorySummary, areaSummary } = await getPlatformContext();

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      success: true,
      source: "fallback",
      reply: `CycleLedger Assistant (offline mode): Active rates are:\n${categorySummary}\nActive service areas: ${areaSummary}.`,
    });
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const model = genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      maxOutputTokens: 320,
      temperature: 0.4,
    },
  });

  const prompt = [
    "You are the CycleLedger AI Waste Assistant. Keep answers short, practical, and friendly (under 100 words unless listing steps).",
    "Active Waste Categories and Rates:",
    categorySummary,
    `Active Service Areas: ${areaSummary}`,
    "Workflow: REQUESTED -> APPROVED -> SCHEDULED -> COLLECTED -> AWAITING_PAYMENT -> PAID -> COMPLETED.",
    `User question: ${message}`,
  ].join("\n\n");

  const result = await model.generateContent(prompt);
  const reply = result.response.text();

  res.json({
    success: true,
    source: "gemini",
    model: modelName,
    reply,
  });
});

export default router;
