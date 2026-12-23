import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { WasteCategory } from "../../models/WasteCategory.js";
import { ServiceArea } from "../../models/ServiceArea.js";
import { validate } from "../../middlewares/validate.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const ipHits = new Map();

function aiRateLimit(req, _res, next) {
  const ip =
    String(req.headers["x-forwarded-for"] || req.ip || "unknown")
      .split(",")[0]
      .trim();
  const now = Date.now();
  const entry = ipHits.get(ip);

  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return next();
  }

  if (entry.count >= RATE_MAX_REQUESTS) {
    return next(
      new ApiError(
        429,
        "Too many AI requests. Please wait a minute and try again."
      )
    );
  }

  entry.count += 1;
  return next();
}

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

router.post("/chat", aiRateLimit, validate(chatSchema), async (req, res) => {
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
  const candidateModels = [
    process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
  ];

  const prompt = [
    "You are the CycleLedger AI Waste Management & Recycling Assistant. Keep answers short, practical, and friendly (under 120 words unless listing steps).",
    "Rules: Never invent customer collection records, payment information, or platform statistics. Only explain waste categories, recycling processes (plastic, paper, glass, metal, e-waste, organics), waste reduction tips, and how to use CycleLedger.",
    "Active Waste Categories and Rates:",
    categorySummary,
    `Active Service Areas: ${areaSummary}`,
    "Workflow: REQUESTED -> APPROVED -> SCHEDULED -> COLLECTED -> AWAITING_PAYMENT -> PAID -> COMPLETED.",
    `User question: ${message}`,
  ].join("\n\n");

  for (const modelName of [...new Set(candidateModels)]) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          maxOutputTokens: 320,
          temperature: 0.4,
        },
      });
      const result = await model.generateContent(prompt);
      const reply = result.response.text();

      return res.json({
        success: true,
        source: "gemini",
        model: modelName,
        reply,
      });
    } catch {
      // Try next candidate model
    }
  }

  return res.json({
    success: true,
    source: "fallback",
    reply: `I'm temporarily unable to reach the AI service, but here are our active waste categories and rates:\n${categorySummary}\nActive service areas: ${areaSummary}.`,
  });
});

export default router;
