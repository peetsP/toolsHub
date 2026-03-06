import React, { useEffect, useMemo, useState } from "react";
import { ArrowUp } from "lucide-react";

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      const doc = document.documentElement;
      const total = (doc.scrollHeight || 1) - (doc.clientHeight || 1);
      const pct = total > 0 ? (y / total) * 100 : 0;

      setProgress(clamp(pct, 0, 100));
      setVisible(y > 260);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  // SVG ring math
  const size = 56;
  const stroke = 4;
  const r = useMemo(() => (size - stroke) / 2, [size, stroke]);
  const c = useMemo(() => 2 * Math.PI * r, [r]);
  const dash = useMemo(() => c - (progress / 100) * c, [c, progress]);

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${
        visible
          ? "opacity-100 translate-y-0"
          : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      <button
        onClick={scrollToTop}
        aria-label="Back to top"
        className="group relative cursor-pointer"
      >
        {/* outer glow */}
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-40 group-hover:opacity-70 transition
                        bg-gradient-to-r from-orange-500 via-amber-400 to-rose-500"
        />

        {/* progress ring */}
        <svg
          width={size}
          height={size}
          className="relative block"
          style={{ filter: "drop-shadow(0 12px 24px rgba(255, 140, 0, 0.18))" }}
        >
          {/* base track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="rgba(0,0,0,0.10)"
            strokeWidth={stroke}
            fill="transparent"
            className="dark:hidden"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth={stroke}
            fill="transparent"
            className="hidden dark:block"
          />

          {/* progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="url(#grad)"
            strokeWidth={stroke}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={dash}
            className="transition-[stroke-dashoffset] duration-150"
          />

          <defs>
            <linearGradient id="grad" x1="0" y1="0" x2="56" y2="56">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f43f5e" />
            </linearGradient>
          </defs>
        </svg>

        {/* inner button */}
        <div
          className="absolute inset-[6px] rounded-full
                     bg-white/85 dark:bg-[#1f1d2b]/85 backdrop-blur
                     border border-orange-200/70 dark:border-white/10
                     grid place-items-center
                     shadow-xl shadow-orange-500/10
                     transition-all duration-300
                     group-hover:scale-[1.06]
                     active:scale-[0.98]
                     animate-[btt-pop_420ms_ease-out]"
        >
          <ArrowUp className="text-orange-600 dark:text-orange-300" size={18} />
        </div>

        {/* keyframes (Tailwind arbitrary animation uses this name) */}
        <style>{`
          @keyframes btt-pop {
            0% { transform: scale(.92); opacity: 0; }
            60% { transform: scale(1.03); opacity: 1; }
            100% { transform: scale(1); }
          }
        `}</style>
      </button>
    </div>
  );
}
