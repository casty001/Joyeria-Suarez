"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { apiPublica } from "@/lib/api";
import { useCarrito } from "@/lib/useCarrito";
import CarritoModal from "@/components/CarritoModal";
import FooterTienda from "@/components/FooterTienda";

interface ProductoDetalle {
  id: string;
  nombre: string;
  descripcion_corta: string;
  descripcion_larga?: string | null;
  precio: number;
  material: string;
  peso_gramos?: number | null;
  categoria: string;
  stock: number;
  estado: "disponible" | "reservado" | "vendido" | string;
  imagenes?: string[];
  incluir_politica_compra?: boolean;
  politica_compra?: string | null;
}

export default function ProductoDetallePage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const { agregarAlCarrito } = useCarrito();
  const [isCarritoOpen, setIsCarritoOpen] = useState(false);

  const [producto, setProducto] = useState<ProductoDetalle | null>(null);
  const [nombreTienda, setNombreTienda] = useState("Suarez");
  const [whatsapp, setWhatsapp] = useState("573000000000");
  const [imagenActiva, setImagenActiva] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [zoomActivo, setZoomActivo] = useState(false);
  const [origenZoom, setOrigenZoom] = useState("50% 50%");

  const handleMoverMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigenZoom(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  };

  useEffect(() => {
    if (!id) return;
    setCargando(true);
    setImagenActiva(0);

    Promise.all([
      apiPublica.get(`/api/productos/${id}`),
      apiPublica.get("/api/config/").catch(() => ({ data: {} })),
    ])
      .then(([resProd, resCfg]) => {
        setProducto(resProd.data || null);
        if (resCfg.data?.banner_titulo) {
          setNombreTienda(resCfg.data.banner_titulo);
        }
        if (resCfg.data?.whatsapp_numero) {
          setWhatsapp(resCfg.data.whatsapp_numero);
        }
      })
      .catch(() => {
        setProducto(null);
      })
      .finally(() => {
        setCargando(false);
      });
  }, [id]);

  const imagenes: string[] = Array.isArray(producto?.imagenes)
    ? producto.imagenes.filter(Boolean).slice(0, 3)
    : [];
  const totalFotos = imagenes.length;

  useEffect(() => {
    if (totalFotos <= 1) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setImagenActiva((prev) => (prev - 1 + totalFotos) % totalFotos);
      } else if (e.key === "ArrowRight") {
        setImagenActiva((prev) => (prev + 1) % totalFotos);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [totalFotos]);

  if (cargando) {
    return (
      <main className="min-h-screen bg-white text-gray-900 flex items-center justify-center p-10">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Cargando pieza...
        </p>
      </main>
    );
  }

  if (!producto) {
    return (
      <main className="min-h-screen bg-white text-gray-900 flex flex-col items-center justify-center gap-4 p-10">
        <p className="text-gray-600">Joya no encontrada.</p>
        <Link href="/" className="text-sm underline text-gray-900">
          Volver al catálogo
        </Link>
      </main>
    );
  }

  const indiceSeguro = totalFotos > 0 ? imagenActiva % totalFotos : 0;

  const irAnterior = () => {
    if (totalFotos <= 1) return;
    setImagenActiva((prev) => (prev - 1 + totalFotos) % totalFotos);
  };

  const irSiguiente = () => {
    if (totalFotos <= 1) return;
    setImagenActiva((prev) => (prev + 1) % totalFotos);
  };

  const estaDisponible =
    producto.estado === "disponible" && (producto.stock ?? 1) > 0;

  const numeroLimpio = whatsapp.replace(/\D/g, "") || "573000000000";
  const textoWhatsApp = encodeURIComponent(
    `Hola ${nombreTienda}, me interesa la pieza "${producto.nombre}" ($${Number(
      producto.precio || 0,
    ).toLocaleString()}). ¿Sigue disponible?`,
  );

  return (
    <main className="min-h-screen bg-white text-gray-900">
      {/* DETALLE DEL PRODUCTO */}
      <section className="max-w-6xl mx-auto py-8 px-6 space-y-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs uppercase tracking-widest text-gray-500 hover:text-gray-900 transition"
          >
            ← Volver al catálogo
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* CARRUSEL DE IMÁGENES (1 A 3 FOTOS) */}
          <div className="space-y-4">
            <div
              onMouseEnter={() => totalFotos > 0 && setZoomActivo(true)}
              onMouseLeave={() => {
                setZoomActivo(false);
                setOrigenZoom("50% 50%");
              }}
              onMouseMove={handleMoverMouse}
              className="relative aspect-[4/3] bg-white border border-black rounded-3xl flex items-center justify-center px-12 py-8 overflow-hidden cursor-zoom-in select-none"
            >
              {totalFotos > 1 && (
                <button
                  type="button"
                  aria-label="Imagen anterior"
                  onClick={(e) => {
                    e.stopPropagation();
                    irAnterior();
                  }}
                  onMouseEnter={() => setZoomActivo(false)}
                  onMouseLeave={() => totalFotos > 0 && setZoomActivo(true)}
                  className="absolute left-3 z-20 p-2 rounded-full bg-white/90 hover:bg-white text-black shadow-sm hover:scale-105 transition cursor-pointer"
                >
                  <ChevronLeft size={32} strokeWidth={2} />
                </button>
              )}

              {totalFotos > 0 ? (
                <img
                  src={imagenes[indiceSeguro]}
                  alt={`${producto.nombre} - imagen ${indiceSeguro + 1}`}
                  style={{
                    transformOrigin: origenZoom,
                    transform: zoomActivo ? "scale(1.6)" : "scale(1)",
                  }}
                  className="w-full h-full object-contain transition-transform duration-200 ease-out pointer-events-none"
                />
              ) : (
                <span className="font-serif text-xl tracking-widest text-gray-800 uppercase text-center">
                  {producto.nombre}
                </span>
              )}

              {totalFotos > 1 && (
                <button
                  type="button"
                  aria-label="Siguiente imagen"
                  onClick={(e) => {
                    e.stopPropagation();
                    irSiguiente();
                  }}
                  onMouseEnter={() => setZoomActivo(false)}
                  onMouseLeave={() => totalFotos > 0 && setZoomActivo(true)}
                  className="absolute right-3 z-20 p-2 rounded-full bg-white/90 hover:bg-white text-black shadow-sm hover:scale-105 transition cursor-pointer"
                >
                  <ChevronRight size={32} strokeWidth={2} />
                </button>
              )}
            </div>

            {totalFotos > 1 && (
              <div className="flex items-center justify-center gap-3">
                {imagenes.map((url, idx) => {
                  const activa = indiceSeguro === idx;
                  return (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      aria-label={`Ver imagen ${idx + 1}`}
                      onClick={() => setImagenActiva(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border transition cursor-pointer ${
                        activa
                          ? "border-black ring-2 ring-black scale-105"
                          : "border-gray-300 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Miniatura ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* COLUMNA DERECHA: INFORMACIÓN, POLÍTICA Y BOTONES */}
          <div className="space-y-5">
            <div>
              <h1 className="text-4xl font-serif text-gray-900 leading-tight">
                {producto.nombre}
              </h1>
              <p className="text-lg font-medium text-gray-800 mt-1">
                ${Number(producto.precio || 0).toLocaleString()}
              </p>
              <p className="text-xs uppercase tracking-wider text-gray-500 mt-1">
                {producto.categoria} · {producto.material}
                {producto.peso_gramos ? ` · ${producto.peso_gramos}g` : ""}
              </p>

              {/* NUEVA LÍNEA PARA MOSTRAR EL STOCK */}
              <p className="text-sm text-gray-700 mt-2">
                <div className="text-xs text-gray-500 mt-2">
                  <span className="uppercase tracking-widest block mb-1">
                    Stock
                  </span>
                  <span
                    className={
                      producto.stock > 0
                        ? "text-green-600 font-bold text-sm"
                        : "text-red-500 font-bold text-sm"
                    }
                  >
                    {producto.stock}{" "}
                    {producto.stock === 1
                      ? "unidad disponible"
                      : "unidades disponibles"}
                  </span>
                </div>
              </p>
            </div>

            {producto.descripcion_corta && (
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                {producto.descripcion_corta}
              </p>
            )}

            {producto.descripcion_larga && (
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                {producto.descripcion_larga}
              </p>
            )}

            {/* POLÍTICA DE COMPRA / GARANTÍA */}
            {producto.incluir_politica_compra && producto.politica_compra && (
              <div className="border-t border-gray-200 pt-4 space-y-1">
                <p className="text-xs uppercase tracking-widest text-gray-900 font-semibold">
                  Política de compra / Garantía
                </p>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {producto.politica_compra}
                </p>
              </div>
            )}

            {/* BOTONES: COMPRA DIRECTA Y AGREGAR AL CARRITO */}
            <div className="pt-6 flex flex-col sm:flex-row gap-3">
              {estaDisponible ? (
                <>
                  <a
                    href={`https://wa.me/${numeroLimpio}?text=${textoWhatsApp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-black hover:bg-gray-800 text-white font-medium text-sm transition duration-300 shadow-md"
                  >
                    Comprar por WhatsApp
                    <span className="w-6 h-6 rounded-full bg-[#25D366] text-black flex items-center justify-center text-xs font-bold">
                      W
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      agregarAlCarrito(
                        {
                          id: producto.id,
                          nombre: producto.nombre,
                          precio: Number(producto.precio || 0),
                          imagen: imagenes[0] || "",
                          descripcion_corta: producto.descripcion_corta || "",
                        },
                        1,
                      );
                      setIsCarritoOpen(true);
                    }}
                    className="flex-1 px-6 py-3.5 rounded-full border border-gray-300 bg-white hover:border-black hover:text-black text-gray-600 font-medium text-sm transition duration-300 cursor-pointer"
                  >
                    Agregar al carrito
                  </button>
                </>
              ) : (
                <span className="w-full text-center inline-block px-6 py-3.5 rounded-full bg-gray-100 text-gray-400 text-xs uppercase tracking-widest">
                  Agotado
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <FooterTienda />
      <CarritoModal
        isOpen={isCarritoOpen}
        onClose={() => setIsCarritoOpen(false)}
        whatsappNumero={whatsapp}
      />
    </main>
  );
}
