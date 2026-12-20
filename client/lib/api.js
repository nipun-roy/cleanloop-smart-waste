"use client";

import { authClient } from "./auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

let cachedToken = null;
let cachedAt = 0;
let inFlightTokenPromise = null;
const TOKEN_TTL_MS = 10 * 60 * 1000;

const responseCache = new Map();
const inFlightRequests = new Map();
const DEFAULT_GET_CACHE_TTL_MS = 20 * 1000;

export function clearCachedToken() {
  cachedToken = null;
  cachedAt = 0;
  inFlightTokenPromise = null;
  responseCache.clear();
  inFlightRequests.clear();
}

export function clearApiCache() {
  responseCache.clear();
}

export async function getAuthToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && Date.now() - cachedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  if (!forceRefresh && inFlightTokenPromise) {
    return inFlightTokenPromise;
  }

  inFlightTokenPromise = authClient
    .token()
    .then(({ data, error }) => {
      if (error || !data?.token) {
        cachedToken = null;
        cachedAt = 0;
        return null;
      }
      cachedToken = data.token;
      cachedAt = Date.now();
      return cachedToken;
    })
    .finally(() => {
      inFlightTokenPromise = null;
    });

  return inFlightTokenPromise;
}

export async function apiFetch(path, options = {}) {
  const {
    auth = true,
    headers = {},
    body,
    method = "GET",
    cacheTtlMs = DEFAULT_GET_CACHE_TTL_MS,
    ...rest
  } = options;

  const upperMethod = String(method).toUpperCase();
  const url = path.startsWith("http")
    ? path
    : `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  const cacheKey = `${auth ? "auth" : "pub"}:${url}`;

  if (upperMethod === "GET" && cacheTtlMs > 0) {
    const cached = responseCache.get(cacheKey);
    if (cached && Date.now() - cached.at < cacheTtlMs) {
      return cached.data;
    }
    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey);
    }
  } else if (upperMethod !== "GET") {
    // Any mutation invalidates cached GET responses so fresh state is always shown
    responseCache.clear();
  }

  const execute = async () => {
    const reqHeaders = new Headers(headers);

    if (body && !(body instanceof FormData) && !reqHeaders.has("Content-Type")) {
      reqHeaders.set("Content-Type", "application/json");
    }

    if (auth) {
      const token = await getAuthToken();
      if (token) {
        reqHeaders.set("Authorization", `Bearer ${token}`);
      }
    }

    const serializedBody =
      body && !(body instanceof FormData) && typeof body !== "string"
        ? JSON.stringify(body)
        : body;

    let res = await fetch(url, {
      ...rest,
      method: upperMethod,
      headers: reqHeaders,
      body: serializedBody,
    });

    if (auth && res.status === 401) {
      const freshToken = await getAuthToken(true);
      if (freshToken) {
        reqHeaders.set("Authorization", `Bearer ${freshToken}`);
        res = await fetch(url, {
          ...rest,
          method: upperMethod,
          headers: reqHeaders,
          body: serializedBody,
        });
      }
    }

    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await res.json()
      : await res.text();

    if (!res.ok) {
      const message =
        (typeof data === "object" && data?.message) ||
        `Request failed (${res.status})`;
      const err = new Error(message);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    if (upperMethod === "GET" && cacheTtlMs > 0) {
      responseCache.set(cacheKey, { data, at: Date.now() });
    }

    return data;
  };

  if (upperMethod === "GET" && cacheTtlMs > 0) {
    const promise = execute().finally(() => {
      inFlightRequests.delete(cacheKey);
    });
    inFlightRequests.set(cacheKey, promise);
    return promise;
  }

  return execute();
}
