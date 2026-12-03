import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { cn } from "../utils/cn";
import { useTheme } from "../context/ThemeContext";
import { usePortfolio } from "../context/DataContext";
import { GithubIcon, LinkedinIcon } from "./icons";
import { normalizeExternalUrl } from "../utils/url";

const LINKS = [
  { id: "home", label: "Home" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const { theme, toggle } = useTheme();
  const { profile } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Two-letter logo mark: prefer a 2+ char monogram, else derive initials
  // from the brand name ("yonas.sera" -> "YS"), else from the full name.
  const markSource = profile?.brandName || profile?.name || "yonas.sera";
  const brandInitials = markSource
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  const name = profile?.name ?? "";
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
  const logoMark =
    (profile?.monogram && profile.monogram.trim().length >= 2
      ? profile.monogram.trim().slice(0, 2).toUpperCase()
      : "") ||
    brandInitials ||
    initials ||
    "YS";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setActive(e.target.id);
            window.history.replaceState(null, "", `#${e.target.id}`);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [location.pathname]);

  const go = (id: string) => {
    setOpen(false);
    if (location.pathname !== "/") {
      navigate(`/#${id}`);
      return;
    }
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-all duration-300",
        scrolled
          ? "border-zinc-200 bg-white/85 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/85"
          : "border-transparent bg-transparent",
      )}
    >
      <nav
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
        aria-label="Main navigation"
      >
        {/* logo */}
        <button
          onClick={() => go("home")}
          className="group flex items-center gap-2.5"
          aria-label="Go to home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 font-mono text-[13px] font-bold tracking-tight text-amber-400 transition group-hover:bg-zinc-700 dark:bg-amber-400 dark:text-zinc-950 dark:group-hover:bg-amber-300">
            {logoMark}
          </span>
          <span className="font-mono text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
            yonas
            <span className="text-amber-600 dark:text-amber-400">.sera</span>
          </span>
        </button>

        {/* desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {LINKS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => go(id)}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active === id && location.pathname === "/"
                  ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* GitHub */}
          {profile?.socials.github && (
            <a
              href={normalizeExternalUrl(profile.socials.github, "github")}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="rounded-lg p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <GithubIcon className="h-[18px] w-[18px]" />
            </a>
          )}
          {/* LinkedIn */}
          {profile?.socials.linkedin && (
            <a
              href={normalizeExternalUrl(profile.socials.linkedin, "linkedin")}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="rounded-lg p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <LinkedinIcon className="h-[18px] w-[18px]" />
            </a>
          )}
          {/* theme toggle */}
          <button
            onClick={toggle}
            className="rounded-lg p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label={
              theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
          >
            {theme === "dark" ? (
              <Sun className="h-[18px] w-[18px]" />
            ) : (
              <Moon className="h-[18px] w-[18px]" />
            )}
          </button>
          {/* mobile hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-zinc-700 transition hover:bg-zinc-100 md:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* mobile menu */}
      <div
        className={cn(
          "overflow-hidden border-zinc-200 bg-white/95 backdrop-blur-xl transition-all duration-300 md:hidden dark:border-zinc-800 dark:bg-zinc-950/95",
          open ? "max-h-96 border-t" : "max-h-0",
        )}
      >
        <div className="space-y-1 px-4 py-4">
          {LINKS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => go(id)}
              className={cn(
                "block w-full rounded-lg px-3 py-2.5 text-left text-[15px] font-medium transition",
                active === id
                  ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
