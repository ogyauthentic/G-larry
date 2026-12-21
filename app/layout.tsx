import type { Metadata } from "next";
import "./design-system.css";
import "./globals.css";
import "./vendor.css";

export const metadata: Metadata = {
  title: "G-LARRY — Contemporary Photography Editorial",
  description: "An independent photography platform for curated portfolios, studios, and visual stories.",
};

export const viewport = {
  themeColor: "#171715",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
