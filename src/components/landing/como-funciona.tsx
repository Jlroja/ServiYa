import { MessageCircle, Search, Star } from 'lucide-react'

const PASOS = [
  {
    Icono: Search,
    titulo: 'Busca',
    texto: 'Escribe lo que necesitas o elige una categoría. Te mostramos a los trabajadores más cercanos.',
  },
  {
    Icono: Star,
    titulo: 'Compara',
    texto: 'Revisa fotos de trabajos anteriores, calificaciones y reseñas de otros clientes.',
  },
  {
    Icono: MessageCircle,
    titulo: 'Contacta',
    texto: 'Escríbele directo por el chat, acuerda los detalles y califica el servicio al terminar.',
  },
]

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">Así de fácil funciona</h2>
        <ol className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-3">
          {PASOS.map(({ Icono, titulo, texto }, i) => (
            <li
              key={titulo}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-white/20 hover:bg-white/[0.05]"
            >
              <span
                className="pointer-events-none absolute -right-2 -top-6 text-8xl font-extrabold text-white/[0.04]"
                aria-hidden
              >
                {i + 1}
              </span>
              <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20">
                <Icono className="size-5" aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-semibold">
                <span className="sr-only">Paso {i + 1}: </span>
                {titulo}
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-white/60">{texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
