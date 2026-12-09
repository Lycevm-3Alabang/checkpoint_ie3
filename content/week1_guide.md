# Week 1 Comprehensive Reviewer, Tutorial & Hands-On Exercise
## Architectural Paradigm Shift: Monolithic MVC to Decoupled Web API

---

## Part 1: Comprehensive Discussion & Reviewer

### 1.1 Core Architectural Concepts
* **Server-Side Rendering (SSR) / Monolithic MVC**: In monolithic architectures (such as ASP.NET Core MVC), the backend server uses a template engine (e.g., Razor Engine) to execute backend logic and compile `.cshtml` view files directly on the server [1, 22]. The server returns fully rendered HTML, CSS, and JavaScript documents to the browser [1, 3, 4].
  * *Drawbacks*: Tightly couples database queries to visual rendering logic, increases server CPU and memory load due to view compilation, and cannot natively support non-browser clients like mobile apps [6, 22].
* **Decoupled Client-Server Web API**: The backend acts strictly as a **stateless data provider**, returning raw structured data (primarily JSON or XML) over standard HTTP protocols [1, 3, 5, 22]. The user interface, client-side routing, and layout rendering are handled independently by client applications (single-page web apps, or native mobile apps) [1, 3, 5].
  * *Benefits*: Enables multi-client reusability from a single backend, reduces network bandwidth by avoiding markup overhead, and establishes a strict separation of concerns [6, 22].

### 1.2 Controller Abstractions & Annotations
* **`ControllerBase` vs. `Controller`**:
  * `Controller`: Inherited in MVC applications; contains built-in methods (`View()`, `ViewData`) specifically designed for compiling and returning HTML views [3, 23].
  * `ControllerBase`: Inherited in Web API controllers; provides core HTTP handling, request context access, and routing capabilities while omitting HTML rendering overhead [2, 3, 23].
* **The `[ApiController]` Attribute**:
  * Enforces **attribute routing** requirement across controller endpoints [2, 23].
  * Automates **model validation**: Automatically returns an HTTP `400 Bad Request` with validation details if the incoming payload fails structural validation rules [2, 23].
  * Automates **parameter binding inference**: Automatically infers parameter sources (e.g., `[FromBody]` for complex request bodies, `[FromRoute]` for route parameters) [23].
* **Route Attributes (`[Route("api/[controller]")]`)**: Maps incoming URI request paths directly to the controller class using attribute routing tokens [2, 23].

### 1.3 Protocol Mechanics & Resource-Oriented URIs
* **Semantic HTTP Verbs**:
  * `GET`: Reads or retrieves resource data without side effects [3, 24].
  * `POST`: Submits payload data to create a new server-side resource [3, 24].
  * `PUT` / `PATCH`: Replaces (`PUT`) or partially updates (`PATCH`) an existing resource [3, 24].
  * `DELETE`: Removes a specified resource [3, 24].
* **Standardized Status Codes (`ActionResult<T>`)**:
  * `200 OK`: Request succeeded and returns the requested payload [3, 24].
  * `201 Created`: Resource successfully created; includes a `Location` response header pointing to the URI of the new resource [3, 24].
  * `204 No Content`: Request processed successfully; no content is returned in the response body [24].
  * `400 Bad Request`: Client request payload is malformed or fails validation rules [3, 24].
  * `404 Not Found`: Requested resource ID does not exist [3, 24].
* **Resource-Oriented URI Naming**: Endpoints must be named after plural nouns representing entities or collections (e.g., `/api/books`, `/api/books/{id}`) rather than action-oriented RPC names (e.g., `/api/getBooks`, `/api/createBook`) [1, 7, 25, 31].

---

## Part 2: Architectural Trade-Offs & Comparisons

### 2.1 Web API Architecture vs. Other Architectural Models

