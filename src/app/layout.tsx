import type { Metadata, Viewport } from "next";
import { Fredoka } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-kids",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Memoria Kids 🧠 Juego de memoria para niños",
  description:
    "Juego educativo de memoria para niños de 4 a 10 años: encuentra parejas, responde adivinanzas y gana estrellas.",
  manifest: "/manifest.json",
  applicationName: "Memoria Kids",
  appleWebApp: { capable: true, title: "Memoria Kids", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#8b5cf6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${fredoka.variable} font-kids antialiased`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
