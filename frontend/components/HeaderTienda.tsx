"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, X } from "lucide-react";
import { apiPublica } from "@/lib/api";
import { useCarrito } from "@/lib/useCarrito";
import CarritoModal from "@/components/CarritoModal";

export default function HeaderTienda() {
  const pathname = usePathname();
  const { carrito } = useCarrito();

  const [config, setConfig] = useState<any>({});
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [isCarritoOpen, setIsCarritoOpen] = useState(false);

  // Ocultar en admin, login y auth
  const esVistaPrivada =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/auth");

  useEffect(() => {
    if (esVistaPrivada) return;
    apiPublica
      .get("/api/config")
      .then((res) => setConfig(res.data || {}))
      .catch(console.error);
  }, [esVistaPrivada]);

  if (esVistaPrivada) return null;

  const totalUnidades = carrito.reduce(
    (acc, item) => acc + Number(item.cantidad || 1),
    0
  );

  return (
    <>
<header className="bg-joyeria-dark text-white relative z-30 shadow-md">
            {/* Fila principal: Menú | Logo grande | Carrito */}
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            type="button"
            aria-label="Abrir menú"
            onClick={() => setMenuAbierto(true)}
            className="p-2 text-gray-200 hover:text-joyeria-gold transition cursor-pointer"
          >
            <Menu size={28} />
          </button>

          <Link href="/" className="flex items-center justify-center">
            {config.logo_titulo_url ? (
              <img
                src={config.logo_titulo_url}
                alt={config.banner_titulo}
                className="h-20 md:h-28 w-auto object-contain"
              />
            ) : (
              <span className="font-serif italic text-3xl md:text-5xl text-joyeria-gold tracking-wider">
                {config.banner_titulo}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label="Ver carrito"
            onClick={() => setIsCarritoOpen(true)}
            className="relative p-2 text-gray-200 hover:text-joyeria-gold transition cursor-pointer"
          >
            <ShoppingBag size={26} />
            {totalUnidades > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-joyeria-gold text-black text-[11px] font-bold flex items-center justify-center">
                {totalUnidades}
              </span>
            )}
          </button>
        </div>
{/* Sub-barra de navegación centrada en toda la tienda */}
        <div className="border-t border-white/10 bg-black/25 px-6 py-2.5">
          <nav
            aria-label="Categorías principales"
            className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-[11px] sm:text-xs uppercase tracking-[0.2em] text-gray-300"
          >
            <Link href="/categoria/cadenas">CADENAS</Link>
<Link href="/categoria/pulseras">PULSERAS</Link>
<Link href="/categoria/dijes">DIJES</Link>
<Link href="/categoria/aderezos">ADEREZOS</Link>
          </nav>
        </div>
      </header>

      {/* Menú lateral desplegable */}
      {menuAbierto && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMenuAbierto(false)}
          />
          <aside className="relative z-10 w-72 max-w-[80vw] bg-joyeria-dark text-white h-full p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-serif italic text-xl text-joyeria-gold">
                  {config.banner_titulo}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuAbierto(false)}
                  className="p-1 text-gray-400 hover:text-white cursor-pointer"
                >
                  <X size={22} />
                </button>
              </div>

              <nav className="flex flex-col space-y-4 text-xs uppercase tracking-[0.2em]">
                <Link href="/" onClick={() => setMenuAbierto(false)} className="hover:text-joyeria-gold">
                  Inicio / Catálogo
                </Link>
                <Link href="/quienes-somos" onClick={() => setMenuAbierto(false)} className="hover:text-joyeria-gold">
                  Quiénes Somos
                </Link>
                <Link href="/historia" onClick={() => setMenuAbierto(false)} className="hover:text-joyeria-gold">
                  Nuestra Historia
                </Link>
              </nav>
            </div>
          </aside>
        </div>
      )}

      {/* Carrito global accesible desde cualquier vista */}
      <CarritoModal
        isOpen={isCarritoOpen}
        onClose={() => setIsCarritoOpen(false)}
        whatsappNumero={config.whatsapp_numero || "573000000000"}
      />
    </>
  );
}