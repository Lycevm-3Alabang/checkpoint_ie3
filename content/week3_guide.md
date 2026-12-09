# Week 3 Comprehensive Reviewer, Tutorial & Hands-On Exercise
## Relational Data Persistence & Asynchronous ORM Patterns

---

## Part 1: Comprehensive Discussion & Reviewer

### 1.1 Core Architectural Concepts
* **Transitioning from In-Memory Storage to Relational Persistence**:
  * *In-Memory Collections*: Static lists or dictionaries hold temporary application state during prototyping. However, state is completely lost upon server restarts, concurrent writes cause race conditions, and in-memory stores lack transactional guarantees [12, 38].
  * *Relational Database Management Systems (RDBMS)*: Provide durable disk storage, relational integrity via foreign keys, and strict ACID guarantees (Atomicity, Consistency, Isolation, Durability) across multi-entity mutations [1, 6, 17].
* **The Object-Relational Impedance Mismatch**:
  * Object-Oriented Programming (OOP) models data as classes, object references, and memory pointers [6].
  * Relational Databases model data as normalized tables, columns, primary keys, and foreign key constraints [6, 17].
  * An **Object-Relational Mapper (ORM)** acts as a translation layer between OOP domain models and relational database structures, enabling data manipulation using strongly typed language syntax [1, 6].

### 1.2 ORM Core Architecture & Migration Mechanics
* **The ORM Layer (`DbContext` & `DbSet<T>`)**:
  * `DbContext`: Manages database connections, executes queries, and tracks object mutations within an HTTP request lifecycle [1, 7].
  * `DbSet<T>`: Represents a gateway to a specific database table, exposing queryable interfaces (`IQueryable<T>`) [1, 6].
* **Code-First Workflow & Schema Migrations**:
  * Developers define C# domain models as the single source of truth [6].
  * The ORM CLI compares C# models against previous snapshot states and generates sequential, time-stamped C# migration scripts (`dotnet ef migrations add`) [6, 15].
  * Running migrations (`dotnet ef database update`) applies incremental SQL schema changes across development, staging, and production environments, eliminating **schema drift** [6, 15].

### 1.3 Asynchronous Execution & ORM Performance Optimization
* **Asynchronous Non-Blocking I/O (`async` / `await`)**:
  * Database operations are **I/O-bound** (waiting on network packets and disk access) [1].
  * In synchronous execution, worker threads freeze while waiting for database queries to finish, causing **thread-pool starvation** under heavy concurrent load [1, 12].
  * Asynchronous execution releases worker threads back to the thread pool while waiting for database I/O, allowing a small thread pool to serve thousands of concurrent clients [1, 12].
* **The N+1 Query Problem**:
  * An ORM anti-pattern where 1 query is issued to fetch $N$ parent items, followed by $N$ separate queries to fetch child entities due to default lazy loading [1, 6].
  * *Solution*: **Eager Loading** (`Include()`) or **DTO Projections** (`Select()`) execute a single SQL `JOIN` query, fetching all required data in one network roundtrip [1, 6].
* **Read-Only Performance (`AsNoTracking()`)**:
  * By default, ORMs attach an in-memory change tracker to returned entities to track updates [1].
  * Disabling change tracking (`AsNoTracking()`) on read-only endpoints eliminates tracker memory allocations, reducing garbage collection pressure and speeding up query execution [1].

---

## Part 2: Architectural Trade-Offs & Comparisons

### 2.1 Persistence Strategies & Data Access Models

| Architectural Attribute | In-Memory Collections (`List<T>`) | Entity Framework Core (Code-First ORM) | Direct SQL / Lightweight Mapper (Dapper) |
| :--- | :--- | :--- | :--- |
| **Data Durability** | Volatile (Lost on restart) [12] | Persistent (ACID Relational DB) [1, 6] | Persistent (ACID Relational DB) [1, 6] |
| **Concurrency Safety** | Low (Requires explicit locks) | High (Database transaction locks) [1, 6] | High (Database transaction locks) [1, 6] |
| **Developer Velocity** | Very High (Zero setup) | High (Auto-generated SQL & migrations) [6] | Medium (Manual SQL query mapping) [6] |
| **Query Performance** | Fast (RAM lookup) | High (Requires tuning: `AsNoTracking`) [1] | Maximum (Raw SQL execution speed) [1, 6] |
| **Schema Governance** | None | Automated Version-Controlled Migrations [6] | Manual SQL migration scripts [6] |
| **Best Use Case** | Prototypes, Unit Tests [12] | Domain-Driven Business Logic, CRUD [6] | High-Throughput Reporting / Analytics [1, 6] |

