import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "shmmm-designer",
  description:
    "Three credible website concepts for your business in three minutes. Tell us your name, location, and a few photos — we'll do the rest.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
