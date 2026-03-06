// src/utils/uploadsStore.jsx
const KEY = "toolshub_uploads_v1";

const safeParse = (v, fallback) => {
  try {
    return JSON.parse(v) ?? fallback;
  } catch {
    return fallback;
  }
};

// ✅ clamp percentages to 0..100 (prevents > 100%)
export const clampPct = (n) => {
  if (n == null || n === "") return null;
  const v = Number(n);
  if (!Number.isFinite(v)) return null;
  return Math.max(0, Math.min(100, v));
};

export const loadUploads = () => {
  if (typeof window === "undefined") return [];
  return safeParse(localStorage.getItem(KEY), []);
};

const saveUploads = (rows) => {
  localStorage.setItem(KEY, JSON.stringify(rows));
  // let other tabs/components react
  window.dispatchEvent(new Event("storage"));
};

export const addUpload = (row) => {
  const rows = loadUploads();
  saveUploads([row, ...rows]); // newest first storage
  return row;
};

export const updateUpload = (id, patch) => {
  // ✅ auto-sanitize score fields on ALL updates (admin edits included)
  const sanitized = { ...(patch || {}) };
  if ("plagiarismPct" in sanitized)
    sanitized.plagiarismPct = clampPct(sanitized.plagiarismPct);
  if ("aiPct" in sanitized) sanitized.aiPct = clampPct(sanitized.aiPct);

  const rows = loadUploads();
  const next = rows.map((r) => (r.id === id ? { ...r, ...sanitized } : r));
  saveUploads(next);
  return next.find((r) => r.id === id) || null;
};

export const deleteUpload = (id) => {
  const rows = loadUploads();
  saveUploads(rows.filter((r) => r.id !== id));
};

export const deleteAllUploads = () => {
  saveUploads([]);
};

export const setStatus = (id, status) => updateUpload(id, { status });

export const claimNext = (admin) => {
  const rows = loadUploads();

  // FIFO: oldest unclaimed doc (queued/uploading/processing) not completed
  const queue = rows
    .filter(
      (r) =>
        (r.status === "queued" ||
          r.status === "uploading" ||
          r.status === "processing") &&
        !r.claimedAt &&
        !r.completedAt,
    )
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  const nextDoc = queue[0];
  if (!nextDoc) return null;

  const claimedAt = new Date().toISOString();

  return updateUpload(nextDoc.id, {
    status: "processing",
    claimedAt,
    claimedBy: admin?.name || "Admin",
    claimedById: admin?.id || "admin",
  });
};

export const markCompleted = (id, payload, admin) => {
  const now = new Date().toISOString();
  return updateUpload(id, {
    status: "completed",
    progress: 100, // ✅ important

    plagiarismPct: clampPct(payload?.similarity),
    aiPct: clampPct(payload?.ai),
    similarityReportUrl: payload?.simUrl ?? null,
    aiReportUrl: payload?.aiUrl ?? null,

    completedAt: now,
    completedBy: admin?.name || "Admin",
    completedById: admin?.id || "admin",
  });
};

/* =============================
   Nairobi day helpers
============================= */

// returns "YYYY-MM-DD" in Africa/Nairobi
export const nairobiDayKey = (isoOrDate = new Date()) => {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);

  const y = parts.find((p) => p.type === "year")?.value;
  const m = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  return `${y}-${m}-${day}`;
};

export const isSameNairobiDay = (aISO, bISO = new Date().toISOString()) => {
  if (!aISO) return false;
  return nairobiDayKey(aISO) === nairobiDayKey(bISO);
};

export const msBetween = (a, b) => {
  if (!a || !b) return null;
  const A = new Date(a).getTime();
  const B = new Date(b).getTime();
  if (Number.isNaN(A) || Number.isNaN(B)) return null;
  return Math.max(0, B - A);
};

export const fmtDuration = (ms) => {
  if (ms == null) return "—";
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  const mm = m % 60;
  const ss = s % 60;
  if (h > 0) return `${h}h ${mm}m`;
  if (m > 0) return `${m}m ${ss}s`;
  return `${ss}s`;
};
