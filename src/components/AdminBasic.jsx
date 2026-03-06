// src/pages/AdminBasic.jsx
import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  loadUploads,
  claimNext,
  markCompleted,
  updateUpload,
  msBetween,
  fmtDuration,
  nairobiDayKey,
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
} from "lucide-react";
import CompletedSaaSTable from "../components/CompletedSaaSTable";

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

const ADMIN = { id: "admin_1", name: "Admin John" };

const fmtMB = (bytes = 0) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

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
                className="rounded-2xl border border-orange-300/70 dark:border-white/12 bg-white dark:bg-white/5 p-4 flex items-center justify-between gap-3"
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

function CompleteModal({ open, doc, mode = "complete", onClose, onSubmit }) {
  const [similarity, setSimilarity] = useState("");
  const [ai, setAi] = useState("");
  const [simFile, setSimFile] = useState(null);
  const [aiFile, setAiFile] = useState(null);

  useEffect(() => {
    if (!open) return;

    setSimilarity(
      mode === "edit" ? String(doc?.plagiarismPct ?? "") : String(""),
    );
    setAi(mode === "edit" ? String(doc?.aiPct ?? "") : String(""));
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
                        similarity: clampPct(similarity),
                        ai: clampPct(ai),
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
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function AdminBasic() {
  const [uploads, setUploads] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [modalMode, setModalMode] = useState("complete"); // complete | edit

  const refresh = () => setUploads(loadUploads());

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 1200);
    return () => clearInterval(t);
  }, []);

  const waiting = useMemo(() => {
    return [...uploads]
      .filter(
        (u) =>
          (u.status === "queued" ||
            u.status === "uploading" ||
            u.status === "processing") &&
          !u.claimedAt &&
          !u.completedAt,
      )
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }, [uploads]);

  const myProcessing = useMemo(() => {
    return [...uploads]
      .filter(
        (u) => u.claimedById === ADMIN.id && !!u.claimedAt && !u.completedAt,
      )
      .sort((a, b) => new Date(a.claimedAt) - new Date(b.claimedAt));
  }, [uploads]);

  const myCompletedAll = useMemo(() => {
    return [...uploads]
      .filter((u) => u.completedById === ADMIN.id && !!u.completedAt)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
  }, [uploads]);

  const { myDoneToday, myDoneYesterday, myDoneLast7, myDoneAllTime } =
    useMemo(() => {
      const todayKey = nairobiDayKey(new Date());
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yesterdayKey = nairobiDayKey(y);

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 6);
      const weekAgoKey = nairobiDayKey(weekAgo);

      const completed = myCompletedAll;
      const isBetweenKeysInclusive = (k, startK, endK) =>
        k >= startK && k <= endK;

      let t = 0,
        yd = 0,
        w7 = 0,
        all = completed.length;

      for (const u of completed) {
        const k = u.completedAt ? nairobiDayKey(u.completedAt) : null;
        if (!k) continue;

        if (k === todayKey) t += 1;
        if (k === yesterdayKey) yd += 1;
        if (isBetweenKeysInclusive(k, weekAgoKey, todayKey)) w7 += 1;
      }

      return {
        myDoneToday: t,
        myDoneYesterday: yd,
        myDoneLast7: w7,
        myDoneAllTime: all,
      };
    }, [myCompletedAll]);

  const myAvgDelayMs = useMemo(() => {
    const times = myCompletedAll
      .map((u) => msBetween(u.createdAt, u.completedAt))
      .filter((x) => x != null);
    if (!times.length) return null;
    return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  }, [myCompletedAll]);

  const handleClaim = () => {
    const doc = claimNext(ADMIN);
    if (!doc) return alert("No documents waiting.");
    refresh();
  };

  const openComplete = (doc) => {
    setActiveDoc(doc);
    setModalMode("complete");
    setCompleteOpen(true);
  };

  const openEdit = (doc) => {
    setActiveDoc(doc);
    setModalMode("edit");
    setCompleteOpen(true);
  };

  const closeModal = () => {
    setCompleteOpen(false);
    setActiveDoc(null);
  };

  const onSubmit = ({ id, similarity, ai, simUrl, aiUrl, mode }) => {
    if (mode === "complete") {
      markCompleted(id, { similarity, ai, simUrl, aiUrl }, ADMIN);
      refresh();
      closeModal();
      return;
    }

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
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-4"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 border border-orange-200/80 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur text-orange-600 dark:text-orange-300 font-semibold text-sm">
              <Shield className="h-4 w-4" />
              Basic Admin • FIFO Workbench
            </div>

            <h1 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight">
              Admin Console
              <span className="ml-2 bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500">
                (Claim → Process → Complete)
              </span>
            </h1>

            <p className="mt-2 text-gray-700 dark:text-gray-300">
              Claim the oldest document, attach reports, and publish scores to
              users.
            </p>
          </div>
        </motion.div>

        {/* KPI Dashboard */}
        <div className="mt-8 grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 grid sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <Card
              icon={<FileText size={18} />}
              title="Waiting"
              value={waiting.length}
              sub="Unclaimed"
            />
            <Card
              icon={<Clock size={18} />}
              title="My Processing"
              value={myProcessing.length}
              sub="Claimed by you"
            />
          </div>

          <div className="lg:col-span-5 rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur shadow-xl shadow-orange-500/10 p-5">
            <div className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">
              My Performance (Nairobi)
            </div>
            <div className="mt-1 text-2xl font-extrabold text-gray-900 dark:text-white">
              {myDoneToday} done today
            </div>
            <div className="mt-2 text-xs text-gray-700 dark:text-gray-300">
              Yesterday:{" "}
              <span className="font-semibold">{myDoneYesterday}</span> • Last 7
              days: <span className="font-semibold">{myDoneLast7}</span> •
              All-time: <span className="font-semibold">{myDoneAllTime}</span>
            </div>
          </div>

          <div className="lg:col-span-3">
            <Card
              icon={<Clock size={18} />}
              title="Avg Client Waiting Time"
              value={fmtDuration(myAvgDelayMs)}
              sub="Uploaded → Completed"
            />
          </div>
        </div>

        {/* Workbench */}
        <div className="mt-8 space-y-6">
          <QueueBlock
            title="Waiting Queue (FIFO)"
            subtitle="Oldest first — ready to claim"
            rows={waiting}
            empty="No waiting documents."
            badge="WAITING"
            tone="orange"
            headerRight={
              <button
                onClick={handleClaim}
                className="cursor-pointer rounded-2xl px-4 py-2 text-sm font-black text-white
                  bg-gradient-to-r from-orange-600 to-rose-500 hover:from-orange-500 hover:to-rose-400
                  shadow-lg shadow-orange-500/30"
              >
                Claim Next
              </button>
            }
            right={(doc) => (
              <div className="text-xs text-gray-700 dark:text-gray-300 font-semibold">
                {fmtMB(doc.sizeBytes)}
              </div>
            )}
          />

          <QueueBlock
            title="My Processing"
            subtitle="Documents you claimed"
            rows={myProcessing}
            empty="No documents in progress."
            badge="ACTIVE"
            tone="amber"
            right={(doc) => (
              <button
                onClick={() => openComplete(doc)}
                className="cursor-pointer rounded-xl px-3 py-2 text-xs font-extrabold text-white bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 transition"
              >
                Complete
              </button>
            )}
          />

          {/* ✅ My Completed full width row */}
          <div className="rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur shadow-xl shadow-orange-500/10 overflow-hidden">
            <div className="p-6 border-b border-orange-200/60 dark:border-white/10">
              <div className="text-lg font-extrabold">My Completed</div>
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Waiting Time = Uploaded → Completed • Use Edit if values/files
                were wrong
              </div>
            </div>

            <div className="p-6">
              {myCompletedAll.length === 0 ? (
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  No completed documents yet.
                </div>
              ) : (
                <CompletedSaaSTable
                  rows={myCompletedAll}
                  pageSize={8}
                  showCompletedBy={false}
                  timeMode="delay"
                  timeLabel="Waiting Time"
                  rightActionsLabel="Edit"
                  renderActions={(u) => (
                    <button
                      onClick={() => openEdit(u)}
                      className="cursor-pointer inline-flex items-center justify-center h-9 w-9 rounded-xl border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition dark:border-white/10 dark:bg-white/5 dark:text-orange-200"
                      title="Edit"
                      type="button"
                    >
                      <Pencil size={16} />
                    </button>
                  )}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <CompleteModal
        open={completeOpen}
        doc={activeDoc}
        mode={modalMode}
        onClose={closeModal}
        onSubmit={onSubmit}
      />
    </section>
  );
}
