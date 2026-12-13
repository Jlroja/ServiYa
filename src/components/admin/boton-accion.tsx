'use client'

import { Loader2 } from 'lucide-react'
import { useState, useTransition, type ReactNode } from 'react'
import type { Resultado } from '@/app/admin/acciones'
import { cn } from '@/lib/utils'
import { BOTON, BOTON_PELIGRO, BOTON_PRIMARIO, BOTON_SECUNDARIO } from './ui'

const VARIANTES = {
  primario: BOTON_PRIMARIO,
  secundario: BOTON_SECUNDARIO,
  peligro: BOTON_PELIGRO,
  fantasma: cn(BOTON, 'h-8 px-2.5 text-muted-foreground hover:bg-accent hover:text-foreground'),
}

/**
 * Botón que ejecuta una Server Action ya "atada" a sus argumentos
 * (p. ej. `moderarResena.bind(null, id, 'aprobada')`) y muestra el error si falla.
 */
export function BotonAccion({
  accion,
  variante = 'secundario',
  children,
  className,
}: {
  accion: () => Promise<Resultado>
  variante?: keyof typeof VARIANTES
  children: ReactNode
  className?: string
}) {
  const [pendiente, iniciar] = useTransition()
  const [error, setError] = useState<string>()

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pendiente}
        onClick={() =>
          iniciar(async () => {
            setError(undefined)
            const r = await accion()
            if (!r.ok) setError(r.error)
          })
        }
        className={cn(VARIANTES[variante], 'h-8 px-3', className)}
      >
        {pendiente && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
        {children}
      </button>
      {error && (
        <span role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </span>
      )}
    </span>
  )
}
