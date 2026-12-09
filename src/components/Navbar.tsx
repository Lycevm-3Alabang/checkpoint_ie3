"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, TreePine, Snowflake, Layers, Database, ShieldCheck } from "lucide-react";

const navItems = [
  { label: "Home", href: "/", icon: null },
  { label: "Week 1", href: "/week1", icon: BookOpen },
  { label: "Week 2", href: "/week2", icon: Layers },
  { label: "Week 3", href: "/week3", icon: Database },
  { label: "Week 4", href: "/week4", icon: ShieldCheck },
];

const weekRoutes = ["/week1", "/week2", "/week3", "/week4"];

export default function Navbar() {
  const pathname = usePathname();
  const isWeekPage = weekRoutes.includes(pathname);

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-red-600 to-emerald-500 flex items-center justify-center group-hover:shadow-lg group-hover:shadow-red-500/20 transition-shadow">
              <TreePine className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:inline">
              <Snowflake className="w-4 h-4 inline mr-1" /> API Explainer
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
                      ? "text-red-300 bg-red-500/10"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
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
