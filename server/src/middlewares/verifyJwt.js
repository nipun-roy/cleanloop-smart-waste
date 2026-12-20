import { createRemoteJWKSet, jwtVerify } from "jose";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { ApiError } from "./errorHandler.js";

let jwksCache = null;
const userCache = new Map();
const USER_CACHE_TTL_MS = 60 * 1000;

export function invalidateUserCache(userId) {
  if (userId) userCache.delete(String(userId));
}

function getJwks() {
  if (!jwksCache) {
    const jwksUrl =
      process.env.JWKS_URL ||
      `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/auth/jwks`;
    jwksCache = createRemoteJWKSet(new URL(jwksUrl));
  }
  return jwksCache;
}

export async function verifyJwt(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return next(new ApiError(401, "Missing or invalid Authorization header"));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new ApiError(401, "Authentication token is required"));
    }

    const issuer = process.env.BETTER_AUTH_URL || "http://localhost:3000";
    const { payload } = await jwtVerify(token, getJwks(), {
      issuer,
      audience: issuer,
    });

    const userId = payload.id || payload.sub;
    if (!userId) {
      return next(new ApiError(401, "Invalid token payload"));
    }

    const cacheKey = String(userId);
    const cached = userCache.get(cacheKey);
    let user = null;

    if (cached && Date.now() - cached.at < USER_CACHE_TTL_MS) {
      user = cached.user;
    } else {
      if (mongoose.Types.ObjectId.isValid(userId)) {
        user = await User.findById(userId).lean();
      }
      if (!user && payload.email) {
        user = await User.findOne({
          email: String(payload.email).toLowerCase(),
        }).lean();
      }
      if (user) {
        userCache.set(cacheKey, { user, at: Date.now() });
      }
    }

    if (!user) {
      return next(new ApiError(401, "User account not found"));
    }

    if (user.isActive === false) {
      return next(new ApiError(403, "Your account has been deactivated"));
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role || "CUSTOMER",
      phone: user.phone || "",
      address: user.address || "",
      image: user.image || "",
      defaultServiceAreaId: user.defaultServiceAreaId || "",
      isActive: user.isActive !== false,
    };

    next();
  } catch (err) {
    if (err?.code === "ERR_JWT_EXPIRED") {
      return next(new ApiError(401, "Authentication token has expired"));
    }
    return next(
      new ApiError(401, "Invalid or unverifiable authentication token")
    );
  }
}
