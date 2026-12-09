export type WikiSection = {
  slug: string;
  title: string;
  description: string;
  heading: string;
  kicker?: string;
  accent?: "indigo" | "cyan" | "emerald" | "amber" | "rose" | "violet";
};

export const week1Sections: WikiSection[] = [
  {
    slug: "prerequisites",
    title: "Prerequisites",
    description: "What students should know first, and what Week 1 adds.",
    heading: "Prerequisites",
    kicker: "Start",
    accent: "indigo",
  },
  {
    slug: "foundations",
    title: "Core Concepts",
    description: "MVC → API, controllers, routing, HTTP verbs, status codes, URIs.",
    heading: "Part 1: Comprehensive Discussion & Reviewer",
    kicker: "Concepts",
    accent: "violet",
  },
  {
    slug: "tradeoffs",
    title: "Trade-offs",
    description: "Compare MVC, APIs, Minimal APIs, persistence, raw entities, alternatives.",
    heading: "Part 2: Architectural Trade-Offs & Comparisons",
    kicker: "Architecture",
    accent: "cyan",
  },
  {
    slug: "tutorial",
    title: "Hands-On Tutorial",
    description: "Scaffold `LibraryCatalog.Api`; model; controller; test GET/POST/DELETE.",
    heading: "Part 3: Step-by-Step Hands-On Tutorial & Exercise",
    kicker: "Build",
    accent: "emerald",
  },
  {
    slug: "snippets",
    title: "Snippet Lab",
    description: "Every code sample, line by line, with JSON + C# mapping.",
    heading: "Snippet-by-Snippet Explanations",
    kicker: "Code",
    accent: "indigo",
  },
  {
    slug: "visuals",
    title: "Visual Maps",
    description: "Architecture, flowcharts, sequence diagrams, ERD preview, verb maps.",
    heading: "Visual Maps & Diagrams",
    kicker: "Diagrams",
    accent: "amber",
  },
  {
    slug: "debugging",
    title: "Debugging",
    description: "Common beginner issues and fixes.",
    heading: "Part 4: Debugging Tips & Troubleshooting Guide",
    kicker: "Fix",
    accent: "rose",
  },
  {
    slug: "challenges",
    title: "Challenges",
    description: "Practice prompts only; no solutions.",
    heading: "Challenges (No Solutions)",
    kicker: "Practice",
    accent: "emerald",
  },
];

export const week2Sections: WikiSection[] = [
  {
    slug: "prerequisites",
    title: "Prerequisites",
    description: "What Week 1 knowledge carries over; what Week 2 adds.",
    heading: "Prerequisites",
    kicker: "Start",
    accent: "indigo",
  },
  {
    slug: "dtos",
    title: "DTO Pattern",
    description: "Request vs response vs entity; boundary isolation; over-posting; sensitive data.",
    heading: "Part 1: Comprehensive Discussion & Reviewer",
    kicker: "Contracts",
    accent: "violet",
  },
  {
    slug: "tradeoffs",
    title: "Trade-offs",
    description: "Raw entity vs DTO; DataAnnotations vs FluentValidation; mapping choices.",
    heading: "Part 2: Architectural Trade-Offs & Comparisons",
    kicker: "Architecture",
    accent: "cyan",
  },
  {
    slug: "tutorial",
    title: "Hands-On Tutorial",
    description: "DTOs, FluentValidation, mapping, controller refactor, ProblemDetails, testing.",
    heading: "Part 3: Step-by-Step Hands-On Tutorial & Exercise",
    kicker: "Build",
    accent: "emerald",
  },
  {
    slug: "snippets",
    title: "Snippet Lab",
    description: "DTOs, validation, registration, POST/PUT/PATCH, mapping, ProblemDetails.",
    heading: "Snippet-by-Snippet Explanations",
    kicker: "Code",
    accent: "indigo",
  },
  {
    slug: "visuals",
    title: "Visual Maps",
    description: "Architecture, class maps, pipeline, sequence, ERD, OpenAPI, verbs, errors.",
    heading: "Visual Maps & Diagrams",
    kicker: "Diagrams",
    accent: "amber",
  },
  {
    slug: "debugging",
    title: "Debugging",
    description: "Validation, ProblemDetails, binding, Swagger, mass-assignment fixes.",
    heading: "Part 4: Debugging Tips & Troubleshooting Guide",
    kicker: "Fix",
    accent: "rose",
  },
  {
    slug: "challenges",
    title: "Challenges",
    description: "Hardening prompts only; no solutions.",
    heading: "Challenges (No Solutions)",
    kicker: "Practice",
    accent: "emerald",
  },
];
