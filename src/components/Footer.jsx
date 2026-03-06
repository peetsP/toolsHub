import React from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-orange-100 dark:bg-[#1f1d2b] text-black dark:text-white pt-16 pb-10 px-6 lg:px-20 transition-colors duration-300">
      <div className="mx-auto max-w-7xl grid gap-10 sm:grid-cols-2 md:grid-cols-4">
        {/* Brand */}
        <div>
          {/* ✅ Same logo as Navbar (identical styles) */}
          <div className="flex items-center gap-1 mb-4">
            <span className="text-3xl">⚡</span>
            <div className="flex flex-col leading-tight">
              <span className="text-2xl font-extrabold tracking-tight text-orange-500">
                ToolsHub
              </span>
              <span className="text-md font-bold text-gray-800 dark:text-gray-300 tracking-wide">
                Solutions
              </span>
            </div>
          </div>

          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            Upload documents, track progress live, and receive similarity + AI
            reports in minutes. Secure processing and clean, professional
            results.
          </p>

          <div className="flex gap-3 mt-5">
            <a
              href="/"
              aria-label="Facebook"
              className="h-10 w-10 rounded-full grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 text-orange-600 hover:bg-white transition"
            >
              <FaFacebookF />
            </a>
            <a
              href="/"
              aria-label="Instagram"
              className="h-10 w-10 rounded-full grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 text-orange-600 hover:bg-white transition"
            >
              <FaInstagram />
            </a>
            <a
              href="/"
              aria-label="Twitter"
              className="h-10 w-10 rounded-full grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 text-orange-600 hover:bg-white transition"
            >
              <FaTwitter />
            </a>
            <a
              href="/"
              aria-label="LinkedIn"
              className="h-10 w-10 rounded-full grid place-items-center border border-orange-200/70 dark:border-white/10 bg-white/70 dark:bg-white/5 text-orange-600 hover:bg-white transition"
            >
              <FaLinkedin />
            </a>
          </div>
        </div>

        {/* Company */}
        <div>
          <h3 className="text-lg font-bold mb-4">Company</h3>
          <ul className="space-y-2 text-gray-700 dark:text-gray-300">
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                About
              </a>
            </li>
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                Pricing
              </a>
            </li>
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                Refer & Earn
              </a>
            </li>
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                Reviews
              </a>
            </li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h3 className="text-lg font-bold mb-4">Support</h3>
          <ul className="space-y-2 text-gray-700 dark:text-gray-300">
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                Help Center
              </a>
            </li>
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                FAQs
              </a>
            </li>
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                Upload Guide
              </a>
            </li>
            <li>
              <a href="/" className="hover:text-orange-500 transition">
                Contact Support
              </a>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-lg font-bold mb-4">Contact</h3>
          <ul className="space-y-2 text-gray-700 dark:text-gray-300">
            <li>
              <span className="font-semibold text-gray-900 dark:text-white">
                Email:
              </span>{" "}
              support@toolshub.com
            </li>
            <li>
              <span className="font-semibold text-gray-900 dark:text-white">
                Phone:
              </span>{" "}
              +254 707 200 601
            </li>
            <li>
              <span className="font-semibold text-gray-900 dark:text-white">
                Location:
              </span>{" "}
              Nairobi, Kenya
            </li>
          </ul>

          <div className="mt-5 rounded-2xl border border-orange-200/70 dark:border-white/10 bg-white/60 dark:bg-white/5 p-4">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Processing time:{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                5–10 mins
              </span>
              <br />
              File types:{" "}
              <span className="font-bold text-gray-900 dark:text-white">
                PDF, DOCX, PPTX
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="mx-auto max-w-7xl text-center text-sm text-gray-600 dark:text-gray-400 border-t border-orange-200/60 dark:border-white/10 mt-10 pt-6">
        © {new Date().getFullYear()} ToolsHub. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
