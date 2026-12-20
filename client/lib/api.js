"use client";

import { authClient } from "./auth-client";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

let cachedToken = null;
let cachedAt = 0;
const TOKEN_TTL_MS = 10 * 60 * 1000; // Refresh JWT every 10 minutes

export function clearCachedToken() {
  cachedToken = null;
  cachedAt = 0;
}

export async function getAuthToken(forceRefresh = false) {
  if (!forceRefresh && cachedToken && Date.now() - cachedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    clearCachedToken();
    return null;
  }

  cachedToken = data.token;
  cachedAt = Date.now();
  return cachedToken;
}

export async function apiFetch(path, options = {}) {
  const { auth = true, headers = {}, body, ...rest } = options;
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

  const url = path.startsWith("http") ? path : `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  let res = await fetch(url, {
    ...rest,
    headers: reqHeaders,
    body: body && !(body instanceof FormData) && typeof body !== "string" ? JSON.stringify(body) : body,
  });

  // If token expired, refresh once and retry
  if (auth && res.status === 401) {
    const freshToken = await getAuthToken(true);
    if (freshToken) {
      reqHeaders.set("Authorization", `Bearer ${freshToken}`);
      res = await fetch(url, {
        ...rest,
        headers: reqHeaders,
        body: body && !(body instanceof FormData) && typeof body !== "string" ? JSON.stringify(body) : body,
      });
    }
  }

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : await res.text();

  if (!res.ok) {
    const message = (typeof data === "object" && data?.message) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}
