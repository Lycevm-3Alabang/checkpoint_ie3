# Week 2 Comprehensive Reviewer, Tutorial & Hands-On Exercise
## RESTful API Design, Data Transfer Objects (DTOs), & Boundary Validation

---

## Part 1: Comprehensive Discussion & Reviewer

### 1.1 The Data Transfer Object (DTO) Pattern & Boundary Isolation
* **Domain & Database Isolation**: In naive API designs, internal database entities or domain models are exposed directly as action parameters or controller return types. Exposing persistent entities to external networks creates severe architectural and security risks:
  * **Over-Posting / Mass-Assignment Vulnerabilities**: When incoming request bodies bind directly to domain entities, malicious clients can inject unexpected extra JSON fields into the request (e.g., appending `"isAdmin": true`, `"isVerified": true`, or overriding primary key `"id": 9999`). If the web framework automatically binds incoming properties to the underlying object, critical internal system state is overwritten [8, 51].
  * **Accidental Sensitive Data Exposure**: Domain entities frequently contain sensitive properties (e.g., password hashes, soft-delete flags, row-version tokens, internal database keys, audit timestamps). Serializing raw domain objects directly risks transmitting these fields across public networks [8, 51].
  * **Circular Serialization Trap**: Relational domain entities often contain bi-directional navigation properties (e.g., a `Category` entity referencing a list of `Book` entities, where each `Book` entity references back to its parent `Category`). Direct JSON serialization of raw entities triggers infinite recursion crashes (`JsonException: Possible object cycle detected`) [10, 34].
  * **Database Schema Lock-In**: Directly exposing database entities tightly couples API consumers (SPAs, mobile apps) to internal database schema layouts. Normalizing or refactoring database tables immediately breaks public API clients [8, 51].
* **Request vs. Response DTO Contracts**: The DTO pattern establishes an explicit, sanitized boundary between external networks and internal domain persistence:
  * **Request DTOs** (e.g., `CreateBookRequest`, `UpdateBookRequest`): Define the **exact, minimal subset of fields** allowed into the system for a specific operation. They explicitly omit auto-incremented primary keys, internal timestamps, and administrative flags [8, 51].
  * **Response DTOs** (e.g., `BookResponseDto`): Define the **sanitized output structure** delivered to clients. They omit sensitive internal properties and flatten relational objects into clean, client-friendly representations [8, 51].

