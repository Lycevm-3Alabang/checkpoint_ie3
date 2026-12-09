import type { Metadata } from "next";
import "./globals.css";
import { Inter, Fira_Code } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Snowfall from "@/components/Snowfall";
import ChristmasOrnaments from "@/components/ChristmasOrnaments";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const fira = Fira_Code({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Library Catalog API — Explainer",
  description:
    "A visual, light Candy Cane + Christmas, beginner-friendly guide to building RESTful APIs in ASP.NET Core. From JSON & DTOs to EF Core, Middleware, and Security.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${fira.variable}`}>
      <body className="christmas-theme candy-cane-theme min-h-screen bg-white text-slate-800 font-sans selection:bg-green-500/30">
        <Snowfall />
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ChristmasOrnaments />
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
