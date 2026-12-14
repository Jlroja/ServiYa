'use client'

import { Loader2, Send } from 'lucide-react'
import { useState, useTransition } from 'react'
import { crearResena } from '@/app/trabajadores/[id]/acciones'
import { cn } from '@/lib/utils'
import { BOTON_VERDE, CAMPO_OSCURO } from './ui'

const TEXTO = ['', 'Malo', 'Regular', 'Bueno', 'Muy bueno', '¡Excelente!']

export function FormResena({ trabajadorId, nombre }: { trabajadorId: string; nombre: string }) {
  const [calificacion, setCalificacion] = useState(0)
  const [sobre, setSobre] = useState(0)
  const [comentario, setComentario] = useState('')
  const [confirmo, setConfirmo] = useState(false)
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()

  const visible = sobre || calificacion

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        iniciar(async () => {
          setError(undefined)
          const r = await crearResena({ trabajadorId, calificacion, comentario, confirmo: confirmo as true })
          if (!r.ok) setError(r.error)
        })
      }}
    >
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-white/90">¿Cómo fue tu experiencia con {nombre}?</legend>
        <div className="flex items-center gap-3">
          <div className="flex" onPointerLeave={() => setSobre(0)} role="radiogroup" aria-label="Calificación">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={calificacion === n}
                aria-label={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`}
                onPointerEnter={() => setSobre(n)}
                onClick={() => setCalificacion(n)}
                className="p-1 transition hover:scale-110"
              >
                <svg viewBox="0 0 24 24" className={cn('size-8', n <= visible ? 'fill-amber-400' : 'fill-white/15')} aria-hidden>
                  <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" />
                </svg>
              </button>
            ))}
          </div>
          <span className="text-sm font-medium text-amber-200">{TEXTO[visible]}</span>
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-white/90">
          Cuéntales a otros clientes <span className="font-normal text-white/40">· opcional</span>
        </span>
        <textarea
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="¿Qué trabajo te hizo? ¿Fue puntual? ¿Recomendarías su servicio?"
          className={cn(CAMPO_OSCURO, 'resize-y py-3')}
        />
      </label>

      <label className="flex cursor-pointer items-start gap-3 text-sm text-white/75">
        <input
          type="checkbox"
          checked={confirmo}
          onChange={(e) => setConfirmo(e.target.checked)}
          className="mt-0.5 size-4 accent-emerald-500"
        />
        Confirmo que {nombre} me prestó un servicio y que mi reseña es honesta.
      </label>

      {error && (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-white/45">Revisamos cada reseña antes de publicarla.</p>
        <button type="submit" disabled={pendiente || !calificacion || !confirmo} className={BOTON_VERDE}>
          {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          Enviar reseña
        </button>
      </div>
    </form>
  )
}
