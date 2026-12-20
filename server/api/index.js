import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";

export default async function handler(req, res) {
  if (req.url !== "/api/health") {
    await connectDB();
  }
  return app(req, res);
}
