"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  confirmPasswordReset,
  verifyPasswordResetCode,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

function RestablecerPasswordContenido() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const mode = searchParams.get("mode");
  const oobCode = searchParams.get("oobCode");

  const [verificando, setVerificando] = useState(true);
  const [correo, setCorreo] = useState<string | null>(null);
  const [errorCodigo, setErrorCodigo] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  useEffect(() => {
    const validarEnlace = async () => {
      if (mode !== "resetPassword" || !oobCode) {
        setErrorCodigo(
          "Este enlace no es válido o ya no está disponible. Solicita uno nuevo desde el inicio de sesión."
        );
        setVerificando(false);
        return;
      }

      try {
        const emailVerificado = await verifyPasswordResetCode(auth, oobCode);
        setCorreo(emailVerificado);
      } catch (err: any) {
        setErrorCodigo(
          "El enlace ha caducado o ya fue utilizado. Solicita un nuevo enlace para restablecer tu contraseña."
        );
      } finally {
        setVerificando(false);
      }
    };

    validarEnlace();
  }, [mode, oobCode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMensajeError(null);

    if (!oobCode) {
      setMensajeError("Código de restablecimiento faltante.");
      return;
    }

    if (password.length < 6) {
      setMensajeError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmarPassword) {
      setMensajeError("Las contraseñas no coinciden.");
      return;
    }

    setGuardando(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setExito(true);
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch (err: any) {
      setMensajeError(
        err?.code === "auth/weak-password"
          ? "Usa una contraseña más segura (mínimo 6 caracteres)."
          : "No se pudo actualizar la contraseña. Solicita un enlace nuevo."
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-zinc-900/80 border border-amber-500/30 rounded-2xl p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-1">
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber-400/80">
            Joyería Suárez
          </p>
          <h1 className="text-2xl font-serif text-amber-400">
            Restablecer Contraseña
          </h1>
          {correo && !errorCodigo && (
            <p className="text-xs text-zinc-400 pt-1">
              Cuenta: <span className="text-zinc-200 font-medium">{correo}</span>
            </p>
          )}
        </div>

        {verificando ? (
          <p className="text-sm text-zinc-400 text-center py-6">
            Verificando enlace de seguridad...
          </p>
        ) : errorCodigo ? (
          <div className="space-y-4 text-center">
            <div className="p-3.5 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-300 leading-relaxed">
              {errorCodigo}
            </div>
            <Link
              href="/login"
              className="inline-block w-full py-2.5 px-4 rounded-lg bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 transition"
            >
              Volver a Iniciar Sesión
            </Link>
          </div>
        ) : exito ? (
          <div className="space-y-4 text-center">
            <div className="p-4 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-sm text-emerald-300">
              Contraseña actualizada correctamente. Redirigiendo al inicio de
              sesión...
            </div>
            <Link
              href="/login"
              className="inline-block text-xs text-amber-400 hover:underline"
            >
              Ir ahora al login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mensajeError && (
              <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-300">
                {mensajeError}
              </div>
            )}

            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Nueva contraseña
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1">
                Confirmar nueva contraseña
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                placeholder="Repite la contraseña"
                className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="w-full py-2.5 rounded-lg bg-amber-500 text-zinc-950 font-semibold text-sm hover:bg-amber-400 disabled:opacity-50 transition cursor-pointer"
            >
              {guardando ? "Guardando contraseña..." : "Guardar nueva contraseña"}
            </button>

            <div className="text-center pt-1">
              <Link
                href="/login"
                className="text-xs text-zinc-400 hover:text-amber-400 transition"
              >
                Cancelar y volver al login
              </Link>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

export default function AuthActionPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-zinc-950 text-zinc-300 flex items-center justify-center">
          Cargando...
        </main>
      }
    >
      <RestablecerPasswordContenido />
    </Suspense>
  );
}