import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Tarjeta de vidrio sobre el fondo oscuro. */
export function Panel({
  titulo,
  icono: Icono,
  accion,
  className,
  children,
  id,
}: {
  titulo?: string
  icono?: LucideIcon
  accion?: ReactNode
  className?: string
  children: ReactNode
  id?: string
}) {
  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-28 rounded-3xl bg-white/[0.035] p-5 ring-1 ring-white/10 backdrop-blur-sm sm:p-7',
        className,
      )}
    >
      {titulo && (
        <header className="mb-5 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            {Icono && (
              <span className="grid size-8 place-items-center rounded-xl bg-emerald-400/10 text-emerald-300">
                <Icono className="size-4" aria-hidden />
              </span>
            )}
            {titulo}
          </h2>
          {accion}
        </header>
      )}
      {children}
    </section>
  )
}

export function Estrellas({ valor, className = 'size-4' }: { valor: number; className?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${valor} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          viewBox="0 0 24 24"
          aria-hidden
          className={cn(className, n <= Math.round(valor) ? 'fill-amber-400' : 'fill-white/15')}
        >
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" />
        </svg>
      ))}
    </span>
  )
}

export function FotoPerfil({
  nombre,
  url,
  className,
}: {
  nombre: string
  url: string | null
  className?: string
}) {
  const iniciales = nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- foto de Storage/Google
    <img
      src={url}
      alt={`Foto de ${nombre}`}
      referrerPolicy="no-referrer"
      className={cn('shrink-0 rounded-full object-cover', className)}
    />
  ) : (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-linear-to-br from-emerald-400 to-emerald-700 font-bold text-white',
        className,
      )}
    >
      {iniciales || '?'}
    </span>
  )
}

export const CAMPO_OSCURO =
  'w-full rounded-xl border border-white/10 bg-white/5 px-3.5 text-[15px] text-white placeholder:text-white/35 outline-none transition focus:border-emerald-400/60 focus:ring-4 focus:ring-emerald-500/15'

export const BOTON_VERDE =
  'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 text-sm font-semibold text-[#07130f] shadow-lg shadow-emerald-900/40 transition hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 active:translate-y-px disabled:pointer-events-none disabled:opacity-50'

export const BOTON_VIDRIO =
  'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white/5 px-4 text-sm font-medium text-white ring-1 ring-white/15 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 disabled:pointer-events-none disabled:opacity-50'

/** "1 año" / "5 años" */
export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`
