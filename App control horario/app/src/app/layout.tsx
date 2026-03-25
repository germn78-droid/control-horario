import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TimeTrack - Control de Jornadas",
  description: "Aplicación para el registro y control de jornadas laborales. Cumple con normativas de registro de jornada y RGPD.",
  keywords: ["control horario", "fichaje", "jornada laboral", "registro de horas"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
