'use client'

import { MapPin, MessageCircle, MousePointerClick, Search, SendHorizontal, Star } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------ */
/* Tarjeta con inclinación 3D y luz que sigue al mouse                 */
/* ------------------------------------------------------------------ */

const sinMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function TarjetaInteractiva({
  paso,
  Icono,
  titulo,
  texto,
  children,
  onActiva,
}: {
  paso: number
  Icono: typeof Search
  titulo: string
  texto: string
  children: ReactNode
  onActiva?: (activa: boolean) => void
}) {
  const ref = useRef<HTMLLIElement>(null)

  const mover = (e: PointerEvent<HTMLLIElement>) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse' || sinMovimiento()) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width // 0 → 1
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${(x - 0.5) * 14}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * 12}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }

  const soltar = () => {
    ref.current?.style.setProperty('--rx', '0deg')
    ref.current?.style.setProperty('--ry', '0deg')
    onActiva?.(false)
  }

  return (
    <li
      ref={ref}
      onPointerMove={mover}
      onPointerEnter={() => onActiva?.(true)}
      onPointerLeave={soltar}
      className="group/tarjeta relative rounded-3xl [perspective:1000px]"
    >
      <div
        className="relative h-full rounded-3xl border border-white/10 bg-white/[0.03] p-5 transition-[transform,border-color,background-color] duration-300 ease-out [transform-style:preserve-3d] group-hover/tarjeta:border-emerald-400/30 group-hover/tarjeta:bg-white/[0.05] sm:p-6"
        style={{ transform: 'rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))' }}
      >
        {/* Luz que sigue al cursor */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover/tarjeta:opacity-100"
          style={{
            background:
              'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(16,185,129,0.16), transparent 45%)',
          }}
        />
        {/* Número grande de fondo */}
        <span
          aria-hidden
          className="pointer-events-none absolute right-5 top-2 text-8xl font-extrabold text-white/[0.04] transition-colors duration-300 group-hover/tarjeta:text-emerald-300/10"
        >
          {paso}
        </span>

        {/* Demo: "flota" por encima de la tarjeta */}
        <div className="relative h-52 [transform:translateZ(40px)]">{children}</div>

        <div className="relative mt-5 flex items-center gap-3 [transform:translateZ(25px)]">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20">
            <Icono className="size-5" aria-hidden />
          </span>
          <h3 className="text-lg font-semibold">
            <span className="sr-only">Paso {paso}: </span>
            {titulo}
          </h3>
        </div>
        <p className="relative mt-2.5 text-[15px] leading-relaxed text-white/60 [transform:translateZ(15px)]">
          {texto}
        </p>
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* Demo 1 · Busca                                                      */
/* ------------------------------------------------------------------ */

const BUSQUEDAS = {
  Electricista: [
    { nombre: 'Andrés R.', km: '0,8', nota: '4,9' },
    { nombre: 'Luisa P.', km: '1,4', nota: '4,8' },
  ],
  Plomero: [
    { nombre: 'Jorge M.', km: '0,5', nota: '4,7' },
    { nombre: 'Camilo T.', km: '2,1', nota: '4,9' },
  ],
  Jardinero: [
    { nombre: 'Marta G.', km: '1,1', nota: '5,0' },
    { nombre: 'Felipe S.', km: '1,9', nota: '4,6' },
  ],
} as const
type Oficio = keyof typeof BUSQUEDAS
const OFICIOS = Object.keys(BUSQUEDAS) as Oficio[]

function DemoBusca({ pausada }: { pausada: boolean }) {
  const [oficio, setOficio] = useState<Oficio>('Electricista')
  const [manual, setManual] = useState(false)

  // Cambia sola de búsqueda hasta que el usuario elija una o pase el mouse.
  useEffect(() => {
    if (manual || pausada || sinMovimiento()) return
    const id = setInterval(() => {
      setOficio((o) => OFICIOS[(OFICIOS.indexOf(o) + 1) % OFICIOS.length])
    }, 2800)
    return () => clearInterval(id)
  }, [manual, pausada])

  return (
    <div className="flex h-full flex-col rounded-2xl bg-[#0b1d17] p-3 ring-1 ring-white/10 shadow-2xl shadow-black/40">
      <div className="flex items-center gap-2 rounded-xl bg-white/[0.06] px-3 py-2 ring-1 ring-white/10">
        <Search className="size-4 shrink-0 text-white/50" aria-hidden />
        <span
          key={oficio}
          className="inline-block overflow-hidden whitespace-nowrap font-mono text-sm text-white"
          style={{ width: `${oficio.length}ch`, animation: `escribir 0.6s steps(${oficio.length}) both` }}
        >
          {oficio.toLowerCase()}
        </span>
        <span className="cursor-parpadea -ml-1 h-4 w-px bg-emerald-300" aria-hidden />
      </div>

      <div className="mt-2.5 flex gap-1.5" role="group" aria-label="Prueba una búsqueda">
        {OFICIOS.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              setManual(true)
              setOficio(o)
            }}
            aria-pressed={o === oficio}
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-medium ring-1 transition',
              o === oficio
                ? 'bg-emerald-400 text-[#07130f] ring-emerald-400'
                : 'text-white/70 ring-white/15 hover:bg-white/10 hover:text-white',
            )}
          >
            {o}
          </button>
        ))}
      </div>

      <ul key={oficio} className="mt-2.5 space-y-1.5" aria-live="polite">
        {BUSQUEDAS[oficio].map((t, i) => (
          <li
            key={t.nombre}
            className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] px-2.5 py-2 animate-in fade-in slide-in-from-bottom-2 fill-mode-both"
            style={{ animationDelay: `${450 + i * 120}ms` }}
          >
            <span className="grid size-7 place-items-center rounded-full bg-emerald-500/20 text-xs font-semibold text-emerald-200">
              {t.nombre[0]}
            </span>
            <span className="flex-1 text-sm">{t.nombre}</span>
            <span className="flex items-center gap-0.5 text-xs text-white/55">
              <MapPin className="size-3" aria-hidden />
              {t.km} km
            </span>
            <span className="flex items-center gap-0.5 text-xs text-amber-300">
              <Star className="size-3 fill-current" aria-hidden />
              {t.nota}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Demo 2 · Compara                                                    */
/* ------------------------------------------------------------------ */

const ETIQUETAS = ['', 'Malo', 'Regular', 'Bueno', 'Muy bueno', '¡Excelente!']

function DemoCompara() {
  const [nota, setNota] = useState(0)
  const [hover, setHover] = useState(0)
  const vista = hover || nota

  return (
    <div className="flex h-full flex-col rounded-2xl bg-[#0b1d17] p-3 ring-1 ring-white/10 shadow-2xl shadow-black/40">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-full bg-linear-to-br from-emerald-400 to-teal-600 text-sm font-bold text-[#07130f]">
          AR
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold">Andrés R.</p>
          <p className="text-xs text-white/55">Electricista · {128 + (nota ? 1 : 0)} reseñas</p>
        </div>
        <span className="rounded-full bg-emerald-400/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
          Verificado
        </span>
      </div>

      {/* Fotos de trabajos anteriores */}
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {['electricista', 'tecnico-aire-acondicionado', 'tecnico-computadores'].map((s) => (
          <div
            key={s}
            className="aspect-[4/3] rounded-lg bg-cover bg-center ring-1 ring-white/10 transition-transform duration-300 hover:scale-105"
            style={{ backgroundImage: `url(/servicios/${s}.webp)` }}
            aria-hidden
          />
        ))}
      </div>

      <div className="mt-auto pt-3">
        <p className="text-xs text-white/55">Califícalo tú:</p>
        <div className="mt-1 flex items-center gap-1" onPointerLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onPointerEnter={() => setHover(n)}
              onClick={() => setNota(n)}
              aria-label={`${n} estrella${n > 1 ? 's' : ''}`}
              aria-pressed={nota === n}
              className="rounded p-0.5 transition-transform hover:scale-125 active:scale-90"
            >
              <Star
                className={cn(
                  'size-6 transition-colors',
                  n <= vista ? 'fill-amber-300 text-amber-300' : 'text-white/25',
                )}
                aria-hidden
              />
            </button>
          ))}
          <span className="ml-2 text-sm font-medium text-amber-200" aria-live="polite">
            {ETIQUETAS[vista]}
          </span>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Demo 3 · Contacta                                                   */
/* ------------------------------------------------------------------ */

const RESPUESTAS: Record<string, string> = {
  '¿Puedes venir hoy?': 'Claro, puedo pasar a las 4:00 p. m.',
  '¿Cuánto cobras?': 'Depende del trabajo. Te envío la cotización por aquí.',
  '¡Listo, gracias!': '¡Con gusto! No olvides calificarme.',
}

type Mensaje = { id: number; mio: boolean; texto: string }

function DemoContacta() {
  const [mensajes, setMensajes] = useState<Mensaje[]>([
    { id: 0, mio: false, texto: '¡Hola! ¿En qué te puedo ayudar?' },
  ])
  const [escribiendo, setEscribiendo] = useState(false)
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined)
  const listaRef = useRef<HTMLDivElement>(null)

  useEffect(() => () => clearTimeout(temporizador.current), [])
  useEffect(() => {
    // Solo baja el scroll del chat, no el de la página.
    const lista = listaRef.current
    lista?.scrollTo({ top: lista.scrollHeight, behavior: 'smooth' })
  }, [mensajes, escribiendo])

  const enviar = (texto: string) => {
    if (escribiendo) return
    setMensajes((m) => [...m, { id: Date.now(), mio: true, texto }])
    setEscribiendo(true)
    temporizador.current = setTimeout(() => {
      setEscribiendo(false)
      setMensajes((m) => [...m, { id: Date.now(), mio: false, texto: RESPUESTAS[texto] }])
    }, 1100)
  }

  return (
    <div className="flex h-full flex-col rounded-2xl bg-[#0b1d17] p-3 ring-1 ring-white/10 shadow-2xl shadow-black/40">
      <div ref={listaRef} className="no-scrollbar flex-1 space-y-1.5 overflow-y-auto" aria-live="polite">
        {mensajes.map((m) => (
          <p
            key={m.id}
            className={cn(
              'w-fit max-w-[85%] rounded-2xl px-3 py-1.5 text-[13px] leading-snug animate-in fade-in zoom-in-95',
              m.mio
                ? 'ml-auto rounded-br-md bg-emerald-400 text-[#07130f] slide-in-from-right-2'
                : 'rounded-bl-md bg-white/10 slide-in-from-left-2',
            )}
          >
            {m.texto}
          </p>
        ))}
        {escribiendo && (
          <p className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white/10 px-3 py-2.5" aria-label="Escribiendo">
            {[0, 150, 300].map((d) => (
              <span
                key={d}
                className="size-1.5 animate-bounce rounded-full bg-white/60"
                style={{ animationDelay: `${d}ms` }}
              />
            ))}
          </p>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {Object.keys(RESPUESTAS).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => enviar(t)}
            disabled={escribiendo}
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-white/80 ring-1 ring-white/15 transition hover:bg-emerald-400 hover:text-[#07130f] hover:ring-emerald-400 active:scale-95 disabled:opacity-40"
          >
            {t}
            <SendHorizontal className="size-3" aria-hidden />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Sección                                                             */
/* ------------------------------------------------------------------ */

export function ComoFunciona() {
  const [buscaActiva, setBuscaActiva] = useState(false)

  return (
    <section id="como-funciona" className="scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Así de fácil funciona</h2>
            <p className="mt-1.5 text-white/60">Tres pasos y listo. Pruébalos aquí mismo.</p>
          </div>
          <p className="flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1.5 text-sm text-emerald-200 ring-1 ring-emerald-400/20">
            <MousePointerClick className="size-4" aria-hidden />
            Toca y mueve las tarjetas
          </p>
        </div>

        <ol className="relative mt-8 grid gap-5 md:grid-cols-3">
          {/* Línea que une los pasos */}
          <span
            aria-hidden
            className="pointer-events-none absolute left-[16%] right-[16%] top-28 hidden h-px bg-linear-to-r from-transparent via-emerald-400/40 to-transparent md:block"
          />
          <TarjetaInteractiva
            paso={1}
            Icono={Search}
            titulo="Busca"
            texto="Escribe lo que necesitas o elige una categoría. Te mostramos a los trabajadores más cercanos."
            onActiva={setBuscaActiva}
          >
            <DemoBusca pausada={buscaActiva} />
          </TarjetaInteractiva>
          <TarjetaInteractiva
            paso={2}
            Icono={Star}
            titulo="Compara"
            texto="Revisa fotos de trabajos anteriores, calificaciones y reseñas de otros clientes."
          >
            <DemoCompara />
          </TarjetaInteractiva>
          <TarjetaInteractiva
            paso={3}
            Icono={MessageCircle}
            titulo="Contacta"
            texto="Escríbele directo por el chat, acuerda los detalles y califica el servicio al terminar."
          >
            <DemoContacta />
          </TarjetaInteractiva>
        </ol>
      </div>
    </section>
  )
}
