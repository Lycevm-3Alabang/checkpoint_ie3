# Week 4 Comprehensive Reviewer, Tutorial & Hands-On Exercise
## Architecture Boundaries, Dependency Injection & Security

---

## Part 1: Comprehensive Discussion & Reviewer

### 1.1 Service Layer Pattern & Thin Controllers
* **The "Fat Controller" Anti-Pattern**: In naive API implementations, controller action methods frequently accumulate business validation rules, data transformation queries, transaction management, and direct database calls. This creates monolithic "Fat Controllers" that are difficult to maintain, reuse, or unit test in isolation.
* **The Service Layer Pattern**: Establishes a clean architectural boundary between the HTTP presentation layer and domain execution logic:
  * **Controllers / Routers**: Function strictly as HTTP handlers. Their responsibilities are limited to parsing incoming HTTP parameters, verifying structural payload validity, delegating execution to injected service abstractions, and mapping domain outcomes to semantic HTTP status codes (`200 OK`, `201 Created`, `400 Bad Request`, `404 Not Found`).
  * **Application Services**: Encapsulate core business workflows, orchestrating entity mutations, transaction execution, and external integrations without dependency on HTTP contexts (`HttpContext`, header dictionaries).
* **Benefits**: Promotes strict separation of concerns, enables business logic reusability across multiple delivery channels (REST APIs, gRPC, background workers, CLI scripts), and isolates components for fast, reliable unit testing.

### 1.2 Dependency Injection (DI) & Inversion of Control (IoC)
* **Inversion of Control (IoC)**: A foundational design principle where control over object creation, configuration, and lifetime management is inverted from the consuming class to a centralized framework container.
* **Tight Coupling vs. Interface Abstraction**: Directly instantiating dependencies inside a class using the `new` keyword (e.g., `var service = new BookService()`) tightly couples components. Using constructor injection with interface abstractions (e.g., `IBookService`) enables loose coupling and seamless dependency substitution.
* **Dependency Injection Lifetimes**:
  * **Transient**: A new instance is created every single time it is requested from the container. Best for lightweight, stateless utilities or helper algorithms.
  * **Scoped**: A single instance is created once per HTTP request lifecycle. This is the required lifetime for database contexts (`DbContext`) and unit-of-work application services to ensure transactional consistency across a single request.
  * **Singleton**: A single instance is created once at application startup and shared globally across all concurrent requests and users. Used for immutable global caches, thread-safe configuration readers, or heavy singletons.
* **Captive Dependencies (Anti-Pattern)**: Occurs when a service with a longer lifetime (e.g., Singleton) captures a service with a shorter lifetime (e.g., Scoped `DbContext`). This keeps database connections open indefinitely, leading to memory leaks, state corruption, and multi-threading race conditions.

### 1.3 Cross-Origin Resource Sharing (CORS) & Browser Security
* **Same-Origin Policy (SOP)**: A core web browser security rule that prevents scripts loaded from one origin (protocol + domain + port, e.g., `http://localhost:5173`) from making or reading AJAX/fetch requests to a different origin (e.g., `http://localhost:5000`) unless explicitly allowed by server response headers.
* **Cross-Origin Resource Sharing (CORS)**: An HTTP-header-based protocol that allows servers to declare which external origins are permitted to access their API resources (`Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`).
* **Preflight Requests (`OPTIONS`)**: For complex HTTP requests (e.g., requests carrying custom headers like `Authorization` or JSON content types), browsers automatically send an initial HTTP `OPTIONS` preflight request to verify server permissions before sending the actual data request.
* **Production Policy Rules**: Wildcards (`*` or `AllowAnyOrigin`) should never be used in production environments, especially when credentials or authentication tokens are involved (`AllowCredentials`).

### 1.4 API Security Fundamentals: Stateless JWT Authentication
* **Session-Based State vs. Token-Based Stateless Auth**:
  * **Session-Based**: The server creates and stores session IDs in memory or database, passing a session cookie to the browser. This hinders horizontal scaling across distributed load-balanced servers.
  * **Stateless JWT**: The server signs a cryptographic JSON Web Token (JWT) containing user claims and roles. The client attaches this token to the `Authorization: Bearer <token>` header on every request. The server verifies the token signature mathematically without looking up session state in a database.
