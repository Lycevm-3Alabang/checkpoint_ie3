import Link from "next/link";
import { Snowflake } from "lucide-react";
import MarkdownGuide from "@/components/MarkdownGuide";
import type { WikiSection } from "@/lib/wikiSections";

export default function GuideSectionPage({
  weekNumber,
  weekTitle,
  basePath,
  fileName,
  sections,
  currentSlug,
}: {
  weekNumber: number;
  weekTitle: string;
  basePath: string;
  fileName: string;
  sections: WikiSection[];
  currentSlug: string;
}) {
  const index = sections.findIndex((s) => s.slug === currentSlug);
  const current = sections[index] ?? sections[0];
  const prev = index > 0 ? sections[index - 1] : null;
  const next = index >= 0 && index < sections.length - 1 ? sections[index + 1] : null;

  return (
    <div className="fade-in">
      {/* Breadcrumb */}
      <nav className="text-sm text-slate-500 mb-6 flex items-center gap-2">
        <Link href="/" className="hover:text-indigo-400">Home</Link>
        <span>/</span>
        <Link href={basePath} className="hover:text-indigo-400">Week {weekNumber}</Link>
        <span>/</span>
        <span className="text-slate-300">{current.title}</span>
      </nav>

      {/* Section header */}
      <header className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            {current.kicker && <div className="wiki-kicker mb-3 inline-block"><Snowflake className="w-3 h-3 inline mr-1" />{current.kicker}</div>}
            <h1 className="text-3xl font-extrabold text-slate-100 leading-tight">{current.title}</h1>
            <p className="text-slate-400 mt-3 leading-relaxed">{current.description}</p>
          </div>
          <Link href={`${basePath}/visuals`} className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800">
            Visual maps
          </Link>
        </div>
      </header>

      {/* Section tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {sections.map((s) => (
          <Link
            key={s.slug}
            href={`${basePath}/${s.slug}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
              s.slug === current.slug
                ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300"
                : "border-slate-800 text-slate-500 hover:text-slate-300 hover:bg-slate-900"
            }`}
          >
            {s.title}
          </Link>
        ))}
      </div>

      {/* Markdown content from .md only */}
      <MarkdownGuide fileName={fileName} section={current.heading} />

      {/* Prev / Next */}
      <section className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prev ? (
          <Link href={`${basePath}/${prev.slug}`} className="wiki-card card-hover">
            <div className="wiki-kicker mb-2">← Previous</div>
            <h3>{prev.title}</h3>
            <p>{prev.description}</p>
          </Link>
        ) : <div />}
        {next ? (
          <Link href={`${basePath}/${next.slug}`} className="wiki-card card-hover text-right">
            <div className="wiki-kicker mb-2">Next →</div>
            <h3>{next.title}</h3>
            <p>{next.description}</p>
          </Link>
        ) : <div />}
      </section>

      <div className="mt-8 text-center">
        <Link href={basePath} className="text-sm text-slate-500 hover:text-indigo-400">← Back to Week {weekNumber} overview</Link>
      </div>
    </div>
  );
}