| Architectural Attribute | Monolithic ASP.NET Core MVC (SSR) | Decoupled ASP.NET Core Web API + Separate Frontend | Serverless BaaS (Separate Frontend + Vercel + Supabase) |
| :--- | :--- | :--- | :--- |
| **Topology** | Single 3-tier monolithic server [1, 4] | 3-tier decoupled client & API server [1, 5, 50] | 2-tier client-to-database BaaS [54, 55] |
| **Data Format** | Rendered HTML/CSS [1, 3, 4] | Raw JSON/XML payloads [1, 3, 5] | Auto-generated REST (PostgREST) [54, 68] |
| **Business Logic Location** | Compiled server-side Razor C# [1, 22] | Compiled C# Application Layer [51, 56] | Client scripts, PL/pgSQL, Edge Functions [54, 56] |
| **Security Enforcer** | Server Application Middleware [1, 23] | Server Application Middleware / Controllers [52, 57] | PostgreSQL Row Level Security (RLS) [55, 61] |
| **Client Support** | Browser HTML clients only [6, 22] | Web SPAs, Mobile Apps, 3rd party APIs [6, 22] | Web SPAs, Mobile Apps [54] |
| **Maintainability & Scale** | Difficult to decouple UI & DB [6, 22] | High compile-type safety & clean bounds [50, 77] | High velocity; risks schema lock-in [75, 76] |

### 2.2 Why This Design Was Chosen vs. What Could Have Been Done Differently

* **Why `ControllerBase` and Controllers Were Used**:
  * *Reason*: Controllers provide a structured, attribute-based organizational model that mirrors traditional Object-Oriented patterns, making it easy for developers to organize related resource operations into clean classes [2, 23, 52].
  * *Alternative (Minimal APIs)*: In .NET 6+, endpoint handlers can be written directly in `Program.cs` using Minimal APIs (`app.MapGet()`, `app.MapPost()`). Minimal APIs reduce boilerplate code and yield slightly higher performance, but can become cluttered in large enterprise codebases without extra organization.
* **Why In-Memory Collections Were Used for Week 1**:
  * *Reason*: Isolates HTTP protocol mechanics, routing, and controller status code handling without adding database ORM setup complexity in the first week.
  * *Alternative (Entity Framework Core)*: Connecting directly to a relational database using EF Core or Dapper provides persistent storage across app restarts [65]. However, deferring data persistence to Week 3 allows students to master API HTTP boundaries first.
* **Why Raw Entities Were Returned (Before DTOs in Week 2)**:
  * *Reason*: Focuses on fundamental object serialization and endpoint generation.
  * *Alternative (Data Transfer Objects - DTOs)*: Introduces a mapping layer (`BookDto`) to prevent over-posting vulnerabilities and hide internal schema details [8, 51]. This pattern is introduced in Week 2 once basic Web API routing is mastered.

---

## Part 3: Step-by-Step Hands-On Tutorial & Exercise

### Tools & Prerequisites

**Required tools**

* **.NET SDK** — version required by your class; commonly .NET 8 LTS or .NET 9. Check `dotnet --version`.
* **Terminal** — PowerShell, bash, zsh, Windows Terminal, VS Code terminal.
* **C# editor/IDE** — VS Code + C# Dev Kit, Visual Studio, JetBrains Rider, or equivalent.
* **Git** — recommended for saving each checkpoint. Check `git --version`.
* **API testing tool** — `requests.http`, Postman, Insomnia, Swagger UI, curl, or VS Code REST Client.
* **Browser + DevTools** — inspect Network requests, response status, headers, body.

**Before you start**

1. Confirm SDK:

   ```bash
   dotnet --version
   ```

2. Confirm templates and restore/build work on a fresh project:

   ```bash
   dotnet new webapi -n SetupCheck --use-controllers
   ```

   then, inside `SetupCheck`, run:

   ```bash
   dotnet restore
   ```

   ```bash
   dotnet build
   ```

3. Delete `SetupCheck` if it was only a sanity check.
4. Know your project root folder vs. `Controllers`, `Models`, `Properties`, `Program.cs`.
5. Know which port `dotnet run` prints; replace `http://localhost:5000` in tests if your app uses `http://localhost:5000` + `/api/books`, `https`, or `http://localhost:50xx`.
6. Save a known-good commit or copy before refactoring.

**How each step is written**

* **Where** = file/folder to edit.
* **What** = paste/change.
* **Run** = command or request to verify.
* **Expect** = successful output.
* **If it fails** = first things to check.

**Tutorial flow**

```mermaid
flowchart TD
    Tools[Check dotnet + editor + API tester] --> Scaffold[Step 1 scaffold project]
    Scaffold --> Build1{dotnet build passes?}
    Build1 -- no --> FixSetup[Fix SDK / restore / folder issue]
    FixSetup --> Scaffold
    Build1 -- yes --> Model[Step 2 Book model]
    Model --> Build2{Build + controller added build?}
    Build2 -- no --> FixCode[Check namespace / using / property syntax]
    FixCode --> Build2
    Build2 -- yes --> Tests[Step 4 test GET/POST/DELETE + 404]
    Tests --> Done[Save checkpoint]
```

