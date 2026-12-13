import {
  ArrowRight,
  ChartBar,
  ClipboardCheck,
  Flag,
  Lightbulb,
  PieChart,
  Star,
  UserPlus,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { BarraSegmentada, BarrasRanking, Medidor } from '@/components/admin/graficos'
import {
  Avatar,
  BOTON_PRIMARIO,
  BOTON_SECUNDARIO,
  Estrellas,
  estadoVisible,
  Tarjeta,
} from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaLarga, hace, saludo } from '@/lib/fechas'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Resumen' }

export default async function ResumenAdmin() {
  const { supabase, admin } = await exigirAdmin()

  const [{ data: trabajadores }, { data: perfiles }, { data: resenasPendientes, count: nResenas }, { count: nReportes }] =
    await Promise.all([
      supabase
        .from('trabajadores')
        .select(
          'id, estado, solicitud_enviada_en, oficio_propuesto, calificacion_promedio, total_resenas, created_at, categoria:categorias(nombre), perfil:perfiles!trabajadores_id_fkey(nombre_completo, avatar_url)',
        ),
      supabase.from('perfiles').select('rol'),
      supabase
        .from('resenas')
        .select(
          'id, calificacion, comentario, created_at, cliente:perfiles!resenas_cliente_id_fkey(nombre_completo)',
          { count: 'exact' },
        )
        .eq('estado', 'pendiente')
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('reportes')
        .select('id', { count: 'exact', head: true })
        .in('estado', ['abierto', 'en_revision']),
    ])

  const lista = trabajadores ?? []
  const porEstado = { aprobado: 0, en_revision: 0, incompleto: 0, rechazado: 0, suspendido: 0 }
  for (const t of lista) porEstado[estadoVisible(t)]++

  const solicitudes = lista
    .filter((t) => estadoVisible(t) === 'en_revision')
    .sort((a, b) => (a.solicitud_enviada_en ?? '').localeCompare(b.solicitud_enviada_en ?? ''))
  const propuestos = lista.filter((t) => t.oficio_propuesto && t.estado !== 'aprobado')

  const porServicio = new Map<string, number>()
  for (const t of lista) {
    if (t.estado === 'aprobado' && t.categoria) {
      porServicio.set(t.categoria.nombre, (porServicio.get(t.categoria.nombre) ?? 0) + 1)
    }
  }
  const ranking = [...porServicio.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([texto, valor]) => ({ clave: texto, texto, valor }))

  const conResenas = lista.filter((t) => t.total_resenas > 0)
  const promedio = conResenas.length
    ? conResenas.reduce((s, t) => s + Number(t.calificacion_promedio), 0) / conResenas.length
    : null

  const usuarios = perfiles ?? []
  const clientes = usuarios.filter((p) => p.rol === 'cliente').length
  const pendientesTotal = solicitudes.length + (nResenas ?? 0) + (nReportes ?? 0)

  const kpis = [
    { texto: 'Trabajadores activos', valor: porEstado.aprobado, color: 'bg-emerald-500', medidor: true },
    { texto: 'Solicitudes por revisar', valor: solicitudes.length, color: 'bg-amber-400', href: '/admin/solicitudes' },
    { texto: 'Reseñas por moderar', valor: nResenas ?? 0, color: 'bg-sky-500', href: '/admin/resenas' },
    { texto: 'Reportes abiertos', valor: nReportes ?? 0, color: 'bg-red-500', href: '/admin/reportes' },
  ]

  return (
    <div className="space-y-6">
      {/* Saludo + mini estadísticas */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b pb-6">
        <div>
          <p className="text-sm capitalize text-muted-foreground">{fechaLarga(new Date())}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {saludo()}, {admin.nombre_completo.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {pendientesTotal === 0
              ? 'Todo está al día. ¡Buen trabajo!'
              : `Tienes ${pendientesTotal} ${pendientesTotal === 1 ? 'pendiente' : 'pendientes'} por revisar.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/admin/solicitudes" className={BOTON_PRIMARIO}>
              <ClipboardCheck className="size-4" aria-hidden /> Revisar solicitudes
            </Link>
            <Link href="/admin/resenas" className={BOTON_SECUNDARIO}>
              <Star className="size-4" aria-hidden /> Moderar reseñas
            </Link>
            <Link href="/admin/reportes" className={BOTON_SECUNDARIO}>
              <Flag className="size-4" aria-hidden /> Ver reportes
            </Link>
          </div>
        </div>

        <dl className="grid grid-cols-3 divide-x rounded-xl border bg-card">
          {[
            { t: 'Usuarios', v: usuarios.length },
            { t: 'Clientes', v: clientes },
            { t: 'Calificación promedio', v: promedio === null ? '—' : `${promedio.toFixed(1)} ★` },
          ].map((m) => (
            <div key={m.t} className="px-4 py-3 sm:px-5">
              <dt className="text-xs text-muted-foreground">{m.t}</dt>
              <dd className="mt-1 text-lg font-bold tabular-nums">{m.v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
        {kpis.map((k) => {
          const contenido = (
            <>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className={cn('size-2 rounded-full', k.color)} aria-hidden />
                {k.texto}
              </p>
              <p className="mt-1.5 text-2xl font-bold tabular-nums">
                {k.valor}
                {k.medidor && lista.length > 0 && (
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    {Math.round((k.valor / lista.length) * 100)}% del total
                  </span>
                )}
              </p>
              {k.medidor && <Medidor valor={k.valor} total={lista.length} className="mt-3 max-w-56" />}
            </>
          )
          return k.href ? (
            <Link key={k.texto} href={k.href} className="block bg-card p-5 transition hover:bg-accent">
              {contenido}
            </Link>
          ) : (
            <div key={k.texto} className="bg-card p-5">
              {contenido}
            </div>
          )
        })}
      </div>

      {/* Gráficos */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Tarjeta
          titulo="Estado de los trabajadores"
          icono={PieChart}
          accion={
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {lista.length} en total
            </span>
          }
        >
          <BarraSegmentada
            total={lista.length}
            segmentos={[
              { clave: 'aprobado', valor: porEstado.aprobado, href: '/admin/trabajadores?estado=aprobado' },
              { clave: 'en_revision', valor: porEstado.en_revision, href: '/admin/solicitudes' },
              { clave: 'incompleto', valor: porEstado.incompleto, href: '/admin/trabajadores?estado=incompleto' },
              { clave: 'suspendido', valor: porEstado.suspendido, href: '/admin/trabajadores?estado=suspendido' },
              { clave: 'rechazado', valor: porEstado.rechazado, href: '/admin/trabajadores?estado=rechazado' },
            ]}
          />
        </Tarjeta>

        <Tarjeta
          titulo="Trabajadores activos por servicio"
          icono={ChartBar}
          accion={
            <Link href="/admin/servicios" className="text-xs font-medium text-muted-foreground hover:text-foreground">
              Ver servicios
            </Link>
          }
        >
          <BarrasRanking
            filas={ranking}
            unidad={['trabajador', 'trabajadores']}
            vacio="Aún no hay trabajadores aprobados."
          />
        </Tarjeta>
      </div>

      {/* Listas */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Tarjeta
          titulo="Solicitudes en espera"
          icono={UserPlus}
          accion={<VerTodo href="/admin/solicitudes" />}
        >
          {solicitudes.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No hay solicitudes pendientes.</p>
          ) : (
            <ul className="-mx-2 space-y-0.5">
              {solicitudes.slice(0, 5).map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/admin/trabajadores/${t.id}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-accent"
                  >
                    <Avatar nombre={t.perfil?.nombre_completo ?? ''} url={t.perfil?.avatar_url} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{t.perfil?.nombre_completo}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {t.categoria?.nombre ?? `Propone: ${t.oficio_propuesto}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {t.solicitud_enviada_en && hace(t.solicitud_enviada_en)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta titulo="Reseñas por moderar" icono={Star} accion={<VerTodo href="/admin/resenas" />}>
          {(resenasPendientes ?? []).length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No hay reseñas pendientes.</p>
          ) : (
            <ul className="space-y-4">
              {resenasPendientes!.map((r) => (
                <li key={r.id}>
                  <div className="flex items-center justify-between gap-2">
                    <Estrellas valor={r.calificacion} tamano="size-3.5" />
                    <span className="text-xs text-muted-foreground">{hace(r.created_at)}</span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm">{r.comentario || 'Sin comentario'}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.cliente?.nombre_completo}</p>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta titulo="Oficios propuestos" icono={Lightbulb}>
          {propuestos.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Cuando un trabajador escriba un oficio que no está en la lista, aparecerá aquí.
            </p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {propuestos.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/admin/trabajadores/${t.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-sm transition hover:border-emerald-500/50 hover:bg-accent"
                    title={`Propuesto por ${t.perfil?.nombre_completo}`}
                  >
                    {t.oficio_propuesto}
                    <ArrowRight className="size-3.5 text-muted-foreground" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>
    </div>
  )
}

function VerTodo({ href }: { href: string }) {
  return (
    <Link href={href} className="text-xs font-medium text-muted-foreground hover:text-foreground">
      Ver todo
    </Link>
  )
}
