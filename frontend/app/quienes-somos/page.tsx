"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiPublica } from "@/lib/api";
import FooterTienda from "@/components/FooterTienda";

interface QuienesSomosData {
  titulo?: string;
  foto_portada?: string;
  texto_introduccion?: string;
  mision_vision_compromiso?: string;
  datos_clave?: string[];
}

export default function QuienesSomosPage() {
  const [config, setConfig] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    apiPublica
      .get("/api/config/")
      .then((res) => setConfig(res.data || {}))
      .catch(() => setConfig({}))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) {
    return (
      <main className="min-h-screen bg-joyeria-dark text-white flex items-center justify-center">
        <p className="text-xs uppercase tracking-widest text-joyeria-gold">
          Cargando...
        </p>
      </main>
    );
  }

  const nombreTienda: string = config?.banner_titulo || "Suarez";
  const qs: QuienesSomosData = config?.quienes_somos || {};
  const datosClave = (qs.datos_clave || [])
    .map((d) => d?.trim())
    .filter((d): d is string => Boolean(d));

  return (
    <main className="min-h-screen bg-joyeria-light text-gray-900">
      {/* NAVBAR */}
      <nav className="bg-joyeria-dark text-white px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <Link
            href="/"
            className="text-xs uppercase tracking-widest text-gray-300 hover:text-white transition"
          >
            ← Catálogo
          </Link>
          <Link
            href="/"
            className="text-2xl font-serif text-joyeria-gold tracking-widest"
          >
            {nombreTienda}
          </Link>
          <Link
            href="/historia"
            className="text-xs uppercase tracking-widest text-gray-300 hover:text-joyeria-gold transition"
          >
            Historia
          </Link>
        </div>
      </nav>

      {/* PORTADA */}
      <section className="relative bg-joyeria-dark text-white overflow-hidden">
        {qs.foto_portada && (
          <img
            src={qs.foto_portada}
            alt={qs.titulo || "Quiénes Somos"}
            className="absolute inset-0 w-full h-full object-cover opacity-30"
          />
        )}
        <div className="relative max-w-4xl mx-auto py-24 px-6 text-center space-y-3">
          <p className="text-xs uppercase tracking-[0.25em] text-joyeria-gold">
            {nombreTienda}
          </p>
          <h1 className="text-4xl md:text-5xl font-serif tracking-wide">
            {qs.titulo || "Quiénes Somos"}
          </h1>
        </div>
      </section>

      {/* CONTENIDO EDITORIAL */}
      <section className="max-w-4xl mx-auto py-16 px-6 space-y-12">
        {qs.texto_introduccion && (
          <div className="max-w-3xl mx-auto text-center">
            <p className="font-serif text-xl md:text-2xl text-gray-800 leading-relaxed whitespace-pre-line">
              {qs.texto_introduccion}
            </p>
          </div>
        )}

        {qs.mision_vision_compromiso && (
          <div className="bg-white border border-gray-200 p-8 md:p-10 shadow-sm space-y-3">
            <p className="text-xs uppercase tracking-widest text-joyeria-gold font-semibold">
              Misión, Visión y Compromiso
            </p>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {qs.mision_vision_compromiso}
            </p>
          </div>
        )}

        {datosClave.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {datosClave.map((dato, idx) => (
              <div
                key={`${dato}-${idx}`}
                className="bg-joyeria-dark text-white p-6 text-center border-b-2 border-joyeria-gold shadow-sm"
              >
                <p className="font-serif text-xl text-joyeria-gold">{dato}</p>
              </div>
            ))}
          </div>
        )}

        <div className="pt-4 text-center">
          <Link
            href="/"
            className="inline-block px-8 py-3 bg-joyeria-dark text-white text-xs uppercase tracking-widest hover:opacity-90 transition"
          >
            Explorar catálogo
          </Link>
        </div>
      </section>
      <FooterTienda />
    </main>
  );
}