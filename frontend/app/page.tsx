"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { apiPublica } from "@/lib/api";
import CarritoModal from "@/components/CarritoModal";
import MapaJoyeria from "@/components/MapaJoyeria";
import FooterTienda from "@/components/FooterTienda";

const CATEGORIAS = [
  { id: "cadenas", nombre: "Cadenas" },
  { id: "dijes", nombre: "Dijes" },
  { id: "anillos", nombre: "Anillos" },
];

type SeccionInfo = "quienes-somos" | "nuestra-historia" | null;

export default function HomePage() {
  const [productos, setProductos] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [isCarritoOpen, setIsCarritoOpen] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [seccionActiva, setSeccionActiva] = useState<SeccionInfo>(null);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState<string | null>(null);

  useEffect(() => {
    apiPublica
      .get("/api/config")
      .then((res) => setConfig(res.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      apiPublica
        .get("/api/productos", {
          params: {
            search: busqueda.trim() || undefined,
            categoria: categoriaActiva || undefined,
          },
        })
        .then((res) => {
          const lista = Array.isArray(res.data)
            ? res.data
            : res.data?.items || [];
          setProductos(lista);
        })
        .catch(console.error);
    }, 250);

    return () => clearTimeout(t);
  }, [busqueda, categoriaActiva]);

  const abrirSeccion = (seccion: SeccionInfo) => {
    setSeccionActiva(seccion);
    setMenuAbierto(false);
  };

  if (!config) {
    return (
      <div className="p-10 text-center bg-joyeria-dark text-white min-h-screen">
        Cargando Joyería...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-joyeria-light">
{/* NAVBAR OSCURO */}
      <nav className="bg-joyeria-dark text-white px-6 py-4">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <button
            type="button"
            aria-label="Abrir menú"
            onClick={() => setMenuAbierto(true)}
            className="hover:text-joyeria-gold transition cursor-pointer"
          >
            <Menu size={24} />
          </button>

          <Link href="/" className="flex items-center justify-center">
            {config.logo_titulo_url ? (
              <img
                src={config.logo_titulo_url}
                alt={config.banner_titulo || "Suarez"}
                className="h-20 md:h-28 lg:h-32 w-auto object-contain"
              />
            ) : (
              <h1 className="text-3xl font-serif text-joyeria-gold tracking-widest text-center">
                {config.banner_titulo || "Suarez"}
              </h1>
            )}
          </Link>

          <button
            type="button"
            aria-label="Abrir carrito"
            onClick={() => setIsCarritoOpen(true)}
            className="hover:text-joyeria-gold transition cursor-pointer"
          >
            <ShoppingBag size={24} />
          </button>
        </div>

        {/* Submenú de categorías */}
        <div className="max-w-6xl mx-auto flex flex-wrap justify-center gap-6 md:gap-8 mt-4 text-xs tracking-widest uppercase text-gray-300">
          <button
            type="button"
            onClick={() => setCategoriaActiva(null)}
            className={`cursor-pointer hover:text-white transition ${
              categoriaActiva === null ? "text-joyeria-gold font-semibold" : ""
            }`}
          >
            Todas
          </button>
          {CATEGORIAS.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() =>
                setCategoriaActiva((prev) =>
                  prev === cat.nombre ? null : cat.nombre
                )
              }
              className={`cursor-pointer hover:text-white transition ${
                categoriaActiva === cat.nombre
                  ? "text-joyeria-gold font-semibold"
                  : ""
              }`}
            >
              {cat.nombre}
            </button>
          ))}
        </div>
      </nav>

      {/* MENÚ HAMBURGUESA DESPLEGABLE */}
      {menuAbierto && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMenuAbierto(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] bg-joyeria-dark text-white h-full p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-8">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                {config.logo_titulo_url ? (
                  <img
                    src={config.logo_titulo_url}
                    alt={config.banner_titulo || "Suarez"}
                    className="h-30 w-auto object-contain"
                  />
                ) : (
                  <span className="font-serif text-xl tracking-widest text-joyeria-gold">
                    {config.banner_titulo || "Suarez"}
                  </span>
                )}
                <button
                  type="button"
                  aria-label="Cerrar menú"
                  onClick={() => setMenuAbierto(false)}
                  className="text-gray-300 hover:text-white cursor-pointer"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="space-y-5">
                <p className="text-[11px] uppercase tracking-widest text-gray-400">
                  Institucional
                </p>
                <ul className="space-y-4 text-sm tracking-widest uppercase">
                  <li>
                    <Link
                      href="/quienes-somos"
                      onClick={() => setMenuAbierto(false)}
                      className="hover:text-joyeria-gold transition block w-full"
                    >
                      Quiénes Somos
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/historia"
                      onClick={() => setMenuAbierto(false)}
                      className="hover:text-joyeria-gold transition block w-full"
                    >
                      Nuestra Historia
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <p className="text-xs text-gray-400 tracking-wider">
              Elegancia atemporal en cada pieza.
            </p>
          </aside>
        </div>
      )}
      {/* MODAL DE QUIÉNES SOMOS / NUESTRA HISTORIA */}
      {seccionActiva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/65"
            onClick={() => setSeccionActiva(null)}
          />
          <div className="relative z-10 max-w-xl w-full bg-white text-gray-900 p-8 shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-2xl font-serif text-gray-900">
                {seccionActiva === "quienes-somos"
                  ? "Quiénes Somos"
                  : "Nuestra Historia"}
              </h3>
              <button
                type="button"
                aria-label="Cerrar"
                onClick={() => setSeccionActiva(null)}
                className="text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {seccionActiva === "quienes-somos" ? (
              <p className="text-sm text-gray-700 leading-relaxed">
                En Joyería Suárez seleccionamos y elaboramos piezas pensadas
                para acompañar momentos especiales con acabados cuidados,
                atención cercana y asesoría personalizada por WhatsApp.
              </p>
            ) : (
              <p className="text-sm text-gray-700 leading-relaxed">
                {config.banner_subtitulo ||
                  "Durante años hemos cultivado una tradición basada en la confianza, el detalle y el gusto por la joyería clásica y contemporánea."}
              </p>
            )}
          </div>
        </div>
      )}

