// src/pages/Login.jsx
import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";

const Login = () => {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);

  // ✅ controlled inputs
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [remember, setRemember] = useState(true);

  // ✅ feedback
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [okMsg, setOkMsg] = useState("");

  const cleanedEmail = useMemo(
    () =>
      String(email || "")
        .trim()
        .toLowerCase(),
    [email],
  );

  const validate = () => {
    if (!cleanedEmail) return "Please enter your email.";
    if (!/^\S+@\S+\.\S+$/.test(cleanedEmail))
      return "Please enter a valid email address.";
    if (!pass) return "Please enter your password.";
    return "";
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setOkMsg("");

    const msg = validate();
    if (msg) {
      setErr(msg);
      return;
    }

    setBusy(true);

    // ✅ Supabase persists sessions by default.
    // If you want "Remember me" behavior like SaaS:
    // - remember=true  => keep default persistence
    // - remember=false => sign in then immediately set short-lived session behavior by signing out on tab close is complex.
    // Simple approach: if remember=false, we sign in normally but you can implement "session" storage manually later.
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanedEmail,
      password: pass,
    });

    setBusy(false);

    if (error) {
      // Common: "Email not confirmed"
      if (
        String(error.message || "")
          .toLowerCase()
          .includes("confirm")
      ) {
        setErr(
          "Please verify your email address to continue. Check your inbox for the ToolsHub verification email.",
        );
        return;
      }
      setErr(error.message || "Login failed. Please try again.");
      return;
    }

    if (!data?.user) {
      setErr("Login failed. Please try again.");
      return;
    }

    setOkMsg("Welcome back! Redirecting…");

    // ✅ redirect after login
    // Change this route to your dashboard/home
    setTimeout(() => navigate("/"), 600);
  };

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
              id="grid-login"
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
          <rect width="100%" height="100%" fill="url(#grid-login)" />
        </svg>
      </div>

      <div className="relative mx-auto w-full max-w-6xl">
        <div className="grid lg:grid-cols-12 items-center gap-10">
          {/* LEFT */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 text-orange-600 dark:text-orange-300 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              ToolsHub Secure Login
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.06]">
              Welcome back —{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500">
                continue your workflow
              </span>
              .
            </h1>

            <p className="mt-4 text-gray-700 dark:text-gray-300 max-w-xl leading-relaxed">
              Upload documents, watch progress in real-time, and download clean,
              professional reports — all from your dashboard.
            </p>

            <div className="mt-7 grid sm:grid-cols-3 gap-3 max-w-xl">
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Turnaround
                </div>
                <div className="mt-1 text-lg font-extrabold">5–10 mins</div>
              </div>
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Privacy
                </div>
                <div className="mt-1 text-lg font-extrabold">No-Repository</div>
              </div>
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 p-4">
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Reports
                </div>
                <div className="mt-1 text-lg font-extrabold">
                  AI + Similarity
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Login */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/75 dark:bg-[#1f1d2b]/70 backdrop-blur shadow-2xl shadow-orange-500/10">
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500" />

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
                      Login
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      Enter your details to continue.
                    </p>
                  </div>

                  <div className="hidden sm:inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5">
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
                    Secure
                  </div>
                </div>

                {/* Alerts */}
                {err && (
                  <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 text-red-700 px-4 py-3 text-sm font-semibold">
                    {err}
                  </div>
                )}
                {okMsg && (
                  <div className="mt-5 rounded-2xl border border-green-200 bg-green-50 text-green-800 px-4 py-3 text-sm font-semibold flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5" size={18} />
                    <div>{okMsg}</div>
                  </div>
                )}

                <form className="mt-7 space-y-4" onSubmit={onSubmit}>
                  {/* Email */}
                  <div className="rounded-2xl border border-gray-300 dark:border-white/10 bg-white dark:bg-zinc-800/70 px-4 py-3 focus-within:ring-2 focus-within:ring-orange-500/60 transition">
                    <div className="text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Email
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail size={18} className="text-gray-500" />
                      <input
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (err) setErr("");
                          if (okMsg) setOkMsg("");
                        }}
                        type="email"
                        placeholder="you@example.com"
                        className="w-full bg-transparent outline-none text-sm"
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="rounded-2xl border border-gray-300 dark:border-white/10 bg-white dark:bg-zinc-800/70 px-4 py-3 focus-within:ring-2 focus-within:ring-orange-500/60 transition">
                    <div className="text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Password
                    </div>
                    <div className="flex items-center gap-3">
                      <Lock size={18} className="text-gray-500" />
                      <input
                        value={pass}
                        onChange={(e) => {
                          setPass(e.target.value);
                          if (err) setErr("");
                          if (okMsg) setOkMsg("");
                        }}
                        type={show ? "text" : "password"}
                        placeholder="••••••••"
                        className="w-full bg-transparent outline-none text-sm"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShow((v) => !v)}
                        className="shrink-0 h-9 w-9 rounded-xl grid place-items-center border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-white transition"
                        aria-label={show ? "Hide password" : "Show password"}
                      >
                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Row */}
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <label className="inline-flex items-center gap-2 text-gray-700 dark:text-gray-300">
                      <input
                        type="checkbox"
                        checked={remember}
                        onChange={(e) => setRemember(e.target.checked)}
                        className="h-4 w-4 accent-orange-500"
                      />
                      Remember Me
                    </label>

                    <Link
                      to="/forgot-password"
                      className="font-semibold text-orange-600 dark:text-orange-300 hover:underline"
                    >
                      Forgot Password?
                    </Link>
                  </div>

                  {/* CTA */}
                  <button
                    disabled={busy}
                    type="submit"
                    className={`w-full rounded-2xl px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-500/20 transition
                      bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500
                      hover:from-orange-500 hover:via-amber-400 hover:to-rose-400
                      inline-flex items-center justify-center gap-2
                      ${busy ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    {busy ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Continue <ArrowRight size={18} />
                      </>
                    )}
                  </button>

                  <div className="pt-2 text-center">
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      New to ToolsHub?
                    </p>
                    <Link
                      to="/register"
                      className="inline-flex mt-2 font-extrabold text-orange-600 dark:text-orange-300 hover:underline"
                    >
                      Create an account
                    </Link>
                  </div>
                </form>

                <div className="mt-6 rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 px-4 py-3">
                  <p className="text-xs text-gray-700 dark:text-gray-300">
                    Built for <span className="font-semibold">speed</span>,{" "}
                    <span className="font-semibold">privacy</span>, and{" "}
                    <span className="font-semibold">clean reports</span>.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-600 dark:text-gray-400 text-center">
              Secure upload • Live progress • Downloadable reports
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Login;
