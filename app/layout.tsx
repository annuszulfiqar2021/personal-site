import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], display: "swap", variable: "--font-geist" });

export const metadata: Metadata = {
  metadataBase: new URL("https://annuszulfiqar.com"),
  title: "Annus Zulfiqar",
  description: "Co-Founder and Research Scientist building an AI infrastructure startup in stealth. PhD in Computer Science and Engineering from the University of Michigan, Ann Arbor.",
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#111214", colorScheme: "dark", viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
