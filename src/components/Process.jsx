import React from "react";
import { UploadCloud, Zap, FileText } from "lucide-react";

const Process = () => {
  const processSteps = [
    {
      icon: <UploadCloud size={28} strokeWidth={2.2} />,
      title: "Upload Your Document",
      desc: "Send your document securely in seconds. Your data stays private.",
    },
    {
      icon: <Zap size={28} strokeWidth={2.2} />,
      title: "Fast Processing",
      desc: "Our system and team process your request immediately.",
    },
    {
      icon: <FileText size={28} strokeWidth={2.2} />,
      title: "Receive Your Reports",
      desc: "Get your Plag & AI report in minutes. Files are secure and non-repository.",
    },
  ];

  return (
    <section className="bg-white dark:bg-black text-black dark:text-white py-12 md:py-16 px-5 lg:px-14 transition-colors duration-300">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-10 md:mb-14">
          <p className="text-orange-500 font-semibold uppercase tracking-wider mb-2">
            How It Works
          </p>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Get Your Reports in Minutes
          </h2>
          <p className="mt-3 text-gray-700 dark:text-gray-300 max-w-2xl mx-auto">
            Simple, fast, and secure document processing from start to finish.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* connector line (desktop only) */}
          <div className="hidden lg:block absolute left-0 right-0 top-[46px] h-px bg-orange-200/70 dark:bg-white/10" />

          <div className="grid gap-6 sm:gap-8 lg:grid-cols-3">
            {processSteps.map((step, index) => (
              <div
                key={index}
                className="group relative rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white dark:bg-white/5 shadow-sm hover:shadow-lg transition-all overflow-hidden"
              >
                {/* subtle top glow */}
                <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-orange-200/40 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity dark:bg-orange-500/10" />

                <div className="p-6 sm:p-7">
                  {/* Step meta */}
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/70 dark:border-white/10 bg-orange-50 dark:bg-white/5 px-3 py-1 text-xs font-semibold text-orange-600 dark:text-orange-300">
                      Step {index + 1}
                    </div>

                    {/* dot that sits on the connector line (desktop only) */}
                    <div className="hidden lg:flex h-8 w-8 items-center justify-center rounded-full border border-orange-200/70 dark:border-white/10 bg-white dark:bg-[#0b0b0f]">
                      <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                    </div>
                  </div>

                  {/* Icon */}
                  <div className="mt-5">
                    <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl grid place-items-center bg-orange-100 dark:bg-orange-500/10 text-orange-600 group-hover:scale-[1.03] transition-transform">
                      {step.icon}
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="mt-5 text-lg sm:text-xl font-extrabold">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-gray-600 dark:text-gray-400">
                    {step.desc}
                  </p>
                </div>

                {/* bottom accent */}
                <div className="h-1 w-full bg-gradient-to-r from-orange-500 via-amber-400 to-orange-500 opacity-70 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Process;
