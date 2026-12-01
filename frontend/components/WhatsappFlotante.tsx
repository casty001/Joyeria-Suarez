"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { apiPublica } from "@/lib/api";

export default function WhatsappFlotante() {
  const pathname = usePathname();
  const [whatsappNumero, setWhatsappNumero] = useState<string>("");

  // Ocultar en vistas administrativas o de autenticación
  const esVistaPrivada =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/auth");

    
  useEffect(() => {
    if (esVistaPrivada) return;

    apiPublica
      .get("/api/config")
      .then((res) => {
        if (res.data?.whatsapp_numero) {
          setWhatsappNumero(String(res.data.whatsapp_numero));
        }
      })
      .catch(console.error);
  }, [esVistaPrivada]);

  if (esVistaPrivada) return null;

  const numeroLimpio = (whatsappNumero || "573000000000").replace(/\D/g, "");
  const mensaje = encodeURIComponent(
    "Hola Joyería Suárez, tengo una duda y me gustaría recibir asesoría."
  );
  const urlWhatsapp = `https://wa.me/${numeroLimpio}?text=${mensaje}`;

  return (
    <a
      href={urlWhatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Atención a dudas por WhatsApp"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-medium px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
    >
      <MessageCircle size={24} className="shrink-0 fill-white/15" />
      <span className="text-xs sm:text-sm tracking-wide pr-0.5">
        ¿Dudas? Escríbenos
      </span>
    </a>
  );
}