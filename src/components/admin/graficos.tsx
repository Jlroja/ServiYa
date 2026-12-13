'use client'

import Link from 'next/link'
import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { ESTADOS_TRABAJADOR } from './ui'

/* ------------------------------------------------------------------ */
/* Tooltip que sigue al puntero dentro de un contenedor                */
/* ------------------------------------------------------------------ */

function useTooltip() {
  const ref = useRef<HTMLDivElement>(null)
  const [tip, setTip] = useState<{ x: number; y: number; contenido: ReactNode } | null>(null)
  const mover = (e: PointerEvent, contenido: ReactNode) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    setTip({ x: e.clientX - r.left, y: e.clientY - r.top, contenido })
  }
  const ocultar = () => setTip(null)
  const nodo = tip && (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg"
      style={{ left: tip.x, top: tip.y }}
    >
      {tip.contenido}
    </div>
  )
  return { ref, mover, ocultar, nodo }
}

/* ------------------------------------------------------------------ */
/* Barra segmentada delgada + lista con cifras (parte de un todo)      */
/* ------------------------------------------------------------------ */

/** Solo datos serializables: el texto, color e ícono salen de ESTADOS_TRABAJADOR. */
export type Segmento = {
  clave: keyof typeof ESTADOS_TRABAJADOR
  valor: number
  href?: string
}

export function BarraSegmentada({ segmentos: datos, total }: { segmentos: Segmento[]; total: number }) {
  const { ref, mover, ocultar, nodo } = useTooltip()
  const segmentos = datos.map((d) => ({ ...d, ...ESTADOS_TRABAJADOR[d.clave] }))
  const visibles = segmentos.filter((s) => s.valor > 0)
  const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0)

  return (
    <div>
      <div ref={ref} className="relative">
        {total === 0 ? (
          <div className="h-2.5 rounded-full bg-muted" />
        ) : (
          <div className="flex h-2.5 gap-0.5" role="img" aria-label={visibles.map((s) => `${s.texto}: ${s.valor}`).join(', ')}>
            {visibles.map((s) => (
              <div
                key={s.clave}
                onPointerMove={(e) =>
                  mover(
                    e,
                    <span className="flex items-center gap-2">
                      <span className="size-2 rounded-full" style={{ background: s.color }} />
                      <span className="font-medium">{s.texto}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {s.valor} · {pct(s.valor)}%
                      </span>
                    </span>,
                  )
                }
                onPointerLeave={ocultar}
                className="h-full rounded-[4px] transition-opacity hover:opacity-80"
                style={{ flexGrow: s.valor, flexBasis: 0, background: s.color }}
              />
            ))}
          </div>
        )}
        {nodo}
      </div>

      <ul className="mt-5 space-y-1">
        {segmentos.map((s) => {
          const Icono = s.icono
          const fila = (
            <>
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
              <Icono className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="flex-1 text-sm">{s.texto}</span>
              <span className="text-sm font-semibold tabular-nums">{s.valor}</span>
              <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">{pct(s.valor)}%</span>
            </>
          )
          return (
            <li key={s.clave}>
              {s.href ? (
                <Link href={s.href} className="-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-accent">
                  {fila}
                </Link>
              ) : (
                <div className="flex items-center gap-2.5 py-1.5">{fila}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Barras horizontales ordenadas (un solo color)                       */
/* ------------------------------------------------------------------ */

export function BarrasRanking({
  filas,
  unidad,
  vacio,
}: {
  filas: { clave: string; texto: string; valor: number; detalle?: string }[]
  unidad: [singular: string, plural: string]
  vacio: string
}) {
  const { ref, mover, ocultar, nodo } = useTooltip()
  const max = Math.max(1, ...filas.map((f) => f.valor))
  const total = filas.reduce((s, f) => s + f.valor, 0)

  if (filas.length === 0) return <p className="py-8 text-center text-sm text-muted-foreground">{vacio}</p>

  return (
    <div ref={ref} className="relative">
      <ul className="space-y-3">
        {filas.map((f) => (
          <li
            key={f.clave}
            onPointerMove={(e) =>
              mover(
                e,
                <span>
                  <span className="font-medium">{f.texto}</span>
                  <span className="ml-2 tabular-nums text-muted-foreground">
                    {f.valor} {f.valor === 1 ? unidad[0] : unidad[1]}
                    {total > 0 && ` · ${Math.round((f.valor / total) * 100)}%`}
                  </span>
                  {f.detalle && <span className="mt-0.5 block text-muted-foreground">{f.detalle}</span>}
                </span>,
              )
            }
            onPointerLeave={ocultar}
            className="group grid cursor-default grid-cols-[minmax(0,9rem)_1fr_2rem] items-center gap-3 sm:grid-cols-[minmax(0,12rem)_1fr_2.5rem]"
          >
            <span className="truncate text-sm">{f.texto}</span>
            <span className="h-2 rounded-[4px] bg-muted">
              <span
                className="block h-full rounded-[4px] bg-emerald-500 transition-[filter] group-hover:brightness-110 dark:bg-emerald-400"
                style={{ width: `${(f.valor / max) * 100}%` }}
              />
            </span>
            <span className="text-right text-sm font-semibold tabular-nums">{f.valor}</span>
          </li>
        ))}
      </ul>
      {nodo}
    </div>
  )
}

/** Medidor delgado: una proporción contra su total. */
export function Medidor({ valor, total, className }: { valor: number; total: number; className?: string }) {
  const pct = total ? Math.min(100, (valor / total) * 100) : 0
  return (
    <div className={cn('h-1 rounded-full bg-muted', className)} role="meter" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400" style={{ width: `${pct}%` }} />
    </div>
  )
}
