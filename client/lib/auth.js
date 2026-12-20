import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { getMongoClient } from "./mongodb";

const globalForAuth = globalThis;

function buildAuthInstance() {
  const client = getMongoClient();
  const db = client.db();

  const socialProviders = {};
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    socialProviders.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }

  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    secret: process.env.BETTER_AUTH_SECRET,
    database: mongodbAdapter(db, { client }),
    session: {
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    socialProviders,
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "CUSTOMER",
          input: false,
        },
        phone: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        address: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        isActive: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false,
        },
      },
    },
    plugins: [
      jwt({
        jwt: {
          expirationTime: "1h",
          definePayload: ({ user }) => ({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role || "CUSTOMER",
            isActive: user.isActive !== false,
          }),
        },
      }),
      nextCookies(),
    ],
    trustedOrigins: [process.env.BETTER_AUTH_URL || "http://localhost:3000"],
  });
}

export function getAuth() {
  const client = getMongoClient();
  if (!globalForAuth._betterAuthInstance || globalForAuth._betterAuthClient !== client) {
    globalForAuth._betterAuthInstance = buildAuthInstance();
    globalForAuth._betterAuthClient = client;
  }
  return globalForAuth._betterAuthInstance;
}

export const auth = getAuth();
