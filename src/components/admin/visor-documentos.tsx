'use client'

import { ChevronLeft, ChevronRight, ImageOff, X, ZoomIn, ZoomOut } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

export type Documento = { titulo: string; url: string | null }

/** Miniaturas de los documentos; al tocarlas se abren grandes con zoom. */
export function VisorDocumentos({ documentos }: { documentos: Documento[] }) {
  const [abierto, setAbierto] = useState<number | null>(null)
  const [zoom, setZoom] = useState(false)
  const disponibles = documentos.map((d, i) => ({ ...d, i })).filter((d) => d.url)

  const ir = (paso: 1 | -1) => {
    if (abierto === null) return
    const pos = disponibles.findIndex((d) => d.i === abierto)
    const sig = disponibles[(pos + paso + disponibles.length) % disponibles.length]
    setAbierto(sig.i)
    setZoom(false)
  }

  useEffect(() => {
    if (abierto === null) return
    const teclas = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAbierto(null)
      if (e.key === 'ArrowRight') ir(1)
      if (e.key === 'ArrowLeft') ir(-1)
    }
    document.addEventListener('keydown', teclas)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', teclas)
      document.body.style.overflow = ''
    }
  })

  const actual = abierto !== null ? documentos[abierto] : null

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        {documentos.map((d, i) => (
          <figure key={d.titulo}>
            {d.url ? (
              <button
                type="button"
                onClick={() => {
                  setAbierto(i)
                  setZoom(false)
                }}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg border bg-muted"
                aria-label={`Ampliar ${d.titulo}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- URL firmada temporal de Storage */}
                <img src={d.url} alt={d.titulo} className="size-full object-cover transition duration-300 group-hover:scale-105" />
                <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <ZoomIn className="size-6 text-white" aria-hidden />
                </span>
              </button>
            ) : (
              <div className="grid aspect-[4/3] place-items-center rounded-lg border border-dashed bg-muted/50 text-muted-foreground">
                <span className="flex flex-col items-center gap-1 text-xs">
                  <ImageOff className="size-5" aria-hidden /> No subido
                </span>
              </div>
            )}
            <figcaption className="mt-1.5 text-xs text-muted-foreground">{d.titulo}</figcaption>
          </figure>
        ))}
      </div>

      {actual?.url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={actual.titulo}
          className="fixed inset-0 z-[60] flex flex-col bg-black/90 animate-in fade-in duration-200"
        >
          <div className="flex items-center justify-between gap-3 p-4 text-white">
            <p className="font-medium">{actual.titulo}</p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => !z)}
                className="grid size-10 place-items-center rounded-full hover:bg-white/10"
                aria-label={zoom ? 'Alejar' : 'Acercar'}
              >
                {zoom ? <ZoomOut className="size-5" /> : <ZoomIn className="size-5" />}
              </button>
              <button
                type="button"
                onClick={() => setAbierto(null)}
                className="grid size-10 place-items-center rounded-full hover:bg-white/10"
                aria-label="Cerrar"
              >
                <X className="size-5" />
              </button>
            </div>
          </div>
          <div className={cn('relative flex-1', zoom ? 'overflow-auto' : 'grid place-items-center overflow-hidden p-4')}>
            {/* eslint-disable-next-line @next/next/no-img-element -- URL firmada temporal de Storage */}
            <img
              src={actual.url}
              alt={actual.titulo}
              onClick={() => setZoom((z) => !z)}
              className={cn(
                'select-none',
                zoom ? 'max-w-none cursor-zoom-out' : 'max-h-full max-w-full cursor-zoom-in object-contain',
              )}
              style={zoom ? { width: '200%' } : undefined}
            />
          </div>
          {disponibles.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => ir(-1)}
                className="absolute left-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Anterior"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => ir(1)}
                className="absolute right-4 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
                aria-label="Siguiente"
              >
                <ChevronRight className="size-6" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}
