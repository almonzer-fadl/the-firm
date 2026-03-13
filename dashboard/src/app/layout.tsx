import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Firm",
  description: "Executive Intelligence Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-firm-ghost antialiased overflow-hidden">{children}</body>
    </html>
  );
}
