import Link from "next/link";
import { BookOpen, Layers, Database, ShieldCheck, ArrowRight, Snowflake, TreePine, Gift } from "lucide-react";
import Mermaid from "@/components/Mermaid";

const weeks = [
  {
    id: 1,
    title: "MVC → Decoupled Web API",
    subtitle: "Controllers, routing, JSON, HTTP verbs, status codes, URIs",
    description: "Review Week 1 concepts; see snippets, sequence diagrams, CRUD maps, debugging, challenges.",
    href: "/week1",
    icon: BookOpen,
    color: "from-indigo-500 to-violet-500",
    tags: ["ControllerBase", "ApiController", "GET/POST/PUT/PATCH/DELETE", "RFC resources"],
  },
  {
    id: 2,
    title: "DTOs, Validation & Contracts",
    subtitle: "Boundary safety, FluentValidation, ProblemDetails, OpenAPI",
    description: "Review request/response DTOs, over‑posting, validation, RFC 7807, mapping, verb intentionality.",
    href: "/week2",
    icon: Layers,
    color: "from-cyan-500 to-blue-500",
    tags: ["CreateBookRequest", "BookResponseDto", "ProblemDetails.errors", "OpenAPI"],
  },
  {
    id: 3,
    title: "Persistence & Async ORM",
    subtitle: "EF Core, SQLite, migrations, N+1, AsNoTracking",
    description: "Review relational persistence, code‑first migrations, async I/O, query optimization, debugging.",
    href: "/week3",
    icon: Database,
    color: "from-emerald-500 to-teal-500",
    tags: ["DbContext", "Migrations", "SaveChangesAsync", "Include / Select"],
  },
  {
    id: 4,
    title: "Service Layer, DI, CORS & JWT",
    subtitle: "Clean boundaries, DI lifetimes, browser security, stateless auth",
    description: "Review thin controllers, service layer, DI scopes, CORS preflight, JWT, middleware, debugging.",
    href: "/week4",
    icon: ShieldCheck,
    color: "from-amber-500 to-orange-500",
    tags: ["IBookService", "Scoped", "CORS", "Authorization Bearer"],
  },
];

export default function HomePage() {
  return (
    <div className="fade-in">
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-950 p-6 sm:p-10 mb-10">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.12),transparent_30%)]" />
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300 mb-5">
              <Snowflake className="w-4 h-4" /> Christmas visual wiki · markdown-sourced
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold leading-tight mb-5 gradient-text">
  <TreePine className="w-10 h-10 inline mr-2 text-emerald-300" /> API Lessons, Mapped.
</h1>
            <p className="text-lg text-slate-400 leading-relaxed max-w-2xl">
              A beginner-friendly ASP.NET Core reviewer. Every page renders <strong>`.md` content</strong>; diagrams explain concepts, flows, comparisons, and mappings. No ReactJS lessons. Frosted diagrams, holly accents, and festive checklists included.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link href="/week1" className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-600 transition-colors">
                Start Week 1 <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/week1/visuals" className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition-colors">
                See diagrams
              </Link>
            </div>
          </div>
          <div className="diagram-container">
            <Mermaid chart={`flowchart LR
    W1[Week 1: API] --> W2[Week 2: DTOs + Validation]
    W2 --> W3[Week 3: Persistence + Async]
    W3 --> W4[Week 4: Service + Security]
    JSON[JSON payloads] --> DTO[C# DTO contracts]
    DTO --> Val[Validation + ProblemDetails]
    Val --> Service[Service Layer]
    Service --> Db[(Database)]`} />
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-slate-100 mb-2">Explore Weeks</h2>
        <p className="text-sm text-slate-500 mb-5">Each week splits into wiki sub-pages instead of one monolithic page.</p>
        <div className="wiki-grid">
          {weeks.map((week) => {
            const Icon = week.icon;
            return (
              <Link key={week.id} href={week.href} className="wiki-card card-hover">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${week.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="wiki-kicker">Week {week.id}</span>
                </div>
                <h3 className="text-lg">{week.title}</h3>
                <p className="mt-1 mb-3 text-indigo-300 text-sm">{week.subtitle}</p>
                <p>{week.description}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {week.tags.map((tag) => <span key={tag} className="rounded-md bg-slate-800/80 px-2 py-1 text-[11px] text-slate-400 border border-slate-700/50">{tag}</span>)}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
