import WeekWiki from "@/components/WeekWiki";
import { week1Sections } from "@/lib/wikiSections";

export default function Week1Page() {
  return (
    <WeekWiki
      weekNumber={1}
      title="Week 1 – MVC to Web API"
      subtitle="A wiki-style, visual reviewer for architectural shift, controller basics, HTTP verbs, status codes, URIs, tutorial steps, snippets, diagrams, debugging, and challenges."
      basePath="/week1"
      sections={week1Sections}
      heroDiagram={`flowchart LR
    Client[Clients] --> API[ASP.NET Core API]
    API --> Controller[BooksController]
    Controller --> Store[Book Store]
    Store --> Controller
    Controller -->|JSON + status| Client
    subgraph Review
      V[Verbs]
      S[Status Codes]
      R[REST URIs]
      C[ControllerBase]
    end
    API --> Review`}
    />
  );
}