### 2.2 Why This Design Was Chosen vs. What Could Have Been Done Differently

* **Why Entity Framework Core (EF Core) Code-First Was Chosen**:
  * *Reason*: Code-First allows developers to define models directly in C#, letting the ORM generate SQL migrations automatically while keeping database schema changes tracked in source control [6, 15].
  * *Alternative (Database-First / Raw SQL)*: Database-First requires scaffolding models from an existing database [6]. Raw SQL / Dapper offers faster execution but requires writing manual SQL strings and managing schema migrations separately [1, 6].
* **Why SQLite Was Used for the Lab Activity**:
  * *Reason*: SQLite is a zero-configuration, file-based relational database that runs locally without requiring a dedicated background service or container setup, keeping the lab frictionless.
  * *Alternative (PostgreSQL / SQL Server)*: Production applications typically deploy client-server relational databases like PostgreSQL or SQL Server for higher write concurrency and enterprise features [1, 12]. Switching EF Core from SQLite to PostgreSQL requires changing only one line of code in `Program.cs` (`UseNpgsql()`) [1, 6].
* **Why Asynchronous Non-Blocking Operators Were Used**:
  * *Reason*: Methods like `ToListAsync()`, `FirstOrDefaultAsync()`, and `SaveChangesAsync()` ensure thread-pool efficiency under concurrent HTTP traffic [1].
  * *Alternative (Synchronous `.ToList()` / `.SaveChanges()`)*: Synchronous methods block application threads during database I/O, leading to severe latency spikes and thread-pool starvation under load [1, 12].

---

## Part 3: Step-by-Step Hands-On Tutorial & Exercise

### Tools & Prerequisites

**Required tools**

* **.NET SDK + C# editor + terminal** — confirm `dotnet --version`.
* **Week 2 `LibraryCatalog.Api` project** — with `CreateBookRequest`, `UpdateBookRequest`, `BookResponseDto`, or fresh scaffold.
* **Git** — backup in-memory version before replacing `_books`.
* **SQLite** — no separate server needed; file `library.db` will be created. Optional SQLite viewer: `sqlite3`, DB Browser for SQLite, VS Code SQLite extension.
* **EF Core packages** — `Microsoft.EntityFrameworkCore.Sqlite`, `Microsoft.EntityFrameworkCore.Design`.
* **`dotnet-ef` CLI tool** — required for `dotnet ef`. Install:

  ```bash
  dotnet tool install --global dotnet-ef
  ```

  or update:

  ```bash
  dotnet tool update --global dotnet-ef
  ```

* **API testing tool** — `requests.http`, Postman, Insomnia, Swagger UI, curl.

**Before you start**

1. `dotnet build` succeeds.
2. Week 2 API works with DTOs + validation + ProblemDetails.
3. `appsettings.json` exists; you can add `ConnectionStrings`.
4. Stop any running `dotnet run` server before running migrations if SQLite says `database is locked`.
5. Confirm `dotnet ef --version`.
6. Know project root vs. generated `Migrations/` folder.
7. Know printed server port; replace `http://localhost:5000`.

**How each step is written**

* **Checkpoint first** = what must already work.
* **Where** = file/folder or CLI location.
* **What** = package, code, config.
* **Run** = `dotnet restore`, `dotnet build`, `dotnet ef`, `dotnet run`, API test.
* **Expect** = successful output.
* **If it fails** = first checks.

**Tutorial flow**

```mermaid
flowchart TD
    Start[Week 2 API builds] --> Pkg[Step 1 EF Core packages]
    Pkg --> Entity[Step 2 BookEntity]
    Entity --> Context[Step 3 LibraryDbContext]
    Context --> Program[Step 4 connection + DI registration]
    Program --> Build1{Build passes?}
    Build1 -- no --> FixNames[Check namespaces + package + connection + DI]
    FixNames --> Build1
    Build1 -- yes --> Cli[dotnet-ef installed?]
    Cli -- no --> Tool[Install / update dotnet-ef]
    Tool --> Cli
    Cli -- yes --> Migrate[Step 5 migrations add + database update]
    Migrate --> BuildDb{library.db + tables created?}
    BuildDb -- no --> FixMigration[Check EF CLI + connection + locked db + output]
    FixMigration --> Migrate
    BuildDb -- yes --> Async[Step 6 async EF Core controller]
    Async --> Build2{Build + test CRUD + restart?}
    Build2 -- no --> FixQuery[Check await + cancellation + mapping + scope + migration]
    FixQuery --> Build2
    Build2 -- yes --> Save[Verify persistence across restart]
```