### 1.2 Edge Payload Validation & Boundary Security
* **Fail-Fast Boundary Defense**: Input payload validation must occur immediately at the outermost network boundary of the application—**before** triggering business logic execution or allocating database context connections. Rejecting malformed or malicious requests early conserves server CPU cycles and database connection pool resources [1, 4].
* **Structural/Format Validation vs. Domain/Stateful Validation**:
  * **Structural / Format Validation (Edge Concern)**: Verifies syntax, required field presence, string length boundaries, numeric ranges, and regex patterns (e.g., non-empty title, title between 2 and 150 characters, publication year between 1800 and 2026). This is executed synchronously at the HTTP entry point [4, 7].
  * **Domain / Stateful Validation (Business Logic Concern)**: Verifies context-dependent rules against stored system state (e.g., checking if a book's ISBN already exists in the database or verifying if a user has sufficient account balance). This is executed within application service layers after structural validation passes [6, 7].
* **Decoupled Validation Architecture (`FluentValidation`)**: Mixing validation rules directly inside DTO classes using inline attributes (`[Required]`, `[StringLength]`) clutters contract definitions and makes complex or conditional validation rules difficult to maintain [7]. Decoupling validation into dedicated validator classes (`AbstractValidator<T>`) keeps DTO contracts clean, allows rules to be individually unit-tested, and enables conditional validation logic based on runtime context [7].

### 1.3 Standardized Error Protocols (RFC 7807 Problem Details)
* **The Flaw of Inconsistent Error Responses**: When API requests fail validation or throw unhandled exceptions, returning plain text messages, unformatted strings, or raw stack traces causes major integration issues:
  * Single-page web apps and mobile clients cannot parse unstructured text to display field-specific validation highlights on form controls [1, 8].
  * Stack traces expose internal system file paths, framework versions, and database schemas to potential attackers [4, 8].
* **The RFC 7807 Problem Details Standard**: RFC 7807 defines a standardized, machine-readable JSON object format for reporting HTTP API errors. A compliant error payload contains:
  * `type`: A URI reference identifying the specific error category [8].
  * `title`: A short, human-readable summary of the error type [8].
  * `status`: The HTTP status code (e.g., `400 Bad Request`) [8].
  * `detail`: A human-readable explanation specific to this request occurrence [8].
  * `instance`: A URI reference identifying the specific request trace/occurrence [8].
  * `errors`: A structured object mapping specific input field names to arrays of validation error messages [8].

```json
{
  "type": "https://example.com/errors/validation",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "detail": "Please refer to the errors property for additional details.",
  "instance": "/api/books",
  "errors": {
    "title": ["The Title field is required.", "Title must be between 2 and 150 characters."],
    "yearPublished": ["YearPublished must be between 1800 and 2026."]
  }
}
```

### 1.4 OpenAPI Specifications & Contract-First Integration
* **Machine-Readable API Specifications**: An OpenAPI Specification (formerly Swagger) is an open, framework-agnostic standard for describing RESTful APIs in JSON or YAML formats [7, 8]. It formalizes:
  * Available HTTP endpoints and accepted verbs (`GET`, `POST`, `PUT`, `DELETE`) [7].
  * Path parameters, query strings, and header requirements [7].
  * Request body schemas (linked to Request DTO structures) [7, 8].
  * Standardized HTTP response codes and schema bodies (linked to Response DTOs and RFC 7807 error objects) [8, 15].
* **System Interoperability & Developer Experience**:
  * **Parallel Frontend-Backend Development**: Frontend teams can mock API responses directly from the OpenAPI specification before backend implementation is complete [3, 5].
  * **Automated SDK Generation**: Client development teams can auto-generate strongly typed client libraries (TypeScript, Swift, Kotlin) directly from the API specification [7].
  * **Interactive Testing Consoles**: Provides interactive UI documentation consoles (Swagger UI, Scalar) that allow developers to test and verify endpoints interactively [15].

---

## Part 2: Architectural Trade-Offs & Comparisons

### 2.1 API Contract & Boundary Validation Comparison Table

| Architectural Attribute | Raw Entity Exposure | Inline Attributes (`DataAnnotations`) | Decoupled DTOs + `FluentValidation` |
| :--- | :--- | :--- | :--- |
| **Over-Posting Defense** | Vulnerable to payload tampering [8, 51] | Partially protected if DTO used [8] | Fully protected via immutable contracts [8, 51] |
| **Schema Decoupling** | None; DB schema tightly bound [8] | Moderate; bound to DTO classes [7] | High; DTOs separate from Domain & DB [6, 7] |
| **Validation Rule Testing** | Difficult; tied to HTTP pipeline [7] | Requires integration tests [7] | Highly testable via isolated unit tests [7] |
| **Complex/Conditional Rules**| Not supported natively [7] | Requires custom `ValidationAttribute` [7] | Natively supported via Fluent C# rules [7] |
| **Error Payload Format** | Inconsistent or unformatted [8] | Basic `ModelState` dictionary [8] | Standardized RFC 7807 Problem Details [8] |
| **Setup Overhead** | Low (zero extra files) [1, 23] | Low (attributes attached to properties) [7]| Moderate (requires DTOs & Validator classes) [7] |

### 2.2 Why This Design Was Chosen vs. What Could Have Been Done Differently

* **Why Explicit DTO Contracts Were Chosen**:
  * *Reason*: Eliminates mass-assignment vulnerabilities, prevents circular JSON serialization loops, and ensures database schemas can be refactored without breaking client applications [8, 51].
  * *Alternative (Exposing Raw Entities)*: Exposing `Book.cs` directly reduces initial setup files, but introduces severe security risks and couples public endpoints directly to database column definitions [8, 51].
* **Why `FluentValidation` Was Chosen Over Inline `DataAnnotations`**:
  * *Reason*: Keeps DTO contract classes clean and declarative, allows validation rules to be unit-tested in isolation, and easily handles multi-property or conditional rules [7].
  * *Alternative (Inline Attributes like `[Required]`, `[StringLength]`)*: Inline attributes require less initial boilerplate code, but clutter DTO definitions and struggle with complex conditional logic or external data checks [7].
* **Why C# `record` Types & Manual Extension Mapping Were Used**:
  * *Reason*: `record` types supply built-in immutability and value equality. Manual extension mapping methods (`ToDto()`, `ToEntity()`) are strongly typed, compile-time checked, and require zero external library overhead or reflection performance penalties [6, 7].
  * *Alternative (Automated Mappers like AutoMapper or Mapster)*: Reflection-based mappers automatically copy properties with matching names, reducing boilerplate code in massive applications. However, they introduce hidden runtime mapping errors, runtime performance overhead, and difficult-to-debug configuration bugs [6, 7].

---

## Part 3: Step-by-Step Hands-On Tutorial & Exercise

### Tools & Prerequisites

**Required tools**

* **.NET SDK + C# editor + terminal** — same tools as Week 1; confirm `dotnet --version`.
* **Week 1 `LibraryCatalog.Api` project** — or scaffold a fresh controller project named `LibraryCatalog.Api`.
* **Git** — commit or backup before refactoring raw `Book` exposure.
* **FluentValidation.AspNetCore** — installed in Step 2.
* **API testing tool** — `requests.http`, Postman, Insomnia, Swagger UI, curl.
* **Browser + DevTools** — inspect JSON response body + status code + `Location`.
* **Swagger / OpenAPI viewer** — included with scaffold when enabled; verify request/response schemas.

**Before you start**

1. `dotnet build` succeeds.
2. Week 1 `BooksController` works for GET + POST + DELETE.
3. Project namespace is `LibraryCatalog.Api`; controller namespace is `LibraryCatalog.Api.Controllers`; model namespace is `LibraryCatalog.Api.Models`.
4. You can send `Content-Type: application/json`.
5. You know which `http://localhost:PORT` `dotnet run` printed; replace `http://localhost:5000`.
6. Keep a known-good commit in case raw entity version needs comparison.

**How each step is written**

* **Checkpoint first** = what must already work.
* **Where** = file/folder.
* **What** = code to paste/replace.
* **Run** = `dotnet build`, `dotnet run`, request test, or CLI.
* **Expect** = successful output.
* **If it fails** = first checks.

**Tutorial flow**

```mermaid
flowchart TD
    Start[Week 1 API builds] --> Dto[Step 1 DTO contracts]
    Dto --> Build1{Build DTOs?}
    Build1 -- no --> FixDto[Check records + namespaces]
    FixDto --> Build1
    Build1 -- yes --> Val[Step 2 FluentValidation + NuGet]
    Val --> Build2{Validator builds?}
    Build2 -- no --> FixVal[Check package + AbstractValidator + rules]
    FixVal --> Build2
    Build2 -- yes --> Map[Step 3 mapping]
    Map --> Controller[Step 4 controller uses DTOs]
    Controller --> Program[Step 5 register validation + ProblemDetails]
    Program --> Build3{Build + run?}
    Build3 -- no --> FixReg[Check registration order + usings + names]
    FixReg --> Build3
    Build3 -- yes --> Test[Step 6 valid + invalid + PUT + 404]
```

### Exercise Goal: Refactor `LibraryCatalog.Api` with DTOs, Validation, and Problem Details

Students will refactor the Week 1 `LibraryCatalog.Api` service to implement explicit Request and Response DTO contracts, enforce edge payload validation using `FluentValidation`, return standardized RFC 7807 `ProblemDetails` error payloads, and inspect endpoints using Swagger UI.

---

### Step 1: Define Immutable DTO Contracts (`DTOs/BookDtos.cs`)

**Checkpoint first:** Week 1 project builds.  
**Where:** project root; create `DTOs/BookDtos.cs`.  
**What:** add `CreateBookRequest`, `UpdateBookRequest`, `BookResponseDto`.  
**Run:** `dotnet build`.  
**Expect:** build succeeds; no missing namespace; no conflicts with raw `Book`.  
**If it fails:** check `record`, commas, parentheses, type names, namespace, existing `BookDtos`, or `BookResponseDto` name collisions.

Create a folder named `DTOs` in the project root directory. Inside `DTOs`, create a file named `BookDtos.cs`:

```csharp
namespace LibraryCatalog.Api.DTOs;

// Request DTO for creating a new book (omits auto-incremented Id)
public record CreateBookRequest(
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);

// Request DTO for updating an existing book
public record UpdateBookRequest(
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);

// Response DTO for returning sanitized book details to clients
public record BookResponseDto(
    int Id,
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);
```

#### 🔍 *Why this was done*:
Utilizes positional C# `record` types to construct immutable data contracts [6, 7]. Separates incoming request payloads (`CreateBookRequest`, `UpdateBookRequest`) from outgoing response payloads (`BookResponseDto`), eliminating over-posting risks [8, 51].

#### 🔄 *What could have been done differently*:
Standard C# classes with `get; set;` auto-properties could be used instead of `record` types. However, records provide immutability and concise syntax ideal for data contracts [6, 7].

---

### Step 2: Implement Decoupled Validation (`Validators/BookRequestValidators.cs`)

**Checkpoint first:** DTOs added and Step 1 build passed.  
**Where:** project root; create `Validators/BookRequestValidators.cs`.  
**What:** add `CreateBookRequestValidator` + `UpdateBookRequestValidator`.  
**Run CLI:** `dotnet add package FluentValidation.AspNetCore`.  
**Run check:** `dotnet build`.  
**Expect:** package restored; `AbstractValidator<T>`, `RuleFor`, `NotEmpty`, `Length`, `MaximumLength`, `InclusiveBetween` resolve.  
**If it fails:** check package name, internet/NuGet restore, `using FluentValidation`, DTO namespace, rule property names, `DateTime`, quotes in `WithMessage`.

Install the `FluentValidation.AspNetCore` NuGet package via your terminal:

```bash
dotnet add package FluentValidation.AspNetCore
```

Create a folder named `Validators` in the project root. Inside `Validators`, create `BookRequestValidators.cs`:

```csharp
using FluentValidation;
using LibraryCatalog.Api.DTOs;

namespace LibraryCatalog.Api.Validators;

public class CreateBookRequestValidator : AbstractValidator<CreateBookRequest>
{
    public CreateBookRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Book title is required.")
            .Length(2, 150).WithMessage("Book title must be between 2 and 150 characters.");

        RuleFor(x => x.Author)
            .NotEmpty().WithMessage("Author name is required.")
            .MaximumLength(100).WithMessage("Author name cannot exceed 100 characters.");

        RuleFor(x => x.YearPublished)
            .InclusiveBetween(1800, DateTime.UtcNow.Year)
            .WithMessage($"Publication year must be between 1800 and {DateTime.UtcNow.Year}.");
    }
}

public class UpdateBookRequestValidator : AbstractValidator<UpdateBookRequest>
{
    public UpdateBookRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Book title is required.")
            .Length(2, 150).WithMessage("Book title must be between 2 and 150 characters.");

        RuleFor(x => x.Author)
            .NotEmpty().WithMessage("Author name is required.")
            .MaximumLength(100).WithMessage("Author name cannot exceed 100 characters.");

        RuleFor(x => x.YearPublished)
            .InclusiveBetween(1800, DateTime.UtcNow.Year)
            .WithMessage($"Publication year must be between 1800 and {DateTime.UtcNow.Year}.");
    }
}
```

#### 🔍 *Why this was done*:
Inherits from `AbstractValidator<T>` to keep validation logic completely decoupled from DTO contract classes [7]. Rules are explicitly chained and customizable with human-readable error messages [7].

#### 🔄 *What could have been done differently*:
Inline `[Required]` and `[Range]` data annotations could have been placed directly on model properties. Decoupling validation into standalone classes keeps contracts clean and enables unit testing [7].

---

### Step 3: Implement Mapping Extensions (`Mappings/BookMappingExtensions.cs`)

**Checkpoint first:** DTOs + validators compile.  
**Where:** project root; create `Mappings/BookMappingExtensions.cs`.  
**What:** add `ToDto()` + `ToEntity()`.  
**Run:** `dotnet build`.  
**Expect:** extension methods resolve; only allowed fields are copied.  
**If it fails:** check `this`, `static`, `public`, return types, `Book`, `BookResponseDto`, `CreateBookRequest`, property names, `Book.Id`, `Book.Title` spelling.

Create a folder named `Mappings` in the project root directory. Inside `Mappings`, create `BookMappingExtensions.cs`:

```csharp
using LibraryCatalog.Api.DTOs;
using LibraryCatalog.Api.Models;

namespace LibraryCatalog.Api.Mappings;

public static class BookMappingExtensions
{
    // Maps a Domain Entity to a Response DTO
    public static BookResponseDto ToDto(this Book book)
    {
        return new BookResponseDto(
            book.Id,
            book.Title,
            book.Author,
            book.IsAvailable,
            book.YearPublished
        );
    }

    // Maps a Create Request DTO to a Domain Entity
    public static Book ToEntity(this CreateBookRequest request)
    {
        return new Book
        {
            Title = request.Title,
            Author = request.Author,
            IsAvailable = request.IsAvailable,
            YearPublished = request.YearPublished
        };
    }
}
```

#### 🔍 *Why this was done*:
Uses C# static extension methods (`ToDto()`, `ToEntity()`) to provide fast, compile-time checked object transformations without reflection penalties [6, 7].

#### 🔄 *What could have been done differently*:
Third-party libraries like AutoMapper could perform property mapping automatically via reflection. Manual extension methods eliminate runtime mapping exceptions and reflection overhead [6, 7].

---

### Step 4: Refactor `Controllers/BooksController.cs`

**Checkpoint first:** DTOs + validation + mapping compile.  
**Where:** `Controllers/BooksController.cs`.  
**What:** replace raw `Book` request/response contracts with request DTOs + `BookResponseDto`.  
**Run:** `dotnet build`.  
**Expect:** controller compiles; no raw `Book` JSON contract on POST; GET returns `BookResponseDto`.  
**If it fails:** check `using LibraryCatalog.Api.DTOs`, `using LibraryCatalog.Api.Mappings`, `[FromBody]`, `CreateBookRequest`, `UpdateBookRequest`, `ProblemDetails`, `ValidationProblemDetails`, `StatusCodes`, `nameof(GetById)`, `ToEntity`, `ToDto`.

Update `Controllers/BooksController.cs` to accept Request DTOs and return `BookResponseDto` payloads:

```csharp
using Microsoft.AspNetCore.Mvc;
using LibraryCatalog.Api.DTOs;
using LibraryCatalog.Api.Mappings;
using LibraryCatalog.Api.Models;

namespace LibraryCatalog.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Produces("application/json")]
public class BooksController : ControllerBase
{
    private static readonly List<Book> _books = new()
    {
        new Book { Id = 1, Title = "Clean Architecture", Author = "Robert C. Martin", IsAvailable = true, YearPublished = 2017 },
        new Book { Id = 2, Title = "Design Patterns", Author = "Erich Gamma", IsAvailable = false, YearPublished = 1994 }
    };

    // GET: api/books
    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<BookResponseDto>), StatusCodes.Status200OK)]
    public IActionResult GetAll()
    {
        var response = _books.Select(b => b.ToDto());
        return Ok(response);
    }

    // GET: api/books/{id}
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(BookResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public IActionResult GetById(int id)
    {
        var book = _books.FirstOrDefault(b => b.Id == id);
        
        if (book == null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Book Not Found",
                Detail = $"Book record with ID {id} does not exist in the catalog.",
                Instance = HttpContext.Request.Path
            });
        }

        return Ok(book.ToDto());
    }

    // POST: api/books
    [HttpPost]
    [ProducesResponseType(typeof(BookResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public IActionResult Create([FromBody] CreateBookRequest request)
    {
        var book = request.ToEntity();
        book.Id = _books.Any() ? _books.Max(b => b.Id) + 1 : 1;
        _books.Add(book);

        return CreatedAtAction(nameof(GetById), new { id = book.Id }, book.ToDto());
    }

    // PUT: api/books/{id}
    [HttpPut("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public IActionResult Update(int id, [FromBody] UpdateBookRequest request)
    {
        var existingBook = _books.FirstOrDefault(b => b.Id == id);

        if (existingBook == null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Book Not Found",
                Detail = $"Book record with ID {id} does not exist in the catalog.",
                Instance = HttpContext.Request.Path
            });
        }

        existingBook.Title = request.Title;
        existingBook.Author = request.Author;
        existingBook.IsAvailable = request.IsAvailable;
        existingBook.YearPublished = request.YearPublished;

        return NoContent();
    }

    // DELETE: api/books/{id}
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public IActionResult Delete(int id)
    {
        var book = _books.FirstOrDefault(b => b.Id == id);

        if (book == null)
        {
            return NotFound(new ProblemDetails
            {
                Status = StatusCodes.Status404NotFound,
                Title = "Book Not Found",
                Detail = $"Book record with ID {id} does not exist in the catalog.",
                Instance = HttpContext.Request.Path
            });
        }

        _books.Remove(book);
        return NoContent();
    }
}
```

#### 🔍 *Why this was done*:
* Replaces raw `Book` entity parameters with `CreateBookRequest` and `UpdateBookRequest` [8, 51].
* Returns `BookResponseDto` to ensure internal domain entities are never directly serialized to public networks [8, 51].
* Adds `[ProducesResponseType]` attributes to populate OpenAPI / Swagger schemas with exact HTTP status codes and response bodies [7, 8, 15].

---

### Step 5: Register Validation & ProblemDetails in `Program.cs`

**Checkpoint first:** Controller refactor builds.  
**Where:** `Program.cs`, in `builder.Services`.  
**What:** add `AddProblemDetails`, `AddFluentValidationAutoValidation`, `AddValidatorsFromAssemblyContaining`.  
**Run:** `dotnet run`.  
**Expect:** app starts; validation failures return `400` + `ValidationProblemDetails`, not generic text; controller still runs only after validation.  
**If it fails:** check `using FluentValidation`, `using FluentValidation.AspNetCore`, `using LibraryCatalog.Api.Validators`, registration before `builder.Build()`, `AddControllers()`, `[ApiController]`, correct validator type, custom filters overriding ProblemDetails.

Update `Program.cs` to register FluentValidation, configure automatic validation pipeline execution, and enable RFC 7807 `ProblemDetails` services:

```csharp
using FluentValidation;
using FluentValidation.AspNetCore;
using LibraryCatalog.Api.Validators;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();

// Enable RFC 7807 ProblemDetails middleware services
builder.Services.AddProblemDetails();

// Register FluentValidation validators from assembly
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<CreateBookRequestValidator>();

// Configure OpenAPI / Swagger documentation services
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

#### 🔍 *Why this was done*:
Registers `AddProblemDetails()` to ensure exception and validation failures output RFC 7807 compliant JSON objects [8]. `AddFluentValidationAutoValidation()` automatically intercepts invalid incoming payloads and returns HTTP `400 Bad Request` before controller action execution [7].

---

### Step 6: Verification and Endpoint Testing

**Checkpoint first:** App runs after Step 5.  
**Where:** Swagger UI or `requests.http`.  
**What:** test valid POST, invalid POST, valid PUT, missing GET/PUT/DELETE, invalid id, malformed JSON.  
**Run:** `dotnet run`; replace `http://localhost:5000`.  
**Expect checklist**

* Valid `POST /api/books` → `201`, `Location`, `BookResponseDto`.
* Invalid `POST /api/books` → `400`, `ValidationProblemDetails.errors`, no raw stack trace.
* Invalid JSON / wrong Content-Type → `400`, safe ProblemDetails.
* Valid `PUT /api/books/1` → `204`, or `200` if contract returns updated DTO.
* `GET/PUT/DELETE /api/books/999` → `404`, `ProblemDetails`.
* Response contains no sensitive/internal fields.
* Swagger shows `CreateBookRequest`, `UpdateBookRequest`, `BookResponseDto`, `ValidationProblemDetails`, `ProblemDetails`, status codes.

**If it fails**

1. Check `400` shape first: is it `ValidationProblemDetails` + `errors`?
2. Check `ProblemDetails` registration + no custom filter overriding output.
3. Check FluentValidation registration + validator namespace + auto validation.
4. Check `Content-Type`, JSON keys + casing, required fields, types.
5. Check controller returns `CreatedAtAction`, `NoContent`, `NotFound`, `Ok`, not raw object.
6. Check mapping allow‑list + DTO field names.
7. Check `id` in route + `id` in body confusion for PUT.

Start the application from your terminal:

```bash
dotnet run
```

Open your browser and navigate to the Swagger UI console (`http://localhost:5000/swagger`) to verify endpoint contracts [15].

Create a file named `requests.http` in your project root to verify edge validation and DTO contracts:

```http
### 1. Create Book - Valid Payload (Expect 201 Created)
POST http://localhost:5000/api/books
Content-Type: application/json

{
  "title": "Refactoring",
  "author": "Martin Fowler",
  "isAvailable": true,
  "yearPublished": 1999
}

###

### 2. Create Book - Invalid Payload (Expect 400 Bad Request RFC 7807 ProblemDetails)
POST http://localhost:5000/api/books
Content-Type: application/json

{
  "title": "",
  "author": "",
  "isAvailable": true,
  "yearPublished": 1750
}

###

### 3. Update Book - Valid Payload (Expect 204 No Content)
PUT http://localhost:5000/api/books/1
Content-Type: application/json

{
  "title": "Clean Architecture: Second Edition",
  "author": "Robert C. Martin",
  "isAvailable": true,
  "yearPublished": 2023
}

###

### 4. Get Book By Invalid ID (Expect 404 ProblemDetails)
GET http://localhost:5000/api/books/999
Accept: application/json
```

**Required test requests** (adjust base URL + id + payload as needed)

```http
### Valid POST
POST http://localhost:5000/api/books
Content-Type: application/json

{
  "title": "Refactoring",
  "author": "Martin Fowler",
  "isAvailable": true,
  "yearPublished": 1999
}

###

### Invalid POST
POST http://localhost:5000/api/books
Content-Type: application/json

{
  "title": "",
  "author": "",
  "isAvailable": true,
  "yearPublished": 1750
}
```

---

## Part 4: Debugging Tips & Troubleshooting Guide

### Common Beginner Issues and Solutions

1. **FluentValidation Rules Not Triggering Automatically**:
   * *Cause*: Missing `builder.Services.AddFluentValidationAutoValidation()` or `AddValidatorsFromAssemblyContaining<T>()` in `Program.cs` [7].
   * *Fix*: Ensure both method calls are present in `Program.cs` so ASP.NET Core automatically executes validators during parameter binding.

2. **`400 Bad Request` Returns Generic Payload Instead of RFC 7807 Format**:
   * *Cause*: Missing `builder.Services.AddProblemDetails()` in `Program.cs` or custom model state filters overriding default options [8].
   * *Fix*: Call `builder.Services.AddProblemDetails()` in `Program.cs` to ensure all validation and system failures map to standard RFC 7807 schema formats.

3. **DTO Properties Deserializing as `null` or Default Values**:
   * *Cause*: Property casing mismatches or missing `[FromBody]` attribute on controller action parameters [23].
   * *Fix*: Ensure JSON payload properties match DTO positional record parameters or class property names. Verify `Content-Type: application/json` header is included in HTTP client requests.

4. **Swagger UI Fails to Render Schema Definitions**:
   * *Cause*: Missing XML documentation configuration or circular DTO type definitions [15].
   * *Fix*: Ensure DTOs are flat records without recursive self-referencing properties. Verify `AddSwaggerGen()` is called in `Program.cs`.

5. **Mass-Assignment Vulnerability (Client Attempts to Inject `Id`)**:
   * *Cause*: Using domain entity `Book` directly in `POST` action parameters instead of `CreateBookRequest` DTO [8, 51].
   * *Fix*: Always accept `CreateBookRequest` DTO in `POST` endpoints. Ensure the DTO excludes primary keys (`Id`) so clients cannot tamper with database identifiers.

---

## Prerequisites

Before starting Week 2, students should have completed Week 1 or know:

* Basic C# classes, properties, namespaces, `record`, `null`, collections, async basics.
* Basic JSON payloads + field names + type mismatches + malformed JSON.
* HTTP verbs, route matching, status codes, `[ApiController]`, `ControllerBase`, `IActionResult`, `[FromBody]`, `[FromRoute]`, `[FromQuery]`.
* Basic model binding + model validation in ASP.NET Core.
* Basic OpenAPI / Swagger navigation.
* Basic terminal workflow + `dotnet add package`.
* Basic testing with `requests.http`, Postman, curl, or Swagger.
* No front-end implementation is required. Consumers (web/mobile/tools) are shown only to explain why API contracts matter.

### New Week 2 Concepts

* Request DTO vs. Response DTO vs. persistence/domain entity.
* What clients are allowed to send vs. what server returns.
* Over-posting / mass assignment.
* Sensitive data exposure + circular serialization + schema lock‑in.
* Structural validation vs. domain validation.
* FluentValidation `AbstractValidator<T>`.
* `AddProblemDetails`, `AddFluentValidationAutoValidation`, `AddValidatorsFromAssemblyContaining`.
* RFC 7807 `ProblemDetails`, `ValidationProblemDetails`, `errors`.
* `[ProducesResponseType]`, `[Produces]`, OpenAPI contract shape.
* `ToDto()` / `ToEntity()`.
* POST vs. PUT vs. PATCH intentionality; don't reuse DTOs blindly.

---

## Snippet-by-Snippet Explanations

### Snippet: Request & Response DTO Contracts

```csharp
namespace LibraryCatalog.Api.DTOs;

public record CreateBookRequest(
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);

public record UpdateBookRequest(
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);

public record BookResponseDto(
    int Id,
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);
```

* `record` creates concise immutable data contract.
* Positional parameters become properties + constructor.
* `CreateBookRequest` = fields allowed in for creation; no `Id`, no audit, no admin.
* `UpdateBookRequest` = fields allowed in for replacement; use separate `PatchBookRequest` for partial updates.
* `BookResponseDto` = fields safe to return; no sensitive/internal fields.
* Request and response need not match. 
* Create ≠ Update ≠ Response; use separate contracts when rules differ.

### C# DTO to JSON Payload Mapping

```csharp
public record CreateBookRequest(
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);
```

```json
{
  "title": "Refactoring",
  "author": "Martin Fowler",
  "isAvailable": true,
  "yearPublished": 1999
}
```

```csharp
public record BookResponseDto(
    int Id,
    string Title,
    string Author,
    bool IsAvailable,
    int YearPublished
);
```

```json
{
  "id": 3,
  "title": "Refactoring",
  "author": "Martin Fowler",
  "isAvailable": true,
  "yearPublished": 1999
}
```

* C# `Title` ↔ JSON `"title"`; C# `IsAvailable` ↔ JSON `"isAvailable"`; C# `YearPublished` ↔ JSON `"yearPublished"`.
* `CreateBookRequest` JSON usually omits `id`.
* `BookResponseDto` JSON usually includes server-generated `id`.
* `bool`, `int`, `string` JSON types must match; `"true"` string, `"1999"` string, `null`, arrays/objects in wrong places cause binding/validation problems.
* Extra JSON fields are a contract question; raw entity binding makes over-posting possible.

### Snippet: FluentValidation

```csharp
public class CreateBookRequestValidator : AbstractValidator<CreateBookRequest>
{
    public CreateBookRequestValidator()
    {
        RuleFor(x => x.Title)
            .NotEmpty().WithMessage("Book title is required.")
            .Length(2, 150).WithMessage("Book title must be between 2 and 150 characters.");

        RuleFor(x => x.Author)
            .NotEmpty().WithMessage("Author name is required.")
            .MaximumLength(100).WithMessage("Author name cannot exceed 100 characters.");

        RuleFor(x => x.YearPublished)
            .InclusiveBetween(1800, DateTime.UtcNow.Year)
            .WithMessage("Publication year is out of range.");
    }
}
```

* `AbstractValidator<CreateBookRequest>` binds rules to DTO type.
* `RuleFor(x => x.Title)` selects property.
* `NotEmpty` checks required/empty string.
* `Length` checks string length.
* `MaximumLength` checks upper bound.
* `InclusiveBetween` checks numeric inclusive range.
* `WithMessage` controls human-readable error text.
* `x => ...` lambda selects member; `x` = instance being validated.
* Chained rules accumulate validation failures.
* Conditional rules (`When`, `Unless`, `Must`, `SetValidator`, `Cascade`) come later.
* **Structural checks** live here; **domain checks** (duplicate ISBN, already checked out, balance, permissions) belong in services.

### Snippet: Register FluentValidation + ProblemDetails

```csharp
builder.Services.AddControllers();
builder.Services.AddProblemDetails();

builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<CreateBookRequestValidator>();

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
```

* `AddProblemDetails()` registers RFC 7807 output infrastructure.
* `AddFluentValidationAutoValidation()` runs validators in model-binding pipeline before controller.
* `AddValidatorsFromAssemblyContaining<CreateBookRequestValidator>()` scans assembly for validators.
* `[ApiController]` auto‑returns `400 Bad Request` when validation fails.
* OpenAPI pieces are independent but used to inspect DTO + status contracts.
* Pipeline order details are revisited in Week 4.

### Snippet: `POST` with `CreateBookRequest`

```csharp
[HttpPost]
[ProducesResponseType(typeof(BookResponseDto), StatusCodes.Status201Created)]
[ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
public IActionResult Create([FromBody] CreateBookRequest request)
{
    var book = request.ToEntity();
    book.Id = /* next id in this simplified example */ 1;

    // ... domain checks + persistence in service/database in later weeks ...

    return CreatedAtAction(nameof(GetById), new { id = book.Id }, book.ToDto());
}
```

* `[FromBody]` reads JSON into `CreateBookRequest`, not raw entity.
* Clients can't inject `Id`, `IsAdmin`, `PasswordHash`, audit fields if DTO doesn't contain them.
* `request.ToEntity()` copies only allowed request fields; server sets `Id`.
* `book.ToDto()` returns sanitized `BookResponseDto`.
* `CreatedAtAction` returns `201 Created` + `Location` + body.
* `ValidationProblemDetails` documents `400`.
* `ProblemDetails` documents `404` on other endpoints.

### Snippet: `PUT` Replacement

```csharp
[HttpPut("{id:int}")]
[ProducesResponseType(StatusCodes.Status204NoContent)]
[ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
[ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
public IActionResult Update(int id, [FromBody] UpdateBookRequest request)
{
    // Find existing; return 404 if missing.
    // Replace editable fields from request.
    // Return 204 (or 200 with BookResponseDto if contract returns updated resource).
    return NoContent();
}
```

* `PUT` replace vs. `POST` create vs. `PATCH` partial must be intentional.
* Route `id` + body fields separation prevents ambiguous identity.
* Full replacement requires all fields in `UpdateBookRequest`; partial update needs `PatchBookRequest` / JSON Patch.
* `400` invalid payload + `404` missing resource + `204` success are separate cases.

### Snippet: `PATCH` Partial Preview

```csharp
public record PatchBookRequest(
    string? Title,
    string? Author,
    bool? IsAvailable,
    int? YearPublished
);

[HttpPatch("{id:int}")]
public IActionResult Patch(int id, [FromBody] PatchBookRequest request)
{
    // Only update fields that are non-null / explicitly provided.
    // Validation must distinguish "field absent" vs. "field explicitly null".
    return NoContent();
}
```

* `PATCH` sends partial fields.
* `string?`, `bool?`, `int?` = optional/nullable in simple preview; absence vs. explicit `null` can matter.
* Validation rules differ from PUT required fields.
* Don't implement PATCH accidentally with PUT semantics.

### Snippet: Mapping Extensions

```csharp
public static class BookMappingExtensions
{
    public static BookResponseDto ToDto(this Book book)
    {
        return new BookResponseDto(
            book.Id,
            book.Title,
            book.Author,
            book.IsAvailable,
            book.YearPublished
        );
    }

    public static Book ToEntity(this CreateBookRequest request)
    {
        return new Book
        {
            Title = request.Title,
            Author = request.Author,
            IsAvailable = request.IsAvailable,
            YearPublished = request.YearPublished
        };
    }
}
```

* `ToDto()` = entity → safe response contract.
* `ToEntity()` = request → new domain entity.
* Only listed fields are copied; server-owned fields aren't blindly overwritten.
* Compile-time checked; no reflection mapper needed for simple cases.
* When fields increase, unit test mappings.

### Snippet: RFC 7807 ProblemDetails

```json
{
  "type": "https://example.com/errors/validation",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "detail": "Please refer to the errors property for additional details.",
  "instance": "/api/books",
  "errors": {
    "title": ["The Title field is required."],
    "yearPublished": ["YearPublished must be between 1800 and 2026."]
  }
}
```

* `type` identifies error category.
* `title` short summary.
* `status` HTTP status.
* `detail` request-specific explanation.
* `instance` request occurrence / trace id.
* `errors` maps field name → array of messages.
* `errors` keys must match client form/input names / DTO property names for field-level display.
* Don't return raw exception messages + stack traces to public clients.

---

## Visual Maps & Diagrams

### System Architecture with Contract Boundary

```mermaid
flowchart TB
    Client[Clients: Web / Mobile / Tools / Tests]
    Api[ASP.NET Core Web API]
    Middleware[Middleware + Routing + CORS + Auth + ProblemDetails]
    Binding[Model Binding + DTO Shaping]
    Validation[FluentValidation + ProblemDetails]
    Controller[Thin Controller]
    Service[Application Service + Domain Validation]
    Db[(Relational DB / Persistence)]
    Client -->|CreateBookRequest JSON| Api
    Api --> Middleware
    Middleware --> Binding
    Binding --> Validation
    Validation --> Controller
    Controller --> Service
    Service --> Db
    Service --> Controller
    Controller -->|BookResponseDto JSON / ValidationProblemDetails| Client
```

### Entity · Request DTO · Response DTO

```mermaid
classDiagram
    class BookEntity {
        +int Id
        +string Title
        +string Author
        +bool IsAvailable
        +int YearPublished
        +string PasswordHash
        +string InternalNote
        +string RowVersion
        +string CreatedAt
    }
    class CreateBookRequest {
        +string Title
        +string Author
        +bool IsAvailable
        +int YearPublished
    }
    class UpdateBookRequest {
        +string Title
        +string Author
        +bool IsAvailable
        +int YearPublished
    }
    class BookResponseDto {
        +int Id
        +string Title
        +string Author
        +bool IsAvailable
        +int YearPublished
    }
    BookEntity ..> CreateBookRequest : built from allowed input
    BookEntity ..> BookResponseDto : projected to safe output
```

### Request vs. Response Shape Map

```mermaid
flowchart LR
    JsonIn[JSON request] --> Req[CreateBookRequest DTO]
    Req --> Validate[FluentValidation structural checks]
    Validate --> MapIn[ToEntity mapping]
    MapIn --> Entity[Domain / DB entity]
    Entity --> MapOut[ToDto mapping]
    MapOut --> Resp[BookResponseDto]
    Resp --> JsonOut[JSON response]
    Validate -- invalid --> PD[ProblemDetails.errors]
```

### Over-Posting Attack vs. DTO Defense

```mermaid
flowchart TD
    subgraph Raw[Raw entity binding risk]
        R1[Malicious JSON adds id / isAdmin / passwordHash / createdAt]
        R2[Binder attempts to set extra properties]
        R3[Internal state can be overwritten unless carefully ignored]
    end
    subgraph Dto[DTO defense]
        D1[Request DTO lists only allowed fields]
        D2[No id / isAdmin / passwordHash / createdAt members]
        D3[Extra JSON can't reach protected properties through DTO]
        D4[Server sets id + server-owned fields itself]
    end
    Raw -. prevented by .-> Dto
```

### Validation Pipeline Flowchart

```mermaid
flowchart TD
    A[Raw JSON] --> B[Model Binding]
    B --> C[DTO instance]
    C --> D{Structural validation}
    D -- no --> P[400 ProblemDetails.errors]
    D -- yes --> E{FluentValidation rules}
    E -- no --> P
    E -- yes --> F{Domain / Stateful validation in service}
    F -- no --> Q[400 / 403 / 404 / 409 as appropriate + safe error]
    F -- yes --> G[Persistence / Save]
    G --> H[Response DTO]
    H --> I[200 / 201 / 204 + JSON if any]
```

### Sequence Diagram: Valid `POST` Returns `201`

```mermaid
sequenceDiagram
    actor Client
    participant API as ASP.NET Core API
    participant Validator as FluentValidation
    participant Controller as BooksController
    participant Service as Application Service
    participant Db as Database

    Client->>API: POST /api/books + CreateBookRequest JSON
    API->>Validator: run validation
    Validator-->>API: valid
    API->>Controller: Create(request)
    Controller->>Service: create book
    Service->>Db: save entity
    Db-->>Service: saved id
    Service-->>Controller: BookResponseDto
    Controller-->>API: CreatedAtAction(...)
    API-->>Client: 201 Created + BookResponseDto + Location
```

### Sequence Diagram: Invalid `POST` Returns `400 ProblemDetails`

```mermaid
sequenceDiagram
    actor Client
    participant API as ASP.NET Core API
    participant Validator as FluentValidation
    participant Controller as BooksController

    Client->>API: POST /api/books + invalid JSON
    API->>Validator: model binding + validation
    Validator-->>API: validation failures
    Note over Controller: Controller action is not called
    API-->>Client: 400 Bad Request + ValidationProblemDetails.errors
```

### Sequence Diagram: `PUT` Replace + `PATCH` Tweak + `DELETE`

```mermaid
sequenceDiagram
    actor Client
    participant API as Books API
    Client->>API: PUT /api/books/1 + UpdateBookRequest
    API-->>Client: 204 No Content or 400/404
    Client->>API: PATCH /api/books/1 + partial fields
    API-->>Client: 204 No Content or 400/404
    Client->>API: DELETE /api/books/1
    API-->>Client: 204 No Content or 404
```

### ProblemDetails Field-Error Mapping

```mermaid
flowchart LR
    Server[Server validation failures] --> PD[ProblemDetails.errors]
    PD --> Key[field name key]
    Key --> Input[matching form/input name]
    PD --> Msg[string array messages]
    Msg --> Inline[inline field-level message]
    PD --> Detail[detail/title]
    Detail --> Form[form-level error summary]
```

### OpenAPI Contract Diagram

```mermaid
flowchart TB
    Dto[DTO classes] --> Schema[OpenAPI schemas]
    Routes[Routes + verbs] --> Paths[OpenAPI paths + methods]
    Produces[ProducesResponseType] --> Responses[Status + response schemas]
    Problem[ProblemDetails / ValidationProblemDetails] --> Errors[400 / 404 error schemas]
    Validation[FluentValidation rules] --> Hints[Some hints; not full contract unless documented]
    Schema --> Swagger[Swagger UI / generated clients / tests]
    Paths --> Swagger
    Responses --> Swagger
    Errors --> Swagger
```

### ERD + DTO Separation Preview

```mermaid
erDiagram
    BOOK ||--o{ BOOK_TAG : has
    BOOK_TAG }o--|| TAG : labels
    BOOK ||--o| BOOK_AUDIT : logs
    BOOK ||--o| BOOK_SECRET : protects
    BOOK {
        int id
        string title
        string author
        bool isAvailable
        int yearPublished
    }
    BOOK_SECRET {
        int bookId
        string passwordHash
        string internalNote
    }
    BOOK_AUDIT {
        int id
        int bookId
        string action
        string createdAt
    }
    BOOK_TAG {
        int bookId
        int tagId
    }
    TAG {
        int id
        string name
    }
```

* ERD describes **database relationships**; DTOs describe **public contracts**. They should not automatically mirror each other.
* Sensitive/internal entities or fields must not leak through response DTOs.
* Request DTOs don't automatically map to every database relationship.

### Verb + DTO + Status + Meaning Table

| Verb | DTO / payload | Success | Failure | Intention |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | none / query params; `BookResponseDto` | `200 OK`; `200 []`; `404` | `400`, `404`, `500` | Read; no side effects |
| `POST` | `CreateBookRequest`; `BookResponseDto` | `201 Created` + `Location`; `200` only if contract says | `400`, `401`, `403`, `409`, `500` | Create; don't send `id` unless allowed |
| `PUT` | `UpdateBookRequest`; replacement | `200` + body or `204` | `400`, `404`, `409`, `500` | Replace full editable resource |
| `PATCH` | `PatchBookRequest` / JSON Patch | `200` + body or `204` | `400`, `404`, `409`, `500` | Partial update; don't reuse full PUT DTO |
| `DELETE` | none; id in URL | `204`, `200`, `202` per contract | `404`, `403`, `500` | Remove; confirm destructive intent in client UX but contract is API |

---

## Challenges (No Solutions)

### DTO Boundary Challenges

1. Start with raw `Book` exposed by POST/GET. Add `id`, `isAdmin`, `passwordHash`, `createdAt`, `internalNote`. Identify what can leak or be over-posted.
2. Split raw entity into `CreateBookRequest`, `UpdateBookRequest`, `BookResponseDto`. Justify every field included/excluded.
3. Find fields that are **server-owned**, **client-editable**, **read-only**, **sensitive**, **audit**, **derived**, **required-on-create**, **required-on-update**.
4. Design `CreateBookRequest`, `UpdateBookRequest`, `PatchBookRequest`, `BookResponseDto`, `BookListItemDto`, `BookDetailsDto`. When are separate shapes justified?
5. Flatten a circular `Book → Category → List<Book>` object into safe response DTOs. Prove no object cycle.
6. Refactor one endpoint to return `BookResponseDto`; prove no sensitive fields appear in Swagger or actual response.

### Over-Posting + Security Challenges

7. Send `id`, `isAdmin`, `isVerified`, `passwordHash`, `role`, `createdAt`, `updatedAt`, `rowVersion`, `ownerId` in POST JSON. Test raw entity vs. DTO. Record result.
8. Try injecting `id` into POST body to choose another user's primary key. Verify server assigns id and rejects/ignores conflicts safely.
9. Try injecting `isAvailable`, `isAdmin`, `createdBy`, `yearPublished`, or `title` when endpoint shouldn't allow it. Which protection is contract-level vs. service-level vs. database-level?
10. Design mass-assignment defense in depth: DTO allow‑list + service rules + authorization + DB constraints + tests.

### Validation Challenges

11. Add required title, author, available, yearPublished. What are server-required vs. client-required? What if `isAvailable` is `false`? What if `yearPublished` is `0`?
12. Add `title` min/max length; `author` max length; `yearPublished` inclusive range; `email`; `ISBN`; `URL`; `GUID`; `enum`. Add custom `WithMessage`.
13. Test boundary values: empty string, whitespace string, `""`, `"a"`, 2‑char, 150‑char, 151‑char, `null`, number string, `"abc"`, `-1`, `0`, `1799`, `1800`, current year, current year + 1, `int.MaxValue`, arrays, objects.
14. Test missing fields vs. explicit `null` vs. empty string vs. whitespace. Which failures come from JSON binding, FluentValidation, or domain checks?
15. Add `When(...)`, `Unless(...)`, `Must(...)`, `MustAsync(...)`, `SetValidator(...)`, `Cascade(CascadeMode.Stop)`. Explain which rules require external data.
16. Add multi‑property rules: `StartDate < EndDate`, `YearPublished ≤ current`, `ConfirmPassword == Password`, `MinPrice ≤ MaxPrice`, `IsAvailable == true` requires `CopyCount > 0`.
17. Separate **structural validation** from **domain validation**: duplicate title, duplicate ISBN, author must exist, book checked out, insufficient permissions, invalid state transition, concurrency conflict. Choose `400`, `404`, `403`, `409`, or `422` per your documented contract; don't assume.
18. Add `ValidateAsync` scenario + cancellation token. Explain why async validation must not accidentally write data.

### ProblemDetails Challenges

19. Compare unformatted text, raw exception, `BadRequest("...")`, `BadRequest(ModelState)`, `ValidationProblemDetails`, `ProblemDetails`. Which can clients safely parse? Which leak internals?
20. Add `ProblemDetails` for `400`, `401`, `403`, `404`, `409`, `500`. Fill `type`, `title`, `status`, `detail`, `instance`. Keep public `detail` safe.
21. Build `errors` keyed by field name. Test `title`, `Title`, `title[]`, `book.title`, `yearPublished`, `YearPublished`. What clients need to match keys?
22. Add correlation id / trace id in `instance` or extensions. Log details server-side; don't expose stack trace.
23. Test invalid JSON, wrong Content-Type, missing body, empty body, wrong types, unknown fields, oversized payload. Compare `ProblemDetails`.
24. Confirm invalid payload returns `400` **before controller action runs**. Prove with logs or breakpoint/test.

### Mapping + Refactoring Challenges

25. Write `ToDto()` + `ToEntity()`. Add a new entity field. Confirm it isn't accidentally exposed or assigned. Add test.
26. Map `CreateBookRequest` → `Book`. Map `Book` → `BookResponseDto`. Map `UpdateBookRequest` → existing `Book`. Map `PatchBookRequest` → existing `Book`. List which fields are intentionally skipped.
27. Compare manual mapping vs. AutoMapper/Mapster vs. generated mappers. What errors are compile-time vs. runtime? What performance/readability tradeoffs matter for a class project?
28. Add nested DTO mapping (`Category`, `Author`, `Tag`, `BookDetailsDto`). Flatten vs. nest; test no cycles.

### Verb + Contract Challenges

29. For every action, justify verb + URI + payload + status + response + validation + authorization. Use `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.
30. Convert action-style routes (`POST /api/createBook`, `GET /api/getBook`, `POST /api/deleteBook`, `POST /api/updateBook`) into intentional resource routes.
31. Choose `PUT` vs. `PATCH` for full edit, checkbox toggle, title rename, availability toggle, cover image update, admin role change. Justify.
32. Choose `201`, `200`, `204`, `400`, `404`, `409`, `422`, `500` for create/read/update/delete + validation + conflict + missing. Require documented contract, not guessing.
33. Add `POST` create + `PUT` replace + `PATCH` partial + `DELETE` remove for one resource. Test which payloads require which fields.
34. Test `GET` after mutation to verify returned representation matches actual stored state.

### OpenAPI Challenges

35. Inspect Swagger for DTO schema, required fields, response codes, `ValidationProblemDetails`, `ProblemDetails`, `Location`. Compare actual requests/responses.
36. Add `[ProducesResponseType]`, `[Produces]`, `[Consumes("application/json")]`. Verify Swagger changes.
37. Add XML comments for DTO + controller. Verify summaries + field comments render.
38. Generate or inspect TypeScript/Kotlin/Swift client shapes from OpenAPI. Find mismatches.
39. Write contract tests for invalid + valid `POST`, valid `PUT`, `PATCH`, `DELETE`, `GET`, `404`, `400`, `201`, `204`.

### Stretch Challenges

40. Add API versioning for DTO shape change. Design additive vs. breaking changes.
41. Add `ETag` / concurrency token to request + response DTOs; map `RowVersion`. Return `409` or `412` per contract.
42. Add `ValidationProblemDetails` extension fields; add `traceId`; test client rendering.
43. Add per-endpoint request DTOs for `Create`, `Update`, `Patch`, `Search`, `Page`. Compare over-sharing.
44. Add `CancellationToken`; test cancellation on validation + persistence. Ensure validation cancellation isn't confused with invalid input.
