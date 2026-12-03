import type { Metadata } from "next";
import "./globals.css";
import HeaderTienda from "@/components/HeaderTienda";
import WhatsappFlotante from "@/components/WhatsappFlotante";

export const metadata: Metadata = {
  title: "Suarez Joyeros",
  description: "Elegancia atemporal en cada pieza",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-joyeria-light text-gray-900 antialiased">
        <HeaderTienda />
        {children}
        <WhatsappFlotante />
      </body>
    </html>
  );
}