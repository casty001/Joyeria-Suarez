"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { api, apiPublica } from "@/lib/api";
import Link from "next/link";

type EstadoJoyeria = "disponible" | "reservado" | "vendido";

interface ProductoItem {
  id: string;
  nombre: string;
  descripcion_corta: string;
  descripcion_larga?: string | null;
  precio: number;
  material: string;
  peso_gramos?: number | null;
  categoria: string;
  stock: number;
  estado: EstadoJoyeria;
  imagenes: string[];
  destacado: boolean;
  incluir_politica_compra?: boolean;
  politica_compra?: string | null;
}

interface ProductoForm {
  id?: string;
  nombre: string;
  descripcion_corta: string;
  descripcion_larga: string;
  precio: string;
  material: string;
  peso_gramos: string;
  categoria: string;
  stock: string;
  estado: EstadoJoyeria;
  imagenes: string[];
  destacado: boolean;
  incluir_politica_compra: boolean;
  politica_compra: string;
}

const FORM_INICIAL: ProductoForm = {
  nombre: "",
  descripcion_corta: "",
  descripcion_larga: "",
  precio: "",
  material: "Oro 18k",
  peso_gramos: "",
  categoria: "Cadenas",
  stock: "1",
  estado: "disponible",
  imagenes: [],
  destacado: false,
  incluir_politica_compra: false,
  politica_compra: "",
};

export default function AdminPage() {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);
  const [verificandoAuth, setVerificandoAuth] = useState(true);

  const [productos, setProductos] = useState<ProductoItem[]>([]);
  const [form, setForm] = useState<ProductoForm>(FORM_INICIAL);
  const [subiendoFotos, setSubiendoFotos] = useState(false);
  const [guardandoProd, setGuardandoProd] = useState(false);
  const [mensajeProd, setMensajeProd] = useState<{
    tipo: "ok" | "error";
    texto: string;
  } | null>(null);

  const [bannerTitulo, setBannerTitulo] = useState("");
  const [logoTituloUrl, setLogoTituloUrl] = useState("");
const [subiendoLogo, setSubiendoLogo] = useState(false);
  const [bannerSubtitulo, setBannerSubtitulo] = useState("");
  const [bannerImagenUrl, setBannerImagenUrl] = useState("");
  const [seccionImagenUrl, setSeccionImagenUrl] = useState("");
const [subiendoSeccionImg, setSubiendoSeccionImg] = useState(false);
  const [whatsappNumero, setWhatsappNumero] = useState("");
  const [mensajeConfig, setMensajeConfig] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAutorizado(false);
        setVerificandoAuth(false);
        router.replace("/login");
        return;
      }
      const tokenResult = await user.getIdTokenResult();
      if (!tokenResult.claims.admin) {
        await signOut(auth);
        setAutorizado(false);
        setVerificandoAuth(false);
        router.replace("/login");
        return;
      }
      setAutorizado(true);
      setVerificandoAuth(false);
    });
    return () => unsub();
  }, [router]);

  const cargarDatos = async () => {
    try {
      const [resProd, resCfg] = await Promise.all([
        apiPublica.get("/api/productos"),
        apiPublica.get("/api/config"),
      ]);
      const lista = Array.isArray(resProd.data)
        ? resProd.data
        : resProd.data?.items || [];
      const cfg = resCfg.data || {};
      setProductos(lista);
      setBannerTitulo(cfg.banner_titulo || "");
      setLogoTituloUrl(cfg.logo_titulo_url || "");
      setBannerSubtitulo(cfg.banner_subtitulo || "");
      setSeccionImagenUrl(cfg.seccion_imagen_url || "");
      setBannerImagenUrl(cfg.banner_imagen_url || "");
      setWhatsappNumero(cfg.whatsapp_numero || "");
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (autorizado) {
      cargarDatos();
    }
  }, [autorizado]);
