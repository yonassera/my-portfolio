import {
  Braces,
  Cog,
  Database,
  Languages,
  MonitorSmartphone,
  Wrench,
} from "lucide-react";
import { EmptyState, LoadingState, SectionHeading } from "../components/ui";
import { usePortfolio } from "../context/DataContext";
import type { Skill } from "../lib/types";

const CATEGORY_ICONS: Record<string, typeof Braces> = {
  Frontend: MonitorSmartphone,
  Backend: Cog,
  Databases: Database,
  "Programming Languages": Languages,
  "Tools & Technologies": Wrench,
};

// Group flat skill list by category
function groupByCategory(skills: Skill[]): Record<string, Skill[]> {
  return skills.reduce<Record<string, Skill[]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});
}

export default function Skills() {
  const { skills, loading } = usePortfolio();
  const grouped = groupByCategory(skills);
  const categories = Object.keys(grouped);

  return (
    <section
      id="skills"
      className="pt-8 pb-16 sm:pt-10 sm:pb-24"
      aria-label="Technical skills"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          index="03"
          eyebrow="skills"
          title="My toolbox"
          description="Technologies I reach for — organized by where they live in the stack. No inflated percentages, just honest working knowledge."
        />
        {loading ? (
          <LoadingState label="Loading skills…" />
        ) : categories.length === 0 ? (
          <EmptyState title="Skills haven't been added yet." />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat, i) => {
              const Icon = CATEGORY_ICONS[cat] ?? Braces;
              return (
                <div
                  key={cat}
                  className="reveal rounded-xl border border-zinc-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-zinc-200/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:shadow-black/40"
                  style={{ transitionDelay: `${(i % 3) * 40}ms` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50">
                      {cat}
                    </h3>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {grouped[cat].map((s) => (
                      <span
                        key={s._id}
                        className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[13px] font-medium text-zinc-700 transition hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:text-emerald-700 dark:border-zinc-700/70 dark:bg-zinc-800/50 dark:text-zinc-200 dark:hover:text-emerald-300"
                      >
                        {s.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
