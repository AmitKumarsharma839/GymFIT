import type { Metadata } from "next";
import "@/styles/globals.css";
import { Providers } from "@/components/Providers";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "FitForge Gym Management",
    template: "%s | FitForge"
  },
  description:
    "A production-ready gym management system for memberships, trainers, workouts, diet plans, attendance, payments, and analytics.",
  keywords: ["gym management", "fitness CRM", "membership software", "trainer dashboard"],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    title: "FitForge Gym Management",
    description: "Run memberships, coaching, attendance, and payments from one modern dashboard.",
    type: "website"
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <Providers>
          <div className="page-shell">
            <NavBar />
            {children}
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}
