import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { imagenTrabajador } from '@/lib/landing-imagenes'

const ROTACIONES = ['-rotate-6', 'rotate-3', '-rotate-2', 'rotate-6']

export function CtaTrabajadores() {
  return (
    <section id="trabajadores" className="scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl border border-white/10 bg-linear-to-r from-emerald-500/10 via-white/[0.03] to-transparent p-6 sm:p-8 md:flex-row md:items-center md:gap-8">
        <div className="flex shrink-0 -space-x-4" aria-hidden>
          {[1, 2, 3, 4].map((n, i) => (
            <div
              key={n}
              className={`relative size-14 overflow-hidden rounded-xl ring-2 ring-[#07130f] sm:size-16 ${ROTACIONES[i]}`}
              style={{ zIndex: i === 2 ? 10 : i }}
            >
              <Image src={imagenTrabajador(n)} alt="" fill sizes="64px" className="object-cover" />
            </div>
          ))}
        </div>

        <div className="flex-1">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
            ¿Eres trabajador? Haz crecer tu negocio
          </h2>
          <p className="mt-1.5 text-white/65">
            Crea tu perfil gratis, muestra tus trabajos y recibe clientes de tu zona sin pagar
            comisiones.
          </p>
        </div>

        <Link
          href="/registro?rol=trabajador"
          className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 font-semibold text-[#07130f] transition hover:bg-emerald-400"
        >
          Únete gratis
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </div>
    </section>
  )
}
