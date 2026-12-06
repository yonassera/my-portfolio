import { useState, type FormEvent } from "react";
import { CheckCircle2, Copy, Loader2, Mail, Send } from "lucide-react";
import { Field, SectionHeading, inputCls } from "../components/ui";
import { GithubIcon, LinkedinIcon, TelegramIcon } from "../components/icons";
import { usePortfolio } from "../context/DataContext";
import { api, ApiError } from "../lib/api";
import { cn } from "../utils/cn";
import { normalizeExternalUrl } from "../utils/url";

export default function Contact() {
  const { profile } = usePortfolio();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [generalError, setGeneralError] = useState("");
  const [copied, setCopied] = useState(false);

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const copyEmail = async () => {
    if (!profile?.socials.email) return;
    try {
      await navigator.clipboard.writeText(profile.socials.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* unavailable */
    }
  };

  const validate = () => {
    const f: Record<string, string> = {};
    if (form.name.trim().length < 2) f.name = "Please enter your name";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      f.email = "Enter a valid email";
    if (form.subject.trim().length < 3) f.subject = "Subject is too short";
    if (form.message.trim().length < 10)
      f.message = "Message should be at least 10 characters";
    return f;
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setGeneralError("");
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) {
      setErrors(fieldErrors);
      setStatus("error");
      return;
    }
    setStatus("sending");
    try {
      await api.submitContact(form);
      setStatus("sent");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setStatus("error");
      setGeneralError(
        err instanceof ApiError || err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    }
  };

  const telegramHref = normalizeExternalUrl(
    profile?.socials.telegram,
    "telegram",
  );

  const socials = [
    profile?.socials.linkedin
      ? {
          label: "LinkedIn",
          value: "LinkedIn",
          href: normalizeExternalUrl(profile.socials.linkedin, "linkedin"),
          Icon: LinkedinIcon,
        }
      : null,
    profile?.socials.github
      ? {
          label: "GitHub",
          value: profile.githubUsername
            ? `@${profile.githubUsername}`
            : "GitHub",
          href: normalizeExternalUrl(profile.socials.github, "github"),
          Icon: GithubIcon,
        }
      : null,
  ].filter(Boolean) as {
    label: string;
    value: string;
    href: string;
    Icon: React.FC<{ className?: string }>;
  }[];

  return (
    <section
      id="contact"
      className="border-t border-zinc-200/70 bg-zinc-50/60 pt-8 pb-16 sm:pt-10 sm:pb-24 dark:border-zinc-800/70 dark:bg-zinc-950/40"
      aria-label="Contact"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="04"
          eyebrow={profile?.contactEyebrow || "contact"}
          title={profile?.contactTitle || "Let's build something together"}
          description={profile?.contactDescription}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          {/* channels */}
          <div className="min-w-0 space-y-3">
            {telegramHref && (
              <a
                href={telegramHref}
                target="_blank"
                rel="noreferrer"
                className="reveal group block w-full min-w-0 rounded-xl border border-amber-500/30 bg-white p-5 transition hover:-translate-y-0.5 hover:border-amber-500/60 hover:shadow-md dark:border-amber-500/25 dark:bg-zinc-900 dark:hover:border-amber-500/50"
              >
                <div className="flex min-w-0 items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-medium tracking-widest text-amber-600 uppercase dark:text-amber-400">
                      Fastest reply
                    </p>
                    <p className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
                      Telegram
                    </p>
                    <p className="mt-0.5 text-[13px] font-medium text-zinc-500 dark:text-zinc-400">
                      Message me directly on Telegram →
                    </p>
                  </div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 transition group-hover:bg-amber-500/20 dark:text-amber-400">
                    <TelegramIcon className="h-5 w-5" />
                  </span>
                </div>
              </a>
            )}
            {profile?.socials.email && (
              <div className="reveal w-full min-w-0 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex min-w-0 items-center justify-between gap-3">
                  <a
                    href={`mailto:${profile.socials.email}`}
                    className="group flex min-w-0 flex-1 items-center gap-3 sm:gap-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 transition group-hover:bg-amber-500/15 group-hover:text-amber-600 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:text-amber-400">
                      <Mail className="h-[18px] w-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11px] font-medium tracking-widest text-zinc-400 uppercase">
                        Email
                      </span>
                      <span className="block truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {profile.socials.email}
                      </span>
                    </span>
                  </a>
                  <button
                    onClick={copyEmail}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-semibold text-amber-600 transition hover:bg-amber-500/10 dark:border-zinc-700 dark:text-amber-400"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? "Copied!" : "Copy"}
                  </button>
                </div>
              </div>
            )}
            {socials.map(({ label, value, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="reveal group flex w-full min-w-0 items-center gap-4 rounded-xl border border-zinc-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-amber-500/30 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 transition group-hover:bg-amber-500/15 group-hover:text-amber-600 dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:text-amber-400">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-medium tracking-widest text-zinc-400 uppercase">
                    {label}
                  </span>
                  <span className="block truncate text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {value}
                  </span>
                </span>
              </a>
            ))}
          </div>

          {/* form */}
          <form
            onSubmit={onSubmit}
            noValidate
            className="reveal w-full min-w-0 rounded-xl border border-zinc-200 bg-white p-5 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900"
          >
            {status === "sent" ? (
              <div className="flex h-full min-h-72 flex-col items-center justify-center py-10 text-center">
                <CheckCircle2 className="h-12 w-12 text-amber-400" />
                <h3 className="mt-4 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                  Message sent
                </h3>
                <p className="mt-2 max-w-sm text-sm text-zinc-600 dark:text-zinc-400">
                  Thanks for reaching out — I'll get back to you within a day.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-6 rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Name" error={errors.name}>
                    <input
                      className={cn(inputCls, errors.name && "border-red-400")}
                      placeholder="Jane Recruiter"
                      value={form.name}
                      onChange={set("name")}
                      autoComplete="name"
                    />
                  </Field>
                  <Field label="Email" error={errors.email}>
                    <input
                      type="email"
                      className={cn(inputCls, errors.email && "border-red-400")}
                      placeholder="jane@company.com"
                      value={form.email}
                      onChange={set("email")}
                      autoComplete="email"
                    />
                  </Field>
                </div>
                <Field label="Subject" error={errors.subject}>
                  <input
                    className={cn(inputCls, errors.subject && "border-red-400")}
                    placeholder="Internship opportunity"
                    value={form.subject}
                    onChange={set("subject")}
                  />
                </Field>
                <Field label="Message" error={errors.message}>
                  <textarea
                    rows={5}
                    className={cn(
                      inputCls,
                      "resize-y",
                      errors.message && "border-red-400",
                    )}
                    placeholder="Hi, I came across your portfolio and…"
                    value={form.message}
                    onChange={set("message")}
                  />
                </Field>
                {generalError && (
                  <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-600 dark:text-red-400">
                    {generalError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-8 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
                >
                  {status === "sending" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> Send message
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
