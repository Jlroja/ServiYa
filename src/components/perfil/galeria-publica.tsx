'use client'

import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type Foto = { id: number; url: string; descripcion: string | null }

/** Galería en mosaico; al tocar una foto se abre el visor a pantalla completa. */
export function GaleriaPublica({ fotos, nombre }: { fotos: Foto[]; nombre: string }) {
  const [abierta, setAbierta] = useState<number | null>(null)

  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3 [&>li]:mb-3 sm:[&>li]:mb-4">
        {fotos.map((f, i) => (
          <li key={f.id} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => setAbierta(i)}
              className="group relative block w-full overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- foto pública de Storage */}
              <img
                src={f.url}
                alt={f.descripcion ?? `Trabajo de ${nombre}`}
                loading={i < 4 ? 'eager' : 'lazy'}
                className="w-full transition duration-700 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-linear-to-t from-black/75 via-black/0 to-black/0 opacity-0 transition group-hover:opacity-100" />
              <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-full bg-black/50 opacity-0 backdrop-blur transition group-hover:opacity-100">
                <Expand className="size-4" aria-hidden />
              </span>
              {f.descripcion && (
                <span className="absolute inset-x-0 bottom-0 line-clamp-2 p-3 text-left text-sm text-white opacity-0 transition group-hover:opacity-100">
                  {f.descripcion}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {abierta !== null && (
        <Visor fotos={fotos} inicio={abierta} nombre={nombre} onCerrar={() => setAbierta(null)} />
      )}
    </>
  )
}

function Visor({
  fotos,
  inicio,
  nombre,
  onCerrar,
}: {
  fotos: Foto[]
  inicio: number
  nombre: string
  onCerrar: () => void
}) {
  const [i, setI] = useState(inicio)
  const toque = useRef<number | null>(null)
  const cerrar = useRef<HTMLButtonElement>(null)
  const f = fotos[i]
  const ir = (paso: number) => setI((n) => (n + paso + fotos.length) % fotos.length)

  useEffect(() => {
    cerrar.current?.focus()
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
      if (e.key === 'ArrowRight') setI((n) => (n + 1) % fotos.length)
      if (e.key === 'ArrowLeft') setI((n) => (n - 1 + fotos.length) % fotos.length)
    }
    const desborde = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', tecla)
    return () => {
      document.body.style.overflow = desborde
      window.removeEventListener('keydown', tecla)
    }
  }, [fotos.length, onCerrar])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Fotos de ${nombre}`}
      className="fixed inset-0 z-[60] flex flex-col bg-[#030806]/95 backdrop-blur-md animate-in fade-in duration-200"
      onTouchStart={(e) => (toque.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (toque.current === null) return
        const dx = e.changedTouches[0].clientX - toque.current
        if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1)
        toque.current = null
      }}
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-white/70 sm:px-6">
        <span className="tabular-nums">
          {i + 1} / {fotos.length}
        </span>
        <button
          ref={cerrar}
          type="button"
          onClick={onCerrar}
          className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          aria-label="Cerrar"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
        {/* eslint-disable-next-line @next/next/no-img-element -- foto pública de Storage */}
        <img
          key={f.id}
          src={f.url}
          alt={f.descripcion ?? `Trabajo de ${nombre}`}
          className="max-h-full max-w-full rounded-xl object-contain shadow-2xl animate-in fade-in zoom-in-95 duration-300"
        />
        {fotos.length > 1 && (
          <>
            <BotonVisor lado="izquierda" onClick={() => ir(-1)} />
            <BotonVisor lado="derecha" onClick={() => ir(1)} />
          </>
        )}
      </div>

      <div className="mx-auto w-full max-w-3xl px-4 pb-4 pt-4 text-center sm:px-6">
        <p className={cn('min-h-6 text-[15px] leading-relaxed', f.descripcion ? 'text-white/90' : 'text-white/40')}>
          {f.descripcion ?? 'Sin comentario'}
        </p>
        {fotos.length > 1 && (
          <div className="no-scrollbar mt-4 flex justify-center gap-2 overflow-x-auto">
            {fotos.map((m, n) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setI(n)}
                aria-label={`Ver foto ${n + 1}`}
                className={cn(
                  'size-12 shrink-0 overflow-hidden rounded-lg ring-2 transition',
                  n === i ? 'ring-emerald-400' : 'opacity-50 ring-transparent hover:opacity-100',
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- miniatura */}
                <img src={m.url} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BotonVisor({ lado, onClick }: { lado: 'izquierda' | 'derecha'; onClick: () => void }) {
  const Icono = lado === 'izquierda' ? ChevronLeft : ChevronRight
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={lado === 'izquierda' ? 'Foto anterior' : 'Foto siguiente'}
      className={cn(
        'absolute top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 sm:grid',
        lado === 'izquierda' ? 'left-4' : 'right-4',
      )}
    >
      <Icono className="size-6" />
    </button>
  )
}
