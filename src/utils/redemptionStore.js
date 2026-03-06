// src/utils/redemptionStore.js
// Single-file store that exports EVERYTHING your UI might import.

const CODES_KEY = "chap_redemption_codes_v1";
const USER_CREDITS_KEY = "chap_user_credits_v1";

// ⚠️ Demo secret (move to backend for production)
const SECRET_KEY = "cc26_super_secret__rotate_me";

// ---------- helpers ----------
const clampInt = (n, min, max) => {
  const x = Number(n);
  if (!Number.isFinite(x)) return min;
  return Math.min(max, Math.max(min, Math.trunc(x)));
};

const dayKeyUTC = (d = new Date()) => {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${y}${m}${dd}`;
};

function safeJsonParse(raw, fallback) {
  try {
    const v = raw ? JSON.parse(raw) : fallback;
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function saveCodes(list) {
  localStorage.setItem(CODES_KEY, JSON.stringify(list || []));
  window.dispatchEvent(new Event("redemptionCodesChanged"));
}

function loadCodesInternal() {
  const arr = safeJsonParse(localStorage.getItem(CODES_KEY), []);
  return Array.isArray(arr) ? arr : [];
}

// ---------- Base32 (Crockford, no I/L/O/U) ----------
const B32_ALPH = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const B32_MAP = (() => {
  const map = new Map();
  for (let i = 0; i < B32_ALPH.length; i++) map.set(B32_ALPH[i], i);
  return map;
})();

function b32EncodeBytes(bytes) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += B32_ALPH[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32_ALPH[(value << (5 - bits)) & 31];
  return out;
}

function b32DecodeToBytes(str) {
  const s = String(str || "")
    .toUpperCase()
    .replace(/[-\s]/g, "")
    .replace(/[ILO]/g, "1"); // tolerate mistypes
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of s) {
    const v = B32_MAP.get(ch);
    if (v == null) throw new Error("Invalid Base32");
    value = (value << 5) | v;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

// ---------- random ----------
function randBytes(len = 6) {
  const a = new Uint8Array(len);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(a);
  } else {
    for (let i = 0; i < len; i++) a[i] = Math.floor(Math.random() * 256);
  }
  return a;
}

// ---------- hash/sign ----------
function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return h >>> 0;
}

function sig32(prefix, payloadB32) {
  return fnv1a32(`${SECRET_KEY}|${prefix}|${payloadB32}`);
}

function u32ToB32(u32) {
  const bytes = new Uint8Array([
    (u32 >>> 24) & 255,
    (u32 >>> 16) & 255,
    (u32 >>> 8) & 255,
    u32 & 255,
  ]);
  return b32EncodeBytes(bytes).slice(0, 7);
}

// ---------- payload ----------
function packPayload({ credits, expDay, nonceBytes }) {
  const c = clampInt(credits, 1, 255);

  const base = Date.UTC(2020, 0, 1);
  const exp = typeof expDay === "string" ? expDay : dayKeyUTC(new Date(expDay));
  const y = Number(exp.slice(0, 4));
  const m = Number(exp.slice(4, 6)) - 1;
  const d = Number(exp.slice(6, 8));
  const expMs = Date.UTC(y, m, d);
  const days = clampInt(Math.floor((expMs - base) / 86400000), 0, 65535);

  const nb = nonceBytes instanceof Uint8Array ? nonceBytes : randBytes(6);

  const out = new Uint8Array(9);
  out[0] = c;
  out[1] = (days >>> 8) & 255;
  out[2] = days & 255;
  out.set(nb.slice(0, 6), 3);
  return out;
}

function unpackPayload(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new Error("Invalid payload bytes");
  if (bytes.length < 9) throw new Error("Invalid Payload");
  const credits = bytes[0];
  const days = (bytes[1] << 8) | bytes[2];

  const base = Date.UTC(2020, 0, 1);
  const expMs = base + days * 86400000;
  const expDay = dayKeyUTC(new Date(expMs));
  return { credits, expDay };
}

// ---------- EXPORTS (UI imports) ----------
export function loadCodes() {
  return loadCodesInternal();
}
export function loadAllCodes() {
  return loadCodesInternal();
}

export function maskCode(code, keepStart = 6, keepEnd = 4) {
  const s = String(code || "");
  if (s.length <= keepStart + keepEnd + 3) return s;
  return `${s.slice(0, keepStart)}…${s.slice(-keepEnd)}`;
}

// ---- credits ----
export function getUserCredits(userId = "default") {
  const db = safeJsonParse(localStorage.getItem(USER_CREDITS_KEY), {});
  const v = db?.[userId];
  return Number.isFinite(Number(v)) ? Number(v) : 0;
}

export function setUserCredits(userId = "default", credits = 0) {
  const db = safeJsonParse(localStorage.getItem(USER_CREDITS_KEY), {});
  db[userId] = clampInt(credits, 0, 1000000);
  localStorage.setItem(USER_CREDITS_KEY, JSON.stringify(db));
  window.dispatchEvent(new Event("userCreditsChanged"));
}

export function addUserCredits(userId = "default", add = 1) {
  const next = getUserCredits(userId) + clampInt(add, 0, 1000000);
  setUserCredits(userId, next);
  return next;
}

// ✅ REQUIRED by Hero.jsx
export function spendUserCredit(userId = "default", amount = 1) {
  const current = getUserCredits(userId);
  const amt = clampInt(amount, 1, 1000000);
  const next = Math.max(0, current - amt);
  setUserCredits(userId, next);
  return next;
}

// ---- code generation ----
export function generateCode({
  prefix = "CHAP",
  credits = 10,
  expiresInDays = 30,
} = {}) {
  const cleanPrefix = String(prefix || "CHAP")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 8);

  const c = clampInt(credits, 1, 255);
  const exp = new Date(Date.now() + clampInt(expiresInDays, 1, 365) * 86400000);

  const payloadBytes = packPayload({
    credits: c,
    expDay: dayKeyUTC(exp),
    nonceBytes: randBytes(6),
  });

  const payloadB32 = b32EncodeBytes(payloadBytes);
  const sigB32 = u32ToB32(sig32(cleanPrefix, payloadB32));

  const p1 = payloadB32.slice(0, 7);
  const p2 = payloadB32.slice(7);
  return `${cleanPrefix}-${p1}${p2 ? `-${p2}` : ""}-${sigB32}`;
}

export function generateCodes({
  count = 10,
  prefix = "TH",
  credits = 10,
  expiresInDays = 30,
} = {}) {
  const n = clampInt(count, 1, 500);
  const out = [];
  for (let i = 0; i < n; i++)
    out.push(generateCode({ prefix, credits, expiresInDays }));
  return out;
}

export function validateCode(code) {
  try {
    const raw = String(code || "")
      .trim()
      .toUpperCase();
    const parts = raw.split("-").filter(Boolean);
    if (parts.length < 3) return { ok: false, reason: "Invalid format" };

    const prefix = parts[0];
    const sigB32 = parts[parts.length - 1];
    const payloadB32 = parts.slice(1, -1).join("").replace(/-/g, "");

    const expectedSig = u32ToB32(sig32(prefix, payloadB32));
    if (expectedSig !== sigB32)
      return { ok: false, reason: "Invalid signature" };

    const payloadBytes = b32DecodeToBytes(payloadB32);
    const { credits, expDay } = unpackPayload(payloadBytes);

    const today = dayKeyUTC(new Date());
    if (expDay < today) return { ok: false, reason: "Expired" };

    return { ok: true, credits, expDay, prefix };
  } catch {
    return { ok: false, reason: "Invalid Payload" };
  }
}

export function addGeneratedCodesToStore(codes = []) {
  const list = loadCodesInternal();
  const now = new Date().toISOString();

  for (const code of codes) {
    const c = String(code || "")
      .trim()
      .toUpperCase();
    if (!c) continue;
    if (list.some((x) => x.code === c)) continue;

    const v = validateCode(c);
    list.push({
      code: c,
      prefix: v.ok ? v.prefix : null,
      credits: v.ok ? v.credits : null,
      expDay: v.ok ? v.expDay : null,
      createdAt: now,
      redeemedAt: null,
      redeemedBy: null,
    });
  }

  saveCodes(list);
  return list;
}

export function redeemCode({ code, userId = "default" } = {}) {
  const v = validateCode(code);
  if (!v.ok) return v;

  const db = loadCodesInternal();
  const c = String(code || "")
    .trim()
    .toUpperCase();
  const found = db.find((x) => x.code === c);

  if (!found) return { ok: false, reason: "Unknown code" };
  if (found.redeemedAt) return { ok: false, reason: "Already redeemed" };

  found.redeemedAt = new Date().toISOString();
  found.redeemedBy = userId;
  saveCodes(db);

  const newCredits = addUserCredits(userId, v.credits);

  return { ok: true, added: v.credits, newCredits };
}

// ✅ Admin deletes
export function deleteCodeRecord(code) {
  const c = String(code || "")
    .trim()
    .toUpperCase();
  const list = loadCodesInternal().filter((x) => x.code !== c);
  saveCodes(list);
  return list;
}

export function deleteCode(code) {
  return deleteCodeRecord(code);
}

export function deleteAllCodes() {
  saveCodes([]);
  return [];
}

export function deleteAll() {
  return deleteAllCodes();
}

export function codesSummary() {
  const list = loadCodesInternal();
  const total = list.length;
  const redeemed = list.filter((c) => !!c.redeemedAt).length;
  return { total, active: total - redeemed, redeemed };
}
