// src/pages/AdminSuper.jsx
import React, { useEffect, useMemo, useState } from "react";
import RedemptionStudio from "../components/RedemptionStudio";
import { motion, AnimatePresence } from "framer-motion";
import {
  loadUploads,
  deleteUpload,
  deleteAllUploads,
  claimNext,
  updateUpload,
  markCompleted,
  msBetween,
  fmtDuration,
  isSameNairobiDay,
  clampPct,
} from "../utils/uploadsStore";
import {
  Shield,
  UploadCloud,
  Clock,
  CheckCircle2,
  FileText,
  X,
  Pencil,
  Trash2,
  ArrowDownUp,
  User,
} from "lucide-react";
import ReportViewerModal from "../components/ReportViewerModal";

/* ===== Motion ===== */
const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, transition: { duration: 0.14 } },
};

const modalPop = {
  initial: { opacity: 0, y: 14, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.22 } },
  exit: { opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } },
};

/* ===== Helpers ===== */
const SUPER_ADMIN = { id: "super_admin", name: "Super Admin" };
const fmtMB = (bytes = 0) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

// AI display rule: 1–20% show "*"
const formatAiDisplay = (aiPct) => {
  if (aiPct == null) return "—";
  const n = clampPct(aiPct);
  if (n == null) return "—";
  if (n >= 1 && n <= 20) return "*";
  return `${n}%`;
};

/* ===== Shared UI (match AdminBasic) ===== */
function Card({ icon, title, value, sub }) {
  return (
    <div className="rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur shadow-xl shadow-orange-500/10 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">
            {title}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-white">
            {value}
          </div>
          {sub && (
            <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
              {sub}
            </div>
          )}
        </div>

        <div className="h-11 w-11 rounded-2xl grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 text-orange-600 dark:text-orange-300">
          {icon}
        </div>
      </div>
    </div>
  );
}

