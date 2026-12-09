import WeekWiki from "@/components/WeekWiki";
import { week2Sections } from "@/lib/wikiSections";

export default function Week2Page() {
  return (
    <WeekWiki
      weekNumber={2}
      title="Week 2 – DTOs, Validation & Contracts"
      subtitle="A visual wiki for request/response DTOs, boundary validation, FluentValidation, RFC 7807 ProblemDetails, OpenAPI, mapping, verbs, snippets, diagrams, debugging, and challenges."
      basePath="/week2"
      sections={week2Sections}
      heroDiagram={`flowchart LR
    Json[Client JSON] --> Req[CreateBookRequest DTO]
    Req --> Val[FluentValidation]
    Val -- invalid --> Problem[ProblemDetails.errors 400]
    Val -- valid --> Controller[BooksController]
    Controller --> Response[BookResponseDto]
    Controller -. invalid .-> Problem
    Controller -. missing .-> Problem
    Entity[Book Entity] -. internal .- Controller
    Response --> JsonOut[Safe JSON]`}
    />
  );
}
