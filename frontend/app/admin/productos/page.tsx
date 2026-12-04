"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { Search, ChevronLeft, ChevronRight, X } from "lucide-react";
import { auth } from "@/lib/firebase";
import { api, apiPublica } from "@/lib/api";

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
    subcategoria: string; // <-- AGREGA ESTO

  stock: number;
  estado: EstadoJoyeria;
  imagenes: string[];
  destacado: boolean;
  incluir_politica_compra?: boolean;
  politica_compra?: string | null;
}

export default function AdminCatalogoProductosPage() {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);
  const [verificandoAuth, setVerificandoAuth] = useState(true);

  const [productos, setProductos] = useState<ProductoItem[]>([]);
  const [cargando, setCargando] = useState(true);

  // Filtros y paginación
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("TODAS");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [porPagina, setPorPagina] = useState<10 | 20 | 50>(10);
  const [paginaActual, setPaginaActual] = useState(1);

  // Modal de edición
  const [editando, setEditando] = useState<ProductoItem | null>(null);
  const [subiendoFotos, setSubiendoFotos] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }
      const tokenResult = await user.getIdTokenResult();
      if (!tokenResult.claims.admin) {
        await signOut(auth);
        router.replace("/login");
        return;
      }
      setAutorizado(true);
      setVerificandoAuth(false);
    });
    return () => unsub();
  }, [router]);

  const cargarProductos = async () => {
    setCargando(true);
    try {
      const res = await apiPublica.get("/api/productos");
      const lista = Array.isArray(res.data) ? res.data : res.data?.items || [];
      setProductos(lista);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (autorizado) {
      cargarProductos();
    }
  }, [autorizado]);

  // Filtrado en memoria
  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      const coincideTexto =
        !q ||
        p.nombre?.toLowerCase().includes(q) ||
        p.material?.toLowerCase().includes(q) ||
        p.categoria?.toLowerCase().includes(q);
      const coincideCat =
        filtroCategoria === "TODAS" || p.categoria === filtroCategoria;
      const coincideEstado =
        filtroEstado === "TODOS" || p.estado === filtroEstado;
      return coincideTexto && coincideCat && coincideEstado;
    });
  }, [productos, busqueda, filtroCategoria, filtroEstado]);

  // Resetear a página 1 cuando cambian filtros o tamaño de página
  useEffect(() => {
    setPaginaActual(1);
  }, [busqueda, filtroCategoria, filtroEstado, porPagina]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(productosFiltrados.length / porPagina),
  );
  const inicio = (paginaActual - 1) * porPagina;
  const productosPaginados = productosFiltrados.slice(
    inicio,
    inicio + porPagina,
  );

  const handleCambioEstado = async (id: string, estado: EstadoJoyeria) => {
    try {
      await api.patch(`/api/productos/${id}`, { estado });
      setProductos((prev) =>
        prev.map((item) => (item.id === id ? { ...item, estado } : item)),
      );
    } catch (err: any) {
      alert(err.response?.data?.detail || "Error al cambiar estado");
    }
  };

  const handleEliminar = async (id: string) => {
    if (!confirm("¿Eliminar esta joya del catálogo?")) return;
    try {
      await api.delete(`/api/productos/${id}`);
      setProductos((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.detail || "Error al eliminar");
    }
  };

  const abrirModalEdicion = async (prod: ProductoItem) => {
    try {
      const { data } = await apiPublica.get(`/api/productos/${prod.id}`);
      setEditando({
        ...data,
        imagenes: (data.imagenes || []).slice(0, 4),
        incluir_politica_compra: Boolean(data.incluir_politica_compra),
        politica_compra: data.politica_compra || "",
      });
    } catch {
      alert("No se pudo cargar el detalle de la pieza.");
    }
  };

  const subirFotosModal = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const archivos = e.target.files;
    if (!archivos || archivos.length === 0 || !editando) return;

    const cupoDisponible = 4 - editando.imagenes.length;
    if (cupoDisponible <= 0) {
      alert("Solo se permiten hasta 4 imágenes por producto.");
      e.target.value = "";
      return;
    }

    const seleccionados = Array.from(archivos).slice(0, cupoDisponible);
    setSubiendoFotos(true);
    try {
      const nuevas: string[] = [];
      for (const file of seleccionados) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await api.post("/api/upload/imagen", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data?.url) nuevas.push(res.data.url);
      }
      setEditando((prev) =>
        prev
          ? { ...prev, imagenes: [...prev.imagenes, ...nuevas].slice(0, 4) }
          : null,
      );
    } catch {
      alert("Error al subir imagen.");
    } finally {
      setSubiendoFotos(false);
      e.target.value = "";
    }
  };

  const guardarEdicionModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editando) return;
    setGuardando(true);
    try {
      const payload = {
        nombre: editando.nombre.trim(),
        descripcion_corta: editando.descripcion_corta.trim(),
        descripcion_larga: editando.descripcion_larga?.trim() || null,
        precio: Number(editando.precio),
        material: editando.material.trim(),
        peso_gramos:
          editando.peso_gramos !== null && editando.peso_gramos !== undefined
            ? Number(editando.peso_gramos)
            : null,
        categoria: editando.categoria,
          subcategoria: editando.subcategoria || null, // <-- AGREGA ESTO

        stock: Number(editando.stock),
        estado: editando.estado,
        imagenes: editando.imagenes.slice(0, 4),
        destacado: Boolean(editando.destacado),
        incluir_politica_compra: Boolean(editando.incluir_politica_compra),
        politica_compra: editando.incluir_politica_compra
          ? editando.politica_compra?.trim() || null
          : null,
      };
      await api.patch(`/api/productos/${editando.id}`, payload);
      await cargarProductos();
      setEditando(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Error al guardar cambios.");
    } finally {
      setGuardando(false);
    }
  };

  if (verificandoAuth) {
    return (
      <div className="min-h-screen w-full bg-zinc-950 text-zinc-300 flex items-center justify-center">
        Verificando sesión...
      </div>
    );
  }

  if (!autorizado) return null;

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-zinc-100">
      <main className="max-w-6xl mx-auto p-6 space-y-6">
        {/* CABECERA */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-2xl font-serif text-amber-400">
              Catálogo de Productos — Admin
            </h1>
            <p className="text-xs text-zinc-400">
              Mostrando {productosFiltrados.length} de {productos.length} piezas
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin"
              className="px-4 py-2 rounded-lg bg-amber-500 text-zinc-950 text-xs font-semibold hover:bg-amber-400 transition"
            >
              + Nueva Joya / Panel Principal
            </Link>
            <Link
              href="/admin/edicion"
              className="px-4 py-2 rounded-lg border border-zinc-700 text-xs hover:bg-zinc-900 transition"
            >
              Editar Páginas
            </Link>
          </div>
        </header>

        {/* BARRA DE FILTROS Y SELECTOR 10 / 20 / 50 */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
            />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, material o categoría..."
              className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
              className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
            >
              <option value="TODAS">Todas las categorías</option>
              <option value="Cadenas">Cadenas</option>
              <option value="Pulseras">Pulseras</option>
              <option value="Dijes">Dijes</option>
              <option value="Aderezos">Aderezos</option>
            </select>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
            >
              <option value="TODOS">Todos los estados</option>
              <option value="disponible">Disponible</option>
              <option value="reservado">Reservado</option>
              <option value="vendido">Vendido</option>
            </select>

            {/* SELECTOR DE PAGINACIÓN: 10, 20, 50 */}
            <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs">
              <span className="text-zinc-400">Ver:</span>
              {([10, 20, 50] as const).map((cantidad) => (
                <button
                  key={cantidad}
                  type="button"
                  onClick={() => setPorPagina(cantidad)}
                  className={`px-2 py-0.5 rounded font-semibold cursor-pointer transition ${
                    porPagina === cantidad
                      ? "bg-amber-500 text-zinc-950"
                      : "text-zinc-300 hover:bg-zinc-800"
                  }`}
                >
                  {cantidad}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* TABLA PAGINADA DE PRODUCTOS */}
        <section className="bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden">
          {cargando ? (
            <p className="p-8 text-center text-sm text-zinc-400">
              Cargando catálogo...
            </p>
          ) : productosPaginados.length === 0 ? (
            <p className="p-8 text-center text-sm text-zinc-400">
              No se encontraron joyas con esos filtros.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-zinc-900 border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
                    <th className="py-3 px-4">Joya</th>
                    <th className="py-3 px-4">Categoría</th>
                    <th className="py-3 px-4">Material</th>
                    <th className="py-3 px-4">Precio</th>
                    <th className="py-3 px-4">Stock</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {productosPaginados.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-zinc-900/80 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded bg-zinc-950 border border-zinc-800 overflow-hidden flex-shrink-0 flex items-center justify-center">
                            {p.imagenes?.[0] ? (
                              <img
                                src={p.imagenes[0]}
                                alt={p.nombre}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-[10px] text-zinc-500">
                                Sin foto
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-zinc-100">
                              {p.nombre}
                            </p>
                            {p.destacado && (
                              <span className="text-[10px] uppercase tracking-wider text-amber-400">
                                ★ Destacado
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-zinc-300">{p.categoria}</td>
                      <td className="py-3 px-4 text-zinc-400 text-xs">
                        {p.material}
                      </td>
                      <td className="py-3 px-4 text-amber-300 font-medium">
                        ${Number(p.precio).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-zinc-300">{p.stock}</td>
                      <td className="py-3 px-4">
                        <select
                          value={p.estado}
                          onChange={(e) =>
                            handleCambioEstado(
                              p.id,
                              e.target.value as EstadoJoyeria,
                            )
                          }
                          className="bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs"
                        >
                          <option value="disponible">Disponible</option>
                          <option value="reservado">Reservado</option>
                          <option value="vendido">Vendido</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => abrirModalEdicion(p)}
                          className="px-3 py-1.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500 hover:text-zinc-950 text-xs font-medium cursor-pointer transition"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminar(p.id)}
                          className="px-3 py-1.5 rounded bg-red-950/60 text-red-300 hover:bg-red-800 text-xs cursor-pointer transition"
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

          {/* CONTROLES DE PAGINACIÓN INFERIOR */}
          {productosFiltrados.length > 0 && (
            <div className="border-t border-zinc-800 px-4 py-3 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-400">
              <span>
                Mostrando{" "}
                <strong className="text-zinc-200">{inicio + 1}</strong> –{" "}
                <strong className="text-zinc-200">
                  {Math.min(inicio + porPagina, productosFiltrados.length)}
                </strong>{" "}
                de{" "}
                <strong className="text-zinc-200">
                  {productosFiltrados.length}
                </strong>
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={paginaActual === 1}
                  onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                  className="flex items-center gap-1 px-3 py-1.5 rounded bg-zinc-950 border border-zinc-700 disabled:opacity-40 hover:border-amber-500 cursor-pointer"
                >
                  <ChevronLeft size={14} /> Anterior
                </button>

                <span className="px-2 text-zinc-200 font-medium">
                  Página {paginaActual} de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={paginaActual === totalPaginas}
                  onClick={() =>
                    setPaginaActual((p) => Math.min(totalPaginas, p + 1))
                  }
                  className="flex items-center gap-1 px-3 py-1.5 rounded bg-zinc-950 border border-zinc-700 disabled:opacity-40 hover:border-amber-500 cursor-pointer"
                >
                  Siguiente <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* MODAL DE EDICIÓN COMPLETA */}
        {editando && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-zinc-900 border border-amber-500/40 rounded-xl w-full max-w-2xl p-6 space-y-4 my-8">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h2 className="text-lg font-serif text-amber-400">
                  Editar: {editando.nombre}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditando(null)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={guardarEdicionModal} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Nombre
                    </label>
                    <input
                      type="text"
                      required
                      value={editando.nombre}
                      onChange={(e) =>
                        setEditando({ ...editando, nombre: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Categoría
                    </label>
                    <select
                      value={editando.categoria}
                      onChange={(e) =>
                        setEditando({ ...editando, categoria: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="Cadenas">Cadenas</option>
                      <option value="Pulseras">Pulseras</option>
                      <option value="Dijes">Dijes</option>
                      <option value="Aderezos">Aderezos</option>
                    </select>
                  </div>

                  {/* AGREGA ESTO DEBAJO DE CATEGORÍA */}
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Subcategoría
                    </label>
                    <input
                      type="text"
                      value={editando.subcategoria || ""}
                      onChange={(e) =>
                        setEditando({ ...editando, subcategoria: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Precio
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={editando.precio}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          precio: Number(e.target.value),
                        })
                      }
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Material
                    </label>
                    <input
                      type="text"
                      required
                      value={editando.material}
                      onChange={(e) =>
                        setEditando({ ...editando, material: e.target.value })
                      }
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editando.stock}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          stock: Number(e.target.value),
                        })
                      }
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1">
                      Estado
                    </label>
                    <select
                      value={editando.estado}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          estado: e.target.value as EstadoJoyeria,
                        })
                      }
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                    >
                      <option value="disponible">Disponible</option>
                      <option value="reservado">Reservado</option>
                      <option value="vendido">Vendido</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Descripción corta
                  </label>
                  <input
                    type="text"
                    required
                    value={editando.descripcion_corta}
                    onChange={(e) =>
                      setEditando({
                        ...editando,
                        descripcion_corta: e.target.value,
                      })
                    }
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-zinc-400 mb-1">
                    Descripción larga
                  </label>
                  <textarea
                    rows={2}
                    value={editando.descripcion_larga || ""}
                    onChange={(e) =>
                      setEditando({
                        ...editando,
                        descripcion_larga: e.target.value,
                      })
                    }
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                {/* Política de compra opcional */}
                <div className="space-y-2 border border-zinc-800 bg-zinc-950/60 rounded-lg p-3">
                  <label className="flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(editando.incluir_politica_compra)}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          incluir_politica_compra: e.target.checked,
                        })
                      }
                      className="accent-amber-400"
                    />
                    Incluir política de compra / garantía
                  </label>

                  {editando.incluir_politica_compra && (
                    <textarea
                      rows={2}
                      value={editando.politica_compra || ""}
                      onChange={(e) =>
                        setEditando({
                          ...editando,
                          politica_compra: e.target.value,
                        })
                      }
                      placeholder="Condiciones de garantía o compra..."
                      className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs"
                    />
                  )}
                </div>

                {/* Fotos */}
                <div className="space-y-2">
                  <label className="block text-xs text-zinc-400">
                    Fotos ({editando.imagenes.length} / 4 máximo)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={subiendoFotos || editando.imagenes.length >= 4}
                    onChange={subirFotosModal}
                    className="text-xs text-zinc-300 disabled:opacity-40"
                  />
                  {editando.imagenes.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {editando.imagenes.map((url, idx) => (
                        <div key={idx} className="relative w-16 h-16">
                          <img
                            src={url}
                            alt=""
                            className="w-full h-full object-cover rounded border border-zinc-700"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setEditando({
                                ...editando,
                                imagenes: editando.imagenes.filter(
                                  (_, i) => i !== idx,
                                ),
                              })
                            }
                            className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditando(null)}
                    className="px-4 py-2 rounded-lg border border-zinc-700 text-xs cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando || subiendoFotos}
                    className="px-5 py-2 rounded-lg bg-amber-500 text-zinc-950 font-semibold text-xs hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
                  >
                    {guardando ? "Guardando..." : "Guardar Cambios"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