### Exercise Goal: Build the `LibraryCatalog.Api` Service from Scratch

Students will step-by-step construct a stateless RESTful Web API representing a University Library Catalog capable of listing, retrieving, creating, and deleting book records.

---

### Step 1: Project Scaffolding via .NET CLI

**Where:** terminal, inside a folder where you want the project.

**What:** create project.

Open your terminal or command prompt and run the following command to create a web API project using controller templates:

```bash
dotnet new webapi -n LibraryCatalog.Api --use-controllers
cd LibraryCatalog.Api
```

**Run checkpoint:**

```bash
dotnet restore
```

```bash
dotnet build
```

**Expect:** `Build succeeded`.  
**If it fails:** check `dotnet --version`, internet/NuGet restore, folder permissions, or use the SDK version required by your class.  
**Save:** `git init` + first commit if using Git.

#### 🔍 *Why this was done*:
The `--use-controllers` flag instructs the .NET CLI engine to scaffold the application using traditional controller classes rather than Minimal API lambdas [2, 26].

#### 🔄 *What could have been done differently*:
Running `dotnet new webapi` without `--use-controllers` defaults to a Minimal API layout. While Minimal APIs require fewer files, controller scaffolding enforces clear class boundaries suitable for modular application structures [26, 50].

---

### Step 2: Define the Domain Model (`Models/Book.cs`)

**Checkpoint first:** Step 1 build succeeded.  
**Where:** project root; create `Models/Book.cs`.  
**What:** paste the `Book` class.  
**Run:** `dotnet build`.  
**Expect:** build succeeds; type exists.  
**If it fails:** check namespace, braces, `string.Empty`, semicolons, file location.

Create a folder named `Models` in the project root directory. Inside `Models`, create a file named `Book.cs`:

```csharp
namespace LibraryCatalog.Api.Models;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public bool IsAvailable { get; set; }
    public int YearPublished { get; set; }
}
```

#### 🔍 *Why this was done*:
Establishes a strongly typed C# domain entity representing the core data structure handled by the catalog [51].

#### 🔄 *What could have been done differently*:
In production, database entity properties are encapsulated, and incoming payloads are received through specialized Data Transfer Objects (DTOs) rather than exposing the raw domain model directly [8, 51].

---

### Step 3: Implement the Web API Controller (`Controllers/BooksController.cs`)

**Checkpoint first:** `Models/Book.cs` exists and Step 2 build succeeded.  
**Where:** existing `Controllers/BooksController.cs`; replace scaffolded controller or create new file.  
**What:** paste controller; keep namespace matching project.  
**Run:** `dotnet build`.  
**Expect:** `Build succeeded`; no `CS0246` missing `Book`, no `CS1513` brace errors.  
**If it fails:** check `using LibraryCatalog.Api.Models;`, controller namespace, `[ApiController]`, `[Route]`, `ControllerBase`, `IActionResult`, `Book` spelling.

Inside the existing `Controllers` folder, create a file named `BooksController.cs`:

```csharp
using Microsoft.AspNetCore.Mvc;
using LibraryCatalog.Api.Models;

namespace LibraryCatalog.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    // Seed dataset initialized in memory for demonstration
    private static readonly List<Book> _books = new()
    {
        new Book { Id = 1, Title = "Clean Architecture", Author = "Robert C. Martin", IsAvailable = true, YearPublished = 2017 },
        new Book { Id = 2, Title = "Design Patterns", Author = "Erich Gamma", IsAvailable = false, YearPublished = 1994 }
    };

    // GET: api/books
    [HttpGet]
    public IActionResult GetAll()
    {
        return Ok(_books);
    }

    // GET: api/books/{id}
    [HttpGet("{id:int}")]
    public IActionResult GetById(int id)
    {
        var book = _books.FirstOrDefault(b => b.Id == id);
        
        if (book == null)
        {
            return NotFound(new { message = $"Book with ID {id} was not found." });
        }

        return Ok(book);
    }

    // POST: api/books
    [HttpPost]
    public IActionResult Create([FromBody] Book newBook)
    {
        newBook.Id = _books.Any() ? _books.Max(b => b.Id) + 1 : 1;
        _books.Add(newBook);

        return CreatedAtAction(nameof(GetById), new { id = newBook.Id }, newBook);
    }

    // DELETE: api/books/{id}
    [HttpDelete("{id:int}")]
    public IActionResult Delete(int id)
    {
        var book = _books.FirstOrDefault(b => b.Id == id);

        if (book == null)
        {
            return NotFound(new { message = $"Book with ID {id} was not found." });
        }

        _books.Remove(book);

        return NoContent();
    }
}
```

