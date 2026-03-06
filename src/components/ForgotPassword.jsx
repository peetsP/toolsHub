import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, ArrowLeft, ShieldCheck } from "lucide-react";

const ForgotPassword = () => {
  const [sent, setSent] = useState(false);

  return (
    <section className="relative min-h-[80vh] bg-white dark:bg-black text-black dark:text-white transition-colors duration-300 flex items-center px-4 sm:px-6 lg:px-14 overflow-hidden">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-28 -left-28 h-[40rem] w-[40rem] rounded-full blur-3xl opacity-25 dark:opacity-15"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,165,0,0.35), transparent 72%)",
          }}
        />
        <div
          className="absolute -bottom-28 -right-28 h-[36rem] w-[36rem] rounded-full blur-3xl opacity-20 dark:opacity-10"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,99,71,0.30), transparent 72%)",
          }}
        />
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.06] dark:opacity-[0.10]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="grid-forgot"
              width="44"
              height="44"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.6"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-forgot)" />
        </svg>
      </div>

      <div className="relative mx-auto w-full max-w-6xl">
        <div className="grid lg:grid-cols-12 items-center gap-10">
          {/* LEFT: Brand panel */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 text-orange-600 dark:text-orange-300 text-xs font-semibold">
              <ShieldCheck size={14} />
              Account Recovery
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.06]">
              Reset your password —{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500">
                safely
              </span>
              .
            </h1>

            <p className="mt-4 text-gray-700 dark:text-gray-300 max-w-xl leading-relaxed">
              Enter your email and we’ll send you a secure reset link. No
              stress, you’ll be back in seconds.
            </p>

            <div className="mt-7 grid sm:grid-cols-3 gap-3 max-w-xl">
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Secure link
                </div>
                <div className="mt-1 text-lg font-extrabold">Encrypted</div>
              </div>
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Delivery
                </div>
                <div className="mt-1 text-lg font-extrabold">Instant</div>
              </div>
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Support
                </div>
                <div className="mt-1 text-lg font-extrabold">24/7</div>
              </div>
            </div>
          </div>

          {/* RIGHT: Recovery card */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/75 dark:bg-[#1f1d2b]/70 backdrop-blur shadow-2xl shadow-orange-500/10">
              {/* Top gradient bar */}
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500" />

              {/* Soft inner glow */}
              <div
                aria-hidden
                className="pointer-events-none absolute -top-24 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full blur-3xl opacity-30 dark:opacity-20"
                style={{
                  background:
                    "radial-gradient(closest-side, rgba(255,165,0,0.35), transparent 70%)",
                }}
              />

              <div className="relative p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold">
                      Forgot Password
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      We’ll email you a reset link.
                    </p>
                  </div>

                  <div className="hidden sm:inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                    Secure
                  </div>
                </div>

                {!sent ? (
                  <form
                    className="mt-7 space-y-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSent(true); // UI-only (you'll wire backend later)
                    }}
                  >
                    {/* Email */}
                    <div className="rounded-2xl border border-gray-300 dark:border-white/10 bg-white dark:bg-zinc-800/70 px-4 py-3 focus-within:ring-2 focus-within:ring-orange-500/60 transition">
                      <div className="text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                        Email
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail size={18} className="text-gray-500" />
                        <input
                          type="email"
                          placeholder="you@example.com"
                          className="w-full bg-transparent outline-none text-sm"
                          required
                        />
                      </div>
                    </div>

                    {/* CTA */}
                    <button
                      type="submit"
                      className="w-full rounded-2xl px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-500/20 transition
                        bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500
                        hover:from-orange-500 hover:via-amber-400 hover:to-rose-400
                        inline-flex items-center justify-center gap-2"
                    >
                      Send reset link <ArrowRight size={18} />
                    </button>

                    <Link
                      to="/login"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition"
                    >
                      <ArrowLeft size={18} />
                      Back to login
                    </Link>

                    <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
                      Check your spam folder if you don’t see it.
                    </p>
                  </form>
                ) : (
                  <div className="mt-7">
                    <div className="rounded-2xl border border-green-200 dark:border-green-500/20 bg-green-50 dark:bg-green-500/10 p-4">
                      <div className="font-extrabold text-green-800 dark:text-green-200">
                        Link sent ✅
                      </div>
                      <p className="mt-1 text-sm text-green-700 dark:text-green-200/80">
                        If the email exists, you’ll receive a reset link
                        shortly.
                      </p>
                    </div>

                    <div className="mt-4 grid gap-3">
                      <button
                        type="button"
                        onClick={() => setSent(false)}
                        className="w-full rounded-2xl px-6 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition"
                      >
                        Send again
                      </button>

                      <Link
                        to="/login"
                        className="w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-500/20 transition
                          bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500
                          hover:from-orange-500 hover:via-amber-400 hover:to-rose-400"
                      >
                        Back to login <ArrowRight size={18} />
                      </Link>
                    </div>

                    <p className="mt-4 text-xs text-gray-600 dark:text-gray-400 text-center">
                      For help, use the Contact section on the homepage.
                    </p>
                  </div>
                )}

                {/* Memorable footer line */}
                <div className="mt-6 rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 px-4 py-3">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    Your account stays protected — recovery is{" "}
                    <span className="font-semibold">secure</span> and{" "}
                    <span className="font-semibold">simple</span>.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-600 dark:text-gray-400 text-center">
              Secure recovery • Fast email delivery • No stress
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ForgotPassword;
