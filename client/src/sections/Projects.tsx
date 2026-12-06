import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import {
  EmptyState,
  LoadingState,
  Modal,
  SectionHeading,
  StatusBadge,
  TechBadge,
} from "../components/ui";
import { GithubIcon } from "../components/icons";
import { usePortfolio } from "../context/DataContext";
import { cn } from "../utils/cn";
import { normalizeExternalUrl, resolveAssetUrl } from "../utils/url";
import type { Project } from "../lib/types";

const FILTERS = ["All", "Featured"] as const;
type Filter = (typeof FILTERS)[number] | string;

function ProjectActionLinks({
  project,
  githubLabel = "Code",
  stopPropagation = false,
  className,
}: {
  project: Project;
  githubLabel?: string;
  stopPropagation?: boolean;
  className?: string;
}) {
  const handleLinkClick = stopPropagation
    ? (e: React.MouseEvent) => e.stopPropagation()
    : undefined;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {project.githubUrl ? (
        <a
          href={normalizeExternalUrl(project.githubUrl, "github")}
          target="_blank"
          rel="noreferrer"
          onClick={handleLinkClick}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-[13px] font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <GithubIcon className="h-4 w-4" /> {githubLabel}
        </a>
      ) : (
        <span className="inline-flex flex-1 items-center justify-center rounded-lg bg-zinc-100 px-3 py-2 text-[13px] font-medium text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
          No repo
        </span>
      )}
      {project.demoUrl ? (
        <a
          href={normalizeExternalUrl(project.demoUrl)}
          target="_blank"
          rel="noreferrer"
          onClick={handleLinkClick}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-zinc-700 dark:bg-amber-400 dark:text-zinc-950 dark:hover:bg-amber-300"
        >
          Live Demo <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      ) : (
        <span className="inline-flex flex-1 items-center justify-center rounded-lg bg-zinc-100 px-3 py-2 text-[13px] font-medium text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
          No live demo
        </span>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  onPreview,
}: {
  project: Project;
  onPreview: (project: Project) => void;
}) {
  const coverImageUrl = resolveAssetUrl(project.coverImageUrl);
  return (
    <article
      tabIndex={0}
      onClick={() => onPreview(project)}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onPreview(project);
        }
      }}
      className="group flex w-[300px] shrink-0 cursor-pointer snap-start flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-200/70 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none sm:w-[340px] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:shadow-black/50"
    >
      <div className="relative overflow-hidden">
        {coverImageUrl ? (
          <img
            src={coverImageUrl}
            alt={`${project.title} preview`}
            loading="lazy"
            className="aspect-video w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex aspect-video w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800">
            <span className="text-3xl font-bold text-zinc-300 dark:text-zinc-700">
              {project.title.charAt(0)}
            </span>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <StatusBadge status={project.status} variant="overlay" />
        </div>
        {project.featured && (
          <div className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-zinc-950/80 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur">
            <Star className="h-3 w-3 fill-amber-300" /> Featured
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-[11px] font-medium tracking-widest text-zinc-400 uppercase dark:text-zinc-500">
          {project.category}
        </p>
        <h3 className="mt-1 font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {project.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {project.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 5).map((t) => (
            <TechBadge key={t} label={t} />
          ))}
          {project.technologies.length > 5 && (
            <span className="inline-flex items-center px-1 font-mono text-[11px] text-zinc-400">
              +{project.technologies.length - 5}
            </span>
          )}
        </div>
        <ProjectActionLinks
          project={project}
          stopPropagation
          className="mt-4 border-t border-zinc-100 pt-4 dark:border-zinc-800"
        />
      </div>
    </article>
  );
}

