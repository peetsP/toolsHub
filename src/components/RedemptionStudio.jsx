// src/components/RedemptionStudio.jsx
import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function RedemptionStudio() {
  const [prefix, setPrefix] = useState("TH");
  const [credits, setCredits] = useState(10);
  const [days, setDays] = useState(30);
  const [count, setCount] = useState(12);

  const [reveal, setReveal] = useState(false);
  const [rows, setRows] = useState([]);
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const { data, error } = await supabase
      .from("redemption_codes")
      .select("id,code,credits,expires_at,created_at,redeemed_at,redeemed_by")
      .order("created_at", { ascending: false })
      .limit(500);

    if (!error) setRows(data || []);
  };

  useEffect(() => {
    refresh();
  }, []);

  const summary = useMemo(() => {
    const total = rows.length;
    const redeemed = rows.filter((r) => !!r.redeemed_at).length;
    return { total, redeemed, active: total - redeemed };
  }, [rows]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  // ✅ NEW WORKING: always sends Authorization Bearer token explicitly
  const onGenerate = async () => {
    setBusy(true);
    try {
      // Get a valid session token (retry once to dodge rare lock timing)
      const getToken = async () => {
        for (let i = 0; i < 2; i++) {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          const token = data?.session?.access_token;
          if (token) return token;
          await new Promise((r) => setTimeout(r, 120));
        }
        throw new Error("Not logged in");
      };

      const token = await getToken();

      const { data, error } = await supabase.functions.invoke(
        "generate-codes",
        {
          body: {
            prefix,
            credits: Number(credits),
            expiresInDays: Number(days),
            count: Number(count),
          },
          // ✅ Explicit header (your Edge Function requires it)
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (error) {
        let status =
          error?.context?.response?.status ||
          error?.context?.status ||
          error?.status;

        let details = "";
        try {
          if (error?.context?.response) {
            details = await error.context.response.clone().text();
          }
        } catch {}

        throw new Error(
          `Edge Function error${status ? ` (${status})` : ""}: ${details || error.message}`,
        );
      }

      if (!data?.ok) throw new Error(data?.message || "Failed to generate.");

      showToast(`Generated ${data.codes?.length || 0} codes.`);
      await refresh();
    } catch (e) {
      showToast(e?.message || "Failed to generate codes.");
    } finally {
      setBusy(false);
    }
  };

  const onCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied successfully ✅");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast("Copied successfully ✅");
    }
  };

  const copyAll = () => onCopy(rows.map((r) => r.code).join("\n"));

  const onDelete = async (id) => {
    const ok = window.confirm("Delete this code?");
    if (!ok) return;

    const { error } = await supabase
      .from("redemption_codes")
      .delete()
      .eq("id", id);
    if (error) return showToast(error.message);

    showToast("Deleted.");
    refresh();
  };

  const onPurge = async () => {
    const ok = window.confirm("Delete ALL codes? This cannot be undone.");
    if (!ok) return;

    const { error } = await supabase
      .from("redemption_codes")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (error) return showToast(error.message);

    showToast("Purged all codes.");
    refresh();
  };

  const mask = (code) => {
    if (reveal) return code;
    const s = String(code || "");
    if (s.length < 12) return s;
    return `${s.slice(0, 6)}…${s.slice(-4)}`;
  };

  return (
    <section className="w-full">
      <div className="relative mx-auto max-w-7xl px-6 lg:px-12 py-10">
        {/* Header */}
        <div className="rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur shadow-xl shadow-orange-500/10 p-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-orange-700 dark:text-orange-300">
                Redemption Studio (Super Admin)
              </div>
              <h1 className="mt-2 text-2xl md:text-3xl font-extrabold">
                Generate & Manage Codes
              </h1>
              <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                Codes are stored in the database and redeem updates credits
                server-side.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
                Total:{" "}
                <span className="font-extrabold ml-1">{summary.total}</span>
              </span>
              <span className="text-xs font-semibold px-3 py-1 rounded-full border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
                Active:{" "}
                <span className="font-extrabold ml-1">{summary.active}</span>
              </span>
              <span className="text-xs font-semibold px-3 py-1 rounded-full border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
                Redeemed:{" "}
                <span className="font-extrabold ml-1">{summary.redeemed}</span>
              </span>
            </div>
          </div>

          {toast && (
            <div className="mt-4 rounded-2xl border border-green-200/70 dark:border-green-500/20 bg-green-50/80 dark:bg-green-500/10 px-4 py-3 text-sm text-green-800 dark:text-green-200 font-extrabold shadow-lg shadow-green-500/10">
              {toast}
            </div>
          )}
        </div>

        {/* Generator */}
        <div className="mt-6 rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur p-6">
          <div className="text-lg font-extrabold">Code Generator</div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
            <Field label="Prefix">
              <input
                value={prefix}
                onChange={(e) => setPrefix(e.target.value)}
                className="w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
              />
            </Field>

            <Field label="Credits per code">
              <input
                type="number"
                min={1}
                max={1000000}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
              />
            </Field>

            <Field label="Expires (days)">
              <input
                type="number"
                min={1}
                max={365}
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
              />
            </Field>

            <Field label="How many">
              <input
                type="number"
                min={1}
                max={500}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                className="w-full rounded-2xl px-4 py-3 border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 outline-none"
              />
            </Field>

            <button
              type="button"
              onClick={onGenerate}
              disabled={busy}
              className={`w-full rounded-2xl px-5 py-3 font-extrabold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-lg shadow-orange-500/25
                ${busy ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
            >
              {busy ? "Generating..." : "Generate"}
            </button>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
              <input
                type="checkbox"
                checked={reveal}
                onChange={(e) => setReveal(e.target.checked)}
              />
              Reveal full codes
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={copyAll}
                className="cursor-pointer rounded-2xl px-4 py-2 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
              >
                Copy all
              </button>

              <button
                type="button"
                onClick={onPurge}
                className="cursor-pointer rounded-2xl px-4 py-2 font-extrabold text-white bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 shadow-lg shadow-red-500/25"
              >
                Purge all
              </button>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="mt-6 rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur overflow-hidden">
          <div className="p-6 border-b border-orange-200/60 dark:border-white/10">
            <div className="text-lg font-extrabold">Generated Codes</div>
            <div className="text-sm text-gray-700 dark:text-gray-300 mt-1">
              Click a code to copy. Delete removes it from the database.
            </div>
          </div>

          <div className="p-6">
            {rows.length === 0 ? (
              <div className="text-sm text-gray-700 dark:text-gray-300">
                No codes yet.
              </div>
            ) : (
              <div className="space-y-3">
                {rows.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onCopy(r.code)}
                        className="cursor-pointer text-left font-extrabold text-gray-900 dark:text-white truncate"
                        title="Copy"
                      >
                        {mask(r.code)}
                      </button>

                      <div className="mt-2 text-xs text-gray-700 dark:text-gray-300 flex flex-wrap gap-x-3 gap-y-1">
                        <span>Credits: {r.credits}</span>
                        <span>
                          Created: {new Date(r.created_at).toLocaleString()}
                        </span>
                        <span>
                          Expires: {new Date(r.expires_at).toLocaleString()}
                        </span>
                        <span>
                          Status:{" "}
                          <span
                            className={`font-bold ${
                              r.redeemed_at
                                ? "text-green-700 dark:text-green-300"
                                : "text-orange-700 dark:text-orange-300"
                            }`}
                          >
                            {r.redeemed_at ? "Redeemed" : "Active"}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onCopy(r.code)}
                        className="cursor-pointer rounded-2xl px-4 py-2 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(r.id)}
                        className="cursor-pointer rounded-2xl px-4 py-2 font-extrabold text-white bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 shadow-lg shadow-red-500/25"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <div className="text-xs font-semibold text-gray-700 dark:text-gray-300">
        {label}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
