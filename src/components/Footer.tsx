import Link from "next/link";
import { TreePine } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/60 mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center">
                <TreePine className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold gradient-text">API Explainer</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              A visual, beginner-friendly guide to building RESTful APIs in ASP.NET Core.
            </p>
          </div>

          {/* Weeks */}
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">
              Explore Weeks
            </h4>
            <ul className="space-y-2">
              {["week1", "week2", "week3", "week4"].map((w) => (
                <li key={w}>
                  <Link
                    href={`/${w}`}
                    className="text-sm text-slate-500 hover:text-indigo-400 transition-colors"
                  >
                    Week {w.replace("week", "")} — Guide
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wider">
              Resources
            </h4>
            <ul className="space-y-2">
              {[
                ["ASP.NET Core Docs", "https://learn.microsoft.com/dotnet/core/"],
                ["OpenAPI Spec", "https://www.openapis.org/"],
                ["RFC 7807", "https://datatracker.ietf.org/doc/html/rfc7807"],
                ["FluentValidation", "https://docs.fluentvalidation.net/"],
              ].map(([label, url]) => (
                <li key={label}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-slate-500 hover:text-cyan-400 transition-colors"
                  >
                    {label} →
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/60 mt-8 pt-8 text-center text-xs text-slate-600">
          Built for students &amp; novice developers · All concepts explained with visuals
        </div>
      </div>
    </footer>
  );
}
