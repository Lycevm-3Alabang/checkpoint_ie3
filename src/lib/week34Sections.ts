import type { WikiSection } from "@/lib/wikiSections";

export const week3Sections: WikiSection[] = [
  {
    slug: "foundations",
    title: "Core Concepts",
    description: "In-memory → relational; ACID; ORM; DbContext; migrations; async; N+1.",
    heading: "Part 1: Comprehensive Discussion & Reviewer",
    kicker: "Concepts",
    accent: "violet",
  },
  {
    slug: "tradeoffs",
    title: "Trade-offs",
    description: "Memory vs EF Core vs Dapper; SQLite vs PostgreSQL/SQL Server; async; migrations.",
    heading: "Part 2: Architectural Trade-Offs & Comparisons",
    kicker: "Architecture",
    accent: "cyan",
  },
  {
    slug: "tutorial",
    title: "Hands-On Tutorial",
    description: "EF Core SQLite; entity; DbContext; connection; migrations; async CRUD; testing.",
    heading: "Part 3: Step-by-Step Hands-On Tutorial & Exercise",
    kicker: "Build",
    accent: "emerald",
  },
  {
    slug: "visuals",
    title: "Visual Maps",
    description: "Architecture, ERD, migration flow, async flow, N+1 vs Include.",
    heading: "Visual Maps & Diagrams",
    kicker: "Diagrams",
    accent: "amber",
  },
  {
    slug: "debugging",
    title: "Debugging",
    description: "`dotnet ef`, scope, locks, tables, unsaved changes, N+1.",
    heading: "Part 4: Debugging Tips & Troubleshooting Guide",
    kicker: "Fix",
    accent: "rose",
  },
];

export const week4Sections: WikiSection[] = [
  {
    slug: "foundations",
    title: "Core Concepts",
    description: "Service layer, DI, IoC, lifetimes, captive deps, CORS, JWT.",
    heading: "Part 1: Comprehensive Discussion & Reviewer",
    kicker: "Concepts",
    accent: "violet",
  },
  {
    slug: "tradeoffs",
    title: "Trade-offs",
    description: "Fat controller vs service layer; DI styles; lifetime choices; security tradeoffs.",
    heading: "Part 2: Architectural Trade-Offs & Comparisons",
    kicker: "Architecture",
    accent: "cyan",
  },
  {
    slug: "tutorial",
    title: "Hands-On Tutorial",
    description: "IBookService, BookService, thin controller, DI registration, CORS, testing.",
    heading: "Part 3: Step-by-Step Hands-On Tutorial & Exercise",
    kicker: "Build",
    accent: "emerald",
  },
  {
    slug: "visuals",
    title: "Visual Maps",
    description: "Clean layers, DI lifetimes, captive dependency, middleware, CORS, JWT.",
    heading: "Visual Maps & Diagrams",
    kicker: "Diagrams",
    accent: "amber",
  },
  {
    slug: "debugging",
    title: "Debugging",
    description: "DI resolve, scope capture, CORS order, origin matching, JWT checks.",
    heading: "Part 4: Debugging Tips & Troubleshooting Guide",
    kicker: "Fix",
    accent: "rose",
  },
];
