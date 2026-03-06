// src/pages/Hero.jsx
import React, { useMemo, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import img from "../assets/img/aichecker4.png";

import UploadsTable from "../components/UploadsTable";
import { addUpload, loadUploads, updateUpload } from "../utils/uploadsStore";

import { supabase } from "../lib/supabaseClient";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const pop = {
  initial: { opacity: 0, scale: 0.98, y: 10 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.22 } },
  exit: { opacity: 0, scale: 0.98, y: 10, transition: { duration: 0.16 } },
};

const ACCEPT = ".pdf,.doc,.docx,.ppt,.pptx";
const MAX_MB = 100;
const INITIAL_CHECKS = 10;

// ✅ user-side delete (hide only)
const USER_HIDE_KEY = "userHiddenUploadIds_v1";

function loadHiddenIds() {
  try {
    const raw = localStorage.getItem(USER_HIDE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}
function saveHiddenIds(ids) {
  try {
    localStorage.setItem(USER_HIDE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event("userHiddenUploadsChanged"));
  } catch {
    // ignore
  }
}
function hideForUser(id) {
  const ids = new Set(loadHiddenIds());
  ids.add(id);
  saveHiddenIds([...ids]);
}
function hideAllForUser(list) {
  const ids = new Set(loadHiddenIds());
  (list || []).forEach((u) => ids.add(u.id));
  saveHiddenIds([...ids]);
}

const prettySize = (bytes) => {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb >= 10 ? 0 : 1)} MB`;
};

const truncateName = (name, max = 35) => {
  if (!name) return "";
  const clean = name.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const ext = clean.includes(".") ? "." + clean.split(".").pop() : "";
  const base = ext ? clean.slice(0, -ext.length) : clean;
  const keep = Math.max(8, max - ext.length - 1);
  return `${base.slice(0, keep)}…${ext}`;
};

const validateFile = (f) => {
  if (!f) return "Please choose a document.";
  const name = f.name.toLowerCase();
  const ok =
    name.endsWith(".pdf") ||
    name.endsWith(".doc") ||
    name.endsWith(".docx") ||
    name.endsWith(".ppt") ||
    name.endsWith(".pptx");
  if (!ok) return `Unsupported file. Allowed: ${ACCEPT.replaceAll(",", ", ")}`;
  const mb = f.size / (1024 * 1024);
  if (mb > MAX_MB) return `File too large. Max ${MAX_MB}MB.`;
  return "";
};

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `u_${Math.random().toString(16).slice(2)}_${Date.now()}`;

// ✅ Fallback report download if URLs not available yet
const downloadFallbackReport = (uploadRow, which = "Similarity") => {
  const content = `ToolsHub ${which} Report
========================
File: ${uploadRow.filename}
Uploaded: ${new Date(uploadRow.createdAt).toLocaleString()}

Similarity: ${uploadRow.plagiarismPct ?? "-"}%
AI Likelihood: ${uploadRow.aiPct ?? "-"}

(Replace with real PDF URL when backend is ready.)`;

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `${which.toLowerCase()}_report_${uploadRow.filename.replace(
    /\s+/g,
    "_",
  )}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

function deriveDisplayProgress(row, fallbackProgress = 0) {
  const status = row?.status;
  const raw = Number(row?.progress ?? fallbackProgress ?? 0);
  const safe = Number.isFinite(raw) ? raw : 0;

  if (status === "completed") return 100;
  if (status === "processing") return Math.max(35, Math.min(95, safe || 60));
  if (status === "queued") return Math.max(25, Math.min(60, safe || 25));
  if (status === "uploading") return Math.max(10, Math.min(40, safe || 15));
  if (status === "error") return Math.max(0, Math.min(100, safe));
  return Math.max(0, Math.min(100, safe));
}

function statusLabel(status) {
  if (status === "uploading") return "Uploading…";
  if (status === "queued") return "Queued";
  if (status === "processing") return "Processing";
  if (status === "completed") return "Completed";
  if (status === "error") return "Error";
  return "Idle";
}

/** ✅ DB helpers **/
async function fetchMyCredits() {
  // Option 1: RPC my_credits() -> integer
  const { data, error } = await supabase.rpc("my_credits");
  if (error) throw error;
  return Number(data ?? 0);
}

async function spendCredits(amount = 1) {
  // RPC spend_credits(amount integer) -> { ok, new_credits, message }
  const { data, error } = await supabase.rpc("spend_credits", {
    amount: Number(amount),
  });
  if (error) throw error;
  return data;
}

export default function Hero() {
  const fileInputRef = useRef(null);

  const [uploads, setUploads] = useState(() => loadUploads());
  const [hiddenIds, setHiddenIds] = useState(() => loadHiddenIds());

  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);

  // ✅ credits from DB
  const [checksLeft, setChecksLeft] = useState(0);

  const [currentUploadId, setCurrentUploadId] = useState(null);
  const lastAutoResetIdRef = useRef(null);

  const refresh = () => setUploads(loadUploads());
  const refreshHidden = () => setHiddenIds(loadHiddenIds());

  // local uploads refresh (same as before)
  useEffect(() => {
    const t = setInterval(() => refresh(), 800);
    return () => clearInterval(t);
  }, []);

  // user hidden list refresh
  useEffect(() => {
    const onStorage = () => {
      refresh();
      refreshHidden();
    };
    window.addEventListener("storage", onStorage);

    const onUserHide = () => refreshHidden();
    window.addEventListener("userHiddenUploadsChanged", onUserHide);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("userHiddenUploadsChanged", onUserHide);
    };
  }, []);

  // ✅ Load credits from DB on mount + when auth changes
  useEffect(() => {
    let alive = true;

    const load = async () => {
      try {
        const { data: sess } = await supabase.auth.getSession();
        if (!sess?.session?.user) {
          if (alive) setChecksLeft(0);
          return;
        }
        const c = await fetchMyCredits();
        if (alive) setChecksLeft(c);
      } catch {
        if (alive) setChecksLeft(0);
      }
    };

    load();

    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => {
      alive = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  const visibleUploads = useMemo(() => {
    const hidden = new Set(hiddenIds || []);
    const rows = Array.isArray(uploads) ? uploads : [];
    return rows
      .filter((u) => u && !hidden.has(u.id))
      .slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [uploads, hiddenIds]);

  const activeUpload = useMemo(() => {
    if (!currentUploadId) return null;
    return (uploads || []).find((u) => u?.id === currentUploadId) || null;
  }, [uploads, currentUploadId]);

  const latest = useMemo(
    () => (visibleUploads.length ? visibleUploads[0] : null),
    [visibleUploads],
  );

  const liveRow = activeUpload || latest;
  const liveStatus = liveRow?.status || status;
  const liveProgress = deriveDisplayProgress(liveRow, progress);

  useEffect(() => {
    if (!activeUpload) return;

    if (
      activeUpload.status !== "completed" &&
      activeUpload.status !== "error"
    ) {
      setStatus(activeUpload.status || "queued");
      return;
    }

    if (activeUpload.status === "completed") {
      if (lastAutoResetIdRef.current === activeUpload.id) return;
      lastAutoResetIdRef.current = activeUpload.id;

      setFile(null);
      setError("");
      setStatus("idle");
      setProgress(0);
      setCurrentUploadId(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (activeUpload.status === "error") {
      setCurrentUploadId(null);
      setStatus("idle");
      setProgress(0);
    }
  }, [activeUpload]);

  const pickFile = (f) => {
    const msg = validateFile(f);
    setError(msg);
    setProgress(0);

    if (msg) {
      setFile(null);
      setStatus("error");
      return;
    }
    setFile(f);
    setStatus("selected");
  };

  const onPickFile = (e) => pickFile(e.target.files?.[0] || null);

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    pickFile(e.dataTransfer.files?.[0] || null);
  };

  const reset = () => {
    setFile(null);
    setError("");
    setStatus("idle");
    setProgress(0);
    setCurrentUploadId(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const submitToQueue = async () => {
    if (!file) return;

    // must be logged in
    const { data: sess } = await supabase.auth.getSession();
    if (!sess?.session?.user) {
      setError("Please log in to submit documents.");
      setStatus("error");
      return;
    }

    // spend 1 credit in DB (atomic)
    try {
      const spendRes = await spendCredits(1);

      if (!spendRes?.ok) {
        setError(spendRes?.message || "Not enough credits.");
        setStatus("error");
        setChecksLeft(spendRes?.new_credits ?? 0);
        return;
      }

      setChecksLeft(spendRes.new_credits ?? 0);
    } catch (e) {
      setError(e?.message || "Failed to spend credit.");
      setStatus("error");
      return;
    }

    const id = uid();
    const createdAt = new Date().toISOString();

    addUpload({
      id,
      filename: file.name,
      sizeBytes: file.size,
      createdAt,
      status: "uploading",
      progress: 10,
      claimedAt: null,
      completedAt: null,
      plagiarismPct: null,
      aiPct: null,
      similarityReportUrl: null,
      aiReportUrl: null,
      errorMessage: null,
    });

    setCurrentUploadId(id);
    refresh();

    setError("");
    setStatus("uploading");
    setProgress(15);

    setTimeout(() => {
      updateUpload(id, { status: "queued", progress: 25 });
      refresh();
      setStatus("queued");
      setProgress(25);
    }, 800);
  };

  const cap = Math.max(INITIAL_CHECKS, checksLeft || 0);
  const checksPct = Math.round(((checksLeft || 0) / cap) * 100);

  const onUserDelete = (id) => {
    const ok = window.confirm("Remove this upload from your history?");
    if (!ok) return;
    hideForUser(id);
  };

  const onUserDeleteAll = () => {
    const ok = window.confirm("Clear your upload history (your view only)?");
    if (!ok) return;
    hideAllForUser(visibleUploads);
  };

  const openOrDownload = (row, which) => {
    if (!row) return;

    if (which === "Similarity") {
      if (row.similarityReportUrl) {
        window.open(row.similarityReportUrl, "_blank", "noopener,noreferrer");
        return;
      }
      downloadFallbackReport(row, "Similarity");
      return;
    }

    if (which === "AI") {
      if (row.aiReportUrl) {
        window.open(row.aiReportUrl, "_blank", "noopener,noreferrer");
        return;
      }
      downloadFallbackReport(row, "AI");
    }
  };

  const submitLabel =
    liveStatus === "uploading"
      ? "Uploading…"
      : liveStatus === "queued"
        ? "Queued"
        : liveStatus === "processing"
          ? "Processing…"
          : "Submit";

  const submitDisabled =
    !file || ["uploading", "queued", "processing"].includes(liveStatus);

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-orange-50 via-amber-50 to-white dark:from-[#0b0b0f] dark:via-[#0b0b0f] dark:to-black text-black dark:text-white">
      {/* Background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-28 -left-28 h-[34rem] w-[34rem] rounded-full blur-3xl opacity-40 dark:opacity-25"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,165,0,0.35), transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-32 -right-28 h-[32rem] w-[32rem] rounded-full blur-3xl opacity-30 dark:opacity-20"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,99,71,0.35), transparent 70%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-12 py-12 sm:py-16">
        {/* Header */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 border border-orange-200/80 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur text-orange-600 dark:text-orange-300 font-semibold text-sm">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            AI + Similarity Report Processing
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight tracking-tight">
            Upload once —{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500">
              get results
            </span>
            .
          </h1>

          <p className="mt-4 text-gray-700 dark:text-gray-300">
            Your document enters the queue. Once completed, download reports
            instantly.
          </p>
        </motion.div>

        {/* Main */}
        <div className="mt-10 grid lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* LEFT */}
          <motion.div variants={fadeUp} initial="initial" animate="animate">
            <div className="rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur shadow-xl shadow-orange-500/10 overflow-hidden">
              {/* Credits */}
              <div className="p-5 sm:p-6 border-b border-orange-200/60 dark:border-white/10">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Scan credits
                    </div>
                    <div className="mt-1 text-2xl font-extrabold">
                      {checksLeft}{" "}
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                        / {cap}
                      </span>
                    </div>
                  </div>

                  <div className="w-36 sm:w-40">
                    <div className="h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500 transition-all"
                        style={{ width: `${checksPct}%` }}
                      />
                    </div>
                    <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 text-right">
                      {checksPct}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload */}
              <div className="p-5 sm:p-6">
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={onDrop}
                  className="rounded-2xl border border-dashed border-orange-300/70 dark:border-white/15 bg-white/60 dark:bg-white/5 p-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">
                        {file
                          ? truncateName(file.name, 40)
                          : "Drop your document here"}
                      </div>
                      <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                        {file
                          ? `${prettySize(file.size)} • Ready`
                          : `Supported: ${ACCEPT.replaceAll(",", ", ")} • Max ${MAX_MB}MB`}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="cursor-pointer rounded-full px-4 py-2 text-sm font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white transition"
                      >
                        Choose file
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept={ACCEPT}
                        onChange={onPickFile}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm">
                      {error}
                    </div>
                  )}

                  <div className="mt-5 flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      onClick={submitToQueue}
                      disabled={submitDisabled}
                      className={`flex-1 rounded-2xl px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-500/25 transition
                        bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500
                        hover:from-orange-500 hover:via-amber-400 hover:to-orange-400
                        ${submitDisabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      {submitLabel}
                    </button>

                    <button
                      type="button"
                      onClick={reset}
                      className="rounded-2xl cursor-pointer px-6 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Status */}
                <div className="mt-6 rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/60 dark:bg-white/5 p-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-gray-900 dark:text-white">
                      Status
                    </span>

                    <div className="flex items-center gap-2">
                      <StatusPill status={liveStatus} />
                      <span className="text-gray-700 dark:text-gray-300 font-semibold">
                        {statusLabel(liveStatus)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                    <span>Live updates reflect when results are ready.</span>
                    <span className="font-semibold">{liveProgress}%</span>
                  </div>

                  <div className="mt-2 h-2 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500 transition-all"
                      style={{ width: `${liveProgress}%` }}
                    />
                  </div>

                  <AnimatePresence>
                    {liveRow?.status === "completed" && (
                      <motion.div
                        variants={pop}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="mt-4 rounded-2xl border border-green-200/70 dark:border-green-500/20 bg-green-50/70 dark:bg-green-500/10 p-4"
                      >
                        <div className="text-sm font-extrabold text-green-700 dark:text-green-200">
                          ✅ Results ready
                        </div>
                        <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                          Download your reports below.
                        </div>

                        <div className="mt-4 grid sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              openOrDownload(liveRow, "Similarity")
                            }
                            className="rounded-2xl cursor-pointer px-4 py-3 font-bold text-gray-900 dark:text-white border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition text-center"
                          >
                            Similarity report
                          </button>

                          <button
                            type="button"
                            onClick={() => openOrDownload(liveRow, "AI")}
                            className="rounded-2xl cursor-pointer px-4 py-3 font-extrabold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 transition shadow-lg shadow-orange-500/25 text-center"
                          >
                            AI report
                          </button>
                        </div>

                        <div className="mt-3 text-[11px] text-gray-600 dark:text-gray-400">
                          If report URLs aren’t available yet, a demo report
                          downloads.
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT */}
          <motion.div
            variants={fadeUp}
            initial="initial"
            animate="animate"
            className="relative"
          >
            <div className="rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur shadow-2xl shadow-orange-500/10 overflow-hidden">
              <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-orange-200/60 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-red-400/70" />
                  <span className="h-3 w-3 rounded-full bg-yellow-400/70" />
                  <span className="h-3 w-3 rounded-full bg-green-400/70" />
                </div>
                <div className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                  Preview
                </div>
                <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 truncate max-w-[160px] sm:max-w-[240px]">
                  {file ? truncateName(file.name, 35) : "No file"}
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <div className="grid sm:grid-cols-3 gap-3">
                  <MetricCard
                    label="Similarity"
                    value={
                      liveRow?.plagiarismPct == null
                        ? "—"
                        : `${liveRow.plagiarismPct}%`
                    }
                  />
                  <MetricCard
                    label="AI"
                    value={
                      liveRow?.aiPct == null
                        ? "—"
                        : liveRow.aiPct >= 1 && liveRow.aiPct <= 20
                          ? "*"
                          : `${liveRow.aiPct}%`
                    }
                  />
                  <MetricCard
                    label="Status"
                    value={statusLabel(liveStatus)}
                    small
                  />
                </div>

                <div className="mt-6 flex items-center gap-3">
                  <div className="relative h-16 w-16 rounded-2xl overflow-hidden border border-orange-200/70 dark:border-white/10">
                    <img
                      src={img}
                      alt="preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-extrabold">
                      Clean reports, SaaS-grade flow
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Upload → Queue → Completed
                    </div>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-orange-200/60 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
                  <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                    <span>Latest</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {liveRow?.filename
                        ? truncateName(liveRow.filename, 26)
                        : "—"}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                    <span>Progress</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {liveProgress}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-10">
          <UploadsTable
            uploads={visibleUploads}
            onRefresh={refresh}
            onDelete={(id) => onUserDelete(id)}
            onDeleteAll={() => onUserDeleteAll()}
          />
        </div>
      </div>
    </section>
  );
}

function MetricCard({ label, value, small }) {
  return (
    <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
      <div className="text-xs text-gray-600 dark:text-gray-400">{label}</div>
      <div className={`mt-1 font-extrabold ${small ? "text-sm" : "text-2xl"}`}>
        {value}
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const base =
    "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-extrabold border";

  if (status === "completed")
    return (
      <span
        className={`${base} border-green-200/70 bg-green-50/80 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-200`}
      >
        <span className="h-2 w-2 rounded-full bg-green-500" />
        COMPLETED
      </span>
    );

  if (status === "processing")
    return (
      <span
        className={`${base} border-orange-200/70 bg-orange-50/80 text-orange-700 dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-200`}
      >
        <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
        PROCESSING
      </span>
    );

  if (status === "queued")
    return (
      <span
        className={`${base} border-amber-200/70 bg-amber-50/80 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200`}
      >
        <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
        QUEUED
      </span>
    );

  if (status === "uploading")
    return (
      <span
        className={`${base} border-orange-200/70 bg-orange-50/80 text-orange-700 dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-200`}
      >
        <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
        UPLOADING
      </span>
    );

  if (status === "error")
    return (
      <span
        className={`${base} border-red-200/70 bg-red-50/80 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200`}
      >
        <span className="h-2 w-2 rounded-full bg-red-500" />
        ERROR
      </span>
    );

  return (
    <span
      className={`${base} border-gray-200 bg-white text-gray-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-200`}
    >
      <span className="h-2 w-2 rounded-full bg-gray-400" />
      IDLE
    </span>
  );
}