export default function Projects() {
  const { profile, projects, loading } = usePortfolio();
  const [filter, setFilter] = useState<Filter>("All");
  const [hasOverflow, setHasOverflow] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const galleryImages = useMemo(() => {
    if (!selectedProject) return [];
    const raw = [
      selectedProject.coverImageUrl,
      ...(selectedProject.images ?? []),
    ].filter(Boolean);
    const seen = new Set<string>();
    const resolved: string[] = [];
    for (const item of raw) {
      const url = resolveAssetUrl(item);
      if (url && !seen.has(url)) {
        seen.add(url);
        resolved.push(url);
      }
    }
    return resolved;
  }, [selectedProject]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedProject]);

  useEffect(() => {
    if (!selectedProject || galleryImages.length <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setActiveImageIndex(
          (prev) => (prev - 1 + galleryImages.length) % galleryImages.length,
        );
      } else if (e.key === "ArrowRight") {
        setActiveImageIndex((prev) => (prev + 1) % galleryImages.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedProject, galleryImages.length]);

  // Build dynamic category filters from actual data
  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean)),
    );
    return ["All", "Featured", ...cats];
  }, [projects]);

  const filtered = useMemo(() => {
    if (filter === "All") return projects;
    if (filter === "Featured") return projects.filter((p) => p.featured);
    return projects.filter((p) => p.category === filter);
  }, [projects, filter]);

  const checkOverflow = useCallback(() => {
    const el = trackRef.current;
    if (!el) {
      setHasOverflow(false);
      return;
    }
    setHasOverflow(el.scrollWidth > el.clientWidth + 2);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(checkOverflow);
    const el = trackRef.current;
    const ro = el ? new ResizeObserver(checkOverflow) : null;
    if (el && ro) ro.observe(el);
    window.addEventListener("resize", checkOverflow);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", checkOverflow);
    };
  }, [filtered, checkOverflow]);

  const scrollBy = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <section
      id="projects"
      className="border-y border-zinc-200/70 bg-zinc-50/60 pt-8 pb-16 sm:pt-10 sm:pb-24 dark:border-zinc-800/70 dark:bg-zinc-950/40"
      aria-label="Projects"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="02"
          eyebrow={profile?.projectsEyebrow || "projects"}
          title={profile?.projectsTitle || "Things I've built"}
          description={profile?.projectsDescription}
        />

        <div
          className="reveal mb-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar"
          role="tablist"
          aria-label="Filter projects"
        >
          {categories.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={cn(
                "shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold transition",
                filter === f
                  ? "bg-zinc-900 text-white dark:bg-amber-400 dark:text-zinc-950"
                  : "border border-zinc-300 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400",
              )}
            >
              {f}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingState label="Loading projects…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No projects match this filter."
            hint="Try a different category."
          />
        ) : (
          <div className="relative flex items-center gap-5 sm:gap-6">
            {hasOverflow && (
              <button
                onClick={() => scrollBy(-1)}
                aria-label="Scroll projects left"
                className="hidden h-28 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-300 bg-white text-zinc-600 shadow-sm transition hover:border-amber-500/50 hover:text-amber-600 sm:flex dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-amber-400/50 dark:hover:text-amber-400"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            <div
              ref={trackRef}
              className="reveal flex min-w-0 flex-1 snap-x snap-mandatory gap-5 overflow-x-auto pt-1 pb-4 no-scrollbar"
            >
              {filtered.map((p) => (
                <ProjectCard key={p._id} project={p} onPreview={setSelectedProject} />
              ))}
            </div>
            {hasOverflow && (
              <button
                onClick={() => scrollBy(1)}
                aria-label="Scroll projects right"
                className="hidden h-28 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-300 bg-white text-zinc-600 shadow-sm transition hover:border-amber-500/50 hover:text-amber-600 sm:flex dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-amber-400/50 dark:hover:text-amber-400"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </div>

      <Modal
        open={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title ?? ""}
        wide
      >
        {selectedProject && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {selectedProject.category && (
                  <span className="font-mono text-xs font-medium tracking-widest text-zinc-500 uppercase dark:text-zinc-400">
                    {selectedProject.category}
                  </span>
                )}
                <StatusBadge status={selectedProject.status} />
                {selectedProject.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-500/30 ring-inset dark:text-amber-300">
                    <Star className="h-3 w-3 fill-current" /> Featured
                  </span>
                )}
              </div>

              {galleryImages.length > 0 && (
                <div className="space-y-2.5">
                  <div className="relative flex aspect-[16/10] max-h-[60vh] w-full items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950">
                    <img
                      src={galleryImages[activeImageIndex] ?? galleryImages[0]}
                      alt={`${selectedProject.title} preview ${activeImageIndex + 1}`}
                      className="h-full w-full object-contain"
                    />
                    {galleryImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImageIndex(
                              (prev) =>
                                (prev - 1 + galleryImages.length) %
                                galleryImages.length,
                            )
                          }
                          aria-label="Previous image"
                          className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/65 text-white backdrop-blur-sm transition hover:bg-zinc-950/85 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImageIndex(
                              (prev) => (prev + 1) % galleryImages.length,
                            )
                          }
                          aria-label="Next image"
                          className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/65 text-white backdrop-blur-sm transition hover:bg-zinc-950/85 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                        <div className="absolute right-3 bottom-2.5 rounded-full bg-zinc-950/70 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur-sm">
                          {activeImageIndex + 1} / {galleryImages.length}
                        </div>
                      </>
                    )}
                  </div>
                  {galleryImages.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5">
                      {galleryImages.map((url, idx) => (
                        <button
                          key={url}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          aria-label={`View image ${idx + 1}`}
                          className={cn(
                            "h-2 rounded-full transition-all",
                            idx === activeImageIndex
                              ? "w-5 bg-zinc-900 dark:bg-amber-400"
                              : "w-2 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-700 dark:hover:bg-zinc-600",
                          )}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 sm:text-base dark:text-zinc-300">
                {selectedProject.description}
              </p>

              {selectedProject.technologies.length > 0 && (
                <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <h4 className="mb-2.5 text-xs font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                    Tech Stack
                  </h4>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                    {selectedProject.technologies.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                </div>
              )}

              <ProjectActionLinks
                project={selectedProject}
                githubLabel="GitHub"
                className="gap-3 border-t border-zinc-100 pt-4 dark:border-zinc-800"
              />
            </div>
        )}
      </Modal>
    </section>
  );
}
