import type { Metadata } from "next";
import "./globals.css";

import { Navbar } from "@/components/navbar";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "AI Assistant | App",
  description: "AI chat, formulas, and analysis workspace.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-zinc-50 text-zinc-900 antialiased transition-soft dark:bg-black dark:text-zinc-50">
        <div className="flex min-h-screen flex-col">
          <Navbar />
          <main className="mx-auto flex w-full max-w-6xl flex-1 gap-4 px-4 py-4 animate-soft-fade-in">
            {children}
          </main>
          <Toaster />
        </div>
      </body>
    </html>
  );
}
