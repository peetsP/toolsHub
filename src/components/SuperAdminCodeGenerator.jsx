// src/components/SuperAdminCodeGenerator.jsx
import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Trash2, Copy, Ban, Download } from "lucide-react";
import {
  generateCodes,
  loadCodes,
  revokeCode,
  deleteCode,
  purgeAllCodes,
  maskCode,
} from "../utils/redemptionStore";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

function statusPill(s) {
  const base =
    "px-3 py-1 rounded-full text-xs font-extrabold border inline-flex items-center gap-2";
  if (s === "active")
    return `${base} border-green-200 bg-green-50 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-200`;
  if (s === "redeemed")
    return `${base} border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-200`;
  if (s === "revoked")
    return `${base} border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200`;
  if (s === "expired")
    return `${base} border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200`;
  return `${base} border-gray-200 bg-white text-gray-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-200`;
}

export default function SuperAdminCodeGenerator() {
  const [rows, setRows] = useState(() => loadCodes());

  const [count, setCount] = useState(10);
  const [credits, setCredits] = useState(10);
  const [daysValid, setDaysValid] = useState(30);
  const [note, setNote] = useState("");

  const refresh = () => setRows(loadCodes());

  useEffect(() => {
    refresh();
    const onChange = () => refresh();
    window.addEventListener("redeemCodesChanged", onChange);
    return () => window.removeEventListener("redeemCodesChanged", onChange);
  }, []);

  const activeCount = useMemo(
    () => rows.filter((r) => r.status === "active").length,
    [rows],
  );

  const onGenerate = async () => {
    const c = Math.max(1, Math.min(500, Number(count) || 1));
    const cr = Math.max(1, Math.min(500, Number(credits) || 1));
    const d = Math.max(0, Math.min(365, Number(daysValid) || 0));

    const exp =
      d > 0
        ? new Date(Date.now() + d * 24 * 60 * 60 * 1000).toISOString()
        : null;

    await generateCodes({
      count: c,
      credits: cr,
      expiresAt: exp,
      note: note.trim(),
    });

    setNote("");
    refresh();
  };

  const copyAllActive = async () => {
    const active = rows.filter((r) => r.status === "active").map((r) => r.code);
    if (!active.length) return alert("No active codes to copy.");
    await navigator.clipboard.writeText(active.join("\n"));
    alert(`Copied ${active.length} codes.`);
  };

  const exportCSV = () => {
    const header = [
      "code",
      "credits",
      "status",
      "createdAt",
      "expiresAt",
      "redeemedAt",
      "redeemedBy",
      "note",
    ];
    const lines = [header.join(",")];

    for (const r of rows) {
      const vals = [
        r.code,
        r.credits,
        r.status,
        r.createdAt,
        r.expiresAt || "",
        r.redeemedAt || "",
        r.redeemedBy || "",
        (r.note || "").replaceAll('"', '""'),
      ].map((v) => `"${String(v ?? "")}"`);
      lines.push(vals.join(","));
    }

    const blob = new Blob([lines.join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `redemption_codes_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const doPurge = () => {
    const ok = window.confirm(
      "Delete ALL redemption codes? This cannot be undone.",
    );
    if (!ok) return;
    purgeAllCodes();
    refresh();
  };

  return (
    <motion.section
      variants={fadeUp}
      initial="initial"
      animate="animate"
      className="rounded-3xl border-2 border-orange-400/80 dark:border-orange-500/30 bg-white dark:bg-[#14121b] shadow-2xl shadow-orange-500/20 overflow-hidden relative"
    >
      <div className="absolute left-0 top-0 h-full w-2 bg-gradient-to-b from-orange-600 via-amber-500 to-rose-500" />

      <div className="p-6 border-b border-orange-200/60 dark:border-white/10 flex items-start justify-between gap-4">
        <div className="pl-2">
          <div className="text-xl font-black">Redemption Codes</div>
          <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Generate one-time codes for WhatsApp orders • Track redemption &
            revoke if needed
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyAllActive}
            className="cursor-pointer rounded-2xl px-4 py-2 text-sm font-black border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white transition"
          >
            Copy active ({activeCount})
          </button>

          <button
            type="button"
            onClick={exportCSV}
            className="cursor-pointer rounded-2xl px-4 py-2 text-sm font-black border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white transition inline-flex items-center gap-2"
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            type="button"
            onClick={doPurge}
            className="cursor-pointer rounded-2xl px-4 py-2 text-sm font-black text-white
              bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400
              shadow-lg shadow-red-500/25 inline-flex items-center gap-2"
          >
            <Trash2 size={16} />
            Delete All
          </button>
        </div>
      </div>

      {/* Generator form */}
      <div className="p-6">
        <div className="grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-3">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Count (max 500)
            </label>
            <input
              type="number"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="mt-2 w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Credits per code
            </label>
            <input
              type="number"
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              className="mt-2 w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Validity (days, 0 = never)
            </label>
            <input
              type="number"
              value={daysValid}
              onChange={(e) => setDaysValid(e.target.value)}
              className="mt-2 w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
            />
          </div>

          <div className="lg:col-span-3">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
              Note (optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Feb promo batch"
              className="mt-2 w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onGenerate}
            className="cursor-pointer rounded-2xl px-6 py-3 font-extrabold text-white
              bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400
              shadow-lg shadow-orange-500/25"
          >
            Generate codes
          </button>
        </div>

        {/* Codes table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[1040px]">
            <thead className="text-xs uppercase text-gray-600 dark:text-gray-400">
              <tr className="border-b border-orange-200/50 dark:border-white/10">
                <th className="py-3 pr-4">Code</th>
                <th className="py-3 pr-4">Credits</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Created</th>
                <th className="py-3 pr-4">Expires</th>
                <th className="py-3 pr-4">Redeemed</th>
                <th className="py-3 pr-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td
                    className="py-6 text-gray-600 dark:text-gray-400"
                    colSpan={7}
                  >
                    No codes yet. Generate your first batch above.
                  </td>
                </tr>
              ) : (
                rows
                  .slice()
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .map((r) => (
                    <tr
                      key={r.id}
                      className="border-b border-orange-200/40 dark:border-white/10"
                    >
                      <td className="py-4 pr-4">
                        <div className="font-extrabold text-gray-900 dark:text-white">
                          {r.code}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          Note: {r.note || "—"} • Masked: {maskCode(r.code)}
                        </div>
                      </td>

                      <td className="py-4 pr-4 font-semibold text-gray-900 dark:text-white">
                        {r.credits}
                      </td>

                      <td className="py-4 pr-4">
                        <span className={statusPill(r.status)}>
                          {r.status.toUpperCase()}
                        </span>
                      </td>

                      <td className="py-4 pr-4 text-gray-700 dark:text-gray-300">
                        {fmtDate(r.createdAt)}
                      </td>

                      <td className="py-4 pr-4 text-gray-700 dark:text-gray-300">
                        {fmtDate(r.expiresAt)}
                      </td>

                      <td className="py-4 pr-4 text-gray-700 dark:text-gray-300">
                        {r.redeemedAt ? fmtDate(r.redeemedAt) : "—"}
                        {r.redeemedBy ? (
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            by {r.redeemedBy}
                          </div>
                        ) : null}
                      </td>

                      <td className="py-4 pr-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              await navigator.clipboard.writeText(r.code);
                              alert("Copied code.");
                            }}
                            className="cursor-pointer inline-flex items-center justify-center h-9 w-9 rounded-xl border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 transition dark:border-white/10 dark:bg-white/5 dark:text-orange-200"
                            title="Copy"
                          >
                            <Copy size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const ok = window.confirm("Revoke this code?");
                              if (!ok) return;
                              const ok2 = revokeCode(r.id);
                              if (!ok2)
                                alert(
                                  "Cannot revoke (maybe already redeemed).",
                                );
                              refresh();
                            }}
                            className="cursor-pointer inline-flex items-center justify-center h-9 w-9 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                            title="Revoke"
                          >
                            <Ban size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const ok = window.confirm(
                                "Delete this code record?",
                              );
                              if (!ok) return;
                              deleteCode(r.id);
                              refresh();
                            }}
                            className="cursor-pointer inline-flex items-center justify-center h-9 w-9 rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition dark:border-white/10 dark:bg-white/5 dark:text-gray-200"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-gray-600 dark:text-gray-400">
          Security note: this demo validates on the client. Production should
          validate on the server with an HMAC secret.
        </p>
      </div>
    </motion.section>
  );
}
