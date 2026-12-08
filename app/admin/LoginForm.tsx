'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { login } from '@/actions/auth.actions';
import { RaqLogoF2 } from '@/components/BrandMarks';

export default function LoginForm({
  redirectTo = '/admin/editor',
  isCotizador = false,
}: {
  redirectTo?: string;
  isCotizador?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await login(new FormData(e.currentTarget));
      if (result.success) {
        router.push(redirectTo);
        router.refresh();
        return;
      }
      setError(result.error || 'No se pudo entrar.');
    } catch {
      setError('No se pudo validar la clave: error del servidor.');
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#0D0E12] flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full space-y-7">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <RaqLogoF2 className="w-[138px] h-[56px]" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            {isCotizador ? 'Cotizador RAQ' : 'Panel Administrador'}
          </h1>
          <p className="text-sm text-zinc-400">
            {isCotizador ? (
              <>
                Ingresa tu clave privada para crear cotizaciones, ver tu historial y gestionar
                clientes en <strong className="text-white">serviciosraq.com/admin/cotizador</strong>.
              </>
            ) : (
              <>
                Ingresa tu clave de acceso para editar textos, plataformas, enlaces, fotos y
                contacto de <strong className="text-white">serviciosraq.com</strong>.
              </>
            )}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#14151B] border border-white/10 p-8 rounded-3xl shadow-2xl space-y-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-[11px] font-extrabold text-zinc-400 uppercase tracking-widest ml-1"
            >
              Clave de acceso
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoFocus
              required
              className="w-full bg-[#0D0E12] border border-white/15 rounded-xl px-5 py-3.5 outline-none text-white focus:border-[#FF4D00] transition-all font-mono text-lg text-center tracking-widest"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold p-3.5 rounded-xl text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#FF4D00] hover:bg-[#ff5e1a] text-white font-extrabold rounded-xl shadow-lg shadow-[#FF4D00]/25 active:scale-[0.98] transition-all text-base disabled:opacity-50"
          >
            {loading
              ? 'Validando...'
              : isCotizador
              ? 'Entrar al Cotizador'
              : 'Entrar al Editor'}
          </button>
        </form>

        <div className="text-center text-xs font-bold uppercase tracking-widest">
          <Link href="/" className="text-zinc-500 hover:text-white transition-colors">
            ← Volver a serviciosraq.com
          </Link>
        </div>
      </div>
    </div>
  );
}
