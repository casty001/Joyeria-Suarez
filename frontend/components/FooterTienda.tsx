"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { apiPublica } from "@/lib/api";

interface FooterTiendaProps {
  config?: any;
}

export default function FooterTienda({ config: configProp }: FooterTiendaProps) {
  const [configLocal, setConfigLocal] = useState<any>(configProp || null);

  useEffect(() => {
    if (configProp) {
      setConfigLocal(configProp);
      return;
    }
    apiPublica
      .get("/api/config")
      .then((res) => setConfigLocal(res.data))
      .catch(console.error);
  }, [configProp]);

  const cfg = configLocal || {};
  const whatsappLimpio = String(cfg.whatsapp_numero || "").replace(/\D/g, "");

  return (
    <footer className="bg-joyeria-dark text-gray-300 border-t border-white/10 mt-12">
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        {/* Columna 1: Logo PNG o Título + Descripción */}
        <div className="space-y-4">
          {cfg.logo_titulo_url ? (
            <img
              src={cfg.logo_titulo_url}
              alt={cfg.banner_titulo || "Joyería Suárez"}
              className="h-20 md:h-24 object-contain"
            />
          ) : (
            <h4 className="text-2xl font-serif text-joyeria-gold tracking-widest">
              {cfg.banner_titulo || "Joyería Suárez"}
            </h4>
          )}
          <p className="text-sm text-gray-400 leading-relaxed">
            {cfg.footer_descripcion ||
              "Tradición joyera y elegancia atemporal en cada pieza."}
          </p>
        </div>

        {/* Columna 2: Navegación */}
        <div className="space-y-3">
          <h5 className="text-xs uppercase tracking-[0.2em] text-joyeria-gold font-semibold">
            Navegación
          </h5>
          <ul className="space-y-2 text-sm text-gray-300">
            <li>
              <Link href="/" className="hover:text-joyeria-gold transition">
                Inicio / Catálogo
              </Link>
            </li>
            <li>
              <Link
                href="/quienes-somos"
                className="hover:text-joyeria-gold transition"
              >
                Quiénes Somos
              </Link>
            </li>
            <li>
              <Link
                href="/historia"
                className="hover:text-joyeria-gold transition"
              >
                Nuestra Historia
              </Link>
            </li>
          </ul>
        </div>

        {/* Columna 3: Ubicación, Horario y WhatsApp */}
        <div className="space-y-3">
          <h5 className="text-xs uppercase tracking-[0.2em] text-joyeria-gold font-semibold">
            Atención y Ubicación
          </h5>
          <p className="text-sm text-gray-300">
            {cfg.direccion || "Manizales, Caldas, Colombia"}
          </p>
          <p className="text-sm text-gray-400">
            {cfg.footer_horario || "Lunes a Sábado · 9:00 AM – 6:30 PM"}
          </p>
          {whatsappLimpio && (
            <a
              href={`https://wa.me/${whatsappLimpio}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-1 text-xs uppercase tracking-widest px-4 py-2 border border-joyeria-gold text-joyeria-gold hover:bg-joyeria-gold hover:text-black transition"
            >
              Escribir por WhatsApp
            </a>
          )}
        </div>
      </div>

      {/* Créditos / Copyright */}
      <div className="border-t border-white/10 py-4 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>
            {cfg.footer_copyright ||
              "© 2026 Joyería Suárez. Todos los derechos reservados."}
          </p>
          <Link href="/login" className="hover:text-joyeria-gold transition">
            Administración
          </Link>
        </div>
      </div>
    </footer>
  );
}