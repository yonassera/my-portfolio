import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../utils/cn";
// Server project statuses
type ProjectStatus = "Completed" | "In Progress" | "Planned";

/* ---------- section heading ---------- */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
}: {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="reveal mb-10 max-w-2xl sm:mb-12">
      <p className="font-mono text-xs font-medium tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
        <span className="text-zinc-400 dark:text-zinc-600">{index}.</span>{" "}
        {eyebrow}
      </p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
        {title}
      </h2>
      {description && (
        <p className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}
    </div>
  );
}

/* ---------- status badge ---------- */
const statusStyles: Record<ProjectStatus, string> = {
  Completed:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300",
  "In Progress":
    "bg-amber-500/10 text-amber-700 ring-amber-500/30 dark:text-amber-300",
  Planned: "bg-sky-500/10 text-sky-700 ring-sky-500/30 dark:text-sky-300",
};

const statusDot: Record<ProjectStatus, string> = {
  Completed: "bg-emerald-500",
  "In Progress": "bg-amber-500 animate-pulse-dot",
  Planned: "bg-sky-500",
};

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset",
        statusStyles[status],
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", statusDot[status])} />
      {status}
    </span>
  );
}

export function TechBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-md bg-zinc-100 px-2 py-1 font-mono text-[11px] font-medium text-zinc-700 ring-1 ring-zinc-200 ring-inset dark:bg-zinc-800/80 dark:text-zinc-300 dark:ring-zinc-700/60">
      {label}
    </span>
  );
}

/* ---------- buttons ---------- */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  external,
  download,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  external?: boolean;
  download?: boolean | string;
  className?: string;
}) {
  return (
    <a
      href={href}
      download={download}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98]",
        variant === "primary" &&
          "bg-zinc-900 text-white shadow-sm hover:bg-zinc-700 dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300",
        variant === "secondary" &&
          "border border-zinc-300 bg-white text-zinc-800 hover:border-zinc-400 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800",
        variant === "ghost" &&
          "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
        className,
      )}
    >
      {children}
    </a>
  );
}

/* ---------- loading / empty / error ---------- */
export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      className="flex items-center justify-center gap-3 py-16 text-sm text-zinc-500 dark:text-zinc-400"
      role="status"
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-emerald-500 dark:border-zinc-700 dark:border-t-emerald-400" />
      {label}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 px-6 py-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
      <p className="font-mono text-xs text-zinc-400 dark:text-zinc-600">
        {"// nothing here yet"}
      </p>
      <p className="mt-2 font-semibold text-zinc-700 dark:text-zinc-200">
        {title}
      </p>
      {hint && (
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{hint}</p>
      )}
    </div>
  );
}

/* ---------- scroll reveal wrapper ---------- */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) => e.isIntersecting && e.target.classList.add("is-visible"),
        ),
      { threshold: 0.08 },
    );
    el.querySelectorAll(".reveal").forEach((n) => io.observe(n));
    if (el.classList.contains("reveal")) io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/* ---------- modal ---------- */
export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <button
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
      />
      <div
        className={cn(
          "relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-zinc-200 bg-white p-6 shadow-2xl sm:rounded-2xl dark:border-zinc-700 dark:bg-zinc-900",
          wide ? "max-w-3xl" : "max-w-lg",
        )}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- form primitives ---------- */
export function Field({
  label,
  error,
  children,
  hint,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
        {label}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-medium text-red-600 dark:text-red-400">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-zinc-500 dark:text-zinc-500">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

export const inputCls =
  "w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder-zinc-500 dark:focus:border-emerald-400";
