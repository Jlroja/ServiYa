import { Activity, ArrowLeft, CalendarDays, LogIn, Mail, UserCog } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { EditarAdmin } from '@/components/admin/editar-cuenta'
import { GestionCuenta } from '@/components/admin/gestion-cuenta'
import { Avatar, Insignia, InsigniaSuspendida, Metricas, Tarjeta } from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaCorta, fechaHora, hace } from '@/lib/fechas'

export const metadata: Metadata = { title: 'Administrador' }

/** Solo el super admin gestiona a otros administradores. */
export default async function DetalleAdmin({ params }: PageProps<'/admin/administradores/[id]'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { supabase, admin } = await exigirAdmin()
  if (!admin.esSuperAdmin) notFound()
  if (id === admin.id) redirect('/admin/administradores')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('id, nombre_completo, avatar_url, rol, created_at')
    .eq('id', id)
    .maybeSingle()
  if (!perfil) notFound()
  // Si le quitaron el rol, su ficha ahora es la de cliente (o trabajador).
  if (perfil.rol !== 'admin') {
    redirect(`/admin/${perfil.rol === 'trabajador' ? 'trabajadores' : 'clientes'}/${id}`)
  }

  const [{ data: usuarios }, { data: superAdmin }, { data: suspension }, revisados, moderadas, resueltos] =
    await Promise.all([
      supabase.rpc('admin_usuarios'),
      supabase.from('super_admins').select('usuario_id').eq('usuario_id', id).maybeSingle(),
      supabase
        .from('suspensiones')
        .select('motivo, created_at, por:perfiles!suspensiones_suspendido_por_fkey(nombre_completo)')
        .eq('usuario_id', id)
        .maybeSingle(),
      supabase.from('trabajadores').select('id', { count: 'exact', head: true }).eq('revisado_por', id),
      supabase.from('resenas').select('id', { count: 'exact', head: true }).eq('moderada_por', id),
      supabase.from('reportes').select('id', { count: 'exact', head: true }).eq('resuelto_por', id),
    ])
  if (superAdmin) redirect('/admin/administradores')

  const cuenta = usuarios?.find((u) => u.id === id)
  const datos = [
    { icono: Mail, texto: 'Correo', valor: cuenta?.correo ?? '—' },
    { icono: CalendarDays, texto: 'Cuenta creada', valor: fechaCorta(perfil.created_at) },
    { icono: LogIn, texto: 'Último ingreso', valor: cuenta?.ultimo_ingreso ? hace(cuenta.ultimo_ingreso) : 'Nunca' },
  ]

  return (
    <div className="space-y-6">
      <Link
        href="/admin/administradores"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Administradores
      </Link>

      <div className="flex flex-wrap items-center gap-5 rounded-xl border bg-card p-5">
        <Avatar nombre={perfil.nombre_completo} url={perfil.avatar_url} tamano="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{perfil.nombre_completo}</h1>
            {suspension ? (
              <InsigniaSuspendida />
            ) : (
              <Insignia clase="bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300">
                Admin
              </Insignia>
            )}
          </div>
          <p className="mt-1 text-muted-foreground">{cuenta?.correo}</p>
        </div>
        <EditarAdmin id={perfil.id} nombre={perfil.nombre_completo} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Tarjeta titulo="Trabajo en el panel" icono={Activity}>
            <Metricas
              items={[
                { texto: 'Trabajadores revisados', valor: revisados.count ?? 0 },
                { texto: 'Reseñas moderadas', valor: moderadas.count ?? 0 },
                { texto: 'Reportes cerrados', valor: resueltos.count ?? 0 },
              ]}
            />
          </Tarjeta>
          <Tarjeta titulo="Datos de la cuenta" icono={Mail}>
            <dl className="grid gap-4 sm:grid-cols-3">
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
        </div>

        <div>
          <Tarjeta titulo="Gestión de la cuenta" icono={UserCog} className="lg:sticky lg:top-6">
            <GestionCuenta
              id={perfil.id}
              nombre={perfil.nombre_completo}
              rol="admin"
              suspension={
                suspension && {
                  motivo: suspension.motivo,
                  fecha: fechaHora(suspension.created_at),
                  por: suspension.por?.nombre_completo ?? null,
                }
              }
              impacto={[]}
            />
          </Tarjeta>
        </div>
      </div>
    </div>
  )
}
