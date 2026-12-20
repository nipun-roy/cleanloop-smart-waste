import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import {
  ensureMongoConnected,
  isTopologyClosedError,
  resetMongoClient,
} from "@/lib/mongodb";

async function handleWithReconnect(method, req) {
  try {
    await ensureMongoConnected();
    const handlers = toNextJsHandler(getAuth());
    return await handlers[method](req);
  } catch (err) {
    if (isTopologyClosedError(err)) {
      await resetMongoClient();
      await ensureMongoConnected();
      const handlers = toNextJsHandler(getAuth());
      return await handlers[method](req);
    }
    throw err;
  }
}

export async function GET(req) {
  return handleWithReconnect("GET", req);
}

export async function POST(req) {
  return handleWithReconnect("POST", req);
}
