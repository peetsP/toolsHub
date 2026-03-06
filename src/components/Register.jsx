// src/pages/Register.jsx
import React, { useMemo, useState } from "react";
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [pass2, setPass2] = useState("");
  const [agree, setAgree] = useState(false);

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
    if (!fullName.trim()) return "Full name is required.";
    if (!cleanedEmail) return "Email is required.";
    // basic email format check
    if (!/^\S+@\S+\.\S+$/.test(cleanedEmail))
      return "Enter a valid email address.";
    if ((pass || "").length < 8)
      return "Password must be at least 8 characters.";
    if (pass !== pass2) return "Passwords do not match.";
    if (!agree) return "Please accept Terms and Privacy Policy.";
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

    const { data, error } = await supabase.auth.signUp({
      email: cleanedEmail,
      password: pass,
      options: {
        data: { full_name: fullName.trim() },
        // emailRedirectTo: `${window.location.origin}/login`, // optional
      },
    });

    setBusy(false);

    if (error) {
      setErr(error.message || "Signup failed.");
      return;
    }

    // If email confirmations are ON, user must verify email first
    const created = data?.user?.identities?.length
      ? "Account created. Check your email to verify your account."
      : "Check your email to confirm your account.";

    setOkMsg(created);

    // clear form
    setFullName("");
    setEmail("");
    setPass("");
    setPass2("");
    setAgree(false);
  };

  return (
    <section className="relative overflow-hidden bg-white dark:bg-black text-black dark:text-white transition-colors duration-300 py-12 sm:py-14 lg:py-16 px-4 sm:px-6 lg:px-14">
      {/* Background accents */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div
          className="absolute -top-24 -left-24 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-25 dark:opacity-15"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,165,0,0.30), transparent 70%)",
          }}
        />
        <div
          className="absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-20 dark:opacity-10"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,99,71,0.26), transparent 70%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* LEFT */}
          <div className="lg:col-span-6 min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 border border-orange-200/70 dark:border-white/10 bg-orange-50/70 dark:bg-white/5 text-orange-600 dark:text-orange-300 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Create account
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08]">
              Start generating{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500">
                similarity & AI reports
              </span>{" "}
              in minutes.
            </h1>

            <p className="mt-4 text-gray-700 dark:text-gray-300 max-w-xl leading-relaxed">
              Upload documents, track processing live, and download clean,
              professional reports. Fast turnaround and secure handling.
            </p>

            <div className="mt-6 grid sm:grid-cols-2 gap-3 max-w-xl">
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-orange-50/60 dark:bg-white/5 px-4 py-3">
                <div className="text-sm font-bold">5–10 min processing</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Live progress + status
                </div>
              </div>
              <div className="rounded-2xl border border-orange-200/70 dark:border-white/10 bg-orange-50/60 dark:bg-white/5 px-4 py-3">
                <div className="text-sm font-bold">Downloadable reports</div>
                <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  AI + Similarity formats
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Register Card */}
          <div className="lg:col-span-6 min-w-0">
            <div className="relative rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-[#1f1d2b]/70 backdrop-blur shadow-2xl shadow-orange-500/10 overflow-hidden">
              <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500" />

              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-extrabold">
                      Sign up
                    </h2>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      Create your ToolsHub account to continue.
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 rounded-full bg-orange-50 dark:bg-white/5 border border-orange-200/70 dark:border-white/10 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-300">
                    Secure
                    <span className="h-2 w-2 rounded-full bg-orange-500" />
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

                <form className="mt-6 space-y-4" onSubmit={onSubmit}>
                  {/* Full name */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Full name
                    </label>
                    <div className="mt-2 flex items-center gap-2 rounded-2xl border border-gray-300 dark:border-white/10 bg-white dark:bg-zinc-800/70 px-4 py-3">
                      <User className="text-gray-500" size={18} />
                      <input
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (err) setErr("");
                          if (okMsg) setOkMsg("");
                        }}
                        type="text"
                        placeholder="e.g. Ayesha Fakira"
                        className="w-full bg-transparent outline-none text-sm"
                        autoComplete="name"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Email address
                    </label>
                    <div className="mt-2 flex items-center gap-2 rounded-2xl border border-gray-300 dark:border-white/10 bg-white dark:bg-zinc-800/70 px-4 py-3">
                      <Mail className="text-gray-500" size={18} />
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
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Password
                    </label>
                    <div className="mt-2 flex items-center gap-2 rounded-2xl border border-gray-300 dark:border-white/10 bg-white dark:bg-zinc-800/70 px-4 py-3">
                      <Lock className="text-gray-500" size={18} />
                      <input
                        value={pass}
                        onChange={(e) => {
                          setPass(e.target.value);
                          if (err) setErr("");
                          if (okMsg) setOkMsg("");
                        }}
                        type="password"
                        placeholder="Create a strong password"
                        className="w-full bg-transparent outline-none text-sm"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Confirm password
                    </label>
                    <div className="mt-2 flex items-center gap-2 rounded-2xl border border-gray-300 dark:border-white/10 bg-white dark:bg-zinc-800/70 px-4 py-3">
                      <Lock className="text-gray-500" size={18} />
                      <input
                        value={pass2}
                        onChange={(e) => {
                          setPass2(e.target.value);
                          if (err) setErr("");
                          if (okMsg) setOkMsg("");
                        }}
                        type="password"
                        placeholder="Confirm the password"
                        className="w-full bg-transparent outline-none text-sm"
                        autoComplete="new-password"
                      />
                    </div>
                    <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                      Use 8+ characters with a mix of letters & numbers.
                    </p>
                  </div>

                  {/* Terms */}
                  <label className="flex items-start gap-3 text-sm text-gray-700 dark:text-gray-300">
                    <input
                      checked={agree}
                      onChange={(e) => {
                        setAgree(e.target.checked);
                        if (err) setErr("");
                      }}
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-orange-500"
                    />
                    <span className="leading-relaxed">
                      I agree to the{" "}
                      <a
                        href="/"
                        className="font-semibold text-orange-600 dark:text-orange-300 hover:underline"
                      >
                        Terms
                      </a>{" "}
                      and{" "}
                      <a
                        href="/"
                        className="font-semibold text-orange-600 dark:text-orange-300 hover:underline"
                      >
                        Privacy Policy
                      </a>
                      .
                    </span>
                  </label>

                  {/* Submit */}
                  <button
                    disabled={busy}
                    type="submit"
                    className={`w-full rounded-2xl px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-500/20 transition
                      bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500
                      hover:from-orange-500 hover:via-amber-400 hover:to-orange-400
                      inline-flex items-center justify-center gap-2
                      ${busy ? "opacity-70 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    {busy ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Creating...
                      </>
                    ) : (
                      <>
                        Create account <ArrowRight size={18} />
                      </>
                    )}
                  </button>

                  {/* Divider */}
                  <div className="flex items-center gap-3 py-2">
                    <div className="h-px flex-1 bg-orange-200/70 dark:bg-white/10" />
                    <span className="text-xs text-gray-600 dark:text-gray-400">
                      or
                    </span>
                    <div className="h-px flex-1 bg-orange-200/70 dark:bg-white/10" />
                  </div>

                  {/* Social buttons (UI only) */}
                  <div className="grid sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      className="rounded-2xl px-4 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                      onClick={() =>
                        setErr(
                          "Google signup not configured yet in Supabase Auth.",
                        )
                      }
                    >
                      Continue with Google
                    </button>
                    <button
                      type="button"
                      className="rounded-2xl px-4 py-3 font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/5 hover:bg-white transition"
                      onClick={() =>
                        setErr(
                          "Apple signup not configured yet in Supabase Auth.",
                        )
                      }
                    >
                      Continue with Apple
                    </button>
                  </div>

                  {/* Footer links */}
                  <p className="text-sm text-gray-700 dark:text-gray-300 text-center pt-2">
                    Already have an account?{" "}
                    <a
                      href="/login"
                      className="font-extrabold text-orange-600 dark:text-orange-300 hover:underline"
                    >
                      Log in
                    </a>
                  </p>
                </form>
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-600 dark:text-gray-400 text-center">
              Secure uploads • Fast turnaround • Professional reports
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
