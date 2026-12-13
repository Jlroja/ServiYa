import {
  Activity,
  ArrowLeft,
  CalendarDays,
  Clock,
  Flag,
  LogIn,
  Mail,
  MessagesSquare,
  Star,
  UserCog,
  UserRound,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { EditarCliente } from '@/components/admin/editar-cuenta'
import { GestionCuenta } from '@/components/admin/gestion-cuenta'
import {
  Avatar,
  Estrellas,
  Insignia,
  InsigniaSuspendida,
  Metricas,
  plural,
  Tarjeta,
} from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaCorta, fechaHora, hace } from '@/lib/fechas'
import type { Database } from '@/types/database.types'

export const metadata: Metadata = { title: 'Cliente' }

const ESTADO_RESENA: Record<Database['public']['Enums']['estado_resena'], { texto: string; clase: string }> = {
  pendiente: { texto: 'Por moderar', clase: 'bg-amber-400/15 text-amber-800 ring-amber-500/25 dark:text-amber-300' },
  aprobada: { texto: 'Publicada', clase: 'bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300' },
  rechazada: { texto: 'Rechazada', clase: 'bg-red-500/10 text-red-700 ring-red-600/20 dark:text-red-300' },
}

const ESTADO_REPORTE: Record<Database['public']['Enums']['estado_reporte'], { texto: string; clase: string }> = {
  abierto: { texto: 'Abierto', clase: 'bg-red-500/10 text-red-700 ring-red-600/20 dark:text-red-300' },
  en_revision: { texto: 'En revisión', clase: 'bg-amber-400/15 text-amber-800 ring-amber-500/25 dark:text-amber-300' },
  resuelto: { texto: 'Resuelto', clase: 'bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300' },
  descartado: { texto: 'Descartado', clase: 'bg-neutral-500/10 text-neutral-600 ring-neutral-500/20 dark:text-neutral-300' },
}

