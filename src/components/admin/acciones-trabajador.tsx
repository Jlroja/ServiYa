'use client'

import { Ban, Check, Hourglass, Loader2, RotateCcw, X } from 'lucide-react'
import { useState, useTransition } from 'react'
import {
  aprobarTrabajador,
  cambiarEstadoTrabajador,
  rechazarTrabajador,
  type Resultado,
} from '@/app/admin/acciones'
import { cn } from '@/lib/utils'
import type { Database } from '@/types/database.types'
import { BOTON_PELIGRO, BOTON_PRIMARIO, BOTON_SECUNDARIO } from './ui'

const MOTIVOS = [
  'La foto del documento no se ve bien.',
  'La foto de perfil no muestra tu cara con claridad.',
  'Los datos no coinciden con el documento.',
  'El documento está vencido o no es válido.',
]

type Props = {
  id: string
  estado: Database['public']['Enums']['estado_trabajador']
  solicitudEnviada: boolean
  oficioPropuesto: string | null
  categoriaId: number | null
  categorias: { id: number; nombre: string }[]
  motivoRechazo: string | null
}

export function AccionesTrabajador(p: Props) {
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()
  const [modoOficio, setModoOficio] = useState<'nuevo' | 'existente'>(p.oficioPropuesto ? 'nuevo' : 'existente')
  const [nuevo, setNuevo] = useState(p.oficioPropuesto ?? '')
  const [categoria, setCategoria] = useState(p.categoriaId ? String(p.categoriaId) : '')
  const [rechazando, setRechazando] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [confirmarSuspension, setConfirmarSuspension] = useState(false)

  const ejecutar = (accion: () => Promise<Resultado>) =>
    iniciar(async () => {
      setError(undefined)
      const r = await accion()
      if (!r.ok) setError(r.error)
    })

  const error_ = error && (
    <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
      {error}
    </p>
  )

  // Aún no termina el registro.
  if (p.estado === 'en_revision' && !p.solicitudEnviada) {
    return (
      <p className="flex gap-2 text-sm text-muted-foreground">
        <Hourglass className="mt-0.5 size-4 shrink-0" aria-hidden />
        Este trabajador aún no ha enviado sus documentos. Cuando lo haga, podrás aprobarlo.
      </p>
    )
  }

  if (p.estado === 'aprobado') {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          El perfil está visible para los clientes. Si incumple las normas, puedes suspenderlo.
        </p>
        {confirmarSuspension ? (
          <div className="space-y-2 rounded-lg border border-orange-500/30 bg-orange-500/5 p-3">
            <p className="text-sm font-medium">¿Suspender a este trabajador?</p>
            <p className="text-xs text-muted-foreground">Dejará de aparecer en las búsquedas. Se le avisará.</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={pendiente}
                onClick={() => ejecutar(() => cambiarEstadoTrabajador(p.id, 'suspendido'))}
                className={BOTON_PELIGRO}
              >
                {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Ban className="size-4" />}
                Sí, suspender
              </button>
              <button type="button" onClick={() => setConfirmarSuspension(false)} className={BOTON_SECUNDARIO}>
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmarSuspension(true)} className={BOTON_SECUNDARIO}>
            <Ban className="size-4" /> Suspender
          </button>
        )}
        {error_}
      </div>
    )
  }

  if (p.estado === 'suspendido') {
    return (
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">El perfil está oculto para los clientes.</p>
        <button
          type="button"
          disabled={pendiente}
          onClick={() => ejecutar(() => cambiarEstadoTrabajador(p.id, 'aprobado'))}
          className={BOTON_PRIMARIO}
        >
          {pendiente ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />}
          Reactivar perfil
        </button>
        {error_}
      </div>
    )
  }

  if (p.estado === 'rechazado') {
    return (
      <div className="space-y-2 text-sm">
        <p className="text-muted-foreground">Rechazado. Esperando a que corrija y vuelva a enviar.</p>
        {p.motivoRechazo && (
          <p className="rounded-lg bg-muted px-3 py-2">
            <span className="font-medium">Motivo:</span> {p.motivoRechazo}
          </p>
        )}
      </div>
    )
  }

  // En revisión con documentos: aprobar o rechazar.
  const puedeAprobar = modoOficio === 'nuevo' ? nuevo.trim().length >= 3 : categoria !== ''

  return (
    <div className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Servicio que ofrecerá</legend>
        {p.oficioPropuesto && (
          <label
            className={cn(
              'flex cursor-pointer gap-3 rounded-lg border p-3 transition',
              modoOficio === 'nuevo' && 'border-emerald-500/50 bg-emerald-500/5',
            )}
          >
            <input
              type="radio"
              name="oficio"
              checked={modoOficio === 'nuevo'}
              onChange={() => setModoOficio('nuevo')}
              className="mt-1 accent-emerald-600"
            />
            <span className="flex-1 space-y-2">
              <span className="block text-sm">Crear el servicio que propuso</span>
              <input
                value={nuevo}
                onChange={(e) => setNuevo(e.target.value)}
                onFocus={() => setModoOficio('nuevo')}
                maxLength={60}
                className="h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-ring/40 focus:ring-2"
                aria-label="Nombre del servicio nuevo"
              />
            </span>
          </label>
        )}
        <label
          className={cn(
            'flex gap-3 rounded-lg border p-3 transition',
            p.oficioPropuesto && 'cursor-pointer',
            modoOficio === 'existente' && p.oficioPropuesto && 'border-emerald-500/50 bg-emerald-500/5',
          )}
        >
          {p.oficioPropuesto && (
            <input
              type="radio"
              name="oficio"
              checked={modoOficio === 'existente'}
              onChange={() => setModoOficio('existente')}
              className="mt-1 accent-emerald-600"
            />
          )}
          <span className="flex-1 space-y-2">
            {p.oficioPropuesto && <span className="block text-sm">Asignar un servicio existente</span>}
            <select
              value={categoria}
              onChange={(e) => {
                setCategoria(e.target.value)
                setModoOficio('existente')
              }}
              className="h-9 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-ring/40 focus:ring-2"
              aria-label="Servicio"
            >
              <option value="">Elige un servicio…</option>
              {p.categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </span>
        </label>
      </fieldset>

      {error_}

      {rechazando ? (
        <div className="space-y-3 rounded-lg border border-red-500/30 bg-red-500/5 p-3">
          <p className="text-sm font-medium">¿Por qué se rechaza?</p>
          <div className="flex flex-wrap gap-1.5">
            {MOTIVOS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMotivo(m)}
                className={cn(
                  'rounded-full border px-2.5 py-1 text-xs transition hover:bg-accent',
                  motivo === m && 'border-red-500/50 bg-red-500/10',
                )}
              >
                {m}
              </button>
            ))}
          </div>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            rows={3}
            maxLength={500}
            placeholder="El trabajador verá este mensaje para corregir su solicitud."
            className="w-full rounded-lg border bg-background p-3 text-sm outline-none ring-ring/40 focus:ring-2"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pendiente || motivo.trim().length < 5}
              onClick={() => ejecutar(() => rechazarTrabajador(p.id, motivo))}
              className={BOTON_PELIGRO}
            >
              {pendiente ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
              Rechazar solicitud
            </button>
            <button type="button" onClick={() => setRechazando(false)} className={BOTON_SECUNDARIO}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pendiente || !puedeAprobar}
            onClick={() =>
              ejecutar(() =>
                aprobarTrabajador(
                  p.id,
                  modoOficio === 'nuevo' ? { nuevaCategoria: nuevo } : { categoriaId: Number(categoria) },
                ),
              )
            }
            className={cn(BOTON_PRIMARIO, 'flex-1')}
          >
            {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
            Aprobar trabajador
          </button>
          <button type="button" onClick={() => setRechazando(true)} className={BOTON_SECUNDARIO}>
            <X className="size-4" /> Rechazar
          </button>
        </div>
      )}
    </div>
  )
}
