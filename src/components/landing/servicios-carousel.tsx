'use client'

import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CategoriaIcono } from '@/components/categoria-icono'

export type ServicioCarousel = {
  id: number
  nombre: string
  slug: string
  descripcion: string | null
  icono: string | null
  imagen: string | null
}

export function ServiciosCarousel({ servicios }: { servicios: ServicioCarousel[] }) {
  const pistaRef = useRef<HTMLUListElement>(null)
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(1)

  /** Cuántas tarjetas caben completas y cuánto mide un "paso" (esas tarjetas + sus espacios). */
  const geometria = useCallback(() => {
    const pista = pistaRef.current
    const tarjeta = pista?.firstElementChild as HTMLElement | null
    if (!pista || !tarjeta) return null
    const espacio = parseFloat(getComputedStyle(pista).columnGap) || 0
    const anchoTarjeta = tarjeta.offsetWidth + espacio
    const visibles = Math.max(1, Math.floor((pista.clientWidth + espacio) / anchoTarjeta))
    return { pista, paso: visibles * anchoTarjeta, visibles }
  }, [])

  const medir = useCallback(() => {
    const g = geometria()
    if (!g) return
    const { pista, paso, visibles } = g
    const total = Math.max(1, Math.ceil((servicios.length - visibles) / visibles) + 1)
    const alFinal = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 4
    setTotalPaginas(total)
    setPagina(alFinal ? total : Math.min(total, Math.round(pista.scrollLeft / paso) + 1))
  }, [geometria, servicios.length])

  useEffect(() => {
    const pista = pistaRef.current
    if (!pista) return
    medir()
    const observador = new ResizeObserver(medir)
    observador.observe(pista)
    pista.addEventListener('scroll', medir, { passive: true })
    return () => {
      observador.disconnect()
      pista.removeEventListener('scroll', medir)
    }
  }, [medir])

  const mover = (direccion: 1 | -1) => {
    const g = geometria()
    if (!g) return
    g.pista.scrollBy({ left: direccion * g.paso, behavior: 'smooth' })
  }

  return (
    <section
      id="servicios"
      aria-roledescription="carrusel"
      aria-label="Servicios"
      className="scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Servicios</h2>
            <p className="mt-1.5 text-white/60">Elige un oficio y conoce a los mejores de tu zona.</p>
          </div>

          <div className="flex shrink-0 items-center rounded-full border border-white/20 p-1">
            <button
              type="button"
              onClick={() => mover(-1)}
              disabled={pagina <= 1}
              aria-label="Servicios anteriores"
              className="grid size-9 place-items-center rounded-full transition hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronLeft className="size-5" />
            </button>
            <span className="min-w-14 text-center text-sm tabular-nums text-white/80" aria-live="polite">
              {pagina} de {totalPaginas}
            </span>
            <button
              type="button"
              onClick={() => mover(1)}
              disabled={pagina >= totalPaginas}
              aria-label="Más servicios"
              className="grid size-9 place-items-center rounded-full transition hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>

        <ul
          ref={pistaRef}
          className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 sm:mx-0 sm:scroll-px-0 sm:gap-5 sm:px-0"
        >
          {servicios.map((s, i) => (
            <li
              key={s.id}
              className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]"
            >
              <Link href={`/buscar?categoria=${s.slug}`} className="group block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10">
                  {s.imagen ? (
                    <Image
                      src={s.imagen}
                      alt={s.nombre}
                      fill
                      priority={i < 2}
                      sizes="(max-width: 640px) 78vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 280px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    // Sin foto todavía: degradado verde con el ícono grande.
                    <div className="absolute inset-0 grid place-items-center bg-linear-to-br from-emerald-500/25 via-teal-700/15 to-transparent transition-transform duration-500 group-hover:scale-105">
                      <CategoriaIcono nombre={s.icono} className="size-16 text-white/35" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/0 to-black/10" />
                  <span className="absolute left-3 top-3 grid size-10 place-items-center rounded-xl bg-black/35 ring-1 ring-white/20 backdrop-blur-md">
                    <CategoriaIcono nombre={s.icono} className="size-5 text-white" />
                  </span>
                  <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white text-[#07130f] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </div>
                <h3 className="mt-3.5 text-lg font-semibold">{s.nombre}</h3>
                <p className="mt-0.5 line-clamp-2 text-[15px] text-white/55">{s.descripcion}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
