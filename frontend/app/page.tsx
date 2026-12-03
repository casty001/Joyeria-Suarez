"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { apiPublica } from "@/lib/api";
import CarritoModal from "@/components/CarritoModal";
import MapaJoyeria from "@/components/MapaJoyeria";
import FooterTienda from "@/components/FooterTienda";

const CATEGORIAS = [
  { id: "cadenas", slug: "cadenas", nombre: "Cadenas" },
  { id: "pulseras", slug: "pulseras", nombre: "Pulseras" },
  { id: "dijes", slug: "dijes", nombre: "Dijes" },
  { id: "anillos", slug: "anillos", nombre: "Anillos" },
];

type SeccionInfo = "quienes-somos" | "nuestra-historia" | null;

function ContenidoHome() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [productosMuestra, setProductosMuestra] = useState<any[]>([]);
  const [resultadosBusqueda, setResultadosBusqueda] = useState<any[]>([]);
  const [config, setConfig] = useState<any>(null);
  const [isCarritoOpen, setIsCarritoOpen] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [seccionActiva, setSeccionActiva] = useState<SeccionInfo>(null);
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("categoria");
    }
    return searchParams.get("categoria");
  });

  useEffect(() => {
    const desdeHook = searchParams.get("categoria");
    const desdeWindow =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("categoria")
        : null;
    setCategoriaActiva(desdeHook || desdeWindow || null);
  }, [pathname, searchParams]);

  useEffect(() => {
    apiPublica
      .get("/api/config")
      .then((res) => setConfig(res.data))
      .catch(console.error);

    apiPublica
      .get("/api/productos", { params: { limit: 50 } })
      .then((res) => {
        const lista = Array.isArray(res.data)
          ? res.data
          : res.data?.items || [];
        setProductosMuestra(lista);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    const q = busqueda.trim();
    if (!q) {
      setResultadosBusqueda([]);
      return;
    }

    const t = setTimeout(() => {
      apiPublica
        .get("/api/productos", {
          params: {
            search: q,
            categoria: categoriaActiva || undefined,
          },
        })
        .then((res) => {
          const lista = Array.isArray(res.data)
            ? res.data
            : res.data?.items || [];
          setResultadosBusqueda(lista);
        })
        .catch(console.error);
    }, 250);

    return () => clearTimeout(t);
  }, [busqueda, categoriaActiva]);

  if (!config) {
    return (
      <div className="p-10 text-center bg-joyeria-dark text-white min-h-screen">
        Cargando Joyería...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-joyeria-light">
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
                    className="h-24 w-auto object-contain"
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
                  Categorías
                </p>
                <div className="flex flex-col space-y-3 text-xs uppercase tracking-widest">
                  {CATEGORIAS.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/categoria/${cat.slug}`}
                      onClick={() => setMenuAbierto(false)}
                      className="text-gray-300 hover:text-joyeria-gold transition"
                    >
                      {cat.nombre}
                    </Link>
                  ))}
                </div>

                <p className="text-[11px] uppercase tracking-widest text-gray-400 pt-2">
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
      <section className="relative h-[540px] sm:h-[600px] md:h-[680px] flex items-center justify-center bg-stone-100 overflow-hidden">
        {config.banner_imagen_url && (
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

      {/* RESULTADOS DE BÚSQUEDA (SOLO CUANDO ESCRIBEN EN EL BUSCADOR) */}
      {busqueda.trim() && (
        <section className="max-w-6xl mx-auto pt-14 px-4">
          <h3 className="text-2xl font-serif text-center mb-8 text-gray-800 tracking-wider">
            Resultados para &ldquo;{busqueda.trim()}&rdquo;
          </h3>

          {resultadosBusqueda.length === 0 ? (
            <p className="text-gray-500 text-center">
              No hay productos que coincidan con tu búsqueda.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {resultadosBusqueda.map((prod: any) => (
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
      )}

      {/* CATÁLOGO DESLIZABLE DE 4 CATEGORÍAS -> /categoria/[slug] */}
      <section id="catalogo" className="max-w-6xl mx-auto py-16 px-4">
        <div className="text-center mb-10 space-y-1">
          <h2 className="text-3xl sm:text-4xl font-serif text-gray-900">
            Catálogo
          </h2>
          <p className="text-xs text-gray-500 tracking-wide">Deslizable →</p>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
          {CATEGORIAS.map((cat) => {
            const muestra = productosMuestra.find(
              (p: any) =>
                String(p.categoria || "").toLowerCase() ===
                cat.nombre.toLowerCase()
            );
            const foto = muestra?.imagenes?.[0] || "";

            return (
              <Link
                key={cat.id}
                href={`/categoria/${cat.slug}`}
                className="group shrink-0 w-64 sm:w-72 snap-start block"
              >
                <div className="aspect-[4/5] bg-stone-100 border border-gray-200 group-hover:border-joyeria-gold transition flex items-center justify-center p-6 overflow-hidden">
                  {foto ? (
                    <img
                      src={foto}
                      alt={cat.nombre}
                      className="w-full h-full object-contain group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <span className="text-xs uppercase tracking-widest text-gray-400">
                      [Foto {cat.nombre}]
                    </span>
                  )}
                </div>
                <p className="mt-3 text-xl font-serif text-gray-900 group-hover:text-joyeria-gold transition">
                  {cat.nombre}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <MapaJoyeria
        nombreTienda={config.banner_titulo || "Joyería Suárez"}
        direccion={
          config.direccion ||
          "Carrera 23 # 25-40, Centro, Manizales, Caldas, Colombia"
        }
      />

      {/* CIERRE EDITORIAL DE EXCLUSIVIDAD Y ASESORÍA (DEBAJO DEL MAPA) */}
      {(config?.seccion_exclusividad_activa ?? true) && (
        <section
          aria-label="Referencias exclusivas y asesoría"
          className="max-w-4xl mx-auto px-6 pt-6 pb-4"
        >
          <div className="rounded-2xl bg-joyeria-dark text-white border border-joyeria-gold/25 px-6 py-8 sm:px-10 sm:py-10 text-center shadow-lg space-y-4">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-joyeria-gold">
              <span>
                {config?.seccion_exclusividad_badge || "✦ Edición limitada"}
              </span>
            </span>

            <h3 className="text-lg sm:text-xl font-serif text-white max-w-2xl mx-auto leading-snug">
              {config?.seccion_exclusividad_titulo ||
                "Recuerda que todos nuestros productos son de únicas referencias, unidades exclusivas por colección."}
            </h3>

            <p className="text-xs sm:text-sm text-gray-300 max-w-xl mx-auto leading-relaxed">
              {config?.seccion_exclusividad_texto ||
                "Recuerda que todos nuestros diseños no están en nuestra página. Pregunta por más información aquí."}
            </p>

            <div className="pt-2">
              <a
                href={`https://wa.me/${
                  String(config?.whatsapp_numero || "573000000000").replace(
                    /\D/g,
                    ""
                  ) || "573000000000"
                }?text=${encodeURIComponent(
                  `Hola ${
                    config?.banner_titulo || "Suárez Joyeros 925"
                  }, vi la página y quisiera consultar más diseños y referencias disponibles.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-joyeria-gold hover:bg-amber-400 text-black text-xs sm:text-sm font-semibold tracking-wide transition cursor-pointer"
              >
                <span>
                  {config?.seccion_exclusividad_cta || "Escribir por WhatsApp"}
                </span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>
      )}

      <FooterTienda config={config} />
      <CarritoModal
        isOpen={isCarritoOpen}
        onClose={() => setIsCarritoOpen(false)}
        whatsappNumero={config?.whatsapp_numero || "573000000000"}
      />
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center bg-joyeria-dark text-white min-h-screen">
          Cargando Joyería...
        </div>
      }
    >
      <ContenidoHome />
    </Suspense>
  );
}