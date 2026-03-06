// src/components/UploadsTable.jsx
import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trash2,
  X,
  AlertTriangle,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import ReportViewerModal from "./ReportViewerModal";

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

const statusPill = (status) => {
  const base =
    "px-3 py-1 rounded-full text-xs font-semibold border inline-flex items-center gap-2";
  if (status === "completed")
    return `${base} border-green-200 bg-green-50 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-200`;
  if (status === "processing" || status === "uploading" || status === "queued")
    return `${base} border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-200`;
  if (status === "error")
    return `${base} border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200`;
  return `${base} border-gray-200 bg-white text-gray-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-200`;
};

const formatMB = (bytes = 0) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

// AI display rule: 1–20% should show "*"
const formatAiDisplay = (aiPct) => {
  if (aiPct == null) return "—";
  const n = Number(aiPct);
  if (Number.isNaN(n)) return "—";
  if (n >= 1 && n <= 20) return "*";
  return `${n}%`;
};

const msBetween = (a, b) => {
  if (!a || !b) return null;
  const A = new Date(a).getTime();
  const B = new Date(b).getTime();
  if (Number.isNaN(A) || Number.isNaN(B)) return null;
  return Math.max(0, B - A);
};

const fmtDuration = (ms) => {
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

function DeleteModal({
  open,
  title,
  description,
  fileName,
  confirmText,
  danger,
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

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
            aria-label="Close modal"
            className="absolute inset-0 w-full h-full bg-black/40 dark:bg-black/60 cursor-pointer"
          />
          <div className="relative z-10 flex min-h-full items-center justify-center p-4 sm:p-6">
            <motion.div
              variants={modalPop}
              className="w-full max-w-md sm:max-w-lg rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/90 dark:bg-[#1f1d2b]/90 backdrop-blur shadow-2xl shadow-orange-500/15 overflow-hidden"
              role="dialog"
              aria-modal="true"
            >
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500" />
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white">
                      {title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      {description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer h-9 w-9 rounded-xl grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition text-gray-700 dark:text-gray-200"
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                </div>

                {fileName && (
                  <div className="mt-5 rounded-2xl border border-orange-200/70 dark:border-white/10 bg-orange-50/70 dark:bg-white/5 px-4 py-3">
                    <div className="text-xs uppercase tracking-wider text-orange-600 dark:text-orange-300 font-semibold">
                      Selected
                    </div>
                    <div className="mt-1 font-bold text-gray-900 dark:text-white truncate">
                      {fileName}
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer w-full sm:w-auto rounded-2xl px-5 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={onConfirm}
                    className={`cursor-pointer w-full sm:w-auto rounded-2xl px-5 py-3 font-extrabold text-white transition shadow-lg inline-flex items-center justify-center gap-2
                      ${
                        danger
                          ? "bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 shadow-red-500/20"
                          : "bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-orange-500/20"
                      }`}
                  >
                    <AlertTriangle size={16} />
                    {confirmText}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SimilarityBadge({ value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold border border-orange-200/70 dark:border-white/10 bg-orange-100/80 dark:bg-orange-500/10 text-orange-800 dark:text-orange-200 transition hover:-translate-y-[1px] hover:shadow-md hover:shadow-orange-500/20"
      title="View similarity report"
    >
      {value}% <span className="opacity-70">↗</span>
    </button>
  );
}

function AiBadge({ value, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold border border-violet-200/70 dark:border-white/10 bg-violet-100/70 dark:bg-violet-500/10 text-violet-800 dark:text-violet-200 transition hover:-translate-y-[1px] hover:shadow-md hover:shadow-violet-500/20"
      title="View AI report"
    >
      {value} <span className="opacity-70">↗</span>
    </button>
  );
}

function MobileRowCard({ u, indexNumber, onOpenSim, onOpenAi, onDelete }) {
  // ✅ Waiting time = createdAt -> completedAt (or now)
  const waitMs =
    msBetween(u.createdAt, u.completedAt) ??
    msBetween(u.createdAt, new Date().toISOString());

  return (
    <div className="rounded-2xl border border-orange-200/60 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-semibold">
            #{indexNumber}
          </div>
          <div className="font-extrabold text-gray-900 dark:text-white truncate">
            {u.filename}
          </div>
          <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
            {formatMB(u.sizeBytes)} • {new Date(u.createdAt).toLocaleString()}
          </div>
        </div>

        <button
          onClick={() => onDelete(u)}
          className="cursor-pointer h-10 w-10 rounded-xl grid place-items-center border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
          title="Delete"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className={statusPill(u.status)}>
          {(u.status || "idle").toUpperCase()}
        </span>

        <div className="flex items-center gap-2">
          {u.plagiarismPct != null ? (
            <SimilarityBadge
              value={u.plagiarismPct}
              onClick={() => onOpenSim(u)}
            />
          ) : (
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Similarity —
            </span>
          )}

          {u.aiPct != null ? (
            <AiBadge
              value={formatAiDisplay(u.aiPct)}
              onClick={() => onOpenAi(u)}
            />
          ) : (
            <span className="text-xs text-gray-400 dark:text-gray-500">
              AI —
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
        Waiting time:{" "}
        <span className="font-semibold">{fmtDuration(waitMs)}</span>
      </div>
    </div>
  );
}

export default function UploadsTable({
  uploads,
  onDelete,
  onDeleteAll,
  onRefresh,
}) {
  const rows = useMemo(() => {
    const list = uploads || [];
    return [...list].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    );
  }, [uploads]);

  // ✅ Pagination only here (5 per page)
  const PAGE_SIZE = 5;
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages));
  }, [totalPages]);

  const pageRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return rows.slice(start, start + PAGE_SIZE);
  }, [rows, safePage]);

  // Delete modals
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  const openDelete = (u) => {
    setPendingDelete({ id: u.id, filename: u.filename });
    setDeleteOpen(true);
  };

  const closeDelete = () => {
    setDeleteOpen(false);
    setPendingDelete(null);
  };

  const confirmDelete = () => {
    if (!pendingDelete?.id) return;
    onDelete(pendingDelete.id);
    closeDelete();
  };

  const confirmDeleteAll = () => {
    if (!rows.length) return;
    onDeleteAll?.();
    setDeleteAllOpen(false);
  };

  // Report viewer modal
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerTitle, setViewerTitle] = useState("");
  const [viewerUrl, setViewerUrl] = useState("");

  const openViewer = (title, url) => {
    setViewerTitle(title);
    setViewerUrl(url || "");
    setViewerOpen(true);
  };

  const onOpenSim = (u) =>
    openViewer(`Similarity Report • ${u.filename}`, u.similarityReportUrl);
  const onOpenAi = (u) =>
    openViewer(`AI Report • ${u.filename}`, u.aiReportUrl);

  const startIndex = (safePage - 1) * PAGE_SIZE;

  return (
    <>
      <motion.section variants={fadeUp} initial="initial" animate="animate">
        <div className="rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur shadow-xl shadow-orange-500/10 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-orange-200/60 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-lg font-extrabold">Previous uploads</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Waiting time shows total time from submit → completion.
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-end">
              <button
                onClick={onRefresh}
                className="cursor-pointer rounded-2xl px-4 py-2 text-sm font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white transition inline-flex items-center justify-center gap-2"
              >
                <RefreshCcw size={16} />
                Refresh
              </button>

              <button
                onClick={() => setDeleteAllOpen(true)}
                disabled={!rows.length}
                className={`rounded-2xl px-4 py-2 text-sm font-extrabold text-white transition inline-flex items-center justify-center gap-2
                  ${
                    rows.length
                      ? "cursor-pointer bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 shadow-lg shadow-red-500/20"
                      : "cursor-not-allowed bg-gray-300 dark:bg-white/10 text-gray-600 dark:text-gray-400"
                  }`}
              >
                <Trash2 size={16} />
                Delete All
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {rows.length === 0 ? (
              <div className="text-sm text-gray-600 dark:text-gray-400">
                No uploads yet.
              </div>
            ) : (
              <>
                {/* Mobile cards */}
                <div className="grid gap-3 sm:hidden">
                  {pageRows.map((u, idx) => (
                    <MobileRowCard
                      key={u.id}
                      u={u}
                      indexNumber={startIndex + idx + 1}
                      onOpenSim={onOpenSim}
                      onOpenAi={onOpenAi}
                      onDelete={openDelete}
                    />
                  ))}
                </div>

                {/* Desktop table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[980px]">
                    <thead className="text-xs uppercase text-gray-600 dark:text-gray-400">
                      <tr className="border-b border-orange-200/50 dark:border-white/10">
                        <th className="py-3 pr-4">#</th>
                        <th className="py-3 pr-4">Document</th>
                        <th className="py-3 pr-4">Uploaded</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 pr-4">Similarity</th>
                        <th className="py-3 pr-4">AI</th>
                        <th className="py-3 pr-4">Waiting time</th>
                        <th className="py-3 pr-4 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {pageRows.map((u, idx) => {
                        const n = startIndex + idx + 1;

                        // ✅ Waiting time = createdAt -> completedAt (or now)
                        const waitMs =
                          msBetween(u.createdAt, u.completedAt) ??
                          msBetween(u.createdAt, new Date().toISOString());

                        return (
                          <tr
                            key={u.id}
                            className="border-b border-orange-200/40 dark:border-white/10"
                          >
                            <td className="py-4 pr-4 text-gray-700 dark:text-gray-300 font-semibold">
                              {n}
                            </td>

                            <td className="py-4 pr-4">
                              <div className="font-bold text-gray-900 dark:text-white">
                                {u.filename}
                              </div>
                              <div className="text-xs text-gray-600 dark:text-gray-400">
                                {formatMB(u.sizeBytes)}
                              </div>
                            </td>

                            <td className="py-4 pr-4 text-gray-700 dark:text-gray-300">
                              {new Date(u.createdAt).toLocaleString()}
                            </td>

                            <td className="py-4 pr-4">
                              <span className={statusPill(u.status)}>
                                {(u.status || "idle").toUpperCase()}
                              </span>
                              {u.status === "error" && u.errorMessage && (
                                <div className="mt-2 text-xs text-red-600 dark:text-red-300">
                                  {u.errorMessage}
                                </div>
                              )}
                            </td>

                            <td className="py-4 pr-4">
                              {u.plagiarismPct != null ? (
                                <SimilarityBadge
                                  value={u.plagiarismPct}
                                  onClick={() => onOpenSim(u)}
                                />
                              ) : (
                                <span className="text-gray-400 dark:text-gray-500">
                                  —
                                </span>
                              )}
                            </td>

                            <td className="py-4 pr-4">
                              {u.aiPct != null ? (
                                <AiBadge
                                  value={formatAiDisplay(u.aiPct)}
                                  onClick={() => onOpenAi(u)}
                                />
                              ) : (
                                <span className="text-gray-400 dark:text-gray-500">
                                  —
                                </span>
                              )}
                            </td>

                            <td className="py-4 pr-4 text-gray-700 dark:text-gray-300">
                              {fmtDuration(waitMs)}
                            </td>

                            <td className="py-4 pl-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => openDelete(u)}
                                  className="cursor-pointer h-9 w-9 rounded-xl grid place-items-center border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:shadow-md transition dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                                  title="Delete upload"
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

                {/* Pagination */}
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    Showing{" "}
                    <span className="font-semibold">
                      {rows.length === 0 ? 0 : startIndex + 1}–
                      {Math.min(startIndex + PAGE_SIZE, rows.length)}
                    </span>{" "}
                    of <span className="font-semibold">{rows.length}</span>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={safePage === 1}
                      className={`h-10 px-3 rounded-2xl border text-sm font-bold inline-flex items-center gap-2 transition
                        ${
                          safePage === 1
                            ? "cursor-not-allowed opacity-50 border-orange-200/60 dark:border-white/10 bg-white/60 dark:bg-white/5"
                            : "cursor-pointer border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white"
                        }`}
                    >
                      <ChevronLeft size={16} />
                      Prev
                    </button>

                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 px-2">
                      Page {safePage} / {totalPages}
                    </div>

                    <button
                      onClick={() =>
                        setPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={safePage === totalPages}
                      className={`h-10 px-3 rounded-2xl border text-sm font-bold inline-flex items-center gap-2 transition
                        ${
                          safePage === totalPages
                            ? "cursor-not-allowed opacity-50 border-orange-200/60 dark:border-white/10 bg-white/60 dark:bg-white/5"
                            : "cursor-pointer border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white"
                        }`}
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.section>

      {/* Report viewer (✅ correct prop: fileUrl) */}
      <ReportViewerModal
        open={viewerOpen}
        title={viewerTitle}
        fileUrl={viewerUrl}
        onClose={() => setViewerOpen(false)}
      />

      {/* Single delete modal */}
      <DeleteModal
        open={deleteOpen}
        title="Delete upload?"
        description="This removes the upload from your history."
        fileName={pendingDelete?.filename}
        confirmText="Delete"
        danger
        onClose={closeDelete}
        onConfirm={confirmDelete}
      />

      {/* Delete all modal */}
      <DeleteModal
        open={deleteAllOpen}
        title="Delete all uploads?"
        description={`This will remove ${rows.length} item(s) from your history.`}
        fileName={rows.length ? `${rows.length} item(s)` : ""}
        confirmText="Delete All"
        danger
        onClose={() => setDeleteAllOpen(false)}
        onConfirm={confirmDeleteAll}
      />
    </>
  );
}
