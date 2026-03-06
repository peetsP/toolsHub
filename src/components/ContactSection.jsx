import React, { useEffect, useRef, useState } from "react";
import img from "../assets/img/contactus.png";
import { CheckCircle2, X } from "lucide-react";

const ContactSection = () => {
  const [open, setOpen] = useState(false);
  const [submittedName, setSubmittedName] = useState("");
  const modalRef = useRef(null);

  const close = () => setOpen(false);

  // Close on ESC + click outside
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!open) return;
      if (e.key === "Escape") close();
    };

    const onMouseDown = (e) => {
      if (!open) return;
      if (modalRef.current && !modalRef.current.contains(e.target)) close();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  const onSubmit = (e) => {
    e.preventDefault();

    const fd = new FormData(e.currentTarget);
    const first = (fd.get("firstName") || "").toString().trim();
    setSubmittedName(first);

    // UI-only success (you'll wire backend later)
    setOpen(true);

    // Optional: reset form fields
    e.currentTarget.reset();

    // Optional: auto-close after a few seconds
    setTimeout(() => setOpen(false), 6500);
  };

  return (
    <section
      id="contact"
      className="dark:bg-black py-8 md:py-10 transition-colors duration-300"
    >
      <div
        className="bg-orange-100 dark:bg-[#1f1d2b] 
                      py-12 md:py-14 
                      px-5 sm:px-8 lg:px-16 
                      mx-3 sm:mx-6 lg:mx-16 
                      rounded-2xl"
      >
        <div className="grid md:grid-cols-2 gap-6 lg:gap-10 items-center max-w-6xl mx-auto">
          {/* LEFT SIDE */}
          <div>
            <h4 className="text-orange-500 font-semibold uppercase mb-2">
              Contact Support
            </h4>

            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              We’re here to help
            </h2>

            <p className="text-gray-700 dark:text-gray-300 mb-5 max-w-md">
              Have questions about your report or need assistance? Send us a
              message and we’ll respond shortly.
            </p>

            <form className="space-y-3 max-w-md" onSubmit={onSubmit}>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  name="firstName"
                  type="text"
                  placeholder="First Name"
                  className="w-full px-4 py-2.5 rounded-full border border-gray-300 dark:border-gray-600 outline-none dark:bg-zinc-800 dark:text-white"
                  required
                />
                <input
                  name="lastName"
                  type="text"
                  placeholder="Last Name"
                  className="w-full px-4 py-2.5 rounded-full border border-gray-300 dark:border-gray-600 outline-none dark:bg-zinc-800 dark:text-white"
                  required
                />
              </div>

              <input
                name="topic"
                type="text"
                placeholder="Topic"
                className="w-full px-4 py-2.5 rounded-full border border-gray-300 dark:border-gray-600 outline-none dark:bg-zinc-800 dark:text-white"
                required
              />

              <textarea
                name="message"
                rows="3"
                placeholder="Write your message..."
                className="w-full px-4 py-2.5 rounded-2xl border border-gray-300 dark:border-gray-600 outline-none dark:bg-zinc-800 dark:text-white resize-none"
                required
              ></textarea>

              <button
                type="submit"
                className="bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-2.5 rounded-full transition w-full sm:w-auto"
              >
                Send Message
              </button>
            </form>
          </div>

          {/* RIGHT SIDE IMAGE */}
          <div className="flex justify-center md:justify-end">
            <img
              src={img}
              alt="Contact Support"
              className="w-[220px] sm:w-[260px] md:w-[300px] lg:w-[340px] max-w-full drop-shadow-xl"
            />
          </div>
        </div>
      </div>

      {/* ✅ Success Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

          {/* Modal */}
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-md rounded-3xl border border-orange-200/70 dark:border-white/10 bg-white/90 dark:bg-[#1f1d2b]/90 backdrop-blur shadow-2xl shadow-orange-500/10 overflow-hidden"
          >
            {/* Top gradient bar */}
            <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-amber-500 to-rose-500" />

            {/* Close */}
            <button
              type="button"
              onClick={close}
              className="absolute cursor-pointer right-4 top-4 h-10 w-10 rounded-full grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 hover:bg-white transition"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <div className="p-7 sm:p-8 text-center">
              <div className="mx-auto h-20 w-20 rounded-full grid place-items-center border border-orange-200/70 dark:border-white/10 bg-orange-50 dark:bg-white/5">
                <CheckCircle2 className="text-orange-600" size={42} />
              </div>

              <h3 className="mt-5 text-2xl font-extrabold text-gray-900 dark:text-white">
                Message sent!
              </h3>

              <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                {submittedName ? (
                  <>
                    Thanks,{" "}
                    <span className="font-semibold">{submittedName}</span>.
                    We’ll get back to you shortly.
                  </>
                ) : (
                  <>
                    We’ve received your message. We’ll get back to you shortly.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ContactSection;
