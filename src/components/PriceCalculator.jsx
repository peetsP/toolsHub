import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaShieldAlt,
  FaClock,
  FaTrashAlt,
  FaHeadset,
  FaCheckCircle,
  FaTimes,
  FaMobileAlt,
  FaReceipt,
  FaTag,
} from "react-icons/fa";

const formatKSH = (n) => `KSH ${n.toLocaleString()}`;

const TIERS = [
  { qty: 1, unit: 70, badge: "" },
  { qty: 5, unit: 65, badge: "Starter" },
  { qty: 10, unit: 60, badge: "Popular" },
  { qty: 20, unit: 55, badge: "Best value" },
];

const Pill = ({ children }) => (
  <span className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
    <FaCheckCircle className="text-orange-600" />
    {children}
  </span>
);

// Modal animations (same “beautiful popup” vibe)
const backdrop = { hidden: { opacity: 0 }, visible: { opacity: 1 } };
const modalAnim = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.18 } },
  exit: { opacity: 0, y: 18, scale: 0.98, transition: { duration: 0.15 } },
};

// Phone helpers (Kenya)
const normalizePhone = (input) => input.replace(/[^\d+]/g, "").trim();
const isValidKenyaPhone = (p) => {
  const s = normalizePhone(p);
  return (
    /^0(7|1)\d{8}$/.test(s) ||
    /^254(7|1)\d{8}$/.test(s) ||
    /^\+254(7|1)\d{8}$/.test(s)
  );
};
const formatPhoneForDisplay = (p) => {
  const s = normalizePhone(p);
  if (s.startsWith("+")) return s;
  if (s.startsWith("254")) return `+${s}`;
  if (s.startsWith("0")) return `+254${s.slice(1)}`;
  return s;
};

