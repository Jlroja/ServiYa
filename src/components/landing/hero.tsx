import { BadgeCheck, MapPin, Search } from 'lucide-react'
import Link from 'next/link'
import { HerramientasCayendo } from './herramientas-cayendo'

const SUGERENCIAS = [
  'Electricista urgente',
  'Plomero cerca de mí',
  'Mantenimiento de aire',
  'Cerrajero 24 horas',
]

export function Hero() {
  return (
    <section className="relative px-5 pb-16 pt-32 sm:px-8 sm:pb-24 sm:pt-44">
      <HerramientasCayendo />
      <div className="mx-auto max-w-3xl text-center">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-white/75 backdrop-blur">
          <MapPin className="size-3.5 text-emerald-400" aria-hidden />
          Disponible en Cali, Colombia
        </p>

        <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
          Expertos de confianza,{' '}
          <span className="bg-linear-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
            cerca de ti
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-pretty text-base text-white/70 sm:text-lg">
          Electricistas, plomeros, mecánicos y más. Perfiles verificados, reseñas reales y chat
          directo, todo en un solo lugar.
        </p>

        {/* Búsqueda (HU-10) */}
        <form action="/buscar" role="search" className="mx-auto mt-9 max-w-2xl">
          <label htmlFor="buscar" className="sr-only">
            ¿Qué servicio necesitas?
          </label>
          <div className="flex items-center gap-2 rounded-2xl bg-white p-2 pl-5 shadow-2xl shadow-emerald-950/50 ring-1 ring-white/20 focus-within:ring-4 focus-within:ring-emerald-400/40">
            <Search className="size-5 shrink-0 text-neutral-500" aria-hidden />
            <input
              id="buscar"
              name="q"
              type="search"
              placeholder="¿Qué servicio necesitas?"
              autoComplete="off"
              className="h-11 min-w-0 flex-1 bg-transparent text-base text-neutral-900 placeholder:text-neutral-500 focus:outline-none sm:h-12 sm:text-lg"
            />
            <button
              type="submit"
              className="hidden h-11 shrink-0 rounded-xl bg-emerald-600 px-6 font-semibold text-white transition hover:bg-emerald-500 sm:block sm:h-12"
            >
              Buscar
            </button>
          </div>
        </form>

        <ul className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2.5">
          {SUGERENCIAS.map((s) => (
            <li key={s}>
              <Link
                href={`/buscar?q=${encodeURIComponent(s)}`}
                className="inline-block rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm text-white/85 transition hover:border-white/25 hover:bg-white/10 sm:text-[15px]"
              >
                {s}
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/55">
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="size-4 text-emerald-400" aria-hidden /> Perfiles verificados
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="size-4 text-emerald-400" aria-hidden /> Sin comisiones
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="size-4 text-emerald-400" aria-hidden /> Reseñas reales
          </span>
        </p>
      </div>
    </section>
  )
}