* **JWT Token Anatomy**: A JWT consists of three Base64Url-encoded sections separated by dots: `Header.Payload.Signature`.

---

## Part 2: Architectural Trade-Offs & Comparisons

### 2.1 Architectural Comparison Matrix

| Architectural Dimension | Fat Controllers (Direct DB Access) | Clean Service Layer + Dependency Injection |
| :--- | :--- | :--- |
| **Code Location** | Controller Action Methods | Dedicated Application Service Classes |
| **Separation of Concerns** | Low (HTTP, Logic, & DB mixed) | High (HTTP handling separated from domain logic) |
| **Unit Testability** | Hard (requires complex HTTP context mocks) | High (easily mock `IBookService` interface) |
| **Reusability** | Low (tied directly to HTTP endpoints) | High (reusable in background jobs, gRPC, CLI) |
| **Lifetime Governance** | Uncontrolled | Managed systematically by DI Container |

### 2.2 Why This Design Was Chosen vs. What Could Have Been Done Differently
* **Why Interfaces (`IBookService`) Were Used**:
  * *Reason*: Interface abstractions allow the ASP.NET Core DI container to inject mock implementations during unit tests, and enable swapping database or business implementations without touching controller code.
  * *Alternative*: Injecting concrete classes (`BookService`) directly without interfaces works for simple apps, but breaks testability and violates the Dependency Inversion Principle.
* **Why Scoped Lifetime Was Selected**:
  * *Reason*: `BookService` interacts with `LibraryDbContext`. Since `LibraryDbContext` is registered as `Scoped` (one instance per HTTP request), registering `IBookService` as `Scoped` prevents captive dependency bugs and ensures consistent database transactions per request.
* **Why Explicit CORS Policies Were Configured**:
  * *Reason*: Separate frontend applications (e.g., a web app on `http://localhost:5173`) run on a different port than the Web API (`http://localhost:5000`). Explicitly granting CORS access prevents browser Same-Origin Policy blocks during local development and integration.

---

## Part 3: Step-by-Step Hands-On Tutorial & Exercise

### Exercise Goal: Implement Service Layer, Dependency Injection, and CORS in `LibraryCatalog.Api`

Students will refactor the `LibraryCatalog.Api` service by extracting business logic from `BooksController` into a dedicated `BookService`, registering dependencies in the ASP.NET Core DI container, and enabling CORS middleware for frontend integration.

---

### Step 1: Define the Service Interface (`Services/IBookService.cs`)

Create a `Services` folder in the project root. Inside `Services`, create `IBookService.cs`:

```csharp
using LibraryCatalog.Api.DTOs;

namespace LibraryCatalog.Api.Services;

public interface IBookService
{
    Task<IEnumerable<BookResponseDto>> GetAllBooksAsync();
    Task<BookResponseDto?> GetBookByIdAsync(int id);
    Task<BookResponseDto> CreateBookAsync(CreateBookRequest request);
    Task<bool> DeleteBookAsync(int id);
}
```

#### 🔍 *Why this was done*:
Defines an abstraction contract that decouples the controller from concrete business logic implementations.

---

### Step 2: Implement the Service (`Services/BookService.cs`)

Inside `Services`, create `BookService.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using LibraryCatalog.Api.Data;
using LibraryCatalog.Api.DTOs;

namespace LibraryCatalog.Api.Services;

public class BookService : IBookService
{
    private readonly LibraryDbContext _context;

    public BookService(LibraryDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<BookResponseDto>> GetAllBooksAsync()
    {
        return await _context.Books
            .AsNoTracking()
            .Select(b => new BookResponseDto(b.Id, b.Title, b.Author, b.IsAvailable, b.YearPublished))
            .ToListAsync();
    }

    public async Task<BookResponseDto?> GetBookByIdAsync(int id)
    {
        var book = await _context.Books.FindAsync(id);
        if (book == null) return null;

        return new BookResponseDto(book.Id, book.Title, book.Author, book.IsAvailable, book.YearPublished);
    }

    public async Task<BookResponseDto> CreateBookAsync(CreateBookRequest request)
    {
        var entity = new BookEntity
        {
            Title = request.Title,
            Author = request.Author,
            IsAvailable = true,
            YearPublished = request.YearPublished
        };

        _context.Books.Add(entity);
        await _context.SaveChangesAsync();

        return new BookResponseDto(entity.Id, entity.Title, entity.Author, entity.IsAvailable, entity.YearPublished);
    }

    public async Task<bool> DeleteBookAsync(int id)
    {
        var book = await _context.Books.FindAsync(id);
        if (book == null) return false;

        _context.Books.Remove(book);
        await _context.SaveChangesAsync();
        return true;
    }
}
```

