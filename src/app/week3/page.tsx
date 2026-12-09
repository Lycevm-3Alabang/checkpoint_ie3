import WeekWiki from "@/components/WeekWiki";
import { week3Sections } from "@/lib/week34Sections";

export default function Week3Page() {
  return (
    <WeekWiki
      weekNumber={3}
      title="Week 3 – Persistence & Async ORM"
      subtitle="A visual wiki for relational persistence, EF Core, migrations, async I/O, N+1, AsNoTracking, projections, and debugging."
      basePath="/week3"
      sections={week3Sections}
      heroDiagram={`flowchart LR
    Api[API] --> Controller
    Controller --> Service
    Service --> DbContext[EF Core DbContext]
    DbContext --> Db[(Relational DB)]
    DbContext -. migration .-> Schema[Versioned schema]
    Query[Async query] --> DbContext
    Query -. avoid .-> NPlusOne[N+1]`}
    />
  );
}