const handleSubirSeccionImagen = async (
  e: React.ChangeEvent<HTMLInputElement>
) => {
  const file = e.target.files?.[0];
  if (!file) return;
  setSubiendoSeccionImg(true);
  try {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/api/upload/imagen", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const url = res.data?.url || res.data?.secure_url;
    if (url) setSeccionImagenUrl(url);
  } catch (err: any) {
    alert(err.response?.data?.detail || "Error al subir la imagen.");
  } finally {
    setSubiendoSeccionImg(false);
    e.target.value = "";
  }
};
  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubirImagenes = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const archivos = e.target.files;
    if (!archivos || archivos.length === 0) return;

    setSubiendoFotos(true);
    setMensajeProd(null);

    try {
      const urls: string[] = [];
      for (const archivo of Array.from(archivos)) {
        const formData = new FormData();
        formData.append("file", archivo);

        const res = await api.post("/api/upload/imagen", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data?.url) urls.push(res.data.url);
      }

      setForm((prev) => ({ ...prev, imagenes: [...prev.imagenes, ...urls] }));
      setMensajeProd({
        tipo: "ok",
        texto: "Imágenes subidas correctamente.",
      });
    } catch (err: any) {
      setMensajeProd({
        tipo: "error",
        texto: err.response?.data?.detail || err.message || "Error subiendo imágenes.",
      });
    } finally {
      setSubiendoFotos(false);
      e.target.value = "";
    }
  };

  const quitarImagen = (index: number) => {
    setForm((prev) => ({
      ...prev,
      imagenes: prev.imagenes.filter((_, i) => i !== index),
    }));
  };

  const handleGuardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoProd(true);
    setMensajeProd(null);

    try {
      const payload = {
        nombre: form.nombre.trim(),
        descripcion_corta: form.descripcion_corta.trim(),
        descripcion_larga: form.descripcion_larga.trim() || null,
        precio: Number(form.precio),
        material: form.material.trim(),
        peso_gramos: form.peso_gramos ? Number(form.peso_gramos) : null,
        categoria: form.categoria.trim(),
        stock: Number(form.stock),
        estado: form.estado,
        imagenes: form.imagenes,
        destacado: form.destacado,
        incluir_politica_compra: form.incluir_politica_compra,
        politica_compra: form.incluir_politica_compra
          ? form.politica_compra.trim() || null
          : null,
      };

      if (form.id) {
        await api.patch(`/api/productos/${form.id}`, payload);
        setMensajeProd({ tipo: "ok", texto: "Joya actualizada con éxito." });
      } else {
        await api.post("/api/productos", payload);
        setMensajeProd({ tipo: "ok", texto: "Joya publicada con éxito." });
        setForm(FORM_INICIAL);
      }

      await cargarDatos();
    } catch (err: any) {
      setMensajeProd({
        tipo: "error",
        texto: err.response?.data?.detail || err.message || "No se pudo guardar la joya.",
      });
    } finally {
      setGuardandoProd(false);
    }
  };

  const handleEditar = async (p: ProductoItem) => {
    try {
      const { data: detalle } = await apiPublica.get(`/api/productos/${p.id}`);
      setForm({
        id: detalle.id,
        nombre: detalle.nombre,
        descripcion_corta: detalle.descripcion_corta || "",
        descripcion_larga: detalle.descripcion_larga || "",
        precio: String(detalle.precio),
        material: detalle.material || "",
        peso_gramos:
          detalle.peso_gramos != null ? String(detalle.peso_gramos) : "",
        categoria: detalle.categoria || "Cadenas",
        stock: String(detalle.stock ?? 1),
        estado: detalle.estado || "disponible",
        imagenes: detalle.imagenes || [],
        destacado: Boolean(detalle.destacado),
        incluir_politica_compra: Boolean(detalle.incluir_politica_compra),
        politica_compra: detalle.politica_compra || "",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      alert("No se pudo cargar el detalle de la joya.");
    }
  };

  const handleCambioEstado = async (id: string, estado: EstadoJoyeria) => {
    try {
      await api.patch(`/api/productos/${id}`, { estado });
      setProductos((prev) =>
        prev.map((item) => (item.id === id ? { ...item, estado } : item))
      );
    } catch (err: any) {
      alert(err.response?.data?.detail || err.message || "Error al cambiar estado");
    }
  };

  const handleEliminar = async (id: string) => {
    if (!confirm("¿Eliminar esta joya del catálogo?")) return;
    try {
      await api.delete(`/api/productos/${id}`);
      setProductos((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.detail || err.message || "Error al eliminar");
    }
  };
const handleSubirLogoTitulo = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendoLogo(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await api.post("/api/upload/imagen", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const url = res.data?.url || res.data?.secure_url;
      if (url) {
        setLogoTituloUrl(url);
      }
    } catch (err: any) {
      alert(
        err.response?.data?.detail ||
          err.message ||
          "Error al subir la imagen del título."
      );
    } finally {
      setSubiendoLogo(false);
      e.target.value = "";
    }
  };
const handleGuardarConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeConfig(null);
    try {
      await api.put("/api/config", {
        banner_titulo: bannerTitulo,
        logo_titulo_url: logoTituloUrl || null,
        banner_subtitulo: bannerSubtitulo,
        banner_imagen_url: bannerImagenUrl,
        seccion_imagen_url: seccionImagenUrl || null,
        whatsapp_numero: whatsappNumero,
      });
      setMensajeConfig("Configuración guardada correctamente.");
    } catch (err: any) {
      setMensajeConfig(
        err.response?.data?.detail || err.message || "Error al guardar configuración."
      );
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  if (verificandoAuth) {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-300 flex items-center justify-center">
        Verificando sesión...
      </main>
    );
  }

  if (!autorizado) return null;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 max-w-6xl mx-auto space-y-10">
<header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-serif text-amber-400">
            Panel Administrador — Joyería Suárez
          </h1>
          <p className="text-xs text-zinc-400">
            Catálogo, estados de piezas y banner
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(FORM_INICIAL)}
              className="px-4 py-2 rounded-lg border border-zinc-700 text-xs hover:bg-zinc-900 cursor-pointer"
            >
              Nuevo producto
            </button>
          )}
          <Link
            href="/admin/edicion"
            className="px-4 py-2 rounded-lg bg-[#e6c229] text-black text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition"
          >
            Editar Quiénes Somos e Historia
          </Link>
          <Link
            href="/admin/productos"
            className="px-4 py-2 rounded-lg border border-amber-500/50 text-amber-300 text-xs font-semibold uppercase tracking-wider hover:bg-amber-500/10 transition"
          >
            Ver Catálogo (10 / 20 / 50)
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg bg-zinc-800 text-xs hover:bg-zinc-700 cursor-pointer"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      <section className="bg-zinc-900/60 border border-amber-500/30 rounded-xl p-6 space-y-5">
        <h2 className="text-xl font-semibold text-amber-400">
          {form.id ? "Editar Joya" : "Agregar Joya"}
        </h2>

        {mensajeProd && (
          <div
            className={`p-3 rounded-lg text-sm border ${
              mensajeProd.tipo === "ok"
                ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300"
                : "bg-red-950/50 border-red-500/40 text-red-300"
            }`}
          >
            {mensajeProd.texto}
          </div>
        )}

        <form onSubmit={handleGuardarProducto} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Nombre *</label>
              <input
                type="text"
                name="nombre"
                required
                value={form.nombre}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Categoría *
              </label>
              <select
                name="categoria"
                value={form.categoria}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="Cadenas">Cadenas</option>
                <option value="Dijes">Dijes</option>
                <option value="Anillos">Anillos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Precio *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="precio"
                required
                value={form.precio}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Material *
              </label>
              <input
                type="text"
                name="material"
                required
                value={form.material}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Peso (gramos)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="peso_gramos"
                value={form.peso_gramos}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Stock</label>
              <input
                type="number"
                min="0"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Estado</label>
              <select
                name="estado"
                value={form.estado}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              >
                <option value="disponible">Disponible</option>
                <option value="reservado">Reservado</option>
                <option value="vendido">Vendido</option>
              </select>
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                id="destacado"
                type="checkbox"
                name="destacado"
                checked={form.destacado}
                onChange={handleChange}
                className="accent-amber-400 h-4 w-4"
              />
              <label htmlFor="destacado" className="text-sm">
                Destacado
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Descripción corta *
            </label>
            <input
              type="text"
              name="descripcion_corta"
              maxLength={300}
              required
              value={form.descripcion_corta}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Descripción larga
            </label>
            <textarea
              name="descripcion_larga"
              rows={3}
              value={form.descripcion_larga}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
            />
            <div className="space-y-3 border border-zinc-800 bg-zinc-950/60 rounded-lg p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <input
                  id="incluir_politica_compra"
                  type="checkbox"
                  name="incluir_politica_compra"
                  checked={form.incluir_politica_compra}
                  onChange={handleChange}
                  className="accent-amber-400 h-4 w-4 cursor-pointer"
                />
                <label
                  htmlFor="incluir_politica_compra"
                  className="text-sm font-medium text-zinc-200 cursor-pointer"
                >
                  Incluir política de compra / garantía en esta pieza
                </label>
              </div>

              {form.incluir_politica_compra && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      politica_compra:
                        prev.politica_compra ||
                        "Garantía de autenticidad en el material especificado. Cambios sujetos a disponibilidad y condiciones acordadas al momento de la compra.",
                    }))
                  }
                  className="text-xs text-amber-400 hover:underline cursor-pointer"
                >
                  Usar texto sugerido
                </button>
              )}
            </div>

            {form.incluir_politica_compra && (
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Política de compra / Garantía
                </label>
                <textarea
                  name="politica_compra"
                  rows={3}
                  value={form.politica_compra}
                  onChange={handleChange}
                  placeholder="Ej: Garantía por defectos de fabricación, condiciones de cambio, cuidados recomendados..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            )}
          </div>
          </div>

          <div className="space-y-3">
            <label className="block text-xs text-zinc-400">
              Imágenes (Cloudinary)
            </label>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={subiendoFotos}
              onChange={handleSubirImagenes}
              className="block w-full text-sm text-zinc-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-amber-500 file:text-zinc-950 hover:file:bg-amber-400 cursor-pointer"
            />
            {subiendoFotos && (
              <p className="text-xs text-amber-400">Subiendo imágenes...</p>
            )}
            {form.imagenes.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {form.imagenes.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="relative rounded-lg overflow-hidden border border-zinc-700 bg-zinc-950 aspect-square"
                  >
                    <img
                      src={url}
                      alt={`Foto ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => quitarImagen(idx)}
                      className="absolute top-1.5 right-1.5 bg-black/80 text-white text-xs px-2 py-0.5 rounded hover:bg-red-600 cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={guardandoProd || subiendoFotos}
            className="px-6 py-2.5 rounded-lg bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
          >
            {guardandoProd
              ? "Guardando..."
              : form.id
              ? "Guardar Cambios"
              : "Publicar Joya"}
          </button>
        </form>
      </section>

      <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-amber-400">
          Joyas ({productos.length})
        </h2>
        {productos.length === 0 ? (
          <p className="text-sm text-zinc-400">Sin productos aún.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 text-xs">
                  <th className="py-2 pr-4">Nombre</th>
                  <th className="py-2 pr-4">Categoría</th>
                  <th className="py-2 pr-4">Precio</th>
                  <th className="py-2 pr-4">Estado</th>
                  <th className="py-2 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {productos.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-medium">{p.nombre}</td>
                    <td className="py-3 pr-4 text-zinc-300">{p.categoria}</td>
                    <td className="py-3 pr-4 text-amber-300">
                      ${Number(p.precio).toLocaleString()}
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={p.estado}
                        onChange={(e) =>
                          handleCambioEstado(
                            p.id,
                            e.target.value as EstadoJoyeria
                          )
                        }
                        className="bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs"
                      >
                        <option value="disponible">Disponible</option>
                        <option value="reservado">Reservado</option>
                        <option value="vendido">Vendido</option>
                      </select>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleEditar(p)}
                        className="px-3 py-1 rounded bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-xs cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEliminar(p.id)}
                        className="px-3 py-1 rounded bg-red-950/70 text-red-300 hover:bg-red-800 text-xs cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
<section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-amber-400">
          Banner y WhatsApp
        </h2>
        {mensajeConfig && (
          <p className="text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-lg">
            {mensajeConfig}
          </p>
        )}
        <form onSubmit={handleGuardarConfig} className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Título</label>
              <input
                type="text"
                value={bannerTitulo}
                onChange={(e) => setBannerTitulo(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                WhatsApp
              </label>
              <input
                type="text"
                value={whatsappNumero}
                onChange={(e) => setWhatsappNumero(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Imagen PNG del Título Principal (opcional)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/png,image/*"
                disabled={subiendoLogo}
                onChange={handleSubirLogoTitulo}
                className="text-xs text-zinc-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-500 file:text-zinc-950 file:font-semibold hover:file:bg-amber-400 cursor-pointer"
              />
              {subiendoLogo && (
                <span className="text-xs text-amber-400">Subiendo PNG...</span>
              )}
              {logoTituloUrl && (
                <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5">
                  <img
                    src={logoTituloUrl}
                    alt="Título PNG"
                    className="h-9 w-auto object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setLogoTituloUrl("")}
                    className="text-xs text-red-400 hover:underline cursor-pointer"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Subtítulo</label>
            <input
              type="text"
              value={bannerSubtitulo}
              onChange={(e) => setBannerSubtitulo(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              URL Imagen Banner
            </label>
            <input
              type="text"
              value={bannerImagenUrl}
              onChange={(e) => setBannerImagenUrl(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Imagen de Sección (opcional)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/*"
                disabled={subiendoSeccionImg}
                onChange={handleSubirSeccionImagen}
                className="text-xs text-zinc-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-amber-500 file:text-zinc-950 file:font-semibold hover:file:bg-amber-400 cursor-pointer"
              />
              {subiendoSeccionImg && (
                <span className="text-xs text-amber-400">
                  Subiendo imagen...
                </span>
              )}
              {seccionImagenUrl && (
                <div className="flex items-center gap-3 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5">
                  <img
                    src={seccionImagenUrl}
                    alt="Vista previa sección"
                    className="h-12 w-auto object-cover rounded"
                  />
                  <button
                    type="button"
                    onClick={() => setSeccionImagenUrl("")}
                    className="text-xs text-red-400 hover:underline cursor-pointer"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 cursor-pointer"
          >
            Guardar Configuración
          </button>
        </form>
      </section>
    </main>
  );
}