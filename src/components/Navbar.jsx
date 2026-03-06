// src/components/Navbar.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { HiOutlineMenuAlt3, HiOutlineX } from "react-icons/hi";
import { ChevronDown, LogOut, User as UserIcon } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { supabase } from "../lib/supabaseClient";

function firstNameFrom(fullName = "", email = "") {
  const n = String(fullName || "").trim();
  if (n) return n.split(/\s+/)[0];
  const e = String(email || "").trim();
  if (e && e.includes("@")) return e.split("@")[0];
  return "Account";
}

const ClientNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const headerRef = useRef(null);
  const userMenuRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  const closeMenu = () => setIsOpen(false);
  const closeUserMenu = () => setUserMenuOpen(false);

  const goToSection = (id) => {
    closeMenu();
    closeUserMenu();

    if (location.pathname !== "/") {
      navigate("/", { state: { scrollTo: id } });
      return;
    }

    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // ✅ load session user + listen changes
  useEffect(() => {
    let alive = true;

    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (!alive) return;
      setUser(data?.user ?? null);
    };

    load();

    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      alive = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  // ✅ fetch profile (includes email)
  useEffect(() => {
    let alive = true;

    const loadProfile = async () => {
      if (!user?.id) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id,email,full_name")
        .eq("id", user.id)
        .single();

      if (!alive) return;

      // If profile not found, keep null (trigger might not have run yet)
      if (error) {
        setProfile(null);
        return;
      }

      setProfile(data);
    };

    loadProfile();

    return () => {
      alive = false;
    };
  }, [user?.id]);

  // scrollTo section after navigation
  useEffect(() => {
    const target = location.state?.scrollTo;
    if (location.pathname === "/" && target) {
      setTimeout(() => {
        const el = document.getElementById(target);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    }
  }, [location.pathname, location.state]);

  // close menus on outside click / esc
  useEffect(() => {
    const onMouseDown = (e) => {
      if (!isOpen && !userMenuOpen) return;

      if (headerRef.current && !headerRef.current.contains(e.target)) {
        closeMenu();
        closeUserMenu();
        return;
      }

      if (
        userMenuOpen &&
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target)
      ) {
        closeUserMenu();
      }
    };

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        closeMenu();
        closeUserMenu();
      }
    };

    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, userMenuOpen]);

  const displayName = useMemo(() => {
    const fullName =
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      user?.user_metadata?.name ||
      "";
    const email = profile?.email || user?.email || "";
    return firstNameFrom(fullName, email);
  }, [profile?.full_name, profile?.email, user]);

  const displayEmail = useMemo(
    () => profile?.email || user?.email || "",
    [profile?.email, user?.email],
  );

  const navBtn =
    "font-semibold hover:text-orange-500 cursor-pointer transition text-left";

  const onLogout = async () => {
    closeMenu();
    closeUserMenu();
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <header
      ref={headerRef}
      className="bg-white/80 dark:bg-[#1c1a27]/70 text-black dark:text-white
      backdrop-blur border-b border-orange-200/60 dark:border-white/10
      flex items-center justify-between py-4 px-5 lg:px-14 transition-colors duration-300
      relative z-50"
    >
      <Link
        to="/"
        onClick={() => {
          closeMenu();
          closeUserMenu();
        }}
        className="flex items-center gap-2"
      >
        <span className="text-3xl">⚡</span>
        <div className="flex flex-col leading-tight">
          <span className="text-2xl font-extrabold tracking-tight text-orange-500">
            ToolsHub
          </span>
          <span className="text-[13px] font-bold text-gray-700 dark:text-gray-300 tracking-wide">
            Solutions
          </span>
        </div>
      </Link>

      <nav className="hidden md:flex items-center cursor-pointer space-x-8 py-4">
        <Link
          to="/"
          className={navBtn}
          onClick={() => {
            closeUserMenu();
            closeMenu();
          }}
        >
          Home
        </Link>

        <button
          type="button"
          onClick={() => goToSection("pricing")}
          className={navBtn}
        >
          Pricing
        </button>
        <button
          type="button"
          onClick={() => goToSection("contact")}
          className={navBtn}
        >
          Contact Us
        </button>
        <button
          type="button"
          onClick={() => goToSection("reviews")}
          className={navBtn}
        >
          Reviews
        </button>
      </nav>

      <div className="flex items-center space-x-3">
        <ThemeToggle />

        {!user ? (
          <Link
            to="/login"
            onClick={() => {
              closeMenu();
              closeUserMenu();
            }}
            className="hidden sm:inline-flex items-center gap-2
              bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400
              transition text-white py-2 px-4 rounded-full text-sm font-extrabold shadow-lg shadow-orange-500/20"
          >
            Register / Login
          </Link>
        ) : (
          <div className="hidden sm:block relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full px-3 py-2
                border border-orange-200/70 dark:border-white/10
                bg-white/70 dark:bg-white/5 hover:bg-white transition shadow-sm"
              aria-expanded={userMenuOpen}
              aria-label="User menu"
            >
              <span className="h-8 w-8 rounded-full grid place-items-center font-extrabold text-orange-700 dark:text-orange-200 bg-orange-100/80 dark:bg-orange-500/10 border border-orange-200/70 dark:border-orange-500/20">
                {displayName?.slice(0, 1)?.toUpperCase()}
              </span>

              <div className="text-left leading-tight">
                <div className="text-sm font-extrabold">{displayName}</div>
                <div className="text-[11px] text-gray-600 dark:text-gray-400 truncate max-w-[180px]">
                  {displayEmail}
                </div>
              </div>

              <ChevronDown size={16} className="opacity-70" />
            </button>

            <div
              className={`absolute right-0 mt-2 w-56 rounded-2xl border border-orange-200/70 dark:border-white/10
                bg-white dark:bg-[#14121b] shadow-2xl shadow-orange-500/10 overflow-hidden transition
                ${userMenuOpen ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 -translate-y-1"}`}
            >
              <div className="px-4 py-3 border-b border-orange-200/50 dark:border-white/10">
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  Signed in as
                </div>
                <div className="text-sm font-extrabold truncate">
                  {displayEmail}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  closeUserMenu();
                  navigate("/dashboard");
                }}
                className="w-full text-left px-4 py-3 text-sm font-semibold hover:bg-orange-50 dark:hover:bg-white/5 transition flex items-center gap-2"
              >
                <UserIcon size={16} className="opacity-70" />
                Dashboard
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="w-full text-left px-4 py-3 text-sm font-extrabold text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 transition flex items-center gap-2"
              >
                <LogOut size={16} className="opacity-80" />
                Log out
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center p-2 rounded-lg hover:bg-orange-50 dark:hover:bg-white/10 transition"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
          onClick={() => {
            closeUserMenu();
            setIsOpen((v) => !v);
          }}
        >
          {isOpen ? <HiOutlineX size={22} /> : <HiOutlineMenuAlt3 size={22} />}
        </button>
      </div>

      <div
        className={`md:hidden absolute left-0 right-0 top-full z-50 overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-[520px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="bg-white/95 dark:bg-[#1c1a27]/95 backdrop-blur border-t border-gray-200 dark:border-white/10 px-5 py-4 shadow-2xl">
          <nav className="flex flex-col gap-3 font-semibold">
            <Link
              to="/"
              onClick={() => {
                closeMenu();
                closeUserMenu();
              }}
              className="hover:text-orange-500 transition"
            >
              Home
            </Link>

            <button
              type="button"
              onClick={() => goToSection("pricing")}
              className="hover:text-orange-500 transition text-left"
            >
              Pricing
            </button>

            <button
              type="button"
              onClick={() => goToSection("contact")}
              className="hover:text-orange-500 transition text-left"
            >
              Contact Us
            </button>

            <button
              type="button"
              onClick={() => goToSection("reviews")}
              className="hover:text-orange-500 transition text-left"
            >
              Reviews
            </button>
          </nav>

          {!user ? (
            <Link
              to="/login"
              onClick={() => {
                closeMenu();
                closeUserMenu();
              }}
              className="mt-4 w-full inline-flex justify-center items-center gap-2
                bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400
                transition text-white py-2 px-4 rounded-full text-sm font-extrabold shadow-lg shadow-orange-500/20"
            >
              Register / Login
            </Link>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className="mt-4 w-full inline-flex justify-center items-center gap-2 rounded-full px-4 py-2 text-sm font-extrabold
                bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white shadow-lg shadow-red-500/20 transition"
            >
              <LogOut size={16} className="opacity-90" />
              Log out
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

const AdminNavbar = () => {
  return (
    <header className="bg-white/80 dark:bg-[#1c1a27]/70 backdrop-blur text-black dark:text-white flex items-center justify-between py-4 px-5 lg:px-14 transition-colors duration-300 relative z-50 border-b border-orange-200/60 dark:border-white/10">
      <Link to="/admin" className="flex items-center gap-2">
        <span className="text-2xl">🛡️</span>
        <div className="leading-tight">
          <div className="text-lg font-extrabold text-orange-500">
            ToolsHub Admin
          </div>
          <div className="text-xs font-semibold text-gray-600 dark:text-gray-300">
            Ops Console
          </div>
        </div>
      </Link>

      <div className="flex items-center gap-3">
        <Link
          to="/admin"
          className="rounded-full px-4 py-2 text-sm font-bold border border-orange-200/70 dark:border-white/10 bg-white/80 dark:bg-white/10 hover:bg-white transition"
        >
          Basic Admin
        </Link>
        <Link
          to="/superadmin"
          className="rounded-full px-4 py-2 text-sm font-extrabold text-white bg-gradient-to-r from-orange-600 to-rose-500 hover:from-orange-500 hover:to-rose-400 transition shadow-lg shadow-orange-500/20"
        >
          Super Admin
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
};

export default function Navbar() {
  const location = useLocation();
  const isAdminRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/superadmin");

  return isAdminRoute ? <AdminNavbar /> : <ClientNavbar />;
}