{/* BANNER PRINCIPAL */}
<section className="relative h-[540px] sm:h-[600px] md:h-[680px] flex items-center justify-center bg-stone-100 overflow-hidden">        {config.banner_imagen_url && (
          <img
            src={config.banner_imagen_url}
            alt="Joyería Suárez"
            style={{
              opacity:
                Math.min(100, Math.max(0, Number(config.banner_opacidad ?? 85))) /
                100,
            }}
className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300"
          />
        )}

        {/* Barra de búsqueda flotante */}
<div className="absolute top-6 md:top-10 z-20 w-full max-w-3xl px-4">
<div className="bg-white/95 backdrop-blur-sm flex items-center px-5 py-3.5 md:py-4 shadow-xl">
<Search className="text-gray-500 mr-3 shrink-0" size={22} />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="BUSQUEDA PRODUCTO"
              className="w-full outline-none text-sm md:text-base tracking-wider text-gray-800 bg-transparent"
            />
          </div>
        </div>
{config.seccion_imagen_url && (
        <section className="w-full max-w-6xl mx-auto px-4 my-12">
          <div className="w-full overflow-hidden rounded-sm shadow-md">
            <img
              src={config.seccion_imagen_url}
              alt="Joyería Suárez"
              className="w-full h-[320px] sm:h-[420px] md:h-[500px] object-cover object-center"
            />
          </div>
        </section>
      )}
        {/* PNG opcional encima del banner (más grande) */}
        {config.banner_logo_png_url && (
          <img
            src={config.banner_logo_png_url}
            alt="Emblema Joyería Suárez"
            className="relative z-10 max-h-72 md:max-h-96 w-auto object-contain mt-12 drop-shadow-lg pointer-events-none"
          />
        )}
        {/* Texto opcional (solo si se activa en Admin) */}
        {config.banner_mostrar_texto && !config.banner_logo_png_url && (
          <div className="relative z-10 text-center px-6 mt-12">
            <h2 className="text-6xl md:text-8xl font-serif mb-3 text-joyeria-gold drop-shadow">
              40 AÑOS
            </h2>
            <p className="text-base md:text-xl tracking-[0.28em] uppercase text-gray-900 font-medium">
              {config.banner_subtitulo || "De tradición y elegancia"}
            </p>
          </div>
        )}
      </section>

      {/* CATÁLOGO */}
      <section className="max-w-6xl mx-auto py-16 px-4">
        <h3 className="text-2xl font-serif text-center mb-10 text-gray-800 tracking-wider">
          Nuestras Joyas
        </h3>
        {productos.length === 0 ? (
          <p className="text-gray-500 text-center">No hay productos aún.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {productos.map((prod: any) => (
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
                    <span className="text-gray-400 text-sm tracking-widest">
                      SIN IMAGEN
                    </span>
                  )}
                </div>
                <div className="text-center mt-4">
                  <h4 className="text-lg font-serif text-gray-900">
                    {prod.nombre}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1">
                    ${Number(prod.precio || 0).toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
<MapaJoyeria
  nombreTienda={config.banner_titulo || "Joyería Suárez"}
  direccion={
    config.direccion ||
    "Carrera 23 # 25-40, Centro, Manizales, Caldas, Colombia"
  }
/>
<FooterTienda config="{config}"/>
      <CarritoModal
        isOpen={isCarritoOpen}
        onClose={() => setIsCarritoOpen(false)}
        whatsappNumero={config?.whatsapp_numero || "573000000000"}
      />
    </main>
  );
}