#### 🔍 *Why this was done*:
Encapsulates Entity Framework Core persistence queries inside a dedicated service layer, leaving controllers thin and focused on HTTP transport.

---

### Step 3: Refactor the Controller (`Controllers/BooksController.cs`)

Update `BooksController.cs` to accept `IBookService` via constructor injection:

```csharp
using Microsoft.AspNetCore.Mvc;
using LibraryCatalog.Api.DTOs;
using LibraryCatalog.Api.Services;

namespace LibraryCatalog.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    private readonly IBookService _bookService;

    public BooksController(IBookService bookService)
    {
        _bookService = bookService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var books = await _bookService.GetAllBooksAsync();
        return Ok(books);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var book = await _bookService.GetBookByIdAsync(id);
        if (book == null) return NotFound(new { message = $"Book with ID {id} was not found." });

        return Ok(book);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookRequest request)
    {
        var created = await _bookService.CreateBookAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _bookService.DeleteBookAsync(id);
        if (!success) return NotFound(new { message = $"Book with ID {id} was not found." });

        return NoContent();
    }
}
```

---

### Step 4: Register DI Services & CORS Policy in `Program.cs`

Update `Program.cs` to configure service lifetimes and CORS policies:

```csharp
using Microsoft.EntityFrameworkCore;
using LibraryCatalog.Api.Data;
using LibraryCatalog.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// 1. Configure Database Context (Scoped Lifetime)
builder.Services.AddDbContext<LibraryDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. Register Application Services (Scoped Lifetime)
builder.Services.AddScoped<IBookService, BookService>();

// 3. Configure CORS Policy for Frontend Development
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontendApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Enable CORS Middleware BEFORE Authorization
app.UseCors("AllowFrontendApp");

app.UseAuthorization();
app.MapControllers();

app.Run();
```

---

### Step 5: Verification & Verification Testing

1. Start the server:
   ```bash
   dotnet run
   ```
2. Test CORS headers using cURL or REST Client by issuing a preflight `OPTIONS` request:
   ```http
   OPTIONS http://localhost:5000/api/books
   Origin: http://localhost:5173
   Access-Control-Request-Method: POST
   ```
   *Expected Response*: `204 No Content` or `200 OK` containing header `Access-Control-Allow-Origin: http://localhost:5173`.

---

## Part 4: Debugging Tips & Troubleshooting Guide

### Common Beginner Issues and Solutions

1. **`InvalidOperationException: Unable to resolve service for type 'IBookService'`**:
   * *Cause*: Forgot to register `IBookService` in the ASP.NET Core DI container inside `Program.cs`.
   * *Fix*: Add `builder.Services.AddScoped<IBookService, BookService>();` in `Program.cs`.

2. **Captive Dependency Error (`Cannot consume scoped service 'DbContext' from singleton`)**:
   * *Cause*: Registering `BookService` as a `Singleton` while `LibraryDbContext` is registered as `Scoped`.
   * *Fix*: Always register application services that consume database contexts as `Scoped` using `AddScoped()`.

3. **CORS Error in Browser Console (`Blocked by CORS policy: No 'Access-Control-Allow-Origin' header`)**:
   * *Cause*: Missing `app.UseCors("AllowFrontendApp")` in `Program.cs`, placing `UseCors` after `app.UseAuthorization()`, or URL mismatch (e.g., specifying `http://localhost:5173/` with a trailing slash in `WithOrigins`).
   * *Fix*: Place `app.UseCors()` before `app.UseAuthorization()` and ensure origin strings omit trailing slashes.