function QueueBlock({
  title,
  subtitle,
  rows,
  empty,
  badge,
  tone,
  right,
  headerRight,
}) {
  const badgeClass =
    tone === "orange"
      ? "bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-500/10 dark:text-orange-200 dark:border-orange-500/30"
      : "bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/10 dark:text-amber-200 dark:border-amber-500/30";

  return (
    <div className="rounded-3xl border-2 border-orange-400/80 dark:border-orange-500/30 bg-white dark:bg-[#14121b] shadow-2xl shadow-orange-500/20 overflow-hidden relative">
      <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-orange-600 via-amber-500 to-rose-500" />

      <div className="p-6 border-b border-orange-200/60 dark:border-white/10 flex items-start justify-between gap-4">
        <div className="pl-2">
          <div className="text-xl font-black">{title}</div>
          <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            {subtitle}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {headerRight}
          <span
            className={`shrink-0 px-3 py-1 rounded-full border text-xs font-extrabold ${badgeClass}`}
          >
            {badge}
          </span>
        </div>
      </div>

      <div className="p-6 space-y-3">
        {rows.length === 0 ? (
          <div className="text-sm text-gray-700 dark:text-gray-300">
            {empty}
          </div>
        ) : (
          rows.map((u) => {
            const waitingMs =
              msBetween(u.createdAt, u.claimedAt) ??
              msBetween(u.createdAt, new Date().toISOString());

            return (
              <div
                key={u.id}
                className="rounded-2xl border border-orange-300/70 dark:border-white/12 bg-white dark:bg-white/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-extrabold text-gray-900 dark:text-white truncate">
                    {u.filename}
                  </div>
                  <div className="mt-1 text-xs text-gray-700 dark:text-gray-300 flex flex-wrap gap-x-3 gap-y-1">
                    <span>
                      Uploaded: {new Date(u.createdAt).toLocaleString()}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Clock size={14} /> Waiting: {fmtDuration(waitingMs)}
                    </span>
                    {u.claimedBy && (
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <User size={14} /> {u.claimedBy}
                      </span>
                    )}
                    <span className="opacity-70">• {fmtMB(u.sizeBytes)}</span>
                  </div>
                </div>

                <div className="shrink-0">{right?.(u)}</div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/**
 * ✅ Complete + Edit modal (SuperAdmin)
 * - Complete mode: requires both report files
 * - Edit mode: allows updating scores and optionally replacing report files
 * - Edit does NOT change completedAt
 */
function CompleteModal({ open, doc, mode = "complete", onClose, onSubmit }) {
  const [similarity, setSimilarity] = useState("");
  const [ai, setAi] = useState("");
  const [simFile, setSimFile] = useState(null);
  const [aiFile, setAiFile] = useState(null);

  useEffect(() => {
    if (!open) return;
    setSimilarity(mode === "edit" ? String(doc?.plagiarismPct ?? "") : "");
    setAi(mode === "edit" ? String(doc?.aiPct ?? "") : "");
    setSimFile(null);
    setAiFile(null);
  }, [open, doc, mode]);

  const title = mode === "edit" ? "Edit completed upload" : "Complete document";
  const cta = mode === "edit" ? "Save Changes" : "Mark Completed";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50"
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <motion.button
            type="button"
            variants={modalBackdrop}
            onClick={onClose}
            className="absolute inset-0 w-full h-full bg-black/40 dark:bg-black/60 cursor-pointer"
            aria-label="Close"
          />

          <div className="relative z-10 flex min-h-full items-center justify-center p-4 sm:p-6">
            <motion.div
              variants={modalPop}
              className="w-full max-w-xl rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/90 dark:bg-[#1f1d2b]/90 backdrop-blur shadow-2xl shadow-orange-500/15 overflow-hidden"
              role="dialog"
              aria-modal="true"
            >
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500" />

              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {title}
                    </div>
                    <h3 className="mt-1 text-xl font-extrabold text-gray-900 dark:text-white">
                      {doc?.filename || "—"}
                    </h3>
                  </div>

                  <button
                    onClick={onClose}
                    className="cursor-pointer h-10 w-10 rounded-2xl grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition text-gray-700 dark:text-gray-200"
                    aria-label="Close"
                    type="button"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="mt-5 grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Similarity % (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={similarity}
                      onChange={(e) => setSimilarity(e.target.value)}
                      className="mt-2 w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
                      placeholder="e.g. 18"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      AI % (0–100)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={ai}
                      onChange={(e) => setAi(e.target.value)}
                      className="mt-2 w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
                      placeholder="e.g. 20"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Similarity report file{" "}
                      {mode === "edit" && (
                        <span className="font-normal text-gray-500">
                          (optional)
                        </span>
                      )}
                    </label>
                    <input
                      type="file"
                      onChange={(e) => setSimFile(e.target.files?.[0] || null)}
                      className="mt-2 w-full text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      AI report file{" "}
                      {mode === "edit" && (
                        <span className="font-normal text-gray-500">
                          (optional)
                        </span>
                      )}
                    </label>
                    <input
                      type="file"
                      onChange={(e) => setAiFile(e.target.files?.[0] || null)}
                      className="mt-2 w-full text-sm"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-2xl px-5 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!doc?.id) return;

                      if (similarity === "" || ai === "")
                        return alert("Enter scores.");

                      const sim = clampPct(similarity);
                      const aiv = clampPct(ai);
                      if (sim == null || aiv == null)
                        return alert("Scores must be 0–100.");

                      if (mode === "complete" && (!simFile || !aiFile))
                        return alert("Upload both reports.");

                      const simUrl = simFile
                        ? URL.createObjectURL(simFile)
                        : (doc?.similarityReportUrl ?? null);

                      const aiUrl = aiFile
                        ? URL.createObjectURL(aiFile)
                        : (doc?.aiReportUrl ?? null);

                      onSubmit({
                        id: doc.id,
                        similarity: sim,
                        ai: aiv,
                        simUrl,
                        aiUrl,
                        mode,
                      });
                    }}
                    className="cursor-pointer rounded-2xl px-6 py-3 font-extrabold text-white bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 transition shadow-lg shadow-green-500/20 inline-flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={16} />
                    {cta}
                  </button>
                </div>

                <p className="mt-4 text-xs text-gray-600 dark:text-gray-400">
                  Note: AI may display <span className="font-semibold">*</span>{" "}
                  on user side for 1%–20%.
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ===== Completed (SaaS-style card like AdminBasic) ===== */
function CompletedTableSaaS({ rows, onEdit, onDelete, onView }) {
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const total = rows?.length || 0;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return (rows || []).slice(start, start + pageSize);
  }, [rows, page]);

  useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), pages));
  }, [pages]);

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[1020px]">
          <thead className="text-xs uppercase text-gray-700 dark:text-gray-300">
            <tr className="border-b border-orange-200/60 dark:border-white/10">
              <th className="py-3 pr-4 w-12">#</th>
              <th className="py-3 pr-4">Document</th>
              <th className="py-3 pr-4">Similarity</th>
              <th className="py-3 pr-4">AI</th>
              <th className="py-3 pr-4">Completed By</th>
              <th className="py-3 pr-4">Delay Time</th>
              <th className="py-3 pr-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {pageRows.map((u, idx) => {
              const rowNum = (page - 1) * pageSize + idx + 1;
              const delayMs = msBetween(u.createdAt, u.completedAt);

              return (
                <tr
                  key={u.id}
                  className="border-b border-orange-200/40 dark:border-white/10"
                >
                  <td className="py-4 pr-4 text-gray-600 dark:text-gray-400 font-semibold">
                    {rowNum}
                  </td>

                  <td className="py-4 pr-4">
                    <div className="font-extrabold text-gray-900 dark:text-white">
                      {u.filename}
                    </div>
                    <div className="text-xs text-gray-700 dark:text-gray-300">
                      Uploaded: {new Date(u.createdAt).toLocaleString()}
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    {u.plagiarismPct != null ? (
                      <button
                        type="button"
                        onClick={() =>
                          onView({
                            title: `${u.filename} — Similarity Report`,
                            url: u.similarityReportUrl,
                          })
                        }
                        disabled={!u.similarityReportUrl}
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border transition ${
                          !u.similarityReportUrl
                            ? "cursor-not-allowed opacity-50 border-orange-200/70 bg-orange-100/50 text-orange-800 dark:border-white/10 dark:bg-white/5 dark:text-orange-200"
                            : "cursor-pointer border-orange-200/70 bg-orange-100/80 text-orange-800 dark:border-white/10 dark:bg-orange-500/10 dark:text-orange-200 hover:-translate-y-[1px] hover:shadow-md hover:shadow-orange-500/20"
                        }`}
                      >
                        {clampPct(u.plagiarismPct)}%{" "}
                        <span className="opacity-70 ml-1">↗</span>
                      </button>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500">
                        —
                      </span>
                    )}
                  </td>

                  <td className="py-4 pr-4">
                    {u.aiPct != null ? (
                      <button
                        type="button"
                        onClick={() =>
                          onView({
                            title: `${u.filename} — AI Report`,
                            url: u.aiReportUrl,
                          })
                        }
                        disabled={!u.aiReportUrl}
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border transition ${
                          !u.aiReportUrl
                            ? "cursor-not-allowed opacity-50 border-violet-200/70 bg-violet-100/40 text-violet-800 dark:border-white/10 dark:bg-white/5 dark:text-violet-200"
                            : "cursor-pointer border-violet-200/70 bg-violet-100/70 text-violet-800 dark:border-white/10 dark:bg-violet-500/10 dark:text-violet-200 hover:-translate-y-[1px] hover:shadow-md hover:shadow-violet-500/20"
                        }`}
                      >
                        {formatAiDisplay(u.aiPct)}{" "}
                        <span className="opacity-70 ml-1">↗</span>
                      </button>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500">
                        —
                      </span>
                    )}
                  </td>

                  <td className="py-4 pr-4 text-gray-800 dark:text-gray-200 font-semibold">
                    {u.completedBy || "—"}
                  </td>

                  <td className="py-4 pr-4 text-gray-800 dark:text-gray-200">
                    <span className="font-semibold">
                      {fmtDuration(delayMs)}
                    </span>
                  </td>

                  <td className="py-4 pr-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onEdit(u)}
                        className="cursor-pointer inline-flex items-center justify-center h-9 w-9 rounded-xl border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition dark:border-white/10 dark:bg-white/5 dark:text-orange-200"
                        title="Edit"
                        type="button"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        onClick={() => onDelete(u)}
                        className="cursor-pointer inline-flex items-center justify-center h-9 w-9 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                        title="Delete"
                        type="button"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination (same feel) */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-xs text-gray-700 dark:text-gray-300">
          Showing{" "}
          <span className="font-semibold">
            {total === 0 ? 0 : (page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, total)}
          </span>{" "}
          of <span className="font-semibold">{total}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className={`h-10 px-3 rounded-2xl border text-sm font-extrabold inline-flex items-center gap-2 transition
              ${
                page === 1
                  ? "cursor-not-allowed opacity-50 border-orange-200/70 bg-white/60 dark:border-white/10 dark:bg-white/5"
                  : "cursor-pointer border-orange-200/70 bg-white/80 hover:bg-white dark:border-white/10 dark:bg-white/10"
              }`}
          >
            Prev
          </button>

          <div className="px-3 py-2 rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/60 dark:bg-white/5 text-sm font-extrabold">
            {page} / {pages}
          </div>

          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            className={`h-10 px-3 rounded-2xl border text-sm font-extrabold inline-flex items-center gap-2 transition
              ${
                page === pages
                  ? "cursor-not-allowed opacity-50 border-orange-200/70 bg-white/60 dark:border-white/10 dark:bg-white/5"
                  : "cursor-pointer border-orange-200/70 bg-white/80 hover:bg-white dark:border-white/10 dark:bg-white/10"
              }`}
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}