#### 🔍 *Why this was done*:
* Inherits from `ControllerBase` to remove HTML view compilation overhead [2, 23].
* Uses `[ApiController]` to automate model validation and route binding [2, 23].
* Uses `CreatedAtAction` on `POST` requests to return an HTTP `201 Created` status along with a `Location` header pointing to the `GET /api/books/{id}` resource endpoint [3, 24].
* Returns `204 NoContent` on successful deletion as specified by REST standards [24].

#### 🔄 *What could have been done differently*:
A static list (`_books`) is not thread-safe under high concurrent write loads and loses all state when the server process restarts. Real-world systems inject database contexts (`DbContext`) using Dependency Injection [1, 53].

---

### Step 4: Verification and Endpoint Testing

**Checkpoint first:** Step 3 build succeeded.  
**Where:** terminal + `requests.http`, Postman, Swagger, curl, or browser.  
**What:** test every verb + invalid id + bad payload.  
**Run:** `dotnet run`; copy printed URL; replace `http://localhost:5000`.  
**Expect:** server prints `Now listening on...`; no build error.  
**If it fails:** check port conflicts, wrong URL, wrong Content-Type, JSON field names, running stale server, `[Route]`, verb.

**Baseline test checklist**

* `GET /api/books` → `200` + array.
* `GET /api/books/1` → `200` if seeded id `1`.
* `GET /api/books/999` → `404`.
* `POST /api/books` + valid JSON + `Content-Type: application/json` → `201`.
* `DELETE /api/books/1` → `204` if id `1` exists, `404` if not.
* `POST /api/books` + malformed JSON → `400`.

Start the application from your terminal:

```bash
dotnet run
```

Create a file named `requests.http` in your project root (or use Postman / cURL) to verify all four HTTP operations:

```http
### 1. Get All Books
GET http://localhost:5000/api/books
Accept: application/json

###

### 2. Get Book By Valid ID
GET http://localhost:5000/api/books/1
Accept: application/json

###

### 3. Get Book By Invalid ID (Expect 404 Not Found)
GET http://localhost:5000/api/books/999
Accept: application/json

###

### 4. Create New Book (Expect 201 Created)
POST http://localhost:5000/api/books
Content-Type: application/json

{
  "title": "Refactoring",
  "author": "Martin Fowler",
  "isAvailable": true,
  "yearPublished": 1999
}

###

### 5. Delete Book By ID (Expect 204 No Content)
DELETE http://localhost:5000/api/books/1
```

**If verification fails, check in this order**

1. Server is running; no build error printed.
2. URL base matches printed port + `/api/books`.
3. Verb matches `[HttpGet]`, `[HttpPost]`, `[HttpDelete]`.
4. `Content-Type: application/json` on `POST`.
5. JSON keys match `Title`, `Author`, `IsAvailable`, `YearPublished` (or `title`, `author`, etc. depending JSON casing; never misspell).
6. `GET /api/books/1` only works if id `1` exists.
7. `DELETE` then repeated `GET` returns `404`, not `200`.
8. `POST` valid payload returns `201`, invalid payload returns `400`, not `500`.

---

## Part 4: Debugging Tips & Troubleshooting Guide

### Common Beginner Issues and Solutions

1. **`404 Not Found` when sending requests to endpoints**:
   * *Cause*: Missing `[ApiController]` or `[Route("api/[controller]")]` attributes on the controller class, or misspelling the URI path [2, 23].
   * *Fix*: Ensure the controller class name ends with `Controller` (e.g., `BooksController`), which allows ASP.NET Core route tokens to evaluate `[controller]` as `books`.

2. **`400 Bad Request` or null properties during `POST` operations**:
   * *Cause*: Mismatched JSON key names or missing `Content-Type: application/json` header in the client request.
   * *Fix*: Always specify `Content-Type: application/json` when posting payloads. Verify property casing in request JSON matching C# class properties.

