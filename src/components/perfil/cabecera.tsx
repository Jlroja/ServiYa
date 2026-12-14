import { BadgeCheck, Briefcase, MapPin, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import type { PerfilTrabajador } from '@/lib/trabajador/cargar-perfil'
import { cn } from '@/lib/utils'
import { FotoPerfil, plural } from './ui'

/** Portada del perfil: foto, nombre verificado, servicio, titular y datos clave. */
export function Cabecera({
  p,
  foto,
  acciones,
  disponibilidad,
}: {
  p: PerfilTrabajador
  /** Reemplaza la foto (en /mi-perfil, la foto con botón de cámara). */
  foto?: ReactNode
  acciones?: ReactNode
  /** Reemplaza la insignia de disponibilidad (en /mi-perfil, el interruptor). */
  disponibilidad?: ReactNode
}) {
  const datos = [
    p.total_resenas > 0 && {
      icono: Star,
      texto: (
        <>
          <strong className="text-white">{p.promedio.toFixed(1)}</strong> · {plural(p.total_resenas, 'reseña', 'reseñas')}
        </>
      ),
      clase: '[&>svg]:fill-amber-400 [&>svg]:text-amber-400',
    },
    p.anios_experiencia > 0 && {
      icono: Briefcase,
      texto: `${plural(p.anios_experiencia, 'año', 'años')} de experiencia`,
    },
    p.zona_cobertura && { icono: MapPin, texto: p.zona_cobertura },
  ].filter(Boolean) as { icono: typeof Star; texto: ReactNode; clase?: string }[]

  return (
    <section className="relative overflow-hidden rounded-[2rem] ring-1 ring-white/10">
      {/* Portada */}
      <div className="relative h-36 overflow-hidden sm:h-48">
        <div className="absolute inset-0 bg-linear-to-br from-emerald-500/50 via-teal-700/40 to-[#07130f]" />
        {p.fotos[0] && (
          // eslint-disable-next-line @next/next/no-img-element -- la primera foto de su galería como portada
          <img
            src={p.fotos[0].url}
            alt=""
            className="absolute inset-0 size-full object-cover opacity-35 mix-blend-luminosity blur-[2px]"
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-[#0a1913] to-transparent" />
      </div>

      <div className="relative bg-[#0a1913] px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end">
          {foto ?? (
            <FotoPerfil
              nombre={p.nombre}
              url={p.avatar}
              className="size-28 text-3xl ring-4 ring-[#0a1913] sm:size-32"
            />
          )}
          <div className="min-w-0 flex-1 sm:pb-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{p.nombre}</h1>
              <span
                className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/25"
                title="ServiYa verificó su identidad y sus documentos"
              >
                <BadgeCheck className="size-3.5" aria-hidden /> Verificado
              </span>
            </div>
            <p className="mt-1 font-medium text-emerald-300">{p.servicio}</p>
          </div>
          {acciones && <div className="flex flex-wrap gap-2 sm:pb-1">{acciones}</div>}
        </div>

        {p.titular && <p className="mt-5 max-w-3xl text-lg leading-snug text-white/90 sm:text-xl">“{p.titular}”</p>}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-white/65">
          {disponibilidad ?? (
            <span
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-3 py-1 font-medium ring-1',
                p.disponible
                  ? 'bg-emerald-400/10 text-emerald-200 ring-emerald-400/30'
                  : 'bg-white/5 text-white/55 ring-white/10',
              )}
            >
              <span className="relative flex size-2">
                {p.disponible && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                )}
                <span className={cn('relative inline-flex size-2 rounded-full', p.disponible ? 'bg-emerald-400' : 'bg-white/35')} />
              </span>
              {p.disponible ? 'Disponible para trabajos' : 'No disponible por ahora'}
            </span>
          )}
          {datos.map((d, i) => (
            <span key={i} className={cn('inline-flex items-center gap-1.5', d.clase)}>
              <d.icono className="size-4" aria-hidden />
              {d.texto}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