export default async function DetalleCliente({ params }: PageProps<'/admin/clientes/[id]'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { supabase, admin } = await exigirAdmin()

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('id, nombre_completo, avatar_url, rol, created_at')
    .eq('id', id)
    .maybeSingle()
  if (!perfil) notFound()
  if (perfil.rol === 'trabajador') redirect(`/admin/trabajadores/${id}`)
  if (perfil.rol === 'admin') redirect('/admin/administradores' + (admin.esSuperAdmin ? `/${id}` : ''))
  const esAdmin = false

  const [
    { data: usuarios },
    { data: actividad },
    { data: conversaciones },
    { data: resenas },
    { data: reportes },
    { data: suspension },
  ] = await Promise.all([
    supabase.rpc('admin_usuarios'),
    supabase.rpc('admin_actividad_usuario', { p_usuario: id }).maybeSingle(),
    supabase.rpc('admin_conversaciones_usuario', { p_usuario: id }),
    supabase
      .from('resenas')
      .select(
        'id, calificacion, comentario, estado, created_at, trabajador:trabajadores(id, perfil:perfiles!trabajadores_id_fkey(nombre_completo))',
      )
      .eq('cliente_id', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('reportes')
      .select(
        'id, motivo, estado, created_at, trabajador:trabajadores(id, perfil:perfiles!trabajadores_id_fkey(nombre_completo))',
      )
      .eq('reportado_por', id)
      .order('created_at', { ascending: false }),
    supabase
      .from('suspensiones')
      .select('motivo, created_at, por:perfiles!suspensiones_suspendido_por_fkey(nombre_completo)')
      .eq('usuario_id', id)
      .maybeSingle(),
  ])

  const cuenta = usuarios?.find((u) => u.id === id)
  const a = actividad ?? {
    conversaciones: 0,
    mensajes: 0,
    resenas_escritas: 0,
    resenas_recibidas: 0,
    reportes_hechos: 0,
    reportes_recibidos: 0,
  }
  const listaResenas = resenas ?? []
  const listaReportes = reportes ?? []
  const chats = conversaciones ?? []
  const promedioDado = listaResenas.length
    ? listaResenas.reduce((s, r) => s + r.calificacion, 0) / listaResenas.length
    : null
  const reportesDescartados = listaReportes.filter((r) => r.estado === 'descartado').length

  const datos = [
    { icono: Mail, texto: 'Correo', valor: cuenta?.correo ?? '—' },
    { icono: CalendarDays, texto: 'Cuenta creada', valor: fechaCorta(perfil.created_at) },
    {
      icono: LogIn,
      texto: 'Último ingreso',
      valor: cuenta?.ultimo_ingreso ? hace(cuenta.ultimo_ingreso) : 'Nunca',
    },
    {
      icono: Clock,
      texto: 'Antigüedad',
      valor: hace(perfil.created_at).replace(/^hace /, ''),
    },
  ]

  return (
    <div className="space-y-6">
      <Link
        href="/admin/clientes"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Clientes
      </Link>

      {/* Cabecera */}
      <div className="flex flex-wrap items-center gap-5 rounded-xl border bg-card p-5">
        <Avatar nombre={perfil.nombre_completo} url={perfil.avatar_url} tamano="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{perfil.nombre_completo}</h1>
            {suspension ? (
              <InsigniaSuspendida />
            ) : (
              <Insignia clase="bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300">
                {esAdmin ? 'Administrador' : 'Cliente'}
              </Insignia>
            )}
          </div>
          <p className="mt-1 text-muted-foreground">{cuenta?.correo}</p>
        </div>
        {!esAdmin && (
          <EditarCliente id={perfil.id} nombre={perfil.nombre_completo} tieneFoto={!!perfil.avatar_url} />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Tarjeta titulo="Participación" icono={Activity}>
            <Metricas
              items={[
                { texto: 'Trabajadores contactados', valor: a.conversaciones },
                { texto: 'Mensajes enviados', valor: a.mensajes },
                {
                  texto: 'Reseñas escritas',
                  valor: a.resenas_escritas,
                  detalle: promedioDado !== null ? `Da ${promedioDado.toFixed(1)} ★ en promedio` : undefined,
                },
                {
                  texto: 'Reportes hechos',
                  valor: a.reportes_hechos,
                  detalle: reportesDescartados ? `${reportesDescartados} descartados` : undefined,
                  alerta: reportesDescartados >= 2,
                },
              ]}
            />
          </Tarjeta>

          <Tarjeta titulo="Trabajadores con los que habló" icono={MessagesSquare}>
            {chats.length === 0 ? (
              <p className="text-sm text-muted-foreground">Todavía no ha contactado a ningún trabajador.</p>
            ) : (
              <ul className="divide-y">
                {chats.map((c) => (
                  <li key={c.conversacion_id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar nombre={c.contraparte} url={c.avatar_url} />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/trabajadores/${c.contraparte_id}`}
                        className="block truncate font-medium hover:underline"
                      >
                        {c.contraparte}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {c.servicio ?? 'Sin servicio'} · desde {fechaCorta(c.iniciada_en)}
                      </p>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <p className="tabular-nums">
                        <span className="font-semibold text-foreground">{c.mensajes_total}</span> mensajes
                        {c.mensajes_total > 0 && ` (${c.mensajes_propios} suyos)`}
                      </p>
                      <p>{c.ultimo_mensaje_en ? hace(c.ultimo_mensaje_en) : 'Sin mensajes'}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Por privacidad solo se muestra cuántos mensajes hubo, no lo que dicen.
            </p>
          </Tarjeta>

          <Tarjeta
            titulo="Reseñas que escribió"
            icono={Star}
            accion={
              listaResenas.some((r) => r.estado === 'pendiente') && (
                <Link href="/admin/resenas" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                  Moderar
                </Link>
              )
            }
          >
            {listaResenas.length === 0 ? (
              <p className="text-sm text-muted-foreground">No ha escrito reseñas.</p>
            ) : (
              <ul className="divide-y">
                {listaResenas.map((r) => (
                  <li key={r.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <Estrellas valor={r.calificacion} tamano="size-3.5" />
                        <Insignia clase={ESTADO_RESENA[r.estado].clase}>{ESTADO_RESENA[r.estado].texto}</Insignia>
                      </span>
                      <span className="text-xs text-muted-foreground">{hace(r.created_at)}</span>
                    </div>
                    <p className="mt-1 text-sm">{r.comentario || 'Sin comentario'}</p>
                    {r.trabajador && (
                      <p className="text-xs text-muted-foreground">
                        Para{' '}
                        <Link href={`/admin/trabajadores/${r.trabajador.id}`} className="hover:underline">
                          {r.trabajador.perfil?.nombre_completo}
                        </Link>
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>

          <Tarjeta titulo="Reportes que hizo" icono={Flag}>
            {listaReportes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No ha reportado a nadie.</p>
            ) : (
              <ul className="divide-y">
                {listaReportes.map((r) => (
                  <li key={r.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm">
                        Contra{' '}
                        {r.trabajador ? (
                          <Link href={`/admin/trabajadores/${r.trabajador.id}`} className="font-medium hover:underline">
                            {r.trabajador.perfil?.nombre_completo}
                          </Link>
                        ) : (
                          'un trabajador eliminado'
                        )}
                      </span>
                      <span className="flex items-center gap-2">
                        <Insignia clase={ESTADO_REPORTE[r.estado].clase}>{ESTADO_REPORTE[r.estado].texto}</Insignia>
                        <span className="text-xs text-muted-foreground">{hace(r.created_at)}</span>
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{r.motivo}</p>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6 lg:self-start">
          <Tarjeta titulo="Datos de la cuenta" icono={UserRound}>
            <dl className="space-y-4">
              {datos.map((d) => (
                <div key={d.texto} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
                    <d.icono className="size-4 text-muted-foreground" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs text-muted-foreground">{d.texto}</dt>
                    <dd className="break-words text-sm font-medium">{d.valor}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </Tarjeta>

          <Tarjeta titulo="Gestión de la cuenta" icono={UserCog}>
            {esAdmin ? (
              <p className="text-sm text-muted-foreground">
                Esta cuenta es de un administrador y no se gestiona desde el panel.
              </p>
            ) : (
              <GestionCuenta
                id={perfil.id}
                nombre={perfil.nombre_completo}
                rol="cliente"
                suspension={
                  suspension && {
                    motivo: suspension.motivo,
                    fecha: fechaHora(suspension.created_at),
                    por: suspension.por?.nombre_completo ?? null,
                  }
                }
                impacto={[
                  a.resenas_escritas > 0 && plural(a.resenas_escritas, 'reseña', 'reseñas'),
                  a.conversaciones > 0 && plural(a.conversaciones, 'conversación', 'conversaciones'),
                  a.reportes_hechos > 0 && plural(a.reportes_hechos, 'reporte', 'reportes'),
                ].filter((x): x is string => !!x)}
              />
            )}
          </Tarjeta>
        </div>
      </div>
    </div>
  )
}