### Exercise Goal: Refactor `LibraryCatalog.Api` to Use Relational SQLite Persistence with EF Core

Students will refactor the Week 2 `LibraryCatalog.Api` service to replace in-memory data storage with a persistent SQLite database using Entity Framework Core, asynchronous queries, and migration workflows.

---

### Step 1: Install EF Core NuGet Packages

**Checkpoint first:** Week 2 project builds.  
**Where:** terminal inside `LibraryCatalog.Api`.  
**What:** install SQLite provider + design-time package.  
**Run:** paste package commands; then `dotnet restore`; then `dotnet build`.  
**Expect:** packages restored; `DbContext`, `UseSqlite`, `Set`, EF Core types will resolve after Step 3.  
**If it fails:** check package name, internet/NuGet restore, project folder, .NET SDK version, package version compatibility.

Open your terminal in the `LibraryCatalog.Api` project directory and run:

```bash
dotnet add package Microsoft.EntityFrameworkCore.Sqlite
dotnet add package Microsoft.EntityFrameworkCore.Design
```

#### 🔍 *Why this was done*:
* `Microsoft.EntityFrameworkCore.Sqlite`: Provides the EF Core database provider for SQLite [1, 6].
* `Microsoft.EntityFrameworkCore.Design`: Contains CLI tooling support required to generate and run database migrations [6, 15].

#### 🔄 *What could have been done differently*:
To connect to PostgreSQL or SQL Server, you would install `Npgsql.EntityFrameworkCore.PostgreSQL` or `Microsoft.EntityFrameworkCore.SqlServer` instead [1, 6].

---

### Step 2: Define the Database Entity (`Models/BookEntity.cs`)

**Checkpoint first:** EF Core packages restored.  
**Where:** `Models/BookEntity.cs`.  
**What:** add persistence entity; keep it separate from API DTOs.  
**Run:** `dotnet build`.  
**Expect:** entity type exists; no DTO name conflicts.  
**If it fails:** check `string.Empty`, `int`, `bool`, namespace, duplicate `Book`, `BookEntity`, property names.  
**Important:** `BookEntity` = database shape; `CreateBookRequest` / `BookResponseDto` = API contract; don't blindly return entity.

Create or update `Models/BookEntity.cs`:

```csharp
namespace LibraryCatalog.Api.Models;

public class BookEntity
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Author { get; set; } = string.Empty;
    public bool IsAvailable { get; set; }
    public int YearPublished { get; set; }
}
```

#### 🔍 *Why this was done*:
Defines the database schema structure mapped by EF Core to a `Books` relational table [6].

---

### Step 3: Create the `LibraryDbContext` (`Data/LibraryDbContext.cs`)

**Checkpoint first:** `BookEntity` compiles.  
**Where:** project root; create `Data/LibraryDbContext.cs`.  
**What:** inherit `DbContext`; expose `DbSet<BookEntity>`; seed sample data.  
**Run:** `dotnet build`.  
**Expect:** `DbContext`, `DbSet`, `Set`, `ModelBuilder`, `HasData` resolve.  
**If it fails:** check `Microsoft.EntityFrameworkCore`, constructor `DbContextOptions<LibraryDbContext>`, `base(options)`, namespace, `BookEntity` name, seed id uniqueness, `string.Empty` vs `null`.

Create a folder named `Data` in the project root. Inside `Data`, create `LibraryDbContext.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using LibraryCatalog.Api.Models;

namespace LibraryCatalog.Api.Data;

public class LibraryDbContext : DbContext
{
    public LibraryDbContext(DbContextOptions<LibraryDbContext> options) : base(options)
    {
    }

    public DbSet<BookEntity> Books => Set<BookEntity>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Seed initial database data
        modelBuilder.Entity<BookEntity>().HasData(
            new BookEntity { Id = 1, Title = "Clean Architecture", Author = "Robert C. Martin", IsAvailable = true, YearPublished = 2017 },
            new BookEntity { Id = 2, Title = "Design Patterns", Author = "Erich Gamma", IsAvailable = false, YearPublished = 1994 }
        );
    }
}
```

