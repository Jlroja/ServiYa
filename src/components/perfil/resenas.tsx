import { MessageSquareQuote } from 'lucide-react'
import { fechaCorta } from '@/lib/fechas'
import type { PerfilTrabajador } from '@/lib/trabajador/cargar-perfil'
import { Estrellas, FotoPerfil, plural } from './ui'

/** Promedio grande + barras por número de estrellas. */
export function ResumenResenas({ p }: { p: PerfilTrabajador }) {
  const total = p.resenas.length
  const conteo = [5, 4, 3, 2, 1].map((n) => ({ n, c: p.resenas.filter((r) => r.calificacion === n).length }))

  return (
    <div className="flex items-center gap-6">
      <div className="text-center">
        <p className="text-5xl font-extrabold tabular-nums tracking-tight">{total ? p.promedio.toFixed(1) : '—'}</p>
        <Estrellas valor={p.promedio} />
        <p className="mt-1 text-xs text-white/50">{plural(total, 'reseña', 'reseñas')}</p>
      </div>
      <ul className="flex-1 space-y-1.5">
        {conteo.map(({ n, c }) => (
          <li key={n} className="flex items-center gap-2 text-xs text-white/55">
            <span className="w-3 tabular-nums">{n}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <span
                className="block h-full rounded-full bg-amber-400"
                style={{ width: total ? `${(c / total) * 100}%` : 0 }}
              />
            </span>
            <span className="w-5 text-right tabular-nums">{c}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ListaResenas({ resenas, limite }: { resenas: PerfilTrabajador['resenas']; limite?: number }) {
  const lista = limite ? resenas.slice(0, limite) : resenas
  if (!lista.length) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-white/50">
        <MessageSquareQuote className="size-8 text-white/25" aria-hidden />
        Aún no hay reseñas.
      </div>
    )
  }
  return (
    <ul className="divide-y divide-white/10">
      {lista.map((r) => (
        <li key={r.id} className="py-5 first:pt-0 last:pb-0">
          <div className="flex items-center gap-3">
            <FotoPerfil
              nombre={r.cliente?.nombre_completo ?? 'Cliente'}
              url={r.cliente?.avatar_url ?? null}
              className="size-10 text-sm"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{r.cliente?.nombre_completo ?? 'Cliente'}</p>
              <p className="text-xs text-white/45">{fechaCorta(r.created_at)}</p>
            </div>
            <Estrellas valor={r.calificacion} className="size-3.5" />
          </div>
          {r.comentario && <p className="mt-3 text-[15px] leading-relaxed text-white/80">{r.comentario}</p>}
        </li>
      ))}
    </ul>
  )
}
