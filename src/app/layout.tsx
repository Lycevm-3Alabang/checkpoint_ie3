import type { Metadata } from "next";
import "./globals.css";
import { Inter, Fira_Code } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fira = Fira_Code({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Library Catalog API — Explainer",
  description:
    "A visual, beginner-friendly guide to building RESTful APIs in ASP.NET Core. From JSON & DTOs to EF Core, Middleware, and Security.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${fira.variable}`}>
      <body className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
