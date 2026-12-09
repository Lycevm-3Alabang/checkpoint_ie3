import WeekWiki from "@/components/WeekWiki";
import { week4Sections } from "@/lib/week34Sections";

export default function Week4Page() {
  return (
    <WeekWiki
      weekNumber={4}
      title="Week 4 – Service Layer, DI, CORS & JWT"
      subtitle="A visual wiki for thin controllers, application services, dependency injection lifetimes, CORS, CORS preflight, stateless JWT, middleware order, and debugging."
      basePath="/week4"
      sections={week4Sections}
      heroDiagram={`flowchart LR
    Controller[Thin Controller] --> Service[IBookService]
    Service --> Impl[BookService]
    Impl --> Db[(Scoped DbContext)]
    Container[DI Container] --> Service
    Container --> Impl
    Middleware[CORS + Auth + Middleware] --> Controller
    Browser[Separate web client] -->|CORS + Bearer JWT| Middleware`}
    />
  );
}
