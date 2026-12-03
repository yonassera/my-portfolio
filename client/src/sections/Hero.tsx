import { ArrowRight, Download, Mail, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon, TelegramIcon } from "../components/icons";
import { usePortfolio } from "../context/DataContext";

export default function Hero() {
  const { profile } = usePortfolio();

  // Always render — use fallbacks while data loads
  const name = profile?.name ?? "";
  const title = profile?.title ?? "";
  const heroIntro = profile?.heroIntro ?? "";
  const location = profile?.location ?? "";
  const photoUrl = profile?.photoUrl ?? "";
  const monogram = profile?.monogram ?? name.charAt(0);
  const cvUrl = profile?.cvUrl ?? "";
  const email = profile?.socials?.email ?? "";
  const githubUrl = profile?.socials?.github ?? "";
  const linkedinUrl = profile?.socials?.linkedin ?? "";
  const telegramUrl = profile?.socials?.telegram ?? "";

  const socials = [
    githubUrl ? { label: "GitHub", href: githubUrl, Icon: GithubIcon } : null,
    linkedinUrl
      ? { label: "LinkedIn", href: linkedinUrl, Icon: LinkedinIcon }
      : null,
    telegramUrl
      ? { label: "Telegram", href: telegramUrl, Icon: TelegramIcon }
      : null,
  ].filter(Boolean) as {
    label: string;
    href: string;
    Icon: React.FC<{ className?: string }>;
  }[];

  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24"
      aria-label="Introduction"
    >
      <div className="dot-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          {/* text */}
          <div>
            <p className="animate-fade-up stagger-1 mt-6 font-mono text-sm text-zinc-500 dark:text-zinc-400">
              {"// hello world, I'm"}
            </p>
            <h1 className="animate-fade-up stagger-1 mt-2 text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-zinc-50">
              {name || (
                <span className="inline-block h-12 w-64 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              )}
              {name && <span className="text-emerald-500">.</span>}
            </h1>
            <p className="animate-fade-up stagger-2 mt-3 text-xl font-semibold text-zinc-700 sm:text-2xl dark:text-zinc-200">
              {title || (
                <span className="inline-block h-6 w-48 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              )}
            </p>

            {heroIntro && (
              <p className="animate-fade-up stagger-3 mt-5 max-w-xl leading-relaxed text-zinc-600 sm:text-[17px] dark:text-zinc-400">
                {heroIntro}
              </p>
            )}

            {location && (
              <p className="animate-fade-up stagger-3 mt-3 flex items-center gap-1.5 font-mono text-[13px] text-zinc-500 dark:text-zinc-500">
                <MapPin className="h-3.5 w-3.5" /> {location}
                <span className="animate-caret ml-1 inline-block h-4 w-[7px] bg-emerald-500/80">
                  {" "}
                </span>
              </p>
            )}

            <div className="animate-fade-up stagger-4 mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => scrollTo("projects")}
                className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-700 active:scale-[0.98] dark:bg-emerald-400 dark:text-zinc-950 dark:hover:bg-emerald-300"
              >
                View My Projects <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => scrollTo("contact")}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 transition hover:border-zinc-400 hover:bg-zinc-50 active:scale-[0.98] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
              >
                <Mail className="h-4 w-4" /> Contact Me
              </button>
              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.98] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                  <Download className="h-4 w-4" /> Download CV
                </a>
              )}
            </div>

            <div className="animate-fade-up stagger-5 mt-8 flex flex-wrap items-center gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="rounded-lg border border-zinc-200 bg-white p-2.5 text-zinc-500 transition hover:-translate-y-0.5 hover:border-emerald-500/40 hover:text-emerald-600 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-emerald-400"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="ml-1 font-mono text-[13px] text-zinc-500 underline-offset-4 transition hover:text-emerald-600 hover:underline dark:text-zinc-500 dark:hover:text-emerald-400"
                >
                  {email}
                </a>
              )}
            </div>
          </div>

          {/* profile card */}
          <div className="animate-fade-up stagger-2 mx-auto w-full max-w-xs lg:mx-0 lg:justify-self-end">
            <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={name ? `${name} — ${title}` : "Profile photo"}
                  className="aspect-[3/4] w-full object-cover"
                  loading="eager"
                />
              ) : (
                <div className="flex aspect-[3/4] w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800">
                  <span className="text-6xl font-extrabold text-zinc-300 dark:text-zinc-700">
                    {monogram || "YS"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
