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

router.post("/chat", validate(chatSchema), async (req, res) => {
  const { message } = req.body;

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

  if (!process.env.GEMINI_API_KEY) {
    return res.json({
      success: true,
      source: "fallback",
      reply: `CycleLedger Assistant (offline mode): Active rates are:\n${categorySummary}\nActive service areas: ${areaSummary}. Set GEMINI_API_KEY in server/.env to enable live Gemini AI responses.`,
    });
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const modelName = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const model = genAI.getGenerativeModel({ model: modelName });

  const prompt = [
    "You are the CycleLedger AI Waste Assistant. Be concise, practical, and accurate.",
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
