import type { Metadata } from "next";
import { Inter } from "next/font/google";
import ThemeToggle from "../components/ThemeToggle";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fulbari Restora | Attendance Dashboard",
  description: "Attendance management for Fulbari Restora.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable}`} data-theme="dark">
      <body>
        {children}
        <ThemeToggle />
      </body>
    </html>
  );
}
