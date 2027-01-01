import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SongReel Studio — MeaningSync AI",
  description: "Create meaning-aware cinematic music Reels in Kannada, Hindi and Telugu.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
