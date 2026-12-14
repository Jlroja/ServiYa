'use client'

import { Check, Loader2, Save } from 'lucide-react'
import { useState, useTransition, type ReactNode } from 'react'
import { guardarBio } from '@/app/mi-perfil/acciones'
import type { Bio } from '@/lib/trabajador/perfil'
import { cn } from '@/lib/utils'
import { BOTON_VERDE, CAMPO_OSCURO } from './ui'

function Campo({
  etiqueta,
  ayuda,
  contador,
  children,
  className,
}: {
  etiqueta: string
  ayuda?: string
  contador?: [number, number]
  children: ReactNode
  className?: string
}) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-white/90">
          {etiqueta} <span className="font-normal text-white/40">· opcional</span>
        </span>
        {contador && (
          <span
            className={cn(
              'text-xs tabular-nums text-white/40',
              contador[0] > contador[1] * 0.9 && 'text-amber-300',
            )}
          >
            {contador[0]}/{contador[1]}
          </span>
        )}
      </span>
      {children}
      {ayuda && <span className="mt-1.5 block text-xs text-white/45">{ayuda}</span>}
    </label>
  )
}

export function EditorBio({ inicial, servicio }: { inicial: Bio; servicio: string }) {
  const [d, setD] = useState(inicial)
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()
  const [guardado, setGuardado] = useState(false)

  const cambiar = <K extends keyof Bio>(k: K, v: Bio[K]) => {
    setGuardado(false)
    setD((p) => ({ ...p, [k]: v }))
  }
  const sinCambios = JSON.stringify(d) === JSON.stringify(inicial)

  return (
    <form
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        iniciar(async () => {
          setError(undefined)
          const r = await guardarBio(d)
          if (r.ok) setGuardado(true)
          else setError(r.error)
        })
      }}
    >
      <Campo
        etiqueta="Tu titular"
        ayuda="Una frase que te presente. Es lo primero que leen los clientes."
        contador={[d.titular.length, 80]}
        className="sm:col-span-2"
      >
        <input
          value={d.titular}
          onChange={(e) => cambiar('titular', e.target.value)}
          maxLength={80}
          placeholder={`Ej.: ${servicio} con trabajos garantizados y puntualidad`}
          className={cn(CAMPO_OSCURO, 'h-11')}
        />
      </Campo>

      <Campo
        etiqueta="Sobre ti"
        ayuda="Cuenta a qué te dedicas, qué trabajos haces, cómo trabajas y qué te diferencia."
        contador={[d.descripcion.length, 1500]}
        className="sm:col-span-2"
      >
        <textarea
          value={d.descripcion}
          onChange={(e) => cambiar('descripcion', e.target.value)}
          maxLength={1500}
          rows={6}
          placeholder="Ej.: Hola, soy Carlos. Llevo más de 10 años haciendo instalaciones eléctricas en casas y locales. Trabajo con materiales certificados, dejo todo limpio y doy garantía de 3 meses…"
          className={cn(CAMPO_OSCURO, 'resize-y py-3 leading-relaxed')}
        />
      </Campo>

      <Campo etiqueta="¿Dónde trabajas?" ayuda="Barrios, zonas o ciudades que cubres.">
        <input
          value={d.zona}
          onChange={(e) => cambiar('zona', e.target.value)}
          maxLength={120}
          placeholder="Ej.: Sur de Cali y Jamundí"
          className={cn(CAMPO_OSCURO, 'h-11')}
        />
      </Campo>

      <Campo etiqueta="Años de experiencia">
        <div className="flex h-11 items-center gap-2">
          <button
            type="button"
            onClick={() => cambiar('anios', Math.max(0, d.anios - 1))}
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/5 text-lg ring-1 ring-white/10 transition hover:bg-white/10"
            aria-label="Menos años"
          >
            −
          </button>
          <input
            type="number"
            min={0}
            max={80}
            value={d.anios}
            onChange={(e) => cambiar('anios', Math.min(80, Math.max(0, Number(e.target.value) || 0)))}
            className={cn(CAMPO_OSCURO, 'h-11 text-center tabular-nums')}
            aria-label="Años de experiencia"
          />
          <button
            type="button"
            onClick={() => cambiar('anios', Math.min(80, d.anios + 1))}
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/5 text-lg ring-1 ring-white/10 transition hover:bg-white/10"
            aria-label="Más años"
          >
            +
          </button>
        </div>
      </Campo>

      <div className="flex flex-wrap items-center justify-end gap-3 sm:col-span-2">
        {error && (
          <p role="alert" className="mr-auto text-sm text-red-300">
            {error}
          </p>
        )}
        {guardado && (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm text-emerald-300">
            <Check className="size-4" aria-hidden /> Guardado
          </span>
        )}
        <button type="submit" disabled={pendiente || sinCambios} className={BOTON_VERDE}>
          {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Guardar cambios
        </button>
      </div>
    </form>
  )
}
