import { ArrowUp } from "lucide-react";
import { GithubIcon, LinkedinIcon, TelegramIcon } from "./icons";
import { usePortfolio } from "../context/DataContext";
import { normalizeExternalUrl } from "../utils/url";

export default function Footer() {
  const { profile } = usePortfolio();
  const year = new Date().getFullYear();

  const socials = [
    {
      label: "GitHub",
      href: normalizeExternalUrl(profile?.socials.github, "github"),
      Icon: GithubIcon,
    },
    {
      label: "LinkedIn",
      href: normalizeExternalUrl(profile?.socials.linkedin, "linkedin"),
      Icon: LinkedinIcon,
    },
    {
      label: "Telegram",
      href: normalizeExternalUrl(profile?.socials.telegram, "telegram"),
      Icon: TelegramIcon,
    },
  ].filter((s) => s.href);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50/60 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="font-mono text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              yonas
              <span className="text-amber-600 dark:text-amber-400">
                .sera
              </span>
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {profile?.footerMessage ??
                "Thanks for visiting — let's build something together."}
            </p>
            <div className="mt-4 flex gap-2">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href?.startsWith("mailto") ? undefined : "_blank"}
                  rel="noreferrer"
                  aria-label={label}
                  className="rounded-lg border border-zinc-200 bg-white p-2 text-zinc-500 transition hover:border-amber-500/40 hover:text-amber-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-amber-400"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer navigation">
            <p className="text-xs font-semibold tracking-widest text-zinc-500 uppercase dark:text-zinc-500">
              Navigate
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 text-sm">
              {["home", "projects", "skills", "contact"].map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document
                      .getElementById(id)
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="w-fit capitalize text-zinc-600 transition hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400"
                >
                  {id}
                </a>
              ))}
            </div>
          </nav>

          <div className="flex items-start">
            <button
              onClick={scrollTop}
              className="inline-flex items-start gap-1.5 text-sm font-medium text-zinc-600 transition hover:cursor-pointer hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400"
            >
              <ArrowUp className="h-3.5 w-3.5" /> Back to top
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-6 text-[13px] text-zinc-500 sm:flex-row dark:border-zinc-800 dark:text-zinc-500">
          <p>
            © {year} {profile?.name ?? "Yonas Sera"}. All rights reserved.
          </p>
          
        </div>
      </div>
    </footer>
  );
}
