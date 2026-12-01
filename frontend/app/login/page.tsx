"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, signOut,sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const router = useRouter();
const [mensajeReset, setMensajeReset] = useState<string | null>(null);

const handleRecuperarPassword = async () => {
  setMensajeReset(null);
  if (!email.trim()) {
    setMensajeReset("Escribe primero tu correo en el campo de arriba.");
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email.trim());
    setMensajeReset(
      "Te enviamos un enlace a tu correo para crear o restablecer tu contraseña."
    );
  } catch (err: any) {
    setMensajeReset(
      "No se pudo enviar el correo. Verifica que esté bien escrito."
    );
  }
};
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCargando(true);

    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const tokenResult = await cred.user.getIdTokenResult(true);

      if (!tokenResult.claims.admin) {
        await signOut(auth);
        setError("Esta cuenta no tiene permisos de administrador.");
        return;
      }

      router.push("/admin");
    } catch {
      setError("Correo o contraseña incorrectos.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center px-4 text-zinc-100">
      <form
        onSubmit={handleLogin}
        className="bg-zinc-900 border border-amber-500/30 p-8 rounded-xl shadow-2xl w-full max-w-md space-y-4"
      >
        <h1 className="text-2xl font-serif text-center text-amber-400">
          Acceso Administrador
        </h1>

        {error && (
          <div className="bg-red-950/60 border border-red-500/40 text-red-300 text-sm p-3 rounded-lg">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Correo electrónico
          </label>
          <input
            type="email"
            required
            placeholder="admin@joyeriasuarez.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 p-3 rounded-lg text-sm focus:outline-none focus:border-amber-400"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Contraseña</label>
          <input
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 p-3 rounded-lg text-sm focus:outline-none focus:border-amber-400"
          />
        </div>

        <button
          type="submit"
          disabled={cargando}
          className="w-full bg-amber-500 text-zinc-950 font-semibold py-3 rounded-lg hover:bg-amber-400 transition disabled:opacity-50 cursor-pointer"
        >
          {cargando ? "Verificando..." : "Entrar"}
        </button>
        <button
  type="button"
  onClick={handleRecuperarPassword}
  className="w-full text-xs text-amber-400 hover:underline text-center mt-2 cursor-pointer"
>
  ¿Olvidaste tu contraseña o quieres cambiarla?
</button>

{mensajeReset && (
  <p className="text-xs text-zinc-300 bg-zinc-900 border border-zinc-700 p-2.5 rounded-lg text-center">
    {mensajeReset}
  </p>
)}
      </form>
    </main>
  );
}