import { Check, Crown, History, Inbox, ShieldCheck, UserPlus, X } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { resolverSolicitudAdmin } from '@/app/admin/acciones'
import { BotonAccion } from '@/components/admin/boton-accion'
import { ProponerAdmin } from '@/components/admin/proponer-admin'
import {
  Avatar,
  Encabezado,
  Insignia,
  InsigniaSuspendida,
  Tarjeta,
} from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaCorta, hace } from '@/lib/fechas'

export const metadata: Metadata = { title: 'Administradores' }

const CLASE_SUPER = 'bg-amber-400/15 text-amber-800 ring-amber-500/25 dark:text-amber-300'
const CLASE_ADMIN = 'bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300'

export default async function Administradores() {
  const { supabase, admin } = await exigirAdmin()

  const [{ data: usuarios }, { data: supers }, { data: solicitudes }] = await Promise.all([
    supabase.rpc('admin_usuarios'),
    supabase.from('super_admins').select('usuario_id'),
    supabase
      .from('solicitudes_admin')
      .select(
        'id, estado, motivo, created_at, resuelta_en, usuario:perfiles!solicitudes_admin_usuario_id_fkey(id, nombre_completo, avatar_url), propuesto:perfiles!solicitudes_admin_propuesto_por_fkey(nombre_completo), resolvio:perfiles!solicitudes_admin_resuelta_por_fkey(nombre_completo)',
      )
      .order('created_at', { ascending: false })
      .limit(30),
  ])

  const esSuper = new Set((supers ?? []).map((s) => s.usuario_id))
  const correo = new Map((usuarios ?? []).map((u) => [u.id, u.correo]))
  const admins = (usuarios ?? [])
    .filter((u) => u.rol === 'admin')
    .sort((a, b) => Number(esSuper.has(b.id)) - Number(esSuper.has(a.id)))
  const pendientes = (solicitudes ?? []).filter((s) => s.estado === 'pendiente')
  const historial = (solicitudes ?? []).filter((s) => s.estado !== 'pendiente').slice(0, 8)

  return (
    <>
      <Encabezado
        titulo="Administradores"
        descripcion={
          admin.esSuperAdmin
            ? 'Eres el super administrador: solo tú nombras, aceptas, editas, suspendes y eliminas administradores.'
            : 'El equipo con acceso al panel. Puedes proponer nuevos administradores; el super administrador decide.'
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          {/* Propuestas pendientes */}
          <Tarjeta
            titulo="Propuestas pendientes"
            icono={Inbox}
            accion={
              pendientes.length > 0 && (
                <span className="rounded-full bg-red-500 px-1.5 text-[11px] font-semibold leading-[18px] text-white tabular-nums">
                  {pendientes.length}
                </span>
              )
            }
          >
            {pendientes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay propuestas esperando respuesta.</p>
            ) : (
              <ul className="divide-y">
                {pendientes.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar nombre={s.usuario?.nombre_completo ?? ''} url={s.usuario?.avatar_url} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{s.usuario?.nombre_completo}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {s.usuario && correo.get(s.usuario.id)} · propuesto por{' '}
                        {s.propuesto?.nombre_completo ?? 'un admin eliminado'} {hace(s.created_at)}
                      </p>
                      {s.motivo && <p className="mt-1 text-sm text-muted-foreground">“{s.motivo}”</p>}
                    </div>
                    {admin.esSuperAdmin ? (
                      <div className="flex gap-2">
                        <BotonAccion variante="primario" accion={resolverSolicitudAdmin.bind(null, s.id, true)}>
                          <Check className="size-3.5" /> Aceptar
                        </BotonAccion>
                        <BotonAccion accion={resolverSolicitudAdmin.bind(null, s.id, false)}>
                          <X className="size-3.5" /> Rechazar
                        </BotonAccion>
                      </div>
                    ) : (
                      <Insignia clase="bg-amber-400/15 text-amber-800 ring-amber-500/25 dark:text-amber-300">
                        Esperando al super admin
                      </Insignia>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>

          {/* Equipo */}
          <Tarjeta titulo={`Equipo (${admins.length})`} icono={ShieldCheck}>
            <ul className="divide-y">
              {admins.map((u) => {
                const superAdmin = esSuper.has(u.id)
                const yo = u.id === admin.id
                const gestionable = admin.esSuperAdmin && !superAdmin && !yo
                return (
                  <li key={u.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar nombre={u.nombre_completo} url={u.avatar_url} />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 font-medium">
                        {gestionable ? (
                          <Link href={`/admin/administradores/${u.id}`} className="hover:underline">
                            {u.nombre_completo}
                          </Link>
                        ) : (
                          u.nombre_completo
                        )}
                        {yo && <span className="text-xs font-normal text-muted-foreground">(tú)</span>}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {u.correo} · desde {fechaCorta(u.creado_en)} · último ingreso{' '}
                        {u.ultimo_ingreso ? hace(u.ultimo_ingreso) : 'nunca'}
                      </p>
                    </div>
                    <span className="flex flex-wrap gap-1.5">
                      {superAdmin ? (
                        <Insignia clase={CLASE_SUPER} icono={Crown}>
                          Super admin
                        </Insignia>
                      ) : (
                        <Insignia clase={CLASE_ADMIN}>Admin</Insignia>
                      )}
                      {u.suspendido && <InsigniaSuspendida />}
                    </span>
                    {gestionable && (
                      <Link
                        href={`/admin/administradores/${u.id}`}
                        className="text-xs font-medium text-muted-foreground hover:text-foreground"
                      >
                        Gestionar
                      </Link>
                    )}
                  </li>
                )
              })}
            </ul>
          </Tarjeta>

          {historial.length > 0 && (
            <Tarjeta titulo="Propuestas resueltas" icono={History}>
              <ul className="space-y-2 text-sm">
                {historial.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="font-medium">{s.usuario?.nombre_completo ?? 'Cuenta eliminada'}</span>
                      <span className="text-muted-foreground">
                        {' '}
                        · {s.estado === 'aceptada' ? 'aceptada' : 'rechazada'}
                        {s.resolvio && ` por ${s.resolvio.nombre_completo}`}
                      </span>
                    </span>
                    <span className="text-xs text-muted-foreground">{s.resuelta_en && hace(s.resuelta_en)}</span>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          )}
        </div>

        <div>
          <Tarjeta
            titulo={admin.esSuperAdmin ? 'Nombrar administrador' : 'Proponer administrador'}
            icono={UserPlus}
            className="lg:sticky lg:top-6"
          >
            <ProponerAdmin esSuperAdmin={admin.esSuperAdmin} />
          </Tarjeta>
        </div>
      </div>
    </>
  )
}
