"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { Image as ImageIcon, FileUp } from "lucide-react";
import { auth } from "@/lib/firebase";
import { api, apiPublica } from "@/lib/api";

export default function AdminEdicionPage() {
  const router = useRouter();
  const [autenticado, setAutenticado] = useState(false);
  const [verificandoAuth, setVerificandoAuth] = useState(true);

  const [config, setConfig] = useState<any>(null);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState<"qs" | "hist" | null>(null);
  const [mensaje, setMensaje] = useState<{
    tipo: "ok" | "err";
    texto: string;
  } | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAutenticado(false);
        setVerificandoAuth(false);
        router.replace("/login");
        return;
      }
      const tokenResult = await user.getIdTokenResult();
      if (!tokenResult.claims.admin) {
        setAutenticado(false);
        setVerificandoAuth(false);
        router.replace("/login");
        return;
      }
      setAutenticado(true);
      setVerificandoAuth(false);
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (!autenticado) return;
    apiPublica
      .get("/api/config/")
      .then((res) => setConfig(res.data))
      .catch(console.error);
  }, [autenticado]);

  const subirPortada = async (file: File, destino: "qs" | "hist") => {
    try {
      setSubiendo(destino);
      setMensaje(null);
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post("/api/upload/imagen", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = res.data?.url || res.data?.secure_url;

      if (url) {
        if (destino === "qs") {
          setConfig((prev: any) => ({
            ...prev,
            quienes_somos: { ...(prev.quienes_somos || {}), foto_portada: url },
          }));
        } else {
          setConfig((prev: any) => ({
            ...prev,
            historia: { ...(prev.historia || {}), foto_portada: url },
          }));
        }
      }
    } catch {
      setMensaje({ tipo: "err", texto: "No se pudo subir la imagen." });
    } finally {
      setSubiendo(null);
    }
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje(null);
    try {
      const payload = {
        ...config,
        seccion_exclusividad_activa: Boolean(
          config?.seccion_exclusividad_activa ?? true
        ),
        seccion_exclusividad_badge:
          config?.seccion_exclusividad_badge ?? "✦ Edición limitada",
        seccion_exclusividad_titulo:
          config?.seccion_exclusividad_titulo ??
          "Recuerda que todos nuestros productos son de únicas referencias, unidades exclusivas por colección.",
        seccion_exclusividad_texto:
          config?.seccion_exclusividad_texto ??
          "Recuerda que todos nuestros diseños no están en nuestra página. Pregunta por más información aquí.",
        seccion_exclusividad_cta:
          config?.seccion_exclusividad_cta ?? "Escribir por WhatsApp",
      };

      const res = await api.put("/api/config/", payload);
      setConfig(res.data);
      setMensaje({ tipo: "ok", texto: "Cambios guardados correctamente." });
    } catch {
      setMensaje({
        tipo: "err",
        texto: "Error al guardar los cambios. Verifica tu sesión.",
      });
    } finally {
      setGuardando(false);
    }
  };

  if (verificandoAuth || !autenticado) {
    return (
      <div className="min-h-screen bg-[#18181b] text-white flex items-center justify-center">
        Verificando permisos...
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-screen bg-[#18181b] text-white flex items-center justify-center">
        Cargando editor de páginas...
      </div>
    );
  }

  const qs = {
    titulo: "",
    foto_portada: "",
    texto_introduccion: "",
    mision_vision_compromiso: "",
    datos_clave: ["", "", ""],
    ...(config.quienes_somos || {}),
  };

  const datosClave = [
    qs.datos_clave?.[0] || "",
    qs.datos_clave?.[1] || "",
    qs.datos_clave?.[2] || "",
  ];

  const hist = {
    titulo: "",
    foto_portada: "",
    texto_historia: "",
    texto_secundario: "",
    ...(config.historia || {}),
  };

  const actualizarDatoClave = (index: number, valor: string) => {
    const nuevos = [...datosClave];
    nuevos[index] = valor;
    setConfig({
      ...config,
      quienes_somos: { ...qs, datos_clave: nuevos },
    });
  };

  return (
    <main className="min-h-screen bg-[#18181b] text-white p-4 md:p-8">
      {/* BARRA SUPERIOR DE NAVEGACIÓN ADMIN */}
      <div className="max-w-6xl mx-auto mb-6 flex items-center justify-between">
        <Link
          href="/admin"
          className="text-xs uppercase tracking-widest text-gray-300 hover:text-[#e6c229] transition"
        >
          ← Volver a Joyas
        </Link>
        <div className="flex items-center gap-6">
          <Link
            href="/quienes-somos"
            target="_blank"
            className="text-xs uppercase tracking-widest text-gray-400 hover:text-white transition"
          >
            Ver Quiénes Somos ↗
          </Link>
          <Link
            href="/historia"
            target="_blank"
            className="text-xs uppercase tracking-widest text-gray-400 hover:text-white transition"
          >
            Ver Historia ↗
          </Link>
        </div>
      </div>

      {/* PANEL DE EDICIÓN */}
      <section className="w-full max-w-6xl mx-auto overflow-hidden rounded-sm shadow-2xl border border-zinc-800">
        {/* CABECERA OSCURA */}
        <div className="bg-[#23201d] px-8 py-6 border-b border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="font-serif italic text-3xl md:text-4xl text-white tracking-wide">
            Administrador - Edición
          </h1>

          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-300 whitespace-nowrap">
              Dirección Mapa:
            </label>
            <input
              type="text"
              value={config.direccion || ""}
              onChange={(e) =>
                setConfig({ ...config, direccion: e.target.value })
              }
              placeholder="Dirección exacta de la joyería"
              className="bg-white text-black text-xs font-medium px-3 py-1.5 w-64 md:w-72 outline-none"
            />
          </div>
        </div>

        {/* CUERPO DOS COLUMNAS + BLOQUE INFERIOR */}
        <form
          onSubmit={handleGuardar}
          className="bg-[#333333] px-6 md:px-12 py-8 text-white space-y-10"
        >
          {mensaje && (
            <div
              className={`px-4 py-2.5 text-xs font-medium rounded ${
                mensaje.tipo === "ok"
                  ? "bg-emerald-950/80 border border-emerald-500 text-emerald-200"
                  : "bg-red-950/80 border border-red-500 text-red-200"
              }`}
            >
              {mensaje.texto}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            {/* COLUMNA IZQUIERDA: QUIÉNES SOMOS */}
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white">
                Quienes Somos
              </h2>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Titulo
                </label>
                <input
                  type="text"
                  value={qs.titulo}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      quienes_somos: { ...qs, titulo: e.target.value },
                    })
                  }
                  placeholder="Titulo 1"
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Foto Portada
                </label>
                <label className="w-full bg-white text-black px-4 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition">
                  <div className="flex items-center gap-3">
                    <span className="font-serif font-bold text-sm">
                      {subiendo === "qs" ? "Subiendo..." : "Subir Imagen"}
                    </span>
                    {qs.foto_portada && (
                      <img
                        src={qs.foto_portada}
                        alt="Portada Quiénes Somos"
                        className="h-12 w-16 object-cover border border-gray-300"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-5 pr-2 text-black">
                    <ImageIcon size={44} strokeWidth={1.75} />
                    <FileUp size={24} strokeWidth={2} />
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) subirPortada(file, "qs");
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Texto Introduccion
                </label>
                <textarea
                  rows={2}
                  value={qs.texto_introduccion}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      quienes_somos: {
                        ...qs,
                        texto_introduccion: e.target.value,
                      },
                    })
                  }
                  placeholder="Texto de introducción..."
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2 outline-none resize-y"
                />
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Mision Vision Compromiso
                </label>
                <textarea
                  rows={2}
                  value={qs.mision_vision_compromiso}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      quienes_somos: {
                        ...qs,
                        mision_vision_compromiso: e.target.value,
                      },
                    })
                  }
                  placeholder="Misión, visión y compromiso..."
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2 outline-none resize-y"
                />
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Datos Clave
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[0, 1, 2].map((idx) => (
                    <input
                      key={idx}
                      type="text"
                      value={datosClave[idx]}
                      onChange={(e) => actualizarDatoClave(idx, e.target.value)}
                      placeholder={`dato ${idx + 1}`}
                      className="w-full bg-white text-black font-serif font-bold text-sm text-center px-2.5 py-2.5 outline-none"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* COLUMNA DERECHA: HISTORIA */}
            <div className="space-y-4">
              <h2 className="font-serif text-lg font-bold text-white">
                Historia
              </h2>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Titulo
                </label>
                <input
                  type="text"
                  value={hist.titulo}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      historia: { ...hist, titulo: e.target.value },
                    })
                  }
                  placeholder="Titulo 1"
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Foto Portada
                </label>
                <label className="w-full bg-white text-black px-4 py-4 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition">
                  <div className="flex items-center gap-3">
                    <span className="font-serif font-bold text-sm">
                      {subiendo === "hist" ? "Subiendo..." : "Subir Imagen"}
                    </span>
                    {hist.foto_portada && (
                      <img
                        src={hist.foto_portada}
                        alt="Portada Historia"
                        className="h-12 w-16 object-cover border border-gray-300"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-5 pr-2 text-black">
                    <ImageIcon size={44} strokeWidth={1.75} />
                    <FileUp size={24} strokeWidth={2} />
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) subirPortada(file, "hist");
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Texto Historia
                </label>
                <textarea
                  rows={3}
                  value={hist.texto_historia}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      historia: { ...hist, texto_historia: e.target.value },
                    })
                  }
                  placeholder="Texto principal de la historia..."
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2 outline-none resize-y"
                />
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Texto secundario
                </label>
                <textarea
                  rows={3}
                  value={hist.texto_secundario}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      historia: { ...hist, texto_secundario: e.target.value },
                    })
                  }
                  placeholder="Texto secundario o legado..."
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2 outline-none resize-y"
                />
              </div>
            </div>
          </div>

          {/* BLOQUE EDITABLE: EXCLUSIVIDAD Y ASESORÍA (DEBAJO DEL MAPA EN HOME) */}
          <div className="border-t border-zinc-600/70 pt-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg font-bold text-[#e6c229]">
                Bloque Exclusividad y Asesoría (Debajo del Mapa)
              </h2>

              <label className="flex items-center gap-2 text-xs font-medium text-gray-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(config.seccion_exclusividad_activa ?? true)}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      seccion_exclusividad_activa: e.target.checked,
                    })
                  }
                  className="accent-[#e6c229] w-4 h-4"
                />
                Mostrar bloque en inicio
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Etiqueta superior
                </label>
                <input
                  type="text"
                  value={
                    config.seccion_exclusividad_badge ?? "✦ Edición limitada"
                  }
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      seccion_exclusividad_badge: e.target.value,
                    })
                  }
                  placeholder="✦ Edición limitada"
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2.5 outline-none"
                />
              </div>

              <div>
                <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                  Texto del botón
                </label>
                <input
                  type="text"
                  value={
                    config.seccion_exclusividad_cta ?? "Escribir por WhatsApp"
                  }
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      seccion_exclusividad_cta: e.target.value,
                    })
                  }
                  placeholder="Escribir por WhatsApp"
                  className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2.5 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                Título principal (referencias únicas)
              </label>
              <input
                type="text"
                value={
                  config.seccion_exclusividad_titulo ??
                  "Recuerda que todos nuestros productos son de únicas referencias, unidades exclusivas por colección."
                }
                onChange={(e) =>
                  setConfig({
                    ...config,
                    seccion_exclusividad_titulo: e.target.value,
                  })
                }
                className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2.5 outline-none"
              />
            </div>

            <div>
              <label className="block font-serif text-xs font-semibold text-gray-100 mb-1.5">
                Mensaje secundario (diseños fuera de la página)
              </label>
              <textarea
                rows={2}
                value={
                  config.seccion_exclusividad_texto ??
                  "Recuerda que todos nuestros diseños no están en nuestra página. Pregunta por más información aquí."
                }
                onChange={(e) =>
                  setConfig({
                    ...config,
                    seccion_exclusividad_texto: e.target.value,
                  })
                }
                className="w-full bg-white text-black font-serif font-bold text-sm px-3.5 py-2 outline-none resize-y"
              />
            </div>
          </div>

          {/* BOTÓN DORADO CENTRADO */}
          <div className="pt-2 flex justify-center">
            <button
              type="submit"
              disabled={guardando}
              className="px-10 py-3 rounded-full bg-[#e6c229] hover:bg-[#d8b41e] text-black font-serif font-bold text-base shadow-md transition disabled:opacity-50 cursor-pointer"
            >
              {guardando ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}