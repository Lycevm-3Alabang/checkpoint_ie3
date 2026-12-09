"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CandyCane, Snowflake, Bell, Gift, TreePine, Star, Sparkles } from "lucide-react";

const navItems = [
  { label: "Home", href: "/", icon: null, symbol: null },
  { label: "Week 1", href: "/week1", icon: Bell, symbol: "🎄" },
  { label: "Week 2", href: "/week2", icon: CandyCane, symbol: "🍭" },
  { label: "Week 3", href: "/week3", icon: Gift, symbol: "🎁" },
  { label: "Week 4", href: "/week4", icon: TreePine, symbol: "🔔" },
  { label: "Greeting", href: "/greeting", icon: Star, symbol: "⭐" },
];

const weekRoutes = ["/week1", "/week2", "/week3", "/week4"];

export default function Navbar() {
  const pathname = usePathname();
  const isWeekPage = weekRoutes.includes(pathname);

  return (
    <nav className="sticky top-0 z-50 border-b border-red-100 bg-white/95 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-red-700 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-red-500/20 transition-shadow">
              <CandyCane className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:inline">
              <Sparkles className="w-4 h-4 inline mr-1" /> API Explainer
            </span>
          </Link>

          {/* Nav items */}
          <div className="flex items-center gap-1">
            {navItems.slice(1).map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-link flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === item.href ||
                    (isWeekPage && pathname.startsWith(item.href))
                      ? "text-red-700 bg-green-50"
                      : "text-slate-600 hover:text-red-700 hover:bg-green-50"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {item.symbol && <span className="nav-symbol" aria-hidden="true">{item.symbol}</span>}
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
