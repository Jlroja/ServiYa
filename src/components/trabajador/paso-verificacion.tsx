'use client'

import { ArrowLeft, BadgeCheck, Loader2, MailOpen, RotateCw, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { verificarYGuardarDatos } from '@/app/(auth)/registro/trabajador/acciones'
import { Aviso } from '@/components/auth/piezas'
import { mensajeErrorAuth } from '@/lib/auth/errores'
import { createClient } from '@/lib/supabase/client'
import type { DatosTrabajador } from '@/lib/trabajador/esquemas'
import { cn } from '@/lib/utils'
import { Recaptcha } from './recaptcha'

const ESPERA_REENVIO = 60 // segundos (Supabase no deja reenviar antes)

type Props = {
  correo: string
  correoVerificado: boolean
  datos: DatosTrabajador
  onAtras: () => void
  /** Datos guardados y correo verificado. */
  onListo: () => void
  /** El servidor pudo haber iniciado la sesión aunque algo falle después. */
  onRefrescar: () => void
}

export function PasoVerificacion({
  correo,
  correoVerificado,
  datos,
  onAtras,
  onListo,
  onRefrescar,
}: Props) {
  const [codigo, setCodigo] = useState('')
  const [captcha, setCaptcha] = useState<string | null>(null)
  const [intentoCaptcha, setIntentoCaptcha] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string>()
  const [errorCodigo, setErrorCodigo] = useState<string>()
  const [aviso, setAviso] = useState<string>()
  const [espera, setEspera] = useState(0)

  useEffect(() => {
    if (espera <= 0) return
    const id = setTimeout(() => setEspera((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [espera])

  async function reenviar() {
    setError(undefined)
    setAviso(undefined)
    const { error } = await createClient().auth.resend({ type: 'signup', email: correo })
    if (error) return setError(mensajeErrorAuth(error))
    setAviso('Te enviamos un código nuevo. Revisa también la carpeta de spam.')
    setEspera(ESPERA_REENVIO)
  }

  async function verificar(e: React.FormEvent) {
    e.preventDefault()
    setError(undefined)
    setErrorCodigo(undefined)
    if (!correoVerificado && !/^\d{6,8}$/.test(codigo)) {
      return setErrorCodigo('Escribe el código que te llegó al correo')
    }
    if (!captcha) return setError('Marca la casilla "No soy un robot".')

    setEnviando(true)
    const r = await verificarYGuardarDatos({ datos, captcha, correo, codigo })
    setEnviando(false)

    if (r.ok) return onListo()

    // El token del captcha ya se gastó: se reinicia la casilla.
    setCaptcha(null)
    setIntentoCaptcha((n) => n + 1)
    if (r.campo === 'codigo') setErrorCodigo(r.error)
    else setError(r.error)
    if (r.campo !== 'codigo') onRefrescar()
  }

  return (
    <form onSubmit={verificar} noValidate className="space-y-5">
      {error && <Aviso>{error}</Aviso>}
      {aviso && <Aviso tipo="exito">{aviso}</Aviso>}

      {correoVerificado ? (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
          <BadgeCheck className="size-6 shrink-0 text-emerald-600" aria-hidden />
          <p className="text-sm text-emerald-900">
            Tu correo <strong className="font-semibold">{correo}</strong> ya está verificado.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl bg-neutral-50 p-4 ring-1 ring-neutral-200/70 sm:p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
              <MailOpen className="size-5" aria-hidden />
            </span>
            <p className="text-sm leading-relaxed text-neutral-600">
              Enviamos un código de verificación a{' '}
              <strong className="font-semibold text-neutral-900">{correo}</strong>. Escríbelo aquí
              para confirmar que el correo es tuyo.
            </p>
          </div>

          <label htmlFor="codigo" className="mb-1.5 mt-4 block text-xs font-medium text-neutral-700">
            Código de verificación
          </label>
          <input
            id="codigo"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 8))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="••••••"
            aria-invalid={errorCodigo ? true : undefined}
            aria-describedby={errorCodigo ? 'codigo-error' : undefined}
            className={cn(
              'h-14 w-full rounded-xl border border-neutral-200 bg-white text-center font-mono text-2xl font-semibold tracking-[0.5em] text-neutral-900 transition',
              'placeholder:text-neutral-300 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-500/15',
              'aria-invalid:border-red-400',
            )}
          />
          {errorCodigo && (
            <p id="codigo-error" className="mt-1.5 text-[13px] text-red-600">
              {errorCodigo}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between text-[13px] text-neutral-500">
            <span>¿No te llegó? Revisa el spam.</span>
            <button
              type="button"
              onClick={reenviar}
              disabled={espera > 0}
              className="flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-600 hover:underline disabled:cursor-not-allowed disabled:text-neutral-400 disabled:no-underline"
            >
              <RotateCw className="size-3.5" aria-hidden />
              {espera > 0 ? `Reenviar en ${espera}s` : 'Reenviar código'}
            </button>
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-neutral-700">
          <ShieldCheck className="size-4 text-emerald-600" aria-hidden />
          Confirma que eres una persona
        </p>
        <Recaptcha key={intentoCaptcha} onToken={setCaptcha} />
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onAtras}
          disabled={enviando}
          className="flex h-10 items-center gap-1.5 rounded-xl border border-neutral-200 px-4 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Atrás
        </button>
        <button
          type="submit"
          disabled={enviando}
          className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 active:translate-y-px disabled:cursor-wait disabled:opacity-80"
        >
          {enviando && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Continuar registro
        </button>
      </div>
    </form>
  )
}
