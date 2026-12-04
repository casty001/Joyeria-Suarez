"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Search } from "lucide-react";
import { apiPublica } from "@/lib/api";
import CarritoModal from "@/components/CarritoModal";
import FooterTienda from "@/components/FooterTienda";

const MAPA_SLUGS: Record<string, { titulo: string; slug: string }> = {
  cadenas: { titulo: "Cadenas", slug: "cadenas" },
  pulseras: { titulo: "Pulseras", slug: "pulseras" },
  dijes: { titulo: "Dijes", slug: "dijes" },
  aderezos: { titulo: "Aderezos", slug: "aderezos" },
};

export default function CategoriaPage() {
  const params = useParams<{ slug: string }>();
  const slugRaw = String(params?.slug || "").toLowerCase().trim();

  const infoCategoria = MAPA_SLUGS[slugRaw] || {
    titulo: slugRaw
      ? slugRaw.charAt(0).toUpperCase() + slugRaw.slice(1)
      : "Catálogo",
    slug: slugRaw,
  };

  const [productos, setProductos] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [isCarritoOpen, setIsCarritoOpen] = useState(false);
  
  // NUEVO: Estado para la subcategoría seleccionada
  const [subcategoriaSeleccionada, setSubcategoriaSeleccionada] = useState("TODAS");

  useEffect(() => {
    apiPublica
      .get("/api/config")
      .then((res) => setConfig(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    setCargando(true);
    const t = setTimeout(() => {
      apiPublica
        .get("/api/productos", {
          params: {
            categoria: infoCategoria.titulo,
            search: busqueda.trim() || undefined,
          },
        })
        .then((res) => {
          const lista = Array.isArray(res.data)
            ? res.data
            : res.data?.items || [];
          setProductos(lista);
        })
        .catch(() => setProductos([]))
        .finally(() => setCargando(false));
    }, 200);

    return () => clearTimeout(t);
  }, [infoCategoria.titulo, busqueda]);

  // NUEVO: Filtramos los productos por la subcategoría elegida
  const productosAMostrar = useMemo(() => {
    if (subcategoriaSeleccionada === "TODAS") return productos;
    return productos.filter(
      (p) => p.subcategoria === subcategoriaSeleccionada
    );
  }, [productos, subcategoriaSeleccionada]);

  // NUEVO: Sacamos la lista única de subcategorías que existen en esta categoría
  const subcategoriasDisponibles = useMemo(() => {
    const subs = productos
      .map((p) => p.subcategoria)
      .filter((s) => s && s.trim() !== "");
    return Array.from(new Set(subs)).sort();
  }, [productos]);

  return (
    <main className="min-h-screen bg-white text-gray-900">
      <section className="max-w-6xl mx-auto py-12 px-4 sm:px-6 space-y-10">

        {/* Título de la categoría elegida */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-serif text-gray-900 tracking-wide">
            {infoCategoria.titulo}
          </h1>

          {/* Buscador dentro de la categoría */}
          <div className="max-w-md mx-auto">
            <div className="bg-stone-50 border border-gray-200 focus-within:border-joyeria-gold flex items-center px-4 py-2.5 transition">
              <Search className="text-gray-400 mr-2.5 shrink-0" size={18} />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder={`Buscar en ${infoCategoria.titulo.toLowerCase()}...`}
                className="w-full outline-none text-xs sm:text-sm text-gray-800 bg-transparent"
              />
            </div>
          </div>

          {/* NUEVO: Selector de Subcategoría (Solo si hay subcategorías guardadas) */}
          {subcategoriasDisponibles.length > 0 && (
            <div className="max-w-md mx-auto flex justify-center gap-2">
              <select
                value={subcategoriaSeleccionada}
                onChange={(e) => setSubcategoriaSeleccionada(e.target.value)}
                className="bg-stone-50 border border-gray-200 p-2.5 text-xs uppercase tracking-wider text-gray-700 outline-none focus:border-joyeria-gold w-full"
              >
                <option value="TODAS">Todas las {infoCategoria.titulo.toLowerCase()}</option>
                {subcategoriasDisponibles.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Cuadrícula de piezas de la categoría */}
        {cargando ? (
          <p className="text-center text-xs uppercase tracking-widest text-gray-400 py-12">
            Cargando {infoCategoria.titulo.toLowerCase()}...
          </p>
        ) : productosAMostrar.length === 0 ? ( // <-- Cambiado a productosAMostrar
          <div className="text-center py-12 space-y-3">
            <p className="text-sm text-gray-500">
              No hay piezas disponibles en {infoCategoria.titulo} con esos filtros.
            </p>
            <Link
              href="/"
              className="inline-block text-xs uppercase tracking-widest underline text-gray-900"
            >
              Explorar otras categorías
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {productosAMostrar.map((prod: any) => ( // <-- Cambiado a productosAMostrar
              <Link
                href={`/producto/${prod.id}`}
                key={prod.id}
                className="group block"
              >
                <div className="aspect-square bg-white flex items-center justify-center p-6 border border-gray-200 group-hover:border-joyeria-gold transition duration-300">
                  {prod.imagenes && prod.imagenes.length > 0 ? (
                    <img
                      src={prod.imagenes[0]}
                      alt={prod.nombre}
                      className="w-full h-full object-contain group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <span className="text-gray-400 text-xs tracking-widest">
                      SIN IMAGEN
                    </span>
                  )}
                </div>
                <div className="text-center mt-4">
                  <h2 className="text-sm sm:text-base font-serif uppercase tracking-wider text-gray-900">
                    {prod.nombre}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    ${Number(prod.precio || 0).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <FooterTienda config={config} />
      <CarritoModal
        isOpen={isCarritoOpen}
        onClose={() => setIsCarritoOpen(false)}
        whatsappNumero={config?.whatsapp_numero || "573000000000"}
      />
    </main>
  );
}