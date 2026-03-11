import type { Metadata } from "next";
import { Bebas_Neue, Oswald, Lora, Space_Mono } from "next/font/google";
import "./globals.css";
import { Noise } from "@/components/Noise";
import { Scanlines } from "@/components/Scanlines";
import { StaticBurst } from "@/components/StaticBurst";
import { CornerBleeds } from "@/components/CornerBleeds";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CRIMENET // CLASSIFIED DATABASE",
  description: "Historical true crime AI research platform.",
  robots: {
    index: true,
    follow: true,
  },
  other: {
    'X-Frame-Options': 'SAMEORIGIN',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bebasNeue.variable} ${oswald.variable} ${lora.variable} ${spaceMono.variable}`}>
      <body className="antialiased font-body selection:bg-red-vivid selection:text-white">
        
        {/* Fullscreen Vignette */}
        <div 
          className="fixed inset-0 pointer-events-none z-[9997]"
          style={{
            background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.85) 100%)"
          }} 
        />
        
        <CornerBleeds />
        <Noise />
        <Scanlines />
        <StaticBurst />
        
        <main className="relative z-10 w-full min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
