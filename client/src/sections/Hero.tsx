import { ArrowRight, Download, Eye, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon, TelegramIcon } from "../components/icons";
import { getMonogram } from "../components/ui";
import { usePortfolio } from "../context/DataContext";
import { normalizeExternalUrl, resolveAssetUrl } from "../utils/url";

export default function Hero() {
  const { profile } = usePortfolio();

  const name = profile?.name ?? "";
  const title = profile?.title ?? "";
  const heroGreeting = profile?.heroGreeting ?? "";
  const heroIntro = profile?.heroIntro ?? "";
  const availability = profile?.availability?.trim() ?? "";
  const location = profile?.location ?? "";
  const photoUrl = resolveAssetUrl(profile?.photoUrl);
  const monogram = getMonogram(profile);
  const cvUrl = resolveAssetUrl(profile?.cvUrl);
  const email = profile?.socials?.email ?? "";
  const githubUrl = normalizeExternalUrl(profile?.socials?.github, "github");
  const linkedinUrl = normalizeExternalUrl(
    profile?.socials?.linkedin,
    "linkedin",
  );
  const telegramUrl = normalizeExternalUrl(
    profile?.socials?.telegram,
    "telegram",
  );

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
      className="relative flex min-h-dvh flex-col justify-start overflow-hidden pt-32 pb-12 sm:pt-44 sm:pb-16"
      aria-label="Introduction"
    >
      <div className="dot-grid pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
      <div className="relative mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          {/* text */}
          <div className="min-w-0">
            {heroGreeting && (
              <p className="animate-fade-up stagger-1 font-mono text-sm text-zinc-500 dark:text-zinc-400">
                {heroGreeting}
              </p>
            )}
            <h1 className="animate-fade-up stagger-1 mt-2 text-4xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl dark:text-zinc-50">
              {name || (
                <span className="inline-block h-12 w-64 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800" />
              )}
              {name && <span className="text-amber-400">.</span>}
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
                <span className="animate-caret ml-1 inline-block h-4 w-[7px] bg-amber-500/80">
                  {" "}
                </span>
              </p>
            )}

            <div className="animate-fade-up stagger-4 mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <button
                onClick={() => scrollTo("projects")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-700 active:scale-[0.98] sm:w-auto dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
              >
                View My Projects <ArrowRight className="h-4 w-4" />
              </button>

              {cvUrl && (
                <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto">
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-sm font-semibold text-amber-600 transition hover:bg-amber-500/20 active:scale-[0.98] sm:px-5 dark:border-amber-500/30 dark:text-amber-400 dark:hover:bg-amber-500/20"
                  >
                    <Eye className="h-4 w-4" /> Preview CV
                  </a>
                  <a
                    href={cvUrl}
                    download
                    className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 active:scale-[0.98] sm:px-5 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                  >
                    <Download className="h-4 w-4" /> Download CV
                  </a>
                </div>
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
                  className="rounded-lg border border-zinc-200 bg-white p-2.5 text-zinc-500 transition hover:-translate-y-0.5 hover:border-amber-500/40 hover:text-amber-600 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-amber-400"
                >
                  <Icon className="h-[18px] w-[18px]" />
                </a>
              ))}
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="ml-1 font-mono text-[13px] text-zinc-500 underline-offset-4 transition hover:text-amber-600 hover:underline dark:text-zinc-500 dark:hover:text-amber-400"
                >
                  {email}
                </a>
              )}
            </div>
          </div>

          {/* profile card */}
          <div className="animate-fade-up stagger-2 mx-auto w-full min-w-0 max-w-[370px] lg:mx-0 lg:justify-self-end">
            <div className="w-full rounded-t-2xl bg-linear-to-br">
              <div className="overflow-hidden rounded-t-[23px] bg-white ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={name ? `${name} — ${title}` : "Profile photo"}
                    className="block aspect-square w-full max-w-full object-cover"
                    loading="eager"
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800">
                    <span className="text-6xl font-extrabold text-zinc-300 dark:text-zinc-700">
                      {monogram || "YS"}
                    </span>
                  </div>
                )}
              </div>
            </div>
            {availability && (
              <div className="mt-4 flex justify-center">
                <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-medium text-emerald-700 dark:text-emerald-300 sm:gap-2 sm:px-3 sm:text-xs">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 animate-pulse-dot" />
                  <span className="truncate">{availability}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
