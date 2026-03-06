// src/components/ReportViewerModal.jsx
import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FileText } from "lucide-react";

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

export default function ReportViewerModal({ open, title, url, onClose }) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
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
            className="absolute inset-0 w-full h-full bg-black/40 dark:bg-black/60 cursor-pointer"
            aria-label="Close"
          />

          <div className="relative z-10 flex min-h-full items-center justify-center p-4 sm:p-6">
            <motion.div
              variants={modalPop}
              className="w-full max-w-5xl rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/90 dark:bg-[#1f1d2b]/90 backdrop-blur shadow-2xl shadow-orange-500/15 overflow-hidden"
              role="dialog"
              aria-modal="true"
            >
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500" />

              <div className="p-5 sm:p-6 border-b border-orange-200/60 dark:border-white/10 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-400">
                    Report Viewer
                  </div>
                  <div className="mt-1 text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white truncate">
                    {title || "Report"}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer h-10 w-10 rounded-2xl grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition text-gray-700 dark:text-gray-200"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="p-5 sm:p-6">
                {!url ? (
                  <div className="rounded-2xl border border-orange-200/60 dark:border-white/10 bg-white/70 dark:bg-white/5 p-6">
                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-200 font-bold">
                      <FileText size={16} />
                      No report attached
                    </div>
                    <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                      The admin hasn’t uploaded this report yet.
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-orange-200/60 dark:border-white/10 bg-white/70 dark:bg-white/5 overflow-hidden">
                    {/* Works for PDFs in many browsers; for non-PDF blob URLs, fallback is download/open new tab */}
                    <iframe
                      title={title || "Report"}
                      src={url}
                      className="w-full h-[70vh]"
                    />
                  </div>
                )}

                <div className="mt-4 flex flex-col sm:flex-row sm:justify-end gap-3">
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="cursor-pointer rounded-2xl px-5 py-3 font-extrabold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 transition shadow-lg shadow-orange-500/20 text-center"
                    >
                      Open in new tab
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={onClose}
                    className="cursor-pointer rounded-2xl px-5 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                  >
                    Close
                  </button>
                </div>

                <p className="mt-4 text-xs text-gray-600 dark:text-gray-400">
                  Tip: If your reports are blobs (Object URLs), they are only
                  valid in this browser session.
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
