import type { Metadata } from "next";
import "./globals.css";
import "./vendor.css";

export const metadata: Metadata = {
  title: "G-larry — Photography Platform",
  description: "A cinematic platform for independent photographers.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
