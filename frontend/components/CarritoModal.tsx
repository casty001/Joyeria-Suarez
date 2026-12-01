"use client";
import { X, Trash2, MessageCircle, Minus, Plus } from "lucide-react";
import { useCarrito } from "../lib/useCarrito";

export default function CarritoModal({
  isOpen,
  onClose,
  whatsappNumero,
}: {
  isOpen: boolean;
  onClose: () => void;
  whatsappNumero: string;
}) {
  const {
    carrito,
    eliminarDelCarrito,
    limpiarCarrito,
    total,
    agregarAlCarrito,
  } = useCarrito();

  if (!isOpen) return null;

  const cambiarCantidad = (item: any, delta: number) => {
    const actual = Number(item.cantidad || 1);
    if (actual + delta <= 0) {
      eliminarDelCarrito(item.id);
      return;
    }
    agregarAlCarrito({ ...item, cantidad: delta });
  };

  const enviarWhatsApp = () => {
    const numeroLimpio = String(whatsappNumero || "573000000000").replace(
      /\D/g,
      ""
    );
    let texto = "¡Hola! Quiero comprar las siguientes joyas:\n\n";
    carrito.forEach((item) => {
      texto += `- ${item.cantidad}x ${item.nombre} ($${(
        Number(item.precio || 0) * Number(item.cantidad || 1)
      ).toLocaleString()})\n`;
    });
    texto += `\nTotal: $${Number(total || 0).toLocaleString()}`;
    const url = `https://wa.me/${numeroLimpio}?text=${encodeURIComponent(texto)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex justify-end">
      <div className="bg-joyeria-dark text-white w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700">
          <h2 className="text-lg font-serif text-joyeria-gold">
            Carrito de compra
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-full transition cursor-pointer"
          >
            <X size={24} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {carrito.length === 0 ? (
            <p className="text-center text-gray-400 mt-10">
              Tu carrito está vacío.
            </p>
          ) : (
            carrito.map((item: any) => {
              const foto = item.imagen || item.imagenes?.[0] || "";
              return (
                <div
                  key={item.id}
                  className="flex gap-4 border-b border-gray-800 pb-6"
                >
                  <div className="w-20 h-20 bg-gray-800 flex items-center justify-center rounded overflow-hidden shrink-0">
                    {foto ? (
                      <img
                        src={foto}
                        alt={item.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl">💍</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="font-medium text-sm">{item.nombre}</h4>
                      <button
                        type="button"
                        onClick={() => eliminarDelCarrito(item.id)}
                        className="text-gray-400 hover:text-red-500 cursor-pointer"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      ${Number(item.precio || 0).toLocaleString()}
                    </p>

                    {/* Controles de cantidad */}
                    <div className="flex items-center gap-3 mt-3">
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item, -1)}
                        className="p-1 bg-gray-800 rounded hover:bg-gray-700 cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-sm">{item.cantidad}</span>
                      <button
                        type="button"
                        onClick={() => cambiarCantidad(item, 1)}
                        className="p-1 bg-gray-800 rounded hover:bg-gray-700 cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {carrito.length > 0 && (
          <div className="p-6 border-t border-gray-700 bg-black/30 space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={limpiarCarrito}
                className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-red-400 transition cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Vaciar carrito</span>
              </button>
            </div>

            <div className="flex justify-between items-center text-lg font-serif">
              <span>Total:</span>
              <span className="text-joyeria-gold">
                ${total.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={enviarWhatsApp}
              className="w-full bg-green-600 hover:bg-green-500 text-white py-4 rounded-full flex items-center justify-center gap-2 text-sm uppercase tracking-widest font-bold transition cursor-pointer"
            >
              Finalizar compra <MessageCircle size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}