export default function PricingCards() {
  const [selected, setSelected] = useState(10);

  // M-Pesa modal state
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [isPaying, setIsPaying] = useState(false);

  const active = useMemo(
    () => TIERS.find((t) => t.qty === selected) || TIERS[2],
    [selected],
  );

  const total = active.qty * active.unit;
  const baseline = active.qty * TIERS[0].unit;
  const savings = Math.max(0, baseline - total);

  const orderRef = useMemo(() => {
    const base = Date.now().toString(36).toUpperCase();
    return `ORD-${base.slice(-7)}`;
  }, [selected]);

  const openPay = () => {
    setPhoneError("");
    setIsPayOpen(true);
  };

  const closePay = () => {
    setIsPayOpen(false);
    setPhoneError("");
    setIsPaying(false);
  };

  const onPay = async () => {
    if (!isValidKenyaPhone(phone)) {
      setPhoneError(
        "Enter a valid M-Pesa number (e.g. 07XXXXXXXX, 01XXXXXXXX, +2547XXXXXXXX).",
      );
      return;
    }

    setPhoneError("");
    setIsPaying(true);

    try {
      // ✅ Simulate STK push initiation (replace with backend call later)
      await new Promise((r) => setTimeout(r, 1200));

      console.log("STK Push:", {
        phone: formatPhoneForDisplay(phone),
        amount: total,
        package: active,
        reference: orderRef,
      });

      setIsPaying(false);
      closePay();
      alert(
        "STK Push sent! Check your phone and enter your M-Pesa PIN to complete payment.",
      );
    } catch (e) {
      setIsPaying(false);
      setPhoneError("Failed to start payment. Please try again.");
    }
  };

  return (
    <section
      id="pricing"
      className="relative overflow-hidden bg-orange-100 dark:bg-[#1f1d2b] py-16 px-6 lg:px-20 mx-5 rounded-2xl"
    >
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="inline-flex items-center mb-2 text-orange-500 font-semibold uppercase tracking-wide">
            Pricing
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
            Choose Your Bundle
          </h2>
          <p className="mt-3 text-gray-700 dark:text-gray-300">
            Clear bundles, no hidden fees. Pick one and proceed instantly.
          </p>
        </div>

        {/* Trust / value pills */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Pill>
            <FaShieldAlt className="text-orange-600" /> Secure handling
          </Pill>
          <Pill>
            <FaClock className="text-orange-600" /> Delivery in minutes
          </Pill>
          <Pill>
            <FaTrashAlt className="text-orange-600" /> Non Repository
          </Pill>
          <Pill>
            <FaHeadset className="text-orange-600" /> 24/7 support
          </Pill>
        </div>

        {/* Cards */}
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TIERS.map((t) => {
            const isActive = t.qty === selected;
            const tierTotal = t.qty * t.unit;
            const tierSavings = Math.max(0, t.qty * TIERS[0].unit - tierTotal);

            return (
              <button
                key={t.qty}
                type="button"
                onClick={() => setSelected(t.qty)}
                className={`cursor-pointer text-left rounded-2xl border transition p-6 shadow-sm backdrop-blur
                  ${
                    isActive
                      ? "border-transparent bg-gradient-to-b from-white/80 to-white/60 dark:from-white/10 dark:to-white/5 ring-2 ring-orange-400/50"
                      : "border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10"
                  }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                      {t.qty} doc{t.qty > 1 ? "s" : ""}
                    </div>
                    <div className="mt-1 text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500">
                      {formatKSH(t.unit)}
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                        {" "}
                        / doc
                      </span>
                    </div>
                  </div>

                  {!!t.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded-full border
                        ${
                          t.badge === "Best value"
                            ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-500/10 dark:text-green-300 dark:border-green-500/20"
                            : "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/20"
                        }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </div>

                <div className="mt-4 text-sm text-gray-700 dark:text-gray-300">
                  Total:{" "}
                  <span className="font-bold">{formatKSH(tierTotal)}</span>
                </div>

                <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                  {tierSavings > 0
                    ? `Save ${formatKSH(tierSavings)} vs single rate`
                    : "—"}
                </div>

                <div className="mt-5">
                  <div
                    className={`w-full rounded-full px-5 py-3 font-bold text-center transition
                      ${
                        isActive
                          ? "bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg shadow-orange-500/25"
                          : "border border-orange-300/60 dark:border-white/10 bg-white/70 dark:bg-white/5 text-gray-900 dark:text-white"
                      }`}
                  >
                    {isActive ? "Selected" : "Choose"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Summary */}
        <div className="mt-8 mx-auto max-w-3xl rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Selected bundle
            </div>
            <div className="text-lg font-extrabold text-gray-900 dark:text-white">
              {active.qty} doc{active.qty > 1 ? "s" : ""} •{" "}
              {formatKSH(active.unit)} / doc
            </div>
            <div className="text-sm text-gray-700 dark:text-gray-300 mt-1">
              Total: <span className="font-bold">{formatKSH(total)}</span>
              {savings > 0 && (
                <span className="ml-2 text-green-600 font-semibold">
                  (Save {formatKSH(savings)})
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={openPay}
            className="cursor-pointer w-full sm:w-auto rounded-full px-8 py-4 font-bold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 transition shadow-lg shadow-orange-500/25"
          >
            Proceed →
          </button>
        </div>

        <p className="mt-3 text-xs text-gray-600 dark:text-gray-400 text-center">
          No hidden fees • Instant confirmation • Support available 24/7
        </p>
      </div>

      {/* ===== M-PESA POPUP MODAL ===== */}
      <AnimatePresence>
        {isPayOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            {/* Overlay */}
            <div
              className="absolute inset-0 bg-black/40"
              onClick={closePay}
              aria-hidden
            />

            {/* Modal */}
            <motion.div
              variants={modalAnim}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-[#101018] border border-orange-200/60 dark:border-white/10 shadow-2xl"
              role="dialog"
              aria-modal="true"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-orange-100 dark:border-white/10">
                <div>
                  <h4 className="text-lg font-extrabold text-gray-900 dark:text-white">
                    Pay with M-Pesa
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    You will receive an STK prompt on your phone.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closePay}
                  className="h-10 w-10 rounded-full flex items-center justify-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition"
                  aria-label="Close"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Body */}
              <div className="p-5">
                {/* Summary box */}
                <div className="rounded-xl border border-orange-200/70 dark:border-white/10 bg-orange-50/60 dark:bg-white/5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                        <FaReceipt className="text-orange-600" />
                        Payment Summary
                      </div>

                      <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 space-y-1">
                        <div className="flex justify-between gap-4">
                          <span>Bundle</span>
                          <span className="font-semibold">
                            {active.qty} docs
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Rate</span>
                          <span className="font-semibold">
                            {formatKSH(active.unit)} / doc
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>Subtotal</span>
                          <span className="font-semibold">
                            {formatKSH(total)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span>You save</span>
                          <span
                            className={`font-semibold ${
                              savings > 0
                                ? "text-green-600"
                                : "text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {savings > 0 ? formatKSH(savings) : "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1 rounded-full border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
                        <FaTag className="text-orange-600" />
                        {active.badge || "Bundle"}
                      </div>
                      <div className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                        Ref
                      </div>
                      <div className="font-extrabold text-gray-900 dark:text-white">
                        {orderRef}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Phone input */}
                <div className="mt-4">
                  <label className="text-sm font-semibold text-gray-900 dark:text-white">
                    M-Pesa phone number
                  </label>
                  <div className="mt-2 flex items-center gap-2 rounded-full border border-orange-300/70 dark:border-white/10 bg-white/80 dark:bg-white/5 px-4 py-3">
                    <FaMobileAlt className="text-orange-600" />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 07XXXXXXXX or +2547XXXXXXXX"
                      className="w-full bg-transparent outline-none text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400"
                      inputMode="tel"
                      autoFocus
                    />
                  </div>
                  {phoneError && (
                    <p className="mt-2 text-sm text-red-600">{phoneError}</p>
                  )}
                  <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                    Ensure the number is active and has M-Pesa enabled.
                  </p>
                </div>

                {/* Mini assurance grid */}
                <div className="mt-4 grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                      <FaClock className="text-orange-600" /> Prompt time
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Usually 5–15 seconds.
                    </div>
                  </div>
                  <div className="rounded-xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                      <FaHeadset className="text-orange-600" /> Help
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                      Support available 24/7.
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={closePay}
                    className="rounded-full px-6 py-3 font-semibold border border-orange-300/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={onPay}
                    disabled={isPaying}
                    className={`rounded-full px-7 py-3 font-bold text-white transition
                      ${
                        isPaying
                          ? "bg-gray-300 dark:bg-white/10 text-gray-600 dark:text-gray-400 cursor-not-allowed"
                          : "bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-lg shadow-orange-500/25"
                      }`}
                  >
                    {isPaying ? "Sending STK Prompt..." : "Pay with M-Pesa"}
                  </button>
                </div>

                <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">
                  By continuing, you agree to a payment request of{" "}
                  <span className="font-semibold">{formatKSH(total)}</span>.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
