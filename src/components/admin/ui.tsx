import {
  BadgeCheck,
  Ban,
  CircleDashed,
  Hourglass,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Database } from '@/types/database.types'

type EstadoTrabajador = Database['public']['Enums']['estado_trabajador']

/* Colores de estado (paleta de estado validada: good / warning / serious / critical).
   Siempre van con ícono + texto: el color nunca es la única pista. */
export const COLOR_ESTADO = {
  bien: '#0aac23',
  aviso: '#fbb315',
  serio: '#f18a59',
  critico: '#dc3c3d',
} as const

export const ESTADOS_TRABAJADOR: Record<
  EstadoTrabajador | 'incompleto',
  { texto: string; icono: LucideIcon; color: string; clase: string }
> = {
  aprobado: {
    texto: 'Aprobado',
    icono: BadgeCheck,
    color: COLOR_ESTADO.bien,
    clase: 'bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300',
  },
  en_revision: {
    texto: 'En revisión',
    icono: Hourglass,
    color: COLOR_ESTADO.aviso,
    clase: 'bg-amber-400/15 text-amber-800 ring-amber-500/25 dark:text-amber-300',
  },
  suspendido: {
    texto: 'Suspendido',
    icono: Ban,
    color: COLOR_ESTADO.serio,
    clase: 'bg-orange-400/15 text-orange-800 ring-orange-500/25 dark:text-orange-300',
  },
  rechazado: {
    texto: 'Rechazado',
    icono: XCircle,
    color: COLOR_ESTADO.critico,
    clase: 'bg-red-500/10 text-red-700 ring-red-600/20 dark:text-red-300',
  },
  incompleto: {
    texto: 'Registro incompleto',
    icono: CircleDashed,
    color: '#8a8a8a',
    clase: 'bg-neutral-500/10 text-neutral-600 ring-neutral-500/20 dark:text-neutral-300',
  },
}

export function estadoVisible(t: {
  estado: EstadoTrabajador
  solicitud_enviada_en: string | null
}): keyof typeof ESTADOS_TRABAJADOR {
  return t.estado === 'en_revision' && !t.solicitud_enviada_en ? 'incompleto' : t.estado
}

export function Insignia({
  clase,
  icono: Icono,
  children,
}: {
  clase: string
  icono?: LucideIcon
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        clase,
      )}
    >
      {Icono && <Icono className="size-3.5" aria-hidden />}
      {children}
    </span>
  )
}

export function InsigniaEstado({ estado }: { estado: keyof typeof ESTADOS_TRABAJADOR }) {
  const e = ESTADOS_TRABAJADOR[estado]
  return (
    <Insignia clase={e.clase} icono={e.icono}>
      {e.texto}
    </Insignia>
  )
}

export function Tarjeta({
  titulo,
  icono: Icono,
  accion,
  className,
  children,
}: {
  titulo?: string
  icono?: LucideIcon
  accion?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className={cn('rounded-xl border bg-card text-card-foreground', className)}>
      {titulo && (
        <header className="flex items-center justify-between gap-3 px-5 pt-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            {Icono && <Icono className="size-4 text-muted-foreground" aria-hidden />}
            {titulo}
          </h2>
          {accion}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}

export function Encabezado({
  titulo,
  descripcion,
  acciones,
  antes,
}: {
  titulo: string
  descripcion?: string
  acciones?: ReactNode
  antes?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {antes}
        <h1 className="text-2xl font-bold tracking-tight">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-muted-foreground">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
    </div>
  )
}

/** Pestañas como enlaces (?estado=…), para que el filtro quede en la URL. */
export function Pestanas({
  items,
  activa,
}: {
  items: { valor: string; texto: string; href: string; cantidad?: number }[]
  activa: string
}) {
  return (
    <nav className="no-scrollbar mb-5 flex gap-1 overflow-x-auto rounded-lg border bg-card p-1" aria-label="Filtros">
      {items.map((i) => {
        const esta = i.valor === activa
        return (
          <Link
            key={i.valor}
            href={i.href}
            aria-current={esta ? 'page' : undefined}
            className={cn(
              'flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition',
              esta
                ? 'bg-accent text-accent-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
            )}
          >
            {i.texto}
            {i.cantidad !== undefined && (
              <span
                className={cn(
                  'rounded-full px-1.5 text-xs tabular-nums',
                  esta ? 'bg-background' : 'bg-muted',
                )}
              >
                {i.cantidad}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

export function Vacio({
  icono: Icono,
  titulo,
  texto,
}: {
  icono: LucideIcon
  titulo: string
  texto?: string
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-muted">
        <Icono className="size-5 text-muted-foreground" aria-hidden />
      </span>
      <p className="mt-3 font-medium">{titulo}</p>
      {texto && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{texto}</p>}
    </div>
  )
}

export function Avatar({
  nombre,
  url,
  tamano = 'md',
}: {
  nombre: string
  url?: string | null
  tamano?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const clase = { sm: 'size-7 text-xs', md: 'size-9 text-sm', lg: 'size-12 text-base', xl: 'size-20 text-2xl' }[
    tamano
  ]
  const iniciales = nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- fotos de Storage/Google
    <img
      src={url}
      alt=""
      referrerPolicy="no-referrer"
      className={cn('shrink-0 rounded-full object-cover ring-1 ring-border', clase)}
    />
  ) : (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-emerald-500/15 font-semibold text-emerald-700 dark:text-emerald-300',
        clase,
      )}
    >
      {iniciales || '?'}
    </span>
  )
}

export function Estrellas({ valor, tamano = 'size-4' }: { valor: number; tamano?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${valor} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          viewBox="0 0 24 24"
          aria-hidden
          className={cn(tamano, n <= valor ? 'fill-amber-400 text-amber-400' : 'fill-muted text-muted')}
        >
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z" />
        </svg>
      ))}
    </span>
  )
}

export const BOTON =
  'inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50'
export const BOTON_PRIMARIO = cn(BOTON, 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-500')
export const BOTON_SECUNDARIO = cn(BOTON, 'border bg-card hover:bg-accent')
export const BOTON_PELIGRO = cn(BOTON, 'bg-red-600 text-white hover:bg-red-500')

/** "1 reseña" / "3 reseñas" */
export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/** Fila de números grandes con su etiqueta (actividad de una cuenta). */
export function Metricas({
  items,
}: {
  items: { texto: string; valor: number | string; detalle?: string; alerta?: boolean; href?: string }[]
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((m) => {
        const contenido = (
          <>
            <p className="text-xs text-muted-foreground">{m.texto}</p>
            <p
              className={cn(
                'mt-1 text-2xl font-bold tabular-nums',
                m.alerta && 'text-red-600 dark:text-red-400',
              )}
            >
              {m.valor}
            </p>
            {m.detalle && <p className="text-xs text-muted-foreground">{m.detalle}</p>}
          </>
        )
        return m.href ? (
          <Link key={m.texto} href={m.href} className="rounded-lg bg-muted/60 p-3 transition hover:bg-accent">
            {contenido}
          </Link>
        ) : (
          <div key={m.texto} className="rounded-lg bg-muted/60 p-3">
            {contenido}
          </div>
        )
      })}
    </div>
  )
}

/** Insignia de cuenta suspendida (bloqueo de ingreso). */
export function InsigniaSuspendida() {
  return (
    <Insignia clase={ESTADOS_TRABAJADOR.suspendido.clase} icono={Ban}>
      Suspendida
    </Insignia>
  )
}
