"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiPublica } from "@/lib/api";
import FooterTienda from "@/components/FooterTienda";

export default function HistoriaPage() {
  const [nombreTienda, setNombreTienda] = useState("Suarez");
  const [subtitulo, setSubtitulo] = useState("De tradición y elegancia");

  useEffect(() => {
    apiPublica
      .get("/api/config")
      .then((res) => {
        if (res.data?.banner_titulo) {
          setNombreTienda(res.data.banner_titulo);
        }
        if (res.data?.banner_subtitulo) {
          setSubtitulo(res.data.banner_subtitulo);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <main className="min-h-screen bg-joyeria-light text-gray-900">
      <nav className="bg-joyeria-dark text-white px-6 py-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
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
            href="/quienes-somos"
            className="text-xs uppercase tracking-widest text-gray-300 hover:text-joyeria-gold transition"
          >
            Quiénes Somos
          </Link>
        </div>
      </nav>

      <section className="max-w-3xl mx-auto py-16 px-6 space-y-6">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          {subtitulo}
        </p>
        <h1 className="text-4xl font-serif text-gray-900 tracking-wide">
          Nuestra Historia
        </h1>
        <p className="text-gray-700 leading-relaxed">
          Nuestra trayectoria se ha construido sobre el respeto por el oficio, la
          atención cercana y el compromiso de entregar piezas que conservan su
          valor y significado a lo largo del tiempo.
        </p>
        <p className="text-gray-700 leading-relaxed">
          Cada etapa ha fortalecido la relación con quienes confían en nosotros,
          combinando tradición con una experiencia moderna para descubrir y
          consultar nuestras piezas.
        </p>
      </section>
      <FooterTienda />
    </main>
  );
}