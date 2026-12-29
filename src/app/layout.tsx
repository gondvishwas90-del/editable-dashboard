import type { Metadata } from "next";
import { Instrument_Serif, Inter } from "next/font/google";
import { StudioProvider } from "@/contexts/StudioContext";
import "@/styles/globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Code XR · Studio Workspace",
  description: "Editable spatial glassmorphic studio dashboard",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <StudioProvider>{children}</StudioProvider>
      </body>
    </html>
  );
}
