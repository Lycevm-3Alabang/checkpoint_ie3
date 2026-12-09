"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { label: "Week 1", href: "/week1", symbol: "🎄" },
  { label: "Week 2", href: "/week2", symbol: "🍬" },
  { label: "Week 3", href: "/week3", symbol: "🎁" },
  { label: "Week 4", href: "/week4", symbol: "🔔" },
  { label: "Greeting", href: "/greeting", symbol: "⭐" },
];

const weekRoutes = ["/week1", "/week2", "/week3", "/week4"];

export default function Navbar() {
  const pathname = usePathname();
  const isWeekPage = weekRoutes.includes(pathname);

  return (
    <nav className="sticky top-0 z-50 border-b border-green-100 bg-white/95 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <span className="nav-symbol" aria-hidden="true">🎄</span>
            <span className="text-lg font-bold gradient-text hidden sm:inline">API Explainer</span>
          </Link>

          {/* Nav items */}
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const active =
                pathname === item.href || (isWeekPage && item.href.startsWith("/week") && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "text-green-800 bg-green-50"
                      : "text-slate-600 hover:text-green-800 hover:bg-green-50"
                  }`}
                >
                  <span className="nav-symbol" aria-hidden="true">{item.symbol}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
