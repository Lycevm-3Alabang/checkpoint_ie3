import Link from "next/link";
import { BookOpen, Layers, Database, ShieldCheck, ArrowRight } from "lucide-react";

const weeks = [
  {
    id: 1,
    title: "Architectural Paradigm Shift",
    subtitle: "Monolithic MVC → Decoupled Web API",
    description: "Learn how server-side rendering evolves into stateless JSON APIs. Understand HTTP verbs, status codes, resource-oriented URIs, and the controller pattern.",
    href: "/week1",
    icon: BookOpen,
    color: "from-indigo-500 to-violet-500",
    glow: "shadow-indigo-500/20",
    tags: ["HTTP Verbs", "Status Codes", "ControllerBase", "REST"],
  },
  {
    id: 2,
    title: "DTOs & Boundary Validation",
    subtitle: "Data Transfer Objects, FluentValidation, ProblemDetails",
    description: "Why raw entities are dangerous. Learn the DTO pattern over-posting attacks, structural vs domain validation, and RFC 7807 standardized error responses.",
    href: "/week2",
    icon: Layers,
    color: "from-cyan-500 to-blue-500",
    glow: "shadow-cyan-500/20",
    tags: ["DTOs", "FluentValidation", "RFC 7807", "OpenAPI"],
  },
  {
    id: 3,
    title: "Relational Persistence & Async ORM",
    subtitle: "Entity Framework Core, Migrations, N+1 Anti-Pattern",
    description: "From in-memory lists to SQLite. Understand Code-First migrations, async I/O, the N+1 query problem, and AsNoTracking optimization.",
    href: "/week3",
    icon: Database,
    color: "from-emerald-500 to-teal-500",
    glow: "shadow-emerald-500/20",
    tags: ["EF Core", "SQLite", "Migrations", "Async"],
  },
  {
    id: 4,
    title: "Architecture Boundaries & Security",
    subtitle: "Service Layer, Dependency Injection, CORS, JWT",
    description: "Extract business logic into a Service Layer. Master DI lifetimes (Transient/Scoped/Singleton), CORS policies, and stateless JWT authentication.",
    href: "/week4",
    icon: ShieldCheck,
    color: "from-amber-500 to-orange-500",
    glow: "shadow-amber-500/20",
    tags: ["DI", "Service Layer", "CORS", "JWT"],
  },
];

