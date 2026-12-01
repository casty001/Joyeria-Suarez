"use client";

import React from "react";

interface MapaJoyeriaProps {
  direccion?: string;
  nombreTienda?: string;
}

export default function MapaJoyeria({
  direccion = "Joyería Suárez, Manizales, Caldas, Colombia",
  nombreTienda = "Joyería Suárez",
}: MapaJoyeriaProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const queryEncoded = encodeURIComponent(direccion);
  const urlGoogleMaps = `https://www.google.com/maps/search/?api=1&query=${queryEncoded}`;

  return (
    <section className="max-w-6xl mx-auto py-14 px-4">
      <div className="text-center mb-8 space-y-2">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Visítanos
        </p>
        <h3 className="text-2xl font-serif text-gray-900 tracking-wider">
          Ubicación — {nombreTienda}
        </h3>
        <p className="text-sm text-gray-600">{direccion}</p>
      </div>

      <div className="w-full h-[360px] md:h-[420px] bg-white border border-gray-200 overflow-hidden shadow-sm">
        {apiKey ? (
          <iframe
            title={`Mapa de ${nombreTienda}`}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${queryEncoded}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-4 bg-zinc-100">
            <p className="text-sm text-gray-700 max-w-md">
              Configura{" "}
              <code className="px-1.5 py-0.5 bg-zinc-200 rounded text-xs">
                NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
              </code>{" "}
              en <code className="px-1.5 py-0.5 bg-zinc-200 rounded text-xs">frontend/.env.local</code>{" "}
              para ver el mapa interactivo incrustado.
            </p>
            <a
              href={urlGoogleMaps}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-joyeria-dark text-white text-xs uppercase tracking-widest hover:opacity-90 transition"
            >
              Abrir dirección en Google Maps
            </a>
          </div>
        )}
      </div>
    </section>
  );
}