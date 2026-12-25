import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Get Your Gold: gold bars, rounds and jewellery", template: "%s | Get Your Gold" },
  description: "Gold bars, rounds and jewellery, with the weight and purity of every piece stated up front.",
};

export const viewport: Viewport = { themeColor: "#1a2a9e" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