3. **`500 Internal Server Error` (Object Cycles during JSON Serialization)**:
   * *Cause*: Bi-directional entity references (e.g., `Book` referencing `Author`, which references `List<Book>`) creating infinite loops during JSON serialization [10, 34].
   * *Fix*: Use Data Transfer Objects (DTOs) or configure `JsonOptions` in `Program.cs` to ignore reference cycles (`ReferenceHandler.IgnoreCycles`) [8, 34].

4. **Port Conflicts (`Address already in use`)**:
   * *Cause*: Another instance of the application or process is running on the default port.
   * *Fix*: Change application ports in `Properties/launchSettings.json` or stop running dotnet processes using `killall dotnet` (Linux/Mac) or stopping the process via Task Manager (Windows).

5. **State Resetting On Every Server Restart**:
   * *Cause*: Normal behavior when using in-memory `List<T>` collections. State will be persisted once Entity Framework Core and relational databases are introduced in Week 3 [12, 14, 38].

---

## Prerequisites

Before starting Week 1, students should know:

* Basic C# syntax: classes, properties, namespaces, `List<T>`, `new`, `var`, `null`, methods.
* Basic object-oriented thinking: object, property, method, instance, type.
* Basic JSON shape: objects `{ }`, arrays `[ ]`, strings, numbers, booleans, `null`; JSON property names are quoted.
* Basic HTTP concepts: client/server, request, response, URL, method/verb, status code, header, body.
* Basic ASP.NET Core MVC scaffolding concepts: controller, route, action, model binding.
* Basic terminal commands and .NET CLI commands.
* A way to test HTTP APIs: `requests.http`, Postman, curl, or Swagger.
* Basic Git workflow for saving work.
* **No front-end framework knowledge is required** for this Week 1 review. Browser / mobile / Postman are shown only as API *clients*, not as implementation targets.

Useful references already inside this guide: `[ApiController]`, `ControllerBase`, `[Route]`, `[HttpGet]`, `[HttpPost]`, `[HttpPut]`, `[HttpPatch]`, `[HttpDelete]`, `Ok`, `CreatedAtAction`, `NoContent`, `NotFound`, `BadRequest`, `[FromBody]`, `[FromRoute]`, `[FromQuery]`.

---

## Snippet-by-Snippet Explanations

### Snippet: Scaffold `LibraryCatalog.Api`

```bash
dotnet new webapi -n LibraryCatalog.Api --use-controllers
cd LibraryCatalog.Api
```

* `dotnet new` creates a project.
* `webapi` chooses an ASP.NET Core Web API template.
* `-n LibraryCatalog.Api` names the project/folder.
* `--use-controllers` scaffolds controller classes instead of Minimal APIs.
* `cd LibraryCatalog.Api` moves into the generated folder.

### Snippet: `Models/Book.cs`

```csharp
namespace LibraryCatalog.Api.Models;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public bool IsAvailable { get; set; }
    public int YearPublished { get; set; }
}
```

* `namespace` groups types.
* `public class Book` defines a reusable object type.
* `int`, `string`, `bool` are property types.
* `get; set;` creates readable/writable properties.
* `string.Empty` prevents string properties from starting as `null`.
* `Id` is server-assigned in the controller; clients should not rely on sending it in Week 1.
* **Week 2** will stop exposing this raw entity as the API contract.

### C# Property Names vs. JSON Property Names

ASP.NET Core commonly serializes C# `PascalCase` properties as JSON `camelCase`.

| C# property | JSON property example |
| :--- | :--- |
| `Id` | `id` |
| `Title` | `title` |
| `Author` | `author` |
| `IsAvailable` | `isAvailable` |
| `YearPublished` | `yearPublished` |

When testing `POST`, JSON keys must match the accepted C# property names under the app's JSON casing settings. Wrong key name + no `Content-Type: application/json` are common beginner failures.

### Snippet: `BooksController`

```csharp
[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    private static readonly List<Book> _books = new()
    {
        new Book { Id = 1, Title = "Clean Architecture", Author = "Robert C. Martin", IsAvailable = true, YearPublished = 2017 },
        new Book { Id = 2, Title = "Design Patterns", Author = "Erich Gamma", IsAvailable = false, YearPublished = 1994 }
    };
}
```

