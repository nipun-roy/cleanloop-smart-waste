import crypto from "node:crypto";

// Matches Better Auth's exact scrypt parameters (N=16384, r=16, p=1, dkLen=64)
const SCRYPT_CONFIG = {
  N: 16384,
  r: 16,
  p: 1,
  dkLen: 64,
  maxmem: 128 * 16384 * 16 * 2,
};

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto
    .scryptSync(password.normalize("NFKC"), salt, SCRYPT_CONFIG.dkLen, {
      N: SCRYPT_CONFIG.N,
      r: SCRYPT_CONFIG.r,
      p: SCRYPT_CONFIG.p,
      maxmem: SCRYPT_CONFIG.maxmem,
    })
    .toString("hex");
  return `${salt}:${key}`;
}
