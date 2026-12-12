'use client'

import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { mensajeErrorAuth } from '@/lib/auth/errores'
import type { RolRegistro } from '@/lib/auth/esquemas'
import { createClient } from '@/lib/supabase/client'
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/supabase/env'

type Props = {
  texto: string
  /** Solo en el registro: con qué rol debe quedar la cuenta nueva. */
  rol?: RolRegistro
  next?: string
  onError: (mensaje: string) => void
  disabled?: boolean
}

export function BotonGoogle({ texto, rol, next = '/', onError, disabled }: Props) {
  const [cargando, setCargando] = useState(false)

  async function continuar() {
    setCargando(true)

    // Si Google no está activado en Supabase, el navegador terminaría en una página
    // con un JSON de error. Se revisa antes y se muestra un aviso normal.
    if (!(await googleActivo())) {
      setCargando(false)
      onError('El inicio con Google aún no está activado. Regístrate con tu correo por ahora.')
      return
    }

    const callback = new URL('/auth/callback', window.location.origin)
    callback.searchParams.set('next', next)
    if (rol === 'trabajador') callback.searchParams.set('rol', 'trabajador')

    const { error } = await createClient().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: callback.toString() },
    })
    // Si todo va bien el navegador ya está saliendo hacia Google.
    if (error) {
      setCargando(false)
      onError(mensajeErrorAuth(error))
    }
  }

  return (
    <button
      type="button"
      onClick={continuar}
      disabled={disabled || cargando}
      className="flex h-9 w-full items-center justify-center gap-3 rounded-xl border border-neutral-200 bg-white text-sm font-semibold text-neutral-800 shadow-sm transition hover:border-neutral-300 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {cargando ? (
        <Loader2 className="size-[18px] animate-spin text-neutral-500" aria-hidden />
      ) : (
        <LogoGoogle />
      )}
      {texto}
    </button>
  )
}

/** Lee la configuración pública de Supabase Auth. Si no se puede leer, deja intentar. */
async function googleActivo() {
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
    })
    if (!res.ok) return true
    const ajustes = (await res.json()) as { external?: { google?: boolean } }
    return ajustes.external?.google !== false
  } catch {
    return true
  }
}

function LogoGoogle() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.53 11.53 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  )
}