* `ControllerBase`, not `Controller`, is used because we return HTTP results, not rendered HTML views.
* `[ApiController]` enables attribute routing requirements, automatic model validation, and parameter binding inference.
* `[Route("api/[controller]")]` maps `BooksController` → `/api/books`; `Controller` suffix is removed.
* `private static readonly List<Book>` holds temporary in-memory data.
* `new Book { ... }` creates instances and sets properties.
* **Real Week 3+** persistence replaces static memory with a database; real Week 2+ contracts replace raw `Book` with DTOs.

### Snippet: `GET` list + `GET` one

```csharp
[HttpGet]
public IActionResult GetAll()
{
    return Ok(_books);
}

[HttpGet("{id:int}")]
public IActionResult GetById(int id)
{
    var book = _books.FirstOrDefault(b => b.Id == id);

    if (book == null)
    {
        return NotFound(new { message = $"Book with ID {id} was not found." });
    }

    return Ok(book);
}
```

* `[HttpGet]` on `GetAll` maps `GET /api/books`.
* `[HttpGet("{id:int}")]` maps `GET /api/books/1`; `id:int` constrains route id to integer.
* `id` comes from route binding.
* `FirstOrDefault` returns `null` when no matching id exists.
* `Ok(...)` returns `200 OK`.
* `NotFound(...)` returns `404 Not Found`.
* `b => b.Id == id` is a predicate; `FirstOrDefault` stops at first matching book.

### Snippet: `POST` create

```csharp
[HttpPost]
public IActionResult Create([FromBody] Book newBook)
{
    newBook.Id = _books.Any() ? _books.Max(b => b.Id) + 1 : 1;
    _books.Add(newBook);

    return CreatedAtAction(nameof(GetById), new { id = newBook.Id }, newBook);
}
```

* `[HttpPost]` maps `POST /api/books`.
* `[FromBody]` reads JSON request body into `newBook`.
* `Content-Type: application/json` is required for JSON binding.
* `[ApiController]` can infer `[FromBody]`, but explicit `[FromBody]` makes intention clearer.
* `_books.Any()` checks whether any items exist.
* `_books.Max(b => b.Id) + 1` picks next id in this temporary demo.
* `_books.Add(newBook)` adds to memory; not durable; not thread-safe.
* `CreatedAtAction(nameof(GetById), ..., newBook)` returns `201 Created`.
* `nameof(GetById)` avoids hardcoded action-name strings.
* `new { id = newBook.Id }` supplies route values for generated `Location`.
* `CreatedAtAction` can generate `Location: /api/books/3`.

### Snippet: `DELETE`

```csharp
[HttpDelete("{id:int}")]
public IActionResult Delete(int id)
{
    var book = _books.FirstOrDefault(b => b.Id == id);

    if (book == null)
    {
        return NotFound(new { message = $"Book with ID {id} was not found." });
    }

    _books.Remove(book);

    return NoContent();
}
```

* `[HttpDelete("{id:int}")]` maps `DELETE /api/books/1`.
* `id` comes from URL, not request body.
* `NotFound` returns `404`.
* `_books.Remove(book)` removes first matching reference.
* `NoContent()` returns `204 No Content`.
* `204` means success; response body should be empty.

### Snippet: `requests.http` tests

```http
GET http://localhost:5000/api/books
Accept: application/json
```

* `GET` reads list; `Accept` says client accepts JSON.

```http
POST http://localhost:5000/api/books
Content-Type: application/json

{
  "title": "Refactoring",
  "author": "Martin Fowler",
  "isAvailable": true,
  "yearPublished": 1999
}
```

* `POST` creates; `Content-Type` says body is JSON.
* `title` / `author` / `isAvailable` / `yearPublished` match `Book` fields.
* `id` is omitted; server assigns it in this Week 1 demo.
* Valid `POST` should return `201`, not `200`, for creation.

```http
GET http://localhost:5000/api/books/999
Accept: application/json
```

* Test `404`, not only happy path.

```http
DELETE http://localhost:5000/api/books/1
```

* `DELETE` removes id `1`; no request body needed; expect `204` if it existed, `404` if not.

---

## Visual Maps & Diagrams

### System Architecture

