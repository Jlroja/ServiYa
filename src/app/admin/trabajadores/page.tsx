import { Search, Star, Wrench } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Avatar,
  Encabezado,
  ESTADOS_TRABAJADOR,
  estadoVisible,
  InsigniaEstado,
  Pestanas,
  Vacio,
} from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaCorta } from '@/lib/fechas'

export const metadata: Metadata = { title: 'Trabajadores' }

type Filtro = keyof typeof ESTADOS_TRABAJADOR | 'todos'
const FILTROS: Filtro[] = ['todos', 'aprobado', 'en_revision', 'incompleto', 'suspendido', 'rechazado']

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function Trabajadores({ searchParams }: PageProps<'/admin/trabajadores'>) {
  const params = await searchParams
  const pedido = primero(params.estado) as Filtro | undefined
  const filtro: Filtro = pedido && FILTROS.includes(pedido) ? pedido : 'todos'
  const q = (primero(params.q) ?? '').trim()

  const { supabase } = await exigirAdmin()
  const { data } = await supabase
    .from('trabajadores')
    .select(
      'id, estado, telefono, solicitud_enviada_en, oficio_propuesto, calificacion_promedio, total_resenas, created_at, categoria:categorias(nombre), perfil:perfiles!trabajadores_id_fkey(nombre_completo, avatar_url)',
    )
    .order('created_at', { ascending: false })

  const todos = (data ?? []).map((t) => ({ ...t, visible: estadoVisible(t) }))
  const normalizar = (s: string) =>
    s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const buscados = q
    ? todos.filter((t) =>
        normalizar(
          `${t.perfil?.nombre_completo} ${t.categoria?.nombre ?? t.oficio_propuesto} ${t.telefono}`,
        ).includes(normalizar(q)),
      )
    : todos
  const filas = filtro === 'todos' ? buscados : buscados.filter((t) => t.visible === filtro)

  const href = (f: Filtro) => {
    const u = new URLSearchParams()
    if (f !== 'todos') u.set('estado', f)
    if (q) u.set('q', q)
    const s = u.toString()
    return `/admin/trabajadores${s ? `?${s}` : ''}`
  }

  return (
    <>
      <Encabezado titulo="Trabajadores" descripcion="Todos los trabajadores registrados y su estado." />

      <form className="relative mb-4 max-w-md" action="/admin/trabajadores">
        {filtro !== 'todos' && <input type="hidden" name="estado" value={filtro} />}
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre, servicio o teléfono…"
          className="h-10 w-full rounded-lg border bg-card pl-9 pr-3 text-sm outline-none ring-ring/40 placeholder:text-muted-foreground focus:ring-2"
        />
      </form>

      <Pestanas
        activa={filtro}
        items={FILTROS.map((f) => ({
          valor: f,
          texto: f === 'todos' ? 'Todos' : ESTADOS_TRABAJADOR[f].texto,
          href: href(f),
          cantidad: f === 'todos' ? buscados.length : buscados.filter((t) => t.visible === f).length,
        }))}
      />

      {filtro === 'incompleto' && (
        <p className="mb-4 rounded-lg border bg-card px-4 py-3 text-sm text-muted-foreground">
          Para eliminar varios registros incompletos a la vez (incluidos los que ni siquiera llenaron sus datos),
          ve a{' '}
          <Link href="/admin/usuarios?rol=incompletos" className="font-medium text-foreground underline">
            Usuarios → Registro incompleto
          </Link>
          .
        </p>
      )}

      {filas.length === 0 ? (
        <Vacio
          icono={Wrench}
          titulo={q ? 'Sin resultados' : 'No hay trabajadores aquí'}
          texto={q ? `Nadie coincide con “${q}”.` : undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Trabajador</th>
                <th className="px-4 py-3 font-medium">Servicio</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Calificación</th>
                <th className="px-4 py-3 font-medium">Registro</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filas.map((t) => (
                <tr key={t.id} className="group relative transition hover:bg-accent/50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/trabajadores/${t.id}`} className="flex items-center gap-3">
                      <span className="absolute inset-0" aria-hidden />
                      <Avatar nombre={t.perfil?.nombre_completo ?? ''} url={t.perfil?.avatar_url} />
                      <span>
                        <span className="block font-medium group-hover:underline">{t.perfil?.nombre_completo}</span>
                        <span className="block text-xs text-muted-foreground">{t.telefono}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {t.categoria?.nombre ?? (
                      <span className="text-violet-700 dark:text-violet-300">Propone: {t.oficio_propuesto}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <InsigniaEstado estado={t.visible} />
                  </td>
                  <td className="px-4 py-3">
                    {t.total_resenas > 0 ? (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                        {Number(t.calificacion_promedio).toFixed(1)}
                        <span className="text-muted-foreground">({t.total_resenas})</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{fechaCorta(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
