// src/components/CompletedSaaSTable.jsx
import React, { useMemo, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ReportViewerModal from "./ReportViewerModal";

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

function SimilarityBadge({ value, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border transition
        ${
          disabled
            ? "cursor-not-allowed opacity-50 border-orange-200/70 bg-orange-100/50 text-orange-800 dark:border-white/10 dark:bg-white/5 dark:text-orange-200"
            : "cursor-pointer border-orange-200/70 bg-orange-100/80 text-orange-800 dark:border-white/10 dark:bg-orange-500/10 dark:text-orange-200 hover:-translate-y-[1px] hover:shadow-md hover:shadow-orange-500/20"
        }`}
      title="View Similarity Report"
    >
      {value}% <span className="opacity-70 ml-1">↗</span>
    </button>
  );
}

function AiBadge({ value, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border transition
        ${
          disabled
            ? "cursor-not-allowed opacity-50 border-violet-200/70 bg-violet-100/40 text-violet-800 dark:border-white/10 dark:bg-white/5 dark:text-violet-200"
            : "cursor-pointer border-violet-200/70 bg-violet-100/70 text-violet-800 dark:border-white/10 dark:bg-violet-500/10 dark:text-violet-200 hover:-translate-y-[1px] hover:shadow-md hover:shadow-violet-500/20"
        }`}
      title="View AI Report"
    >
      {value} <span className="opacity-70 ml-1">↗</span>
    </button>
  );
}

export default function CompletedSaaSTable({
  rows,
  pageSize = 8,
  showCompletedBy = true,
  // ✅ new:
  timeMode = "completedAt", // "completedAt" | "delay"
  timeLabel = null, // optional override
  rightActionsLabel = null,
  renderActions = null,
}) {
  const [page, setPage] = useState(1);

  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerTitle, setViewerTitle] = useState("");
  const [viewerUrl, setViewerUrl] = useState("");

  const total = rows?.length || 0;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const pageRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return (rows || []).slice(start, start + pageSize);
  }, [rows, page, pageSize]);

  const openViewer = ({ title, url }) => {
    setViewerTitle(title);
    setViewerUrl(url);
    setViewerOpen(true);
  };

  useEffect(() => {
    setPage((p) => Math.min(Math.max(1, p), pages));
  }, [pages]);

  const resolvedTimeLabel =
    timeLabel || (timeMode === "delay" ? "Delay Time" : "Completed");

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[980px]">
          <thead className="text-xs uppercase text-gray-600 dark:text-gray-400">
            <tr className="border-b border-orange-200/50 dark:border-white/10">
              <th className="py-3 pr-4 w-12">#</th>
              <th className="py-3 pr-4">Document</th>
              <th className="py-3 pr-4">Similarity</th>
              <th className="py-3 pr-4">AI</th>
              {showCompletedBy && <th className="py-3 pr-4">Completed By</th>}
              <th className="py-3 pr-4">{resolvedTimeLabel}</th>
              {renderActions && (
                <th className="py-3 pr-4 text-right">
                  {rightActionsLabel || "Actions"}
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {pageRows.map((u, idx) => {
              const rowNum = (page - 1) * pageSize + idx + 1;

              const delayMs =
                msBetween(u.createdAt, u.completedAt) ??
                msBetween(u.createdAt, new Date().toISOString());

              const timeCell =
                timeMode === "delay"
                  ? fmtDuration(delayMs)
                  : u.completedAt
                    ? new Date(u.completedAt).toLocaleString()
                    : "—";

              return (
                <tr
                  key={u.id}
                  className="border-b border-orange-200/40 dark:border-white/10"
                >
                  <td className="py-4 pr-4 text-gray-600 dark:text-gray-400 font-semibold">
                    {rowNum}
                  </td>

                  <td className="py-4 pr-4">
                    <div className="font-bold text-gray-900 dark:text-white">
                      {u.filename}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Uploaded: {new Date(u.createdAt).toLocaleString()}
                    </div>
                  </td>

                  <td className="py-4 pr-4">
                    {u.plagiarismPct != null ? (
                      <SimilarityBadge
                        value={u.plagiarismPct}
                        disabled={!u.similarityReportUrl}
                        onClick={() =>
                          openViewer({
                            title: `${u.filename} — Similarity Report`,
                            url: u.similarityReportUrl,
                          })
                        }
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
                        disabled={!u.aiReportUrl}
                        onClick={() =>
                          openViewer({
                            title: `${u.filename} — AI Report`,
                            url: u.aiReportUrl,
                          })
                        }
                      />
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500">
                        —
                      </span>
                    )}
                  </td>

                  {showCompletedBy && (
                    <td className="py-4 pr-4 text-gray-700 dark:text-gray-300">
                      {u.completedBy || "—"}
                    </td>
                  )}

                  <td className="py-4 pr-4 text-gray-700 dark:text-gray-300">
                    {timeCell}
                  </td>

                  {renderActions && (
                    <td className="py-4 pr-4 text-right">{renderActions(u)}</td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-xs text-gray-600 dark:text-gray-400">
          Showing{" "}
          <span className="font-semibold">
            {total === 0 ? 0 : (page - 1) * pageSize + 1}-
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
            <ChevronLeft size={16} />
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
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <ReportViewerModal
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        title={viewerTitle}
        fileUrl={viewerUrl}
      />
    </>
  );
}
