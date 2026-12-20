import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { hashPassword } from "../utils/password.js";

async function seedAdmin() {
  const name = process.env.ADMIN_NAME || "Super Admin";
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!password || password.length < 6) {
    throw new Error("ADMIN_PASSWORD must be set in .env (min 6 characters)");
  }

  await connectDB();
  const db = mongoose.connection.db;
  const usersCol = db.collection("user");
  const accountsCol = db.collection("account");

  const now = new Date();
  let existingUser = await usersCol.findOne({ email });

  if (existingUser) {
    await usersCol.updateOne(
      { _id: existingUser._id },
      { $set: { role: "ADMIN", isActive: true, emailVerified: true, updatedAt: now } },
    );

    const existingAccount = await accountsCol.findOne({
      userId: existingUser._id,
      providerId: "credential",
    });

    if (!existingAccount) {
      await accountsCol.insertOne({
        accountId: String(existingUser._id),
        providerId: "credential",
        userId: existingUser._id,
        password: hashPassword(password),
        createdAt: now,
        updatedAt: now,
      });
    }

    console.log(`Admin user already exists (${email}) — ensured ADMIN role & credential account.`);
  } else {
    const userId = new mongoose.Types.ObjectId();
    await usersCol.insertOne({
      _id: userId,
      name,
      email,
      emailVerified: true,
      image: "",
      role: "ADMIN",
      phone: "+8801700000000",
      address: "Head Office",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    await accountsCol.insertOne({
      accountId: String(userId),
      providerId: "credential",
      userId,
      password: hashPassword(password),
      createdAt: now,
      updatedAt: now,
    });

    console.log(`Admin user created successfully: ${email} (role: ADMIN)`);
  }

  await mongoose.disconnect();
}

seedAdmin().catch((err) => {
  console.error("Failed to seed admin:", err.message);
  process.exit(1);
});
