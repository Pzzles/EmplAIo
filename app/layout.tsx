import type { Metadata } from "next";
import "@/app/globals.css";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AuthProvider } from "@/components/auth/auth-provider";
import { AuthNav } from "@/components/auth/auth-nav";

export const metadata: Metadata = {
  title: "Lumina | AI-Native Jobseeker Platform",
  description:
    "Curated jobs, AI-powered CV alignment, and role-specific sample CV templates with privacy-first compliance."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 pt-6 sm:px-6 lg:px-8">
              <AuthNav />
              <ThemeToggle />
            </div>
            <div className="mx-auto w-full max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">{children}</div>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