export default function HomePage() {
  return (
    <div className="fade-in">
      {/* Hero */}
      <section className="text-center py-16 sm:py-24 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-gradient-to-r from-indigo-500/10 via-cyan-500/10 to-emerald-500/10 blur-[120px] rounded-full" />
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-sm text-indigo-400 mb-6">
          <BookOpen className="w-4 h-4" />
          <span>For Novice Developers &amp; Students</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 leading-tight">
          Build APIs That{" "}
          <span className="gradient-text">Actually Make Sense</span>
        </h1>

        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          A visual, beginner-friendly walkthrough of building a RESTful API in ASP.NET Core — from zero to production-ready patterns.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          <Link href="/week1" className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-semibold hover:shadow-lg hover:shadow-indigo-500/25 transition-all">
            Start at Week 1 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-6 max-w-md mx-auto mt-16 text-center">
          {[["4", "Weeks"], ["20+", "Concepts"], ["100+", "Lines of Code"]].map(([n, label]) => (
            <div key={label}>
              <div className="text-3xl font-extrabold gradient-text">{n}</div>
              <div className="text-sm text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Week Cards */}
      <section className="py-12">
        <h2 className="text-2xl font-bold text-center mb-4">Your Learning Path</h2>
        <p className="text-slate-500 text-center mb-12 max-w-lg mx-auto">
          Each week builds on the previous one. Follow along or jump to any topic.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {weeks.map((week) => {
            const Icon = week.icon;
            return (
              <Link
                key={week.id}
                href={week.href}
                className={`card-hover block relative p-6 rounded-2xl border border-slate-700/50 bg-gradient-to-br from-slate-800/40 to-slate-900/40 glow-${week.glow}`}
              >
                {/* Gradient top bar */}
                <div className={`absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r ${week.color}`} />

                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${week.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Week {week.id}</span>
                    <h3 className="text-xl font-bold text-white mt-1">{week.title}</h3>
                    <p className="text-sm text-slate-400 mt-1">{week.subtitle}</p>
                  </div>
                </div>

                <p className="text-sm text-slate-500 leading-relaxed mb-4">{week.description}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2">
                  {week.tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 rounded-md bg-slate-800/80 text-[11px] font-medium text-slate-400 border border-slate-700/50">
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Big visual flow */}
      <section className="py-16">
        <h2 className="text-2xl font-bold text-center mb-4">How It All Connects</h2>
        <p className="text-slate-500 text-center mb-10 max-w-lg mx-auto">From raw MVC to secure, scalable API — here's the evolution.</p>

        <div className="diagram-container flex flex-col items-center gap-4">
          {/* Flow diagram as SVG */}
          <svg width="100%" viewBox="0 0 700 280" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full max-w-[700px]">
            {/* Week 1 */}
            <rect x="0" y="10" width="140" height="60" rx="12" fill="#1e293b" stroke="#6366f1" strokeWidth="1.5" />
            <text x="70" y="38" textAnchor="middle" fill="#a5b4fc" fontSize="11" fontWeight="600">WEEK 1</text>
            <text x="70" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">MVC → API</text>

            {/* Arrow */}
            <line x1="140" y1="40" x2="170" y2="40" stroke="#6366f1" strokeWidth="2" markerEnd="url(#arrow)" />
            <text x="155" y="34" textAnchor="middle" fill="#94a3b8" fontSize="10">+ DTOs</text>

            {/* Week 2 */}
            <rect x="170" y="10" width="140" height="60" rx="12" fill="#1e293b" stroke="#06b6d4" strokeWidth="1.5" />
            <text x="240" y="38" textAnchor="middle" fill="#67e8f9" fontSize="11" fontWeight="600">WEEK 2</text>
            <text x="240" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">DTOs &amp; Validation</text>

            {/* Arrow */}
            <line x1="310" y1="40" x2="340" y2="40" stroke="#06b6d4" strokeWidth="2" />
            <text x="325" y="34" textAnchor="middle" fill="#94a3b8" fontSize="10">+ Persistence</text>

            {/* Week 3 */}
            <rect x="340" y="10" width="140" height="60" rx="12" fill="#1e293b" stroke="#10b981" strokeWidth="1.5" />
            <text x="410" y="38" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="600">WEEK 3</text>
            <text x="410" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">EF Core &amp; Async</text>

            {/* Arrow */}
            <line x1="480" y1="40" x2="510" y2="40" stroke="#10b981" strokeWidth="2" />
            <text x="495" y="34" textAnchor="middle" fill="#94a3b8" fontSize="10">+ Security</text>

            {/* Week 4 */}
            <rect x="510" y="10" width="140" height="60" rx="12" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
            <text x="580" y="38" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="600">WEEK 4</text>
            <text x="580" y="56" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">Service Layer &amp; Auth</text>

            {/* Bottom row: key concepts */}
            <rect x="0" y="140" width="140" height="50" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <text x="70" y="165" textAnchor="middle" fill="#818cf8" fontSize="11">💡 HTTP Verbs</text>
            <text x="70" y="183" textAnchor="middle" fill="#818cf8" fontSize="11">📐 RESTful URIs</text>

            <rect x="170" y="140" width="140" height="50" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <text x="240" y="165" textAnchor="middle" fill="#67e8f9" fontSize="11">🛡️ Over-Posting Guard</text>
            <text x="240" y="183" textAnchor="middle" fill="#67e8f9" fontSize="11">📋 RFC 7807 Errors</text>

            <rect x="340" y="140" width="140" height="50" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <text x="410" y="165" textAnchor="middle" fill="#6ee7b7" fontSize="11">🔄 Migrations</text>
            <text x="410" y="183" textAnchor="middle" fill="#6ee7b7" fontSize="11">⚡ AsNoTracking()</text>

            <rect x="510" y="140" width="140" height="50" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1" />
            <text x="580" y="165" textAnchor="middle" fill="#fcd34d" fontSize="11">🔌 DI Lifetimes</text>
            <text x="580" y="183" textAnchor="middle" fill="#fcd34d" fontSize="11">🔒 CORS + JWT</text>

            {/* Bottom legend */}
            <text x="350" y="260" textAnchor="middle" fill="#475569" fontSize="10" fontStyle="italic">Click any week card above to explore in depth ↓</text>

            <defs>
              <marker id="arrow" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
                <path d="M 0 0 L 6 3 L 0 6 Z" fill="#6366f1" />
              </marker>
            </defs>
          </svg>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to Build?</h2>
        <p className="text-slate-500 max-w-xl mx-auto mb-8">Start with Week 1 to understand the foundation, then follow each week in order.</p>
        <Link href="/week1" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-semibold hover:shadow-lg hover:shadow-indigo-500/25 transition-all">
          Start at Week 1 <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
}
