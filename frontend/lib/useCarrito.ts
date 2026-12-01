"use client";
import { useState, useEffect } from "react";

export type ItemCarrito = {
  id: string;
  nombre: string;
  precio: number;
  cantidad: number;
  imagen?: string;
  descripcion_corta?: string;
};

const STORAGE_KEY = "carrito_joyeria";

export function useCarrito() {
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);

  const leerStorage = (): ItemCarrito[] => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      if (!guardado) return [];
      const parsed = JSON.parse(guardado);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  useEffect(() => {
    setCarrito(leerStorage());

    const sincronizar = () => {
      setCarrito(leerStorage());
    };

    window.addEventListener("storage", sincronizar);
    window.addEventListener("carrito_actualizado", sincronizar);
    return () => {
      window.removeEventListener("storage", sincronizar);
      window.removeEventListener("carrito_actualizado", sincronizar);
    };
  }, []);

  const guardarCarrito = (nuevoCarrito: ItemCarrito[]) => {
    setCarrito(nuevoCarrito);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevoCarrito));
      window.dispatchEvent(new Event("carrito_actualizado"));
    } catch {
      // Ignorar errores de almacenamiento
    }
  };

  // Soporta agregar (delta positivo) o restar (delta negativo)
  const agregarAlCarrito = (producto: any, delta: number = 1) => {
    const baseActual = leerStorage();
    const ajuste =
      typeof producto?.cantidad === "number" && delta === 1
        ? producto.cantidad
        : delta;

    const existe = baseActual.find((item) => item.id === producto.id);
    if (existe) {
      const actualizado = baseActual
        .map((item) =>
          item.id === producto.id
            ? {
                ...item,
                imagen: item.imagen || producto.imagen || producto.imagenes?.[0] || "",
                descripcion_corta:
                  item.descripcion_corta ?? producto.descripcion_corta ?? "",
                cantidad: item.cantidad + ajuste,
              }
            : item
        )
        .filter((item) => item.cantidad > 0);
      guardarCarrito(actualizado);
    } else if (ajuste > 0) {
      const foto = producto.imagen || producto.imagenes?.[0] || "";
      guardarCarrito([
        ...baseActual,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio: Number(producto.precio || 0),
          cantidad: ajuste,
          imagen: foto,
          descripcion_corta: producto.descripcion_corta || "",
        },
      ]);
    }
  };

  const eliminarDelCarrito = (id: string) => {
    const baseActual = leerStorage();
    guardarCarrito(baseActual.filter((item) => item.id !== id));
  };

  const limpiarCarrito = () => guardarCarrito([]);

  const total = carrito.reduce(
    (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 1),
    0
  );

  return {
    carrito,
    agregarAlCarrito,
    eliminarDelCarrito,
    limpiarCarrito,
    total,
  };
}