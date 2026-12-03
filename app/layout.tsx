import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Anton, Archivo, Instrument_Serif, JetBrains_Mono, Shippori_Mincho } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display", display: "swap" });
const body = Archivo({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
// Next.js 14's generated metadata for Shippori Mincho only exposes latin subsets.
// Kanji characters fall through to the platform's Japanese serif font.
const japanese = Shippori_Mincho({ subsets: ["latin"], weight: "400", variable: "--font-jp", display: "swap" });

export const metadata: Metadata = {
  title: "Sazzad Hossain — Frontend Developer",
  description: "Portfolio of Sazzad Hossain, a frontend developer from Dhaka, Bangladesh.",
  openGraph: {
    title: "Sazzad Hossain — Frontend Developer",
    description: "A collection of interfaces and useful things built with care.",
    type: "website",
  },
};

const themeBoot = `try{var t=localStorage.getItem('sazzad-theme');if(t)document.documentElement.dataset.theme=t;var m=localStorage.getItem('sazzad-motion');if(m)document.documentElement.dataset.motion=m;else if(matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.motion='off'}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-theme="blood" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBoot }} /></head>
      <body className={`${display.variable} ${body.variable} ${serif.variable} ${mono.variable} ${japanese.variable}`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