#### 🔍 *Why this was done*:
* Inherits from `DbContext` to act as the primary session gateway with the database [1, 6].
* `DbSet<BookEntity>` maps the C# entity to the `Books` database table [1, 6].
* `HasData()` seeds initial records into the database schema during migration execution [6].

---

### Step 4: Register `LibraryDbContext` and Configure Connection String in `Program.cs`

**Checkpoint first:** `LibraryDbContext` compiles.  
**Where:** `appsettings.json` + `Program.cs`.  
**What:** add SQLite connection string; register `LibraryDbContext` with `AddDbContext` + `UseSqlite`.  
**Run:** `dotnet build`.  
**Expect:** `AddDbContext`, `GetConnectionString`, `UseSqlite` resolve; app config reads `DefaultConnection`.  
**If it fails:** check JSON commas, `ConnectionStrings`, `DefaultConnection`, `Microsoft.EntityFrameworkCore`, `Microsoft.EntityFrameworkCore.Sqlite`, registration before `builder.Build()`, `Scoped` injection.

Open `appsettings.json` and add the connection string:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Data Source=library.db"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
```

Then register the `LibraryDbContext` inside `Program.cs`:

```csharp
using Microsoft.EntityFrameworkCore;
using LibraryCatalog.Api.Data;

var builder = WebApplication.CreateBuilder(args);

// Register Controllers & OpenAPI/Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Register EF Core DbContext with SQLite (Scoped Lifetime)
builder.Services.AddDbContext<LibraryDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthorization();
app.MapControllers();

app.Run();
```

#### 🔍 *Why this was done*:
`AddDbContext` registers `LibraryDbContext` with a **Scoped** lifetime, ensuring a clean database connection is opened per HTTP request and safely disposed of when the request finishes [1, 7].

---

### Step 5: Generate and Apply Database Migrations via CLI

**Checkpoint first:** Step 4 builds; appsettings has `DefaultConnection`.  
**Where:** terminal inside project root.  
**What:** create migration + apply it.  
**Run:**

```bash
dotnet ef migrations add InitialCreate
```

```bash
dotnet ef database update
```

**Expect:** `Migrations/` files created; `library.db` created; `Books` table + seeded rows created; no `database is locked`.  
**If it fails:** check `dotnet ef --version`, `Microsoft.EntityFrameworkCore.Design`, `dotnet tool install --global dotnet-ef`, `dotnet restore`, connection string, project root, stop running server, inspect `dotnet ef database update --verbose`.  
**If migration already exists:** don't blindly delete shared migrations; inspect `Migrations/`, then create a new migration for changes or ask.

In your terminal, execute the following commands:

```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

#### 🔍 *Why this was done*:
* `dotnet ef migrations add InitialCreate` creates a C# migration snapshot script in a `Migrations/` folder [6, 15].
* `dotnet ef database update` executes the SQL DDL statements against SQLite, creating `library.db` on disk [6, 15].

---

### Step 6: Refactor `BooksController` to Use Async EF Core

**Checkpoint first:** `dotnet ef database update` succeeded; `library.db` + `Books` table exist.  
**Where:** `Controllers/BooksController.cs`.  
**What:** inject `LibraryDbContext`; replace static `_books`; use async EF Core; project to DTOs.  
**Run:** `dotnet run`.  
**Expect checklist**

* GET list returns seeded + created books.
* GET one returns `BookResponseDto` or `404`.
* POST `CreateBookRequest` inserts + returns `201`.
* DELETE removes + returns `204`.
* `await` + `Async` methods used; `SaveChangesAsync` called after `Add` / `Remove`.
* `AsNoTracking()` on read-only queries.
* `CancellationToken` passed where appropriate.
* No `Singleton` injection of `Scoped` `DbContext`.
* No raw entity leaks if Week 2 DTOs are in scope.

**If it fails:** check `Microsoft.EntityFrameworkCore`, `LibraryDbContext`, constructor injection, `await`, `ToListAsync`, `FirstOrDefaultAsync`, `FindAsync`, `SaveChangesAsync`, `Add`, `Remove`, mapping names, migration tables, scope, `CancellationToken`, `id`, `NotFound`, `CreatedAtAction`.  
**N+1 check:** list-with-related-data queries should use `Include` or `Select`, not per-item queries.

Update `Controllers/BooksController.cs`:

