import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXUS.SPACE — Interactive Cosmic Portfolio",
  description:
    "Interactive space-themed developer portfolio with live 3D weather Earth, Aurora Borealis & Australis, gravitational black holes, and a 100% dynamic admin panel.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#060913] text-[#f4f6fc] selection:bg-[#ff4d5a]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
