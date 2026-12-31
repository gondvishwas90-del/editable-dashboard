import type { Metadata } from "next";
import { Agentation } from "agentation";
import { Instrument_Serif, Inter, Roboto } from "next/font/google";
import { StudioProvider } from "@/contexts/StudioContext";
import "@/styles/globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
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
      className={`${inter.variable} ${roboto.variable} ${instrumentSerif.variable} min-h-full antialiased`}
    >
      <body className="min-h-screen">
        <StudioProvider>{children}</StudioProvider>
        {process.env.NODE_ENV === "development" && (
          <Agentation endpoint="http://localhost:4747" />
        )}
      </body>
    </html>
  );
}