```csharp
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LibraryCatalog.Api.Data;
using LibraryCatalog.Api.Models;
using LibraryCatalog.Api.DTOs;

namespace LibraryCatalog.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    private readonly LibraryDbContext _context;

    // Inject DbContext via Constructor Injection
    public BooksController(LibraryDbContext context)
    {
        _context = context;
    }

    // GET: api/books
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken cancellationToken)
    {
        var books = await _context.Books
            .AsNoTracking()
            .Select(b => new BookResponseDto(b.Id, b.Title, b.Author, b.IsAvailable, b.YearPublished))
            .ToListAsync(cancellationToken);

        return Ok(books);
    }

    // GET: api/books/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken cancellationToken)
    {
        var book = await _context.Books
            .AsNoTracking()
            .Where(b => b.Id == id)
            .Select(b => new BookResponseDto(b.Id, b.Title, b.Author, b.IsAvailable, b.YearPublished))
            .FirstOrDefaultAsync(cancellationToken);

        if (book == null)
        {
            return NotFound(new { message = $"Book with ID {id} was not found." });
        }

        return Ok(book);
    }

    // POST: api/books
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookRequest request, CancellationToken cancellationToken)
    {
        var entity = new BookEntity
        {
            Title = request.Title,
            Author = request.Author,
            IsAvailable = request.IsAvailable,
            YearPublished = request.YearPublished
        };

        _context.Books.Add(entity);
        await _context.SaveChangesAsync(cancellationToken);

        var response = new BookResponseDto(entity.Id, entity.Title, entity.Author, entity.IsAvailable, entity.YearPublished);

        return CreatedAtAction(nameof(GetById), new { id = entity.Id }, response);
    }

    // DELETE: api/books/{id}
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var entity = await _context.Books.FindAsync(new object[] { id }, cancellationToken);

        if (entity == null)
        {
            return NotFound(new { message = $"Book with ID {id} was not found." });
        }

        _context.Books.Remove(entity);
        await _context.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}
```

#### 🔍 *Why this was done*:
* Uses `AsNoTracking()` on read queries to maximize execution speed and reduce memory overhead [1].
* Uses `Select()` for DTO projections, sending only required fields from SQLite [1, 8].
* Uses `await SaveChangesAsync()` for non-blocking asynchronous persistence [1].

---

### Step 7: Verification and Endpoint Testing

**Checkpoint first:** Step 6 builds + app runs.  
**Where:** `requests.http`, Postman, Swagger, curl.  
**What:** test create/read + **restart** + inspect DB.  
**Run:** `dotnet run`; test; stop; start again; test again.  
**Expect:** created data remains after restart; seed data not duplicated incorrectly; list returns stored rows; `id` increments; `CreatedAtAction` `Location` points to existing GET.  
**If it fails:** check `library.db` location, migration applied, connection string, `SaveChangesAsync`, correct `DbContext`, correct table, restart same folder, port changed, `Content-Type`, JSON keys.  
**Optional DB inspection:** `sqlite3 library.db ".tables"`, `sqlite3 library.db "select * from Books;"`, or a SQLite viewer.

Start the API and test persistence:

```bash
dotnet run
```

Execute tests using `requests.http`:

```http
### 1. Get All Books (Relational DB Read)
GET http://localhost:5000/api/books
Accept: application/json

###

### 2. Create Book (Relational DB Insert)
POST http://localhost:5000/api/books
Content-Type: application/json

{
  "title": "Domain-Driven Design",
  "author": "Eric Evans",
  "isAvailable": true,
  "yearPublished": 2003
}

###

### 3. Restart Server & Verify Data Persistence
# Stop 'dotnet run' and start it again.
# Re-run GET http://localhost:5000/api/books — "Domain-Driven Design" will still be present!
```

---

## Part 4: Debugging Tips & Troubleshooting Guide

### Common Beginner Issues and Solutions

1. **`dotnet ef` command not found**:
   * *Cause*: The EF Core global CLI tool is not installed on the system [6, 15].
   * *Fix*: Run `dotnet tool install --global dotnet-ef` in your terminal.

2. **`InvalidOperationException: Cannot process request for Scoped service LibraryDbContext from singleton`**:
   * *Cause*: Trying to inject a `Scoped` service (`DbContext`) into a `Singleton` service or static class [1, 7].
   * *Fix*: Ensure `LibraryDbContext` is injected into `Scoped` services or Controllers (which are scoped per request by default) [1, 7].

