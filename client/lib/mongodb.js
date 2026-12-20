import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI environment variable is not set");
}

const globalForMongo = globalThis;

function createClient() {
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 10000,
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 20000,
    retryWrites: true,
    retryReads: true,
  });

  client.on("topologyClosed", () => {
    if (globalForMongo._mongoClient === client) {
      globalForMongo._mongoClient = null;
      globalForMongo._mongoConnectPromise = null;
      globalForMongo._betterAuthInstance = null;
    }
  });

  return client;
}

export function isTopologyClosedError(err) {
  if (!err) return false;
  const text = `${err.name || ""} ${err.message || ""} ${err.cause?.name || ""} ${err.cause?.message || ""}`;
  return (
    text.includes("MongoTopologyClosedError") ||
    text.includes("Topology is closed") ||
    text.includes("Client must be connected")
  );
}

export function getMongoClient() {
  const existing = globalForMongo._mongoClient;
  const topologyClosed = existing?.topology?.s?.state === "closed";

  if (!existing || topologyClosed) {
    globalForMongo._mongoClient = createClient();
    globalForMongo._mongoConnectPromise = null;
    globalForMongo._betterAuthInstance = null;
  }

  return globalForMongo._mongoClient;
}

export async function resetMongoClient() {
  const prev = globalForMongo._mongoClient;
  globalForMongo._mongoClient = null;
  globalForMongo._mongoConnectPromise = null;
  globalForMongo._betterAuthInstance = null;
  if (prev) {
    try {
      await prev.close();
    } catch {
      // Ignore close errors on already-closed clients
    }
  }
  return getMongoClient();
}

export async function ensureMongoConnected() {
  const client = getMongoClient();

  if (!globalForMongo._mongoConnectPromise) {
    globalForMongo._mongoConnectPromise = client.connect().catch(async (err) => {
      globalForMongo._mongoConnectPromise = null;
      globalForMongo._mongoClient = null;
      globalForMongo._betterAuthInstance = null;
      throw err;
    });
  }

  try {
    await globalForMongo._mongoConnectPromise;
    return client;
  } catch (err) {
    if (isTopologyClosedError(err)) {
      const fresh = await resetMongoClient();
      globalForMongo._mongoConnectPromise = fresh.connect();
      await globalForMongo._mongoConnectPromise;
      return fresh;
    }
    throw err;
  }
}

export const mongoClient = getMongoClient();
export const mongoDb = mongoClient.db();
