import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces, Geist_Mono } from "next/font/google";
import { auth } from "@/lib/auth";
import { AuthSessionProvider } from "@/components/session-provider";
import "./globals.css";

// UI body font — replaces Geist Sans app-wide (the redesigned dashboard/shell).
// Does not touch the resume: the LaTeX editor uses font-mono (Geist Mono, kept
// below) and the compiled PDF's typography comes from the .tex template itself.
const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Serif display face for large page headings only (greeting, page titles, brand).
const headingFont = Fraunces({
  variable: "--font-heading-display",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Job Tracker",
  description: "Track your job applications",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${headingFont.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthSessionProvider session={session}>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
