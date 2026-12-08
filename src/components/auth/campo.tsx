'use client'

import { Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { useId, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type CampoProps = ComponentProps<'input'> & {
  etiqueta: string
  icono: LucideIcon
  error?: string
}

/** Input con ícono, etiqueta accesible y mensaje de error debajo. */
export function Campo({ etiqueta, icono: Icono, error, className, type, ...props }: CampoProps) {
  const id = useId()
  const idError = `${id}-error`
  const [visible, setVisible] = useState(false)
  const esContrasena = type === 'password'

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
        <input
          id={id}
          type={esContrasena && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? idError : undefined}
          className={cn(
            'h-9 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 text-sm text-neutral-900 transition',
            'placeholder:text-neutral-400 hover:border-neutral-300',
            'focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-500/15',
            'aria-invalid:border-red-400 aria-invalid:focus:ring-red-500/15',
            esContrasena ? 'pr-11' : 'pr-3.5',
          )}
          {...props}
        />
        {esContrasena && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="absolute right-1 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={visible}
          >
            {visible ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        )}
      </div>
      {error && (
        <p id={idError} className="mt-1.5 text-[13px] text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
