import Link from "next/link";
import Image from "next/image";
import { Bell, Star, Gift, TreePine, Sparkles, ArrowRight } from "lucide-react";

export const metadata = {
  title: "Greeting from Old St. Nin",
  description: "A witty holiday greeting for IT students from Old St. Nin.",
};

export default function GreetingPage() {
  return (
    <div className="greeting-page fade-in">
      <section className="greeting-hero">
        <div className="greeting-copy">
          <div className="greeting-kicker">
            <Bell className="w-4 h-4" /> Holiday note from Old St. Nin
          </div>

          <h1>
            Ho ho hold on! <Bell className="inline w-9 h-9" /> <Star className="inline w-9 h-9" /> <Gift className="inline w-9 h-9" />
          </h1>

          <p className="greeting-lead">
            Dear IT students, my sleigh is packed with <code>null</code> references, failed tests, one mysterious
            <code> works on my machine</code>, and a PR titled <code>fix</code>. I checked my list twice; Christmas has code reviews.
          </p>

          <p>
            May your terminal restore packages before Christmas, your tests pass before coffee wears off, your
            <code>async</code> calls remember to <code>await</code>, your JSON keys match DTOs, your migrations stop saying
            <code>database is locked</code>, your CORS preflight remember <code>Origin</code>, your JWT tokens arrive before
            expiry, and your commit messages say something kinder than <code>fix</code>.
          </p>

          <p>
            I’ve checked my list twice: you’re on it under
            <code>SELECT * FROM Students WHERE Nice = true</code>. Yes, I know <code>SELECT *</code> should be avoided; even
            Santa has style guides.
          </p>

          <p className="greeting-bluff">This is totally not AI generated - trust me bro ho ho!</p>

          <blockquote className="greeting-apology">
            <strong>Friendly apology:</strong> If not all topics were covered, consider them not abandoned—just standing
            by. We’ll discuss what we skipped <strong>as needed instead of as plotted</strong>, because scope creep,
            finals, Christmas Eve, and Santa’s elves all have opinions. <Sparkles className="inline w-4 h-4" />
          </blockquote>

          <p className="greeting-signoff">
            Merry compiling, happy debugging, and may your builds be bright!<br />
            <strong>— Old St. Nin :)</strong>
          </p>

          <div className="greeting-actions">
            <Link href="/week1" className="greeting-button">
              Back to Week 1 <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/" className="greeting-button-secondary">
              <TreePine className="w-4 h-4" /> Home
            </Link>
          </div>
        </div>

        <div className="greeting-image-card">
          <div className="greeting-image-frame">
            <Image
              src="/ba5ecb17-eb38-4f83-b360-c0d1f5685011.webp"
              alt="Greeting card image from Old St. Nin"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="greeting-image"
            />
          </div>
        </div>
      </section>

      <section className="greeting-symbols" aria-label="Christmas symbols">
        <span>🎄</span><span>🔔</span><span>⭐</span><span>🎁</span><span>🍭</span><span>❄</span><span>🎅</span><span>☃</span><span>🌲</span>
      </section>

      <section className="greeting-grid">
        {[
          ["May your `try` always have a helpful `catch`.", "No swallowed exceptions at the North Pole."],
          ["May your `List<T>` remain unchanged during iteration.", "No enumerator chaos at dinner."],
          ["May your `dotnet restore` find its packages.", "No Santa sleigh stuck in a NuGet traffic jam."],
          ["May your `SaveChangesAsync()` actually be called.", "No in-memory changes lost before restart."],
          ["May your `N+1` query stay out of the checkout line.", "One query, not one query per reindeer."],
          ["May your `401 Unauthorized` become `200 OK`.", "Or at least a useful `ProblemDetails`."],
        ].map(([title, body]) => (
          <article className="greeting-card" key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
