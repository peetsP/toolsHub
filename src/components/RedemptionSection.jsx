// src/components/RedemptionSection.jsx
import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaShieldAlt,
  FaClock,
  FaHeadset,
  FaCheckCircle,
  FaTimes,
  FaWhatsapp,
  FaKey,
  FaTicketAlt,
} from "react-icons/fa";
import { fetchMyCredits, redeemCredits } from "../utils/creditsService";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.45 } },
};

const backdrop = { hidden: { opacity: 0 }, visible: { opacity: 1 } };
const modalAnim = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, y: 18, scale: 0.98, transition: { duration: 0.15 } },
};

const Pill = ({ children }) => (
  <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
    <FaCheckCircle className="text-orange-600" />
    {children}
  </span>
);

function openWhatsApp({ phoneE164, message }) {
  const text = encodeURIComponent(message || "");
  const link = `https://wa.me/${phoneE164}?text=${text}`;
  window.open(link, "_blank", "noopener,noreferrer");
}

export default function RedemptionSection() {
  const [credits, setCredits] = useState(0);

  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const c = await fetchMyCredits();
        if (alive) setCredits(c);
      } catch {
        if (alive) setCredits(0);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const cleaned = useMemo(() => {
    return String(code || "")
      .replace(/\s+/g, " ")
      .toUpperCase()
      .trim();
  }, [code]);

  const openModal = () => {
    setErr("");
    setSuccess(null);
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setErr("");
    setBusy(false);
    setSuccess(null);
  };

  const onRedeem = async () => {
    if (!cleaned) {
      setErr("Paste your redemption code.");
      return;
    }

    setErr("");
    setBusy(true);
    setSuccess(null);

    try {
      const res = await redeemCredits(cleaned);

      if (!res?.ok) {
        setErr(res?.message || "Failed to redeem.");
        return;
      }

      setCredits(res.new_credits ?? 0);
      setSuccess({ ok: true, added: res.added, newCredits: res.new_credits });
      setCode("");
    } catch (e) {
      setErr(e?.message || "Failed to redeem.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="redeem"
      className="relative overflow-hidden bg-orange-100 dark:bg-[#1f1d2b] py-16 px-6 lg:px-20 mx-5 rounded-2xl"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          variants={fadeUp}
          initial="initial"
          animate="animate"
          className="text-center max-w-2xl mx-auto"
        >
          <p className="inline-flex items-center mb-2 text-orange-500 font-semibold uppercase tracking-wide">
            Redemption
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
            Redeem a Code to Get Credits
          </h2>
          <p className="mt-3 text-gray-700 dark:text-gray-300">
            Order a redemption code via WhatsApp, then paste it here to load
            your scan credits.
          </p>
        </motion.div>

        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Pill>
            <FaShieldAlt className="text-orange-600" /> Codes are one-time use
          </Pill>
          <Pill>
            <FaClock className="text-orange-600" /> Activation is instant
          </Pill>
          <Pill>
            <FaHeadset className="text-orange-600" /> Support 24/7
          </Pill>
        </div>

        <div className="mt-10 mx-auto max-w-3xl rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Your balance
            </div>
            <div className="text-2xl font-extrabold text-gray-900 dark:text-white">
              {credits}{" "}
              <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                credits
              </span>
            </div>
            <div className="text-sm text-gray-700 dark:text-gray-300 mt-1">
              Each credit = 1 document scan.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={() =>
                openWhatsApp({
                  phoneE164: "254700000000",
                  message:
                    "Hi ToolsHub! I want to buy a redemption code.\n\nBundle (credits):\nName:\nEmail:\n",
                })
              }
              className="cursor-pointer w-full sm:w-auto rounded-full px-6 py-3 font-bold text-white
                bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400
                shadow-lg shadow-green-500/25 inline-flex items-center justify-center gap-2"
            >
              <FaWhatsapp />
              Order via WhatsApp
            </button>

            <button
              type="button"
              onClick={openModal}
              className="cursor-pointer w-full sm:w-auto rounded-full px-6 py-3 font-bold text-white
                bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400
                shadow-lg shadow-orange-500/25 inline-flex items-center justify-center gap-2"
            >
              <FaTicketAlt />
              Redeem code
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-gray-600 dark:text-gray-400 text-center">
          Tip: Codes are one-time use and can expire.
        </p>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            variants={backdrop}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            <div
              className="absolute inset-0 bg-black/40"
              onClick={closeModal}
              aria-hidden
            />

            <motion.div
              variants={modalAnim}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#101018] border border-orange-200/60 dark:border-white/10 shadow-2xl"
              role="dialog"
              aria-modal="true"
            >
              <div className="flex items-center justify-between p-5 border-b border-orange-100 dark:border-white/10">
                <div>
                  <h4 className="text-lg font-extrabold text-gray-900 dark:text-white">
                    Redeem Code
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Paste your ToolsHub code exactly as received.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer h-10 w-10 rounded-full flex items-center justify-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition"
                  aria-label="Close"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="p-5">
                <div className="rounded-xl border border-orange-200/70 dark:border-white/10 bg-orange-50/60 dark:bg-white/5 p-4">
                  <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                    <FaKey className="text-orange-600" />
                    Redemption code
                  </div>

                  <div className="mt-3 flex items-center gap-2 rounded-full border border-orange-300/70 dark:border-white/10 bg-white/80 dark:bg-white/5 px-4 py-3">
                    <input
                      value={code}
                      onChange={(e) => {
                        setCode(e.target.value);
                        if (err) setErr("");
                        if (success) setSuccess(null);
                      }}
                      placeholder="e.g. TH-ABCDE-12345-FGHIJ-67890"
                      className="w-full bg-transparent outline-none text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400"
                      autoFocus
                    />
                  </div>

                  {err && <p className="mt-2 text-sm text-red-600">{err}</p>}

                  {success?.ok && (
                    <div className="mt-3 rounded-xl border border-green-200/70 dark:border-green-500/20 bg-green-50/70 dark:bg-green-500/10 p-3">
                      <div className="text-sm font-extrabold text-green-700 dark:text-green-200">
                        ✅ Redeemed successfully
                      </div>
                      <div className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                        Added <span className="font-bold">{success.added}</span>{" "}
                        credits • New balance{" "}
                        <span className="font-bold">{success.newCredits}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="cursor-pointer rounded-full px-6 py-3 font-semibold border border-orange-300/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    onClick={onRedeem}
                    disabled={busy}
                    className={`cursor-pointer rounded-full px-7 py-3 font-bold text-white transition inline-flex items-center justify-center gap-2
                      ${
                        busy
                          ? "bg-gray-300 dark:bg-white/10 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                          : "bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-lg shadow-orange-500/25"
                      }`}
                  >
                    <FaTicketAlt />
                    {busy ? "Redeeming..." : "Redeem"}
                  </button>
                </div>

                <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">
                  Codes are one-time use and may expire.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
