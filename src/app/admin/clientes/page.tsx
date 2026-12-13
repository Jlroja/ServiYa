import { MessagesSquare, Search, Star, Trophy, UserRound } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { BarrasRanking } from '@/components/admin/graficos'
import {
  Avatar,
  Encabezado,
  Insignia,
  InsigniaSuspendida,
  Pestanas,
  Tarjeta,
  Vacio,
} from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { enUltimosDias, fechaCorta, hace } from '@/lib/fechas'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Clientes' }

const FILTROS = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'activos', texto: 'Con actividad' },
  { valor: 'sin_actividad', texto: 'Sin actividad' },
  { valor: 'suspendidos', texto: 'Suspendidos' },
] as const
type Filtro = (typeof FILTROS)[number]['valor']

const ORDENES = [
  { valor: 'recientes', texto: 'Más recientes' },
  { valor: 'activos', texto: 'Más activos' },
] as const
type Orden = (typeof ORDENES)[number]['valor']

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)
const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default async function Clientes({ searchParams }: PageProps<'/admin/clientes'>) {
  const params = await searchParams
  const pf = primero(params.filtro)
  const filtro: Filtro = FILTROS.some((f) => f.valor === pf) ? (pf as Filtro) : 'todos'
  const po = primero(params.orden)
  const orden: Orden = po === 'activos' ? 'activos' : 'recientes'
  const q = (primero(params.q) ?? '').trim()

  const { supabase } = await exigirAdmin()
  const { data } = await supabase.rpc('admin_clientes')
  const clientes = (data ?? []).map((c) => ({
    ...c,
    activo: c.conversaciones + c.resenas + c.reportes > 0,
    puntaje: c.conversaciones * 3 + c.resenas * 2 + c.mensajes,
  }))

  // Indicadores (sobre todos los clientes, sin filtros).
  const nuevos = clientes.filter((c) => enUltimosDias(c.creado_en, 30)).length
  const conActividad = clientes.filter((c) => c.activo).length
  const resenas = clientes.reduce((s, c) => s + c.resenas, 0)
  const contactos = clientes.reduce((s, c) => s + c.conversaciones, 0)
  const sumaEstrellas = clientes.reduce((s, c) => s + Number(c.calificacion_dada ?? 0) * c.resenas, 0)
  const pct = (n: number) => (clientes.length ? Math.round((n / clientes.length) * 100) : 0)

  const ranking = [...clientes]
    .filter((c) => c.puntaje > 0)
    .sort((a, b) => b.puntaje - a.puntaje)
    .slice(0, 6)
    .map((c) => ({
      clave: c.id,
      texto: c.nombre_completo,
      valor: c.conversaciones,
      detalle: `${c.mensajes} mensajes · ${c.resenas} reseñas`,
    }))

  const buscados = q
    ? clientes.filter((c) => normalizar(`${c.nombre_completo} ${c.correo}`).includes(normalizar(q)))
    : clientes
  const cumple = (c: (typeof clientes)[number], f: Filtro) =>
    f === 'todos' ||
    (f === 'activos' && c.activo) ||
    (f === 'sin_actividad' && !c.activo) ||
    (f === 'suspendidos' && c.suspendido)
  const filas = buscados
    .filter((c) => cumple(c, filtro))
    .sort((a, b) => (orden === 'activos' ? b.puntaje - a.puntaje : 0))

  const href = (cambios: { filtro?: Filtro; orden?: Orden }) => {
    const u = new URLSearchParams()
    const f = cambios.filtro ?? filtro
    const o = cambios.orden ?? orden
    if (f !== 'todos') u.set('filtro', f)
    if (o !== 'recientes') u.set('orden', o)
    if (q) u.set('q', q)
    const s = u.toString()
    return `/admin/clientes${s ? `?${s}` : ''}`
  }

  const kpis = [
    { texto: 'Clientes registrados', valor: clientes.length, detalle: `${nuevos} nuevos en 30 días` },
    { texto: 'Participan', valor: conActividad, detalle: `${pct(conActividad)}% ha contactado o calificado` },
    { texto: 'Trabajadores contactados', valor: contactos, detalle: 'conversaciones iniciadas' },
    {
      texto: 'Reseñas escritas',
      valor: resenas,
      detalle: resenas ? `Califican en promedio con ${(sumaEstrellas / resenas).toFixed(1)} ★` : 'Aún no hay reseñas',
    },
  ]

  return (
    <>
      <Encabezado
        titulo="Clientes"
        descripcion="Quiénes usan ServiYa para buscar servicios y cómo participan."
      />

      <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-xl border bg-border">
          {kpis.map((k) => (
            <div key={k.texto} className="bg-card p-5">
              <p className="text-xs text-muted-foreground">{k.texto}</p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums">{k.valor}</p>
              <p className="mt-1 text-xs text-muted-foreground">{k.detalle}</p>
            </div>
          ))}
        </div>
        <Tarjeta titulo="Clientes más activos" icono={Trophy}>
          <BarrasRanking
            filas={ranking}
            unidad={['trabajador contactado', 'trabajadores contactados']}
            vacio="Aún ningún cliente ha contactado a un trabajador."
          />
        </Tarjeta>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form className="relative w-full max-w-md" action="/admin/clientes">
          {filtro !== 'todos' && <input type="hidden" name="filtro" value={filtro} />}
          {orden !== 'recientes' && <input type="hidden" name="orden" value={orden} />}
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Buscar por nombre o correo…"
            aria-label="Buscar cliente"
            className="h-10 w-full rounded-lg border bg-card pl-9 pr-3 text-sm outline-none ring-ring/40 placeholder:text-muted-foreground focus:ring-2"
          />
        </form>
        <div className="flex items-center gap-1 text-sm" role="group" aria-label="Ordenar">
          <span className="mr-1 text-muted-foreground">Ordenar:</span>
          {ORDENES.map((o) => (
            <Link
              key={o.valor}
              href={href({ orden: o.valor })}
              aria-current={orden === o.valor ? 'true' : undefined}
              className={cn(
                'rounded-md px-2.5 py-1 transition',
                orden === o.valor
                  ? 'bg-accent font-medium text-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
              )}
            >
              {o.texto}
            </Link>
          ))}
        </div>
      </div>

      <Pestanas
        activa={filtro}
        items={FILTROS.map((f) => ({
          valor: f.valor,
          texto: f.texto,
          href: href({ filtro: f.valor }),
          cantidad: buscados.filter((c) => cumple(c, f.valor)).length,
        }))}
      />

      {filas.length === 0 ? (
        <Vacio
          icono={UserRound}
          titulo={q ? 'Sin resultados' : 'No hay clientes aquí'}
          texto={q ? `Nadie coincide con “${q}”.` : undefined}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Contactos</th>
                <th className="px-4 py-3 font-medium">Mensajes</th>
                <th className="px-4 py-3 font-medium">Reseñas</th>
                <th className="px-4 py-3 font-medium">Reportes</th>
                <th className="px-4 py-3 font-medium">Última actividad</th>
                <th className="px-4 py-3 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filas.map((c) => (
                <tr key={c.id} className="group relative transition hover:bg-accent/50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/clientes/${c.id}`} className="flex items-center gap-3">
                      <span className="absolute inset-0" aria-hidden />
                      <Avatar nombre={c.nombre_completo} url={c.avatar_url} />
                      <span className="min-w-0">
                        <span className="block font-medium group-hover:underline">{c.nombre_completo}</span>
                        <span className="block truncate text-xs text-muted-foreground">{c.correo}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <MessagesSquare className="size-3.5 text-muted-foreground" aria-hidden />
                      {c.conversaciones}
                    </span>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{c.mensajes}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {c.resenas > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        {c.resenas}
                        <span className="text-muted-foreground">·</span>
                        <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                        {Number(c.calificacion_dada).toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">0</span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{c.reportes}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {c.ultima_actividad ? hace(c.ultima_actividad) : `Registro ${fechaCorta(c.creado_en)}`}
                  </td>
                  <td className="px-4 py-3">
                    {c.suspendido ? (
                      <InsigniaSuspendida />
                    ) : c.activo ? (
                      <Insignia clase="bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300">
                        Activo
                      </Insignia>
                    ) : (
                      <Insignia clase="bg-neutral-500/10 text-neutral-600 ring-neutral-500/20 dark:text-neutral-300">
                        Sin actividad
                      </Insignia>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