4. **`401 Unauthorized` during Bearer Token Auth**:
   * *Cause*: Client forgot `Authorization: Bearer <token>` header, or token signature validation failed due to key mismatch.
   * *Fix*: Inspect token payload using `jwt.ms` and verify issuer/audience settings in configuration files.

---

## Visual Maps & Diagrams

### Clean Architecture Boundaries

```mermaid
flowchart TB
    Client[Clients] --> Api[ASP.NET Core API]
    Api --> Controller[Thin Controllers]
    Controller --> IService[IBookService]
    IService --> Service[BookService]
    Service --> DbContext[Scoped DbContext]
    DbContext --> Db[(Database)]
    Controller -. no direct .-> DbContext
    Controller -. no business logic .-> Db
    Service --> Domain[Domain Rules]
```

### Fat Controller vs. Service Layer

```mermaid
flowchart LR
    subgraph Bad[Fat Controller]
        B1[HTTP parsing]
        B2[Validation]
        B3[Business rules]
        B4[Mapping]
        B5[DbContext calls]
        B6[Transaction handling]
    end
    subgraph Good[Thin Controller + Service]
        G1[HTTP + status mapping in controller]
        G2[Business workflow in service]
        G3[Persistence in scoped data layer]
    end
    Bad -. refactor .-> Good
```

### Dependency Injection Lifetimes

```mermaid
flowchart TB
    Container[DI Container]
    Container --> Transient[Transient: new instance per resolve]
    Container --> Scoped[Scoped: one instance per request]
    Container --> Singleton[Singleton: one instance per app]
    Transient --> Utility[Light stateless helpers]
    Scoped --> DbContext[DbContext + per-request services]
    Singleton --> Cache[Immutable cache + thread-safe config]
```

### Scoped Service per Request

```mermaid
sequenceDiagram
    participant Request1
    participant Request2
    participant Container
    participant ScopedService
    Request1->>Container: resolve service
    Container-->>Request1: scoped instance A
    Request1->>ScopedService: use instance A
    Request1->>Container: request ends and disposes A
    Request2->>Container: resolve service
    Container-->>Request2: scoped instance B
```

### Captive Dependency Anti-Pattern

```mermaid
flowchart TD
    Singleton[Singleton service] -->|captures| Scoped[Scoped DbContext]
    Scoped --> Problem[Long-lived DB connection + stale state + concurrency risks]
    Fix[Register consumer as Scoped] --> Safe[Scoped service + Scoped DbContext]
```

### Middleware Pipeline + CORS Order

```mermaid
flowchart TD
    Req[Incoming request] --> Routing[UseRouting]
    Routing --> Cors[UseCors before auth]
    Cors --> Authn[UseAuthentication]
    Authn --> Authz[UseAuthorization]
    Authz --> Endpoint[MapControllers / endpoints]
    Endpoint --> Resp[Response]
    Resp --> CorsOut[CORS headers added]
    Resp --> Client[Client]
```

### CORS Preflight Sequence

```mermaid
sequenceDiagram
    actor Browser
    participant API
    Browser->>API: OPTIONS /api/books + Origin + Access-Control-Request-Method
    API-->>Browser: Access-Control-Allow-Origin + Methods + Headers
    alt preflight allowed
        Browser->>API: actual POST /api/books + JSON
        API-->>Browser: response + CORS headers
    else preflight blocked
        Browser-->>Browser: block actual request + show CORS error
    end
```

### Stateless JWT Authentication

```mermaid
flowchart TD
    Login[Client obtains token] --> Token[JWT Header.Payload.Signature]
    Token --> Send[Send Authorization Bearer token]
    Send --> Api[API receives request]
    Api --> Verify[Verify signature + issuer + audience + expiry]
    Verify --> Claims[Read claims + roles]
    Claims --> Authorize[Authorize endpoint + policy]
    Authorize --> Controller[Controller action]
    Server[No server-side session lookup for basic stateless auth]
```

### JWT Anatomy

```mermaid
flowchart LR
    J[JWT] --> H[Header: alg + typ]
    J --> P[Payload: claims + roles + exp]
    J --> S[Signature: proof header + payload not tampered]
    H --> B1[Base64Url]
    P --> B2[Base64Url]
    S --> B3[Base64Url + secret/public key]
```
