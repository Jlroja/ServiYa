'use client'

import { useOptimistic, useTransition } from 'react'
import { cambiarDisponible } from '@/app/mi-perfil/acciones'
import { cn } from '@/lib/utils'

/** Interruptor "Disponible para trabajos". Cambia al instante y se guarda en segundo plano. */
export function Disponibilidad({ disponible }: { disponible: boolean }) {
  const [pendiente, iniciar] = useTransition()
  const [valor, setValor] = useOptimistic(disponible)

  return (
    <button
      type="button"
      role="switch"
      aria-checked={valor}
      disabled={pendiente}
      onClick={() =>
        iniciar(async () => {
          setValor(!valor)
          await cambiarDisponible(!valor)
        })
      }
      className={cn(
        'group inline-flex items-center gap-3 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium ring-1 transition',
        valor
          ? 'bg-emerald-400/10 text-emerald-200 ring-emerald-400/30'
          : 'bg-white/5 text-white/60 ring-white/10',
      )}
    >
      <span
        className={cn(
          'relative h-6 w-11 rounded-full transition-colors',
          valor ? 'bg-emerald-500' : 'bg-white/15',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]',
            valor ? 'left-[22px]' : 'left-0.5',
          )}
        />
      </span>
      {valor ? 'Disponible para trabajos' : 'No disponible por ahora'}
    </button>
  )
}
