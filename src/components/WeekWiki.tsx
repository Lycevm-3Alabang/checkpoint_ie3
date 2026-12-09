import Link from "next/link";
import { Snowflake } from "lucide-react";
import Mermaid from "@/components/Mermaid";
import type { WikiSection } from "@/lib/wikiSections";

export default function WeekWiki({
  weekNumber,
  title,
  subtitle,
  basePath,
  sections,
  heroDiagram,
}: {
  weekNumber: number;
  title: string;
  subtitle: string;
  basePath: string;
  sections: WikiSection[];
  heroDiagram: string;
}) {
  return (
    <div className="fade-in">
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-6 sm:p-10 mb-10">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(6,184,212,0.12),transparent_30%)]" />
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300 mb-5">
              Week {weekNumber} · Christmas reviewer
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-4 gradient-text">{title}</h1>
            <p className="text-slate-400 text-lg leading-relaxed max-w-2xl">{subtitle}</p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href={`${basePath}/${sections[0].slug}`} className="rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-600 transition-colors">
                Start reading →
              </Link>
              <Link href={`${basePath}/visuals`} className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors">
                See diagrams
              </Link>
            </div>
          </div>
          <div className="diagram-container">
            <Mermaid chart={heroDiagram} />
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Explore sections</h2>
            <p className="text-sm text-slate-500 mt-1">Each page renders one markdown section. Content isn’t hardcoded in React.</p>
          </div>
          <span className="text-xs rounded-full border border-slate-700 px-3 py-1 text-slate-400">{sections.length} pages</span>
        </div>

        <div className="wiki-grid">
          {sections.map((section, index) => (
            <Link key={section.slug} href={`${basePath}/${section.slug}`} className="wiki-card card-hover">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className={`wiki-icon wiki-accent-${section.accent ?? "indigo"}`}>
  {section.slug === "visuals" ? <Snowflake className="w-4 h-4" /> : index + 1}
</div>
                {section.kicker && <span className="wiki-kicker">{section.kicker}</span>}
              </div>
              <h3>{section.title}</h3>
              <p>{section.description}</p>
              <div className="mt-4 text-sm font-semibold text-indigo-400">Open page →</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
