import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ITD GEOLOCALIZAÇÃO — Igreja Araçagi · São Luís MA",
  description:
    "Sistema de geolocalização de moradores e membros da Igreja Araçagi em São Luís - MA. Visualize no mapa, encontre igrejas próximas e acompanhe informações pastorais.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="h-full flex flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}