```mermaid
flowchart TB
    Client[Clients: Browser / Mobile / Postman / CLI / Swagger]
    Api[ASP.NET Core Web API]
    Controller[BooksController]
    Middleware[Routing + Validation + Middleware]
    Store[In-memory List Today; Service + DB in Later Weeks]
    Client -->|HTTP request + JSON| Api
    Api --> Middleware
    Middleware --> Controller
    Controller --> Store
    Store --> Controller
    Controller -->|Status + JSON / ProblemDetails + Headers| Client
```

### Monolithic MVC vs. Decoupled Web API

```mermaid
flowchart LR
    subgraph MVC[Monolithic MVC]
        M1[Server runs Razor views]
        M2[Server returns rendered HTML/CSS/JS]
        M3[Client receives full page]
    end
    subgraph API[Decoupled Web API]
        A1[Server returns JSON/XML]
        A2[Separate client renders UI]
        A3[Same API can serve web + mobile + tools]
    end
    MVC -. evolves into .-> API
```

### Request Lifecycle Flowchart

```mermaid
flowchart TD
    A[HTTP request] --> B{Route matches resource + verb?}
    B -- no --> N[404 Not Found or 405 Method Not Allowed]
    B -- yes --> C{Content type + syntax OK?}
    C -- no --> BR[400 Bad Request]
    C -- yes --> D{Model binding + validation OK?}
    D -- no --> BR
    D -- yes --> E[Controller action runs]
    E --> F{Resource exists?}
    F -- no --> N
    F -- yes --> G[ActionResult returned]
    G --> H[HTTP response: status + headers + JSON if any]
```

### Sequence Diagram: `GET /api/books`

```mermaid
sequenceDiagram
    actor Client
    participant API as ASP.NET Core API
    participant Routing as Routing + Binding
    participant Controller as BooksController
    participant Store as Book Store

    Client->>API: GET /api/books
    API->>Routing: match GET route
    Routing->>Controller: invoke GetAll()
    Controller->>Store: read books
    Store-->>Controller: Book list
    Controller-->>API: Ok(BookList)
    API-->>Client: 200 OK + JSON array
```

### Sequence Diagram: `POST /api/books`

```mermaid
sequenceDiagram
    actor Client
    participant API as ASP.NET Core API
    participant Validation as Model Validation
    participant Controller as BooksController
    participant Store as Book Store

    Client->>API: POST /api/books + JSON body
    API->>Validation: bind + validate
    alt invalid payload
        Validation-->>Client: 400 Bad Request + details
    else valid payload
        Validation->>Controller: Create(book)
        Controller->>Store: add book + assign id
        Controller-->>API: CreatedAtAction(...)
        API-->>Client: 201 Created + JSON + Location
    end
```

### Sequence Diagram: `GET` → `POST` → `GET` Refresh

```mermaid
sequenceDiagram
    actor Client
    participant API as Books API
    Client->>API: GET /api/books
    API-->>Client: 200 existing books
    Client->>API: POST /api/books + new book JSON
    API-->>Client: 201 created + Location
    Client->>API: GET /api/books
    API-->>Client: 200 list including created book
```

### ERD Preview (Database Shape Comes in Week 3)

Week 1 uses memory; Week 3 introduces relational persistence. This preview shows *database* relationships, not API DTO shape.

```mermaid
erDiagram
    BOOK ||--o{ BOOK_TAG : has
    BOOK_TAG }o--|| TAG : labels
    BOOK ||--o| BOOK_AUDIT : logs
    BOOK {
        int id
        string title
        string author
        bool isAvailable
        int yearPublished
    }
    TAG {
        int id
        string name
    }
    BOOK_TAG {
        int bookId
        int tagId
    }
    BOOK_AUDIT {
        int id
        int bookId
        string action
        string createdAt
    }
```

### C# to JSON Mapping for `Book`

```csharp
public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public bool IsAvailable { get; set; }
    public int YearPublished { get; set; }
}
```

```json
{
  "id": 1,
  "title": "Clean Architecture",
  "author": "Robert C. Martin",
  "isAvailable": true,
  "yearPublished": 2017
}
```

* C# `Book` shape and JSON response shape must match what is promised.
* C# property names are commonly emitted as `camelCase` JSON.
* Clients must not assume fields that aren't returned.

### HTTP Verb + URI + Payload + Status Map