export default function AdminSuper() {
  const [uploads, setUploads] = useState([]);
  const [sortMode, setSortMode] = useState("fifo"); // fifo | newest

  const [modalOpen, setModalOpen] = useState(false);
  const [activeDoc, setActiveDoc] = useState(null);
  const [modalMode, setModalMode] = useState("complete"); // complete | edit

  // report viewer (same as your current SuperAdmin usage)
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerTitle, setViewerTitle] = useState("");
  const [viewerUrl, setViewerUrl] = useState("");

  const openViewer = ({ title, url }) => {
    setViewerTitle(title);
    setViewerUrl(url || "");
    setViewerOpen(true);
  };

  const refresh = () => setUploads(loadUploads());

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 1200);
    return () => clearInterval(t);
  }, []);

  const sorted = useMemo(() => {
    const rows = [...uploads];
    if (sortMode === "newest") {
      return rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return rows.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }, [uploads, sortMode]);

  const waiting = useMemo(
    () =>
      sorted.filter(
        (u) =>
          (u.status === "processing" ||
            u.status === "uploading" ||
            u.status === "queued") &&
          !u.claimedAt &&
          !u.completedAt,
      ),
    [sorted],
  );

  const inProgress = useMemo(
    () =>
      sorted.filter(
        (u) =>
          (u.status === "processing" ||
            u.status === "uploading" ||
            u.status === "queued") &&
          !!u.claimedAt &&
          !u.completedAt,
      ),
    [sorted],
  );

  const completed = useMemo(
    () => sorted.filter((u) => u.status === "completed" || !!u.completedAt),
    [sorted],
  );

  // Avg delay (uploaded -> completed)
  const avgDelayMs = useMemo(() => {
    const times = completed
      .map((u) => msBetween(u.createdAt, u.completedAt))
      .filter((x) => x != null);
    if (!times.length) return null;
    return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  }, [completed]);

  // Admin performance (same logic you had)
  const adminStats = useMemo(() => {
    const map = new Map();

    for (const u of uploads) {
      const name = u.completedBy || u.claimedBy || "Unassigned";
      if (!map.has(name)) {
        map.set(name, { name, todayDone: 0, totalDone: 0, avgList: [] });
      }
      const rec = map.get(name);

      if (u.completedAt) {
        rec.totalDone += 1;
        if (isSameNairobiDay(u.completedAt)) rec.todayDone += 1;

        const ms = msBetween(u.createdAt, u.completedAt);
        if (ms != null) rec.avgList.push(ms);
      }
    }

    return [...map.values()]
      .map((r) => ({
        name: r.name,
        todayDone: r.todayDone,
        totalDone: r.totalDone,
        avgMs:
          r.avgList.length > 0
            ? Math.round(
                r.avgList.reduce((a, b) => a + b, 0) / r.avgList.length,
              )
            : null,
      }))
      .sort((a, b) => b.todayDone - a.todayDone || b.totalDone - a.totalDone);
  }, [uploads]);

  const handleClaimNext = () => {
    const doc = claimNext({ id: "admin_pool", name: "Assigned Admin" });
    if (!doc) return alert("No documents waiting.");
    refresh();
  };

  const doDeleteAll = () => {
    const ok = window.confirm("Delete ALL uploads? This cannot be undone.");
    if (!ok) return;
    deleteAllUploads();
    refresh();
  };

  const deleteOne = (u) => {
    const ok = window.confirm("Delete this record?");
    if (!ok) return;
    deleteUpload(u.id);
    refresh();
  };

  const openComplete = (doc) => {
    setActiveDoc(doc);
    setModalMode("complete");
    setModalOpen(true);
  };

  const openEdit = (doc) => {
    setActiveDoc(doc);
    setModalMode("edit");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setActiveDoc(null);
  };

  const onSubmit = ({ id, similarity, ai, simUrl, aiUrl, mode }) => {
    if (mode === "complete") {
      markCompleted(id, { similarity, ai, simUrl, aiUrl }, SUPER_ADMIN);
      refresh();
      closeModal();
      return;
    }

    // edit mode: update without changing completedAt
    updateUpload(id, {
      status: "completed",
      plagiarismPct: similarity,
      aiPct: ai,
      similarityReportUrl: simUrl ?? null,
      aiReportUrl: aiUrl ?? null,
    });
    refresh();
    closeModal();
  };

  return (
    <section className="min-h-screen relative overflow-hidden bg-gradient-to-b from-orange-50 via-amber-50 to-white dark:from-[#0b0b0f] dark:via-[#0b0b0f] dark:to-black text-black dark:text-white">
      <div className="relative mx-auto max-w-7xl px-6 lg:px-12 py-14">
        {/* Header (same structure as AdminBasic) */}
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 border border-orange-200/80 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur text-orange-600 dark:text-orange-300 font-semibold text-sm">
              <Shield className="h-4 w-4" />
              Super Admin • Control Tower
            </div>

            <h1 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight">
              Admin Console
              <span className="ml-2 bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500">
                (Queue → Assign → Audit)
              </span>
            </h1>

            <p className="mt-2 text-gray-700 dark:text-gray-300">
              Monitor FIFO, assign work, and audit completed results.
            </p>
          </div>
        </motion.div>

        {/* KPI Dashboard (same 12-col pattern like AdminBasic) */}
        <div className="mt-8 grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <Card
              icon={<FileText size={18} />}
              title="Total documents"
              value={uploads.length}
              sub="All records"
            />
            <Card
              icon={<Clock size={18} />}
              title="Waiting (FIFO)"
              value={waiting.length}
              sub="Unclaimed"
            />
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur shadow-xl shadow-orange-500/10 p-5">
            <div className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">
              Admin Performance (Nairobi)
            </div>

            <div className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-white">
              {adminStats.reduce((a, b) => a + (b.todayDone || 0), 0)} done
              today
            </div>

            <div className="mt-3 space-y-2">
              {adminStats.length === 0 ? (
                <div className="text-xs text-gray-700 dark:text-gray-300">
                  No admin activity yet.
                </div>
              ) : (
                adminStats.slice(0, 4).map((a) => (
                  <div
                    key={a.name}
                    className="flex items-center justify-between rounded-2xl border border-orange-200/60 dark:border-white/10 bg-white/70 dark:bg-white/5 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="font-extrabold truncate">{a.name}</div>
                      <div className="text-xs text-gray-700 dark:text-gray-300">
                        Today:{" "}
                        <span className="font-semibold">{a.todayDone}</span> •
                        Total:{" "}
                        <span className="font-semibold">{a.totalDone}</span> •
                        Avg:{" "}
                        <span className="font-semibold">
                          {fmtDuration(a.avgMs)}
                        </span>
                      </div>
                    </div>
                    <div className="text-lg font-extrabold">{a.todayDone}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <Card
              icon={<CheckCircle2 size={18} />}
              title="Avg Delay Time"
              value={fmtDuration(avgDelayMs)}
              sub="Uploaded → Completed"
            />
          </div>
        </div>

        {/* Workbench (same section flow as AdminBasic) */}
        <div className="mt-8 space-y-6">
          <QueueBlock
            title="Waiting Queue (FIFO)"
            subtitle="Oldest first — ready to assign"
            rows={waiting}
            empty="No waiting documents."
            badge="WAITING"
            tone="orange"
            headerRight={
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    setSortMode((s) => (s === "fifo" ? "newest" : "fifo"))
                  }
                  className="cursor-pointer rounded-2xl px-3 py-2 text-sm font-black text-gray-900 dark:text-white
                    border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white"
                  title="Toggle sort"
                  type="button"
                >
                  <span className="inline-flex items-center gap-2">
                    <ArrowDownUp size={16} />
                    {sortMode === "fifo" ? "FIFO" : "Newest"}
                  </span>
                </button>

                <button
                  onClick={handleClaimNext}
                  className="cursor-pointer rounded-2xl px-4 py-2 text-sm font-black text-white
                    bg-gradient-to-r from-orange-600 to-rose-500 hover:from-orange-500 hover:to-rose-400
                    shadow-lg shadow-orange-500/30"
                  type="button"
                >
                  <span className="inline-flex items-center gap-2">
                    <UploadCloud size={16} />
                    Claim Next
                  </span>
                </button>
              </div>
            }
            right={(doc) => (
              <div className="flex items-center gap-2">
                <div className="text-xs text-gray-700 dark:text-gray-300 font-semibold">
                  {fmtMB(doc.sizeBytes)}
                </div>

                <button
                  onClick={() => {
                    updateUpload(doc.id, {
                      claimedAt: new Date().toISOString(),
                      claimedBy: "Assigned Admin",
                      claimedById: "admin_pool",
                      status: "processing",
                    });
                    refresh();
                  }}
                  className="cursor-pointer rounded-xl px-3 py-2 text-xs font-extrabold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 transition"
                  type="button"
                >
                  Assign
                </button>
              </div>
            )}
          />

          <QueueBlock
            title="In Progress"
            subtitle="Claimed documents currently being worked on"
            rows={inProgress}
            empty="No active documents."
            badge="ACTIVE"
            tone="amber"
            right={(doc) => (
              <button
                onClick={() => openComplete(doc)}
                className="cursor-pointer rounded-xl px-3 py-2 text-xs font-extrabold text-white bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 transition"
                type="button"
              >
                Complete
              </button>
            )}
          />

          {/* Completed (same card rhythm as AdminBasic) */}
          <div className="rounded-3xl border-2 border-orange-400/80 dark:border-orange-500/30 bg-white dark:bg-[#14121b] shadow-2xl shadow-orange-500/20 overflow-hidden relative">
            <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-orange-600 via-amber-500 to-rose-500" />

            {/* ✅ Updated Header */}
            <div className="p-6 border-b border-orange-200/60 dark:border-white/10 flex items-start justify-between gap-4">
              {/* LEFT: Title */}
              <div className="pl-2">
                <div className="text-xl font-black">Completed</div>
                <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Delay Time = Uploaded → Completed • Edit/Delete for audit
                </div>
              </div>

              {/* RIGHT: Delete All */}
              <button
                onClick={doDeleteAll}
                className="cursor-pointer rounded-2xl px-4 py-2 text-sm font-black text-white
        bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400
        shadow-lg shadow-red-500/25 whitespace-nowrap"
                type="button"
              >
                <span className="inline-flex items-center gap-2">
                  <Trash2 size={16} />
                  Delete All
                </span>
              </button>
            </div>

            <div className="p-6">
              {completed.length === 0 ? (
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  No completed documents yet.
                </div>
              ) : (
                <CompletedTableSaaS
                  rows={[...completed].sort(
                    (a, b) =>
                      new Date(b.completedAt || 0) -
                      new Date(a.completedAt || 0),
                  )}
                  onEdit={(u) => openEdit(u)}
                  onDelete={(u) => deleteOne(u)}
                  onView={openViewer}
                />
              )}

              <p className="mt-4 text-xs text-gray-700 dark:text-gray-300">
                Reminder: AI shows <span className="font-semibold">*</span> for
                1%–20% on user side.
              </p>
            </div>
          </div>
        </div>
      </div>

      <RedemptionStudio />
      <CompleteModal
        open={modalOpen}
        doc={activeDoc}
        mode={modalMode}
        onClose={closeModal}
        onSubmit={onSubmit}
      />
      <ReportViewerModal
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        title={viewerTitle}
        url={viewerUrl}
      />
    </section>
  );
}
