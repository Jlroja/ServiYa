'use client'

import { ChevronDown, type LucideIcon } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type Props = ComponentProps<'select'> & {
  etiqueta: string
  icono: LucideIcon
  error?: string
  opciones: { valor: string; nombre: string }[]
  placeholder?: string
}

/** Select con el mismo estilo que `Campo` (ícono, etiqueta y error). */
export function CampoSelect({
  etiqueta,
  icono: Icono,
  error,
  opciones,
  placeholder,
  className,
  ...props
}: Props) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-neutral-700">
        {etiqueta}
      </label>
      <div className="relative">
        <Icono
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
          aria-hidden
        />
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(
            'h-9 w-full appearance-none rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-9 text-sm text-neutral-900 transition',
            'hover:border-neutral-300 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/15',
            'aria-invalid:border-red-400 aria-invalid:focus:ring-red-500/15',
            'invalid:text-neutral-400',
          )}
          required
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {opciones.map((o) => (
            <option key={o.valor} value={o.valor} className="text-neutral-900">
              {o.nombre}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
          aria-hidden
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[13px] text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