```mermaid
flowchart LR
    GET[GET read] --> URI1[URI /api/books/1] --> R1[200 OK + Book or 404]
    POST[POST create] --> URI2[URI /api/books] --> R2[201 Created + Book + Location or 400]
    PUT[PUT replace] --> URI3[URI /api/books/1] --> R3[200/204 or 400/404]
    PATCH[PATCH partial] --> URI4[URI /api/books/1] --> R4[200/204 or 400/404]
    DELETE[DELETE remove] --> URI5[URI /api/books/1] --> R5[204 or 404]
```

---

## Challenges (No Solutions)

1. **Route matching.** Create variants of `/api/books`, `/api/books/1`, `/api/books/1/`, `/api/books/abc`, `/api/Books`, `/api/getBooks`. Which match which routes? Which fail `id:int`?
2. **Verb matching.** For each of GET/POST/PUT/PATCH/DELETE, send correct and incorrect verbs to `/api/books/1`. Record status codes.
3. **URI naming.** Convert `/api/getBooks`, `/api/createBook`, `/api/deleteBook/1`, `/api/getBookById/1` into resource-oriented routes + verbs + status codes.
4. **Status codes.** Build a checklist: when is `200`, `201`, `204`, `400`, `404`, `405`, `500` appropriate? What body is returned?
5. **CreatedAtAction.** Send `POST /api/books`; inspect `Location`, response body, id. Then `GET` the returned `Location`.
6. **Payload shape.** Send valid JSON, misspelled fields, wrong casing, missing fields, `id`, extra fields, invalid `id`, `null`, arrays, malformed JSON. Compare status + response.
7. **Content-Type.** Repeat `POST` with no `Content-Type`, `Content-Type: text/plain`, `Content-Type: application/json`; compare result.
8. **Not found.** Request missing id for `GET`, `PUT`, `PATCH`, `DELETE`. Verify `404`, not `500` or empty `200`.
9. **Empty list.** Run `GET /api/books` when list empty. Return `200 []`, not `404`, not `null`, not `500`. Add explicit test.
10. **Seed data.** Replace seed list with 5 books; verify list order; verify `id` generation. Then restart server; explain what resets.
11. **Controller cleanup.** Rename `BooksController`; verify route token. Rename action methods; verify route matching doesn't depend on action name for attribute routing.
12. **ControllerBase vs Controller.** Try changing base class; identify which methods disappear. Identify which view methods aren't needed.
13. **Model validation.** Add `[Required]`, `[StringLength]`, `[Range]` temporarily; test invalid `POST`; observe `400`. Preview why Week 2 uses FluentValidation.
14. **ProblemDetails preview.** Inspect what invalid output currently returns; list differences from RFC 7807 ProblemDetails.
15. **OpenAPI.** Inspect Swagger; find request schema, response schema, status codes; check what fields appear; check which validation rules aren't documented yet.
16. **Middleware ordering.** Add logging before/after `app.UseRouting`, `app.UseAuthorization`, `app.MapControllers`; observe order. Preview Week 4.
17. **JSON serialization cycle.** Add bi-directional references `Book → Author → List<Book>`; reproduce object-cycle error; choose DTO/flattening or cycle ignore. Do not leave project broken.
18. **Sensitive field exposure.** Add `PasswordHash`, `IsAdmin`, `CreatedAt`, `InternalNote`, `RowVersion` to `Book`; see what `GET` returns. Remove; preview response DTO.
19. **Mass assignment.** Send `id`, `isAdmin`, `passwordHash`, `createdAt` in POST JSON. With raw `Book`, check binding; then preview `CreateBookRequest`. 
20. **Async preview.** Convert controller actions to `async Task<IActionResult>`; learn which methods must be awaited; test `GET` list still works.
21. **Unit testing.** Write tests for `GetAll`, `GetById` found/missing, `Create`, `Delete` found/missing. Use mocks/simple in-memory setup. No solutions.
22. **API testing matrix.** Fill table: verb, URI, body, content type, valid test, invalid test, status, response, headers.
23. **Build your own resource.** Replace `Book` with `Todo`, `Student`, `Recipe`, or `Product`. Preserve list/get/create/delete + correct verbs + status codes + error handling.
24. **Stretch:** Add `PUT` full replacement. Add `PATCH` partial update. Add query `?isAvailable=true`. Add pagination `?page=1&pageSize=10`. Add sorting `?sort=title`. Do not claim success unless tested.