3. **Database locked error (`SQLite Error 5: 'database is locked'`)**:
   * *Cause*: Unclosed database connection or concurrent writes attempting to lock the SQLite file simultaneously.
   * *Fix*: Ensure all database calls use `await` and proper `DbContext` lifecycle scoping so connections are automatically disposed [1, 7].

4. **Changes not saving to database after calling `.Add()`**:
   * *Cause*: Forgetting to call `await _context.SaveChangesAsync()`.
   * *Fix*: In EF Core, `.Add()` and `.Remove()` modify the in-memory change tracker. You must call `await _context.SaveChangesAsync()` to write operations to the database [1, 6].

5. **`SqliteException: SQLite Error 1: 'no such table: Books'`**:
   * *Cause*: The database file was created before running migrations or `dotnet ef database update` was skipped [6, 15].
   * *Fix*: Execute `dotnet ef database update` to apply missing migration DDL statements to the database [6, 15].

---

## Visual Maps & Diagrams

### Persistence Architecture

```mermaid
flowchart TB
    Client[Clients] --> Api[ASP.NET Core API]
    Api --> Controller[Controllers]
    Controller --> Service[Application Services]
    Service --> DbContext[EF Core DbContext]
    DbContext --> Provider[Database Provider: SQLite / PostgreSQL / SQL Server]
    Provider --> Db[(Relational Database)]
    DbContext --> BookEntity[BookEntity]
    BookEntity --> BooksTable[Books table]
```

### ORM Object-Relational Mapping

```mermaid
flowchart LR
    Oop[C# objects + references] <--> Orm[ORM translation]
    Orm <--> Rel[Tables + columns + keys]
    Class[BookEntity class] --> Table[Books table]
    Property[Id / Title / Author] --> Column[Columns]
    Reference[Navigation properties] --> Fk[Foreign keys + joins]
```

### ERD: Books + Tags + Audit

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

### Code-First Migration Flow

```mermaid
sequenceDiagram
    actor Dev as Developer
    participant CLI as dotnet ef CLI
    participant Snapshot as Model Snapshot
    participant Migration as C# Migration
    participant Db as Database

    Dev->>CLI: edit C# model
    Dev->>CLI: dotnet ef migrations add ChangeName
    CLI->>Snapshot: read previous snapshot
    CLI->>Migration: generate Up / Down
    CLI->>Snapshot: update snapshot
    Dev->>CLI: dotnet ef database update
    CLI->>Db: apply pending SQL DDL / DML
    CLI-->>Dev: migration applied
```

### Async Request Flow

```mermaid
sequenceDiagram
    actor Client
    participant API as ASP.NET Core API
    participant Controller as BooksController
    participant DbContext as LibraryDbContext
    participant Db as SQLite DB

    Client->>API: GET /api/books
    API->>Controller: invoke async action
    Controller->>DbContext: await query
    Note over Controller,DbContext: worker thread released while awaiting I/O
    DbContext->>Db: async query
    Db-->>DbContext: rows
    DbContext-->>Controller: BookEntity list
    Controller-->>API: BookResponseDto list
    API-->>Client: 200 OK JSON
```

### Async `CREATE` Flow

```mermaid
sequenceDiagram
    actor Client
    participant Controller
    participant DbContext
    participant Db
    Client->>Controller: POST CreateBookRequest
    Controller->>DbContext: Books.Add(entity)
    Note over DbContext: change tracker marks Added
    Controller->>DbContext: await SaveChangesAsync()
    DbContext->>Db: INSERT
    Db-->>DbContext: generated id
    DbContext-->>Controller: saved
    Controller-->>Client: 201 Created + BookResponseDto
```

### N+1 Query Problem vs. `Include` / Projection

```mermaid
flowchart TD
    subgraph Bad[N+1]
        B1[1 query: fetch N books]
        B2[1 query per book: fetch related author/tags]
        B3[N + 1 total roundtrips]
    end
    subgraph Good[Eager loading / projection]
        G1[1 query with JOIN or SELECT projection]
        G2[All needed fields returned]
        G3[1 total roundtrip]
    end
    Bad -. avoid .-> Good
```

### `AsNoTracking` for Read-Only Queries

```mermaid
flowchart LR
    Query[Read-only GET query] --> A[Default tracking: attach + track changes]
    Query --> B[AsNoTracking: no change tracker]
    B --> Benefit[Less memory + faster reads]
    A --> Save[Can later SaveChanges updates]
    B -. not for .-> Save
```
