'use client'

import { Check, Loader2, Pencil, Plus, X } from 'lucide-react'
import { useState, useTransition } from 'react'
import { activarServicio, guardarServicio } from '@/app/admin/acciones'
import { CategoriaIcono, NOMBRES_ICONOS } from '@/components/categoria-icono'
import { cn } from '@/lib/utils'
import { BOTON_PRIMARIO, BOTON_SECUNDARIO } from './ui'

export type FilaServicio = {
  id: number
  nombre: string
  slug: string
  descripcion: string | null
  icono: string | null
  activa: boolean
  trabajadores: number
  imagen: string | null
}

type Borrador = { nombre: string; descripcion: string; icono: string }

export function TablaServicios({ servicios }: { servicios: FilaServicio[] }) {
  const [editando, setEditando] = useState<number | 'nuevo' | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button type="button" onClick={() => setEditando('nuevo')} className={BOTON_PRIMARIO}>
          <Plus className="size-4" aria-hidden /> Nuevo servicio
        </button>
      </div>

      {editando === 'nuevo' && (
        <Editor
          inicial={{ nombre: '', descripcion: '', icono: 'wrench' }}
          servicioId={null}
          onCerrar={() => setEditando(null)}
        />
      )}

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Servicio</th>
              <th className="px-4 py-3 font-medium">Descripción</th>
              <th className="px-4 py-3 text-right font-medium">Trabajadores</th>
              <th className="px-4 py-3 font-medium">Visible</th>
              <th className="px-4 py-3">
                <span className="sr-only">Editar</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {servicios.map((s) =>
              editando === s.id ? (
                <tr key={s.id}>
                  <td colSpan={5} className="p-3">
                    <Editor
                      inicial={{ nombre: s.nombre, descripcion: s.descripcion ?? '', icono: s.icono ?? 'wrench' }}
                      servicioId={s.id}
                      onCerrar={() => setEditando(null)}
                    />
                  </td>
                </tr>
              ) : (
                <tr key={s.id} className={cn('transition hover:bg-accent/40', !s.activa && 'opacity-60')}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {s.imagen ? (
                        // eslint-disable-next-line @next/next/no-img-element -- miniatura local
                        <img src={s.imagen} alt="" className="size-10 rounded-lg object-cover ring-1 ring-border" />
                      ) : (
                        <span className="grid size-10 place-items-center rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                          <CategoriaIcono nombre={s.icono} className="size-5" />
                        </span>
                      )}
                      <span>
                        <span className="flex items-center gap-1.5 font-medium">
                          <CategoriaIcono nombre={s.icono} className="size-3.5 text-muted-foreground" />
                          {s.nombre}
                        </span>
                        <span className="block font-mono text-xs text-muted-foreground">{s.slug}</span>
                      </span>
                    </div>
                  </td>
                  <td className="max-w-xs px-4 py-3 text-muted-foreground">
                    <span className="line-clamp-2">{s.descripcion || '—'}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold tabular-nums">{s.trabajadores}</td>
                  <td className="px-4 py-3">
                    <Interruptor id={s.id} activa={s.activa} nombre={s.nombre} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setEditando(s.id)}
                      className="grid size-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
                      aria-label={`Editar ${s.nombre}`}
                    >
                      <Pencil className="size-4" />
                    </button>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Interruptor({ id, activa, nombre }: { id: number; activa: boolean; nombre: string }) {
  const [pendiente, iniciar] = useTransition()
  const [valor, setValor] = useState(activa)
  return (
    <button
      type="button"
      role="switch"
      aria-checked={valor}
      aria-label={`${nombre} visible para los usuarios`}
      disabled={pendiente}
      onClick={() =>
        iniciar(async () => {
          setValor(!valor)
          const r = await activarServicio(id, !valor)
          if (!r.ok) setValor(valor)
        })
      }
      className={cn(
        'relative h-6 w-11 rounded-full transition disabled:opacity-60',
        valor ? 'bg-emerald-600' : 'bg-muted-foreground/30',
      )}
    >
      <span
        className={cn(
          'absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform',
          valor && 'translate-x-5',
        )}
      />
    </button>
  )
}

function Editor({
  inicial,
  servicioId,
  onCerrar,
}: {
  inicial: Borrador
  servicioId: number | null
  onCerrar: () => void
}) {
  const [b, setB] = useState(inicial)
  const [error, setError] = useState<string>()
  const [pendiente, iniciar] = useTransition()

  const guardar = (e: React.FormEvent) => {
    e.preventDefault()
    iniciar(async () => {
      setError(undefined)
      const r = await guardarServicio(servicioId, b)
      if (r.ok) onCerrar()
      else setError(r.error)
    })
  }

  return (
    <form onSubmit={guardar} className="space-y-4 rounded-xl border bg-card p-4 shadow-sm animate-in fade-in slide-in-from-top-1">
      <p className="text-sm font-semibold">{servicioId === null ? 'Nuevo servicio' : `Editar ${inicial.nombre}`}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-xs text-muted-foreground">Nombre</span>
          <input
            autoFocus
            value={b.nombre}
            onChange={(e) => setB({ ...b, nombre: e.target.value })}
            maxLength={60}
            className="h-9 w-full rounded-lg border bg-background px-3 outline-none ring-ring/40 focus:ring-2"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-xs text-muted-foreground">Descripción corta</span>
          <input
            value={b.descripcion}
            onChange={(e) => setB({ ...b, descripcion: e.target.value })}
            maxLength={200}
            className="h-9 w-full rounded-lg border bg-background px-3 outline-none ring-ring/40 focus:ring-2"
          />
        </label>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-xs text-muted-foreground">Ícono</legend>
        <div className="flex flex-wrap gap-1.5">
          {NOMBRES_ICONOS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setB({ ...b, icono: n })}
              aria-pressed={b.icono === n}
              aria-label={n}
              title={n}
              className={cn(
                'grid size-9 place-items-center rounded-lg border transition hover:bg-accent',
                b.icono === n && 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
              )}
            >
              <CategoriaIcono nombre={n} className="size-4" />
            </button>
          ))}
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={pendiente} className={BOTON_PRIMARIO}>
          {pendiente ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
          Guardar
        </button>
        <button type="button" onClick={onCerrar} className={BOTON_SECUNDARIO}>
          <X className="size-4" /> Cancelar
        </button>
      </div>
    </form>
  )
}
