'use client'

import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Ventana modal con <dialog> nativo: atrapa el foco, cierra con Esc y oscurece el fondo.
 * Se monta dentro del panel, así que hereda el tema claro/oscuro.
 */
export function Modal({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  children,
  className,
}: {
  abierto: boolean
  onCerrar: () => void
  titulo: string
  descripcion?: string
  children: ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (abierto && !d.open) d.showModal()
    if (!abierto && d.open) d.close()
  }, [abierto])

  return (
    <dialog
      ref={ref}
      onClose={onCerrar}
      onClick={(e) => e.target === ref.current && onCerrar()}
      className={cn(
        'm-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border bg-card p-0 text-card-foreground shadow-xl backdrop:bg-black/50',
        className,
      )}
    >
      {abierto && (
        <div className="max-h-[85dvh] overflow-y-auto p-5 sm:p-6">
          <header className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{titulo}</h2>
              {descripcion && <p className="mt-1 text-sm text-muted-foreground">{descripcion}</p>}
            </div>
            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar"
              className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function ErrorAccion({ texto }: { texto?: string }) {
  if (!texto) return null
  return (
    <p role="alert" className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
      {texto}
    </p>
  )
}

export const CAMPO =
  'h-10 w-full rounded-lg border bg-background px-3 text-sm outline-none ring-ring/40 focus:ring-2'
