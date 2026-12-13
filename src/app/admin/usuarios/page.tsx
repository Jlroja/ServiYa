import { Search, UserX, Users } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ListaIncompletos, type Incompleto } from '@/components/admin/lista-incompletos'
import { Avatar, Encabezado, Insignia, InsigniaSuspendida, Pestanas, Vacio } from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaCorta, hace } from '@/lib/fechas'
import type { Database } from '@/types/database.types'

export const metadata: Metadata = { title: 'Usuarios' }

type Rol = Database['public']['Enums']['rol_usuario']
type Filtro = Rol | 'todos' | 'incompletos'
const ROLES: { valor: Filtro; texto: string }[] = [
  { valor: 'todos', texto: 'Todos' },
  { valor: 'cliente', texto: 'Clientes' },
  { valor: 'trabajador', texto: 'Trabajadores' },
  { valor: 'admin', texto: 'Administradores' },
  { valor: 'incompletos', texto: 'Registro incompleto' },
]
const ETAPAS_INCOMPLETAS = ['correo_sin_confirmar', 'sin_datos', 'sin_documentos'] as const
type Fila = { etapa: string; rol: Rol }
const esIncompleto = <T extends Fila>(u: T): u is T & { etapa: Incompleto['etapa']; rol: Incompleto['rol'] } =>
  u.rol !== 'admin' && (ETAPAS_INCOMPLETAS as readonly string[]).includes(u.etapa)
const cumple = (u: Fila, f: Filtro) =>
  f === 'todos' || (f === 'incompletos' ? esIncompleto(u) : u.rol === f)
const ESTILO_ROL: Record<Rol, string> = {
  cliente: 'bg-sky-500/10 text-sky-700 ring-sky-500/25 dark:text-sky-300',
  trabajador: 'bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300',
  admin: 'bg-violet-500/10 text-violet-700 ring-violet-500/25 dark:text-violet-300',
}

const NOMBRE_ROL: Record<Rol, string> = { cliente: 'Cliente', trabajador: 'Trabajador', admin: 'Administrador' }

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function Usuarios({ searchParams }: PageProps<'/admin/usuarios'>) {
  const params = await searchParams
  const pedido = primero(params.rol)
  const rol: Filtro = ROLES.some((r) => r.valor === pedido) ? (pedido as Filtro) : 'todos'
  const q = (primero(params.q) ?? '').trim().toLowerCase()

  const { supabase, admin } = await exigirAdmin()
  const esSuper = admin.esSuperAdmin
  const { data } = await supabase.rpc('admin_usuarios')
  const todos = (data ?? []).filter(
    (u) => !q || `${u.nombre_completo} ${u.correo}`.toLowerCase().includes(q),
  )
  const filas = todos.filter((u) => cumple(u, rol))
  const enlace = (u: (typeof todos)[number]) =>
    u.rol === 'admin'
      ? esSuper
        ? `/admin/administradores${u.id === admin.id ? '' : `/${u.id}`}`
        : null
      : u.rol === 'trabajador'
        ? u.tiene_trabajador
          ? `/admin/trabajadores/${u.id}`
          : null // aún no llenó sus datos: no tiene ficha
        : `/admin/clientes/${u.id}`
  const incompletos: Incompleto[] = filas.filter(esIncompleto).map((u) => ({
    id: u.id,
    nombre: u.nombre_completo,
    avatar: u.avatar_url,
    correo: u.correo,
    rol: u.rol,
    etapa: u.etapa,
    registro: fechaCorta(u.creado_en),
    hace: hace(u.creado_en),
    enlace: enlace(u),
  }))

  const href = (r: string) => {
    const u = new URLSearchParams()
    if (r !== 'todos') u.set('rol', r)
    if (q) u.set('q', q)
    const s = u.toString()
    return `/admin/usuarios${s ? `?${s}` : ''}`
  }

  return (
    <>
      <Encabezado titulo="Usuarios" descripcion="Todas las cuentas registradas en ServiYa." />

      <form className="relative mb-4 max-w-md" action="/admin/usuarios">
        {rol !== 'todos' && <input type="hidden" name="rol" value={rol} />}
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Buscar por nombre o correo…"
          className="h-10 w-full rounded-lg border bg-card pl-9 pr-3 text-sm outline-none ring-ring/40 placeholder:text-muted-foreground focus:ring-2"
        />
      </form>

      <Pestanas
        activa={rol}
        items={ROLES.map((r) => ({
          valor: r.valor,
          texto: r.texto,
          href: href(r.valor),
          cantidad: todos.filter((u) => cumple(u, r.valor)).length,
        }))}
      />

      {filas.length === 0 ? (
        rol === 'incompletos' ? (
          <Vacio icono={UserX} titulo="No hay registros incompletos" texto="Todas las cuentas terminaron su registro." />
        ) : (
          <Vacio icono={Users} titulo="No hay usuarios aquí" />
        )
      ) : rol === 'incompletos' ? (
        <ListaIncompletos filas={incompletos} />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Usuario</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Registro</th>
                <th className="px-4 py-3 font-medium">Último ingreso</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filas.map((u) => (
                <tr key={u.id} className="transition hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar nombre={u.nombre_completo} url={u.avatar_url} />
                      <div className="min-w-0">
                        {enlace(u) ? (
                          <Link href={enlace(u)!} className="font-medium hover:underline">
                            {u.nombre_completo}
                          </Link>
                        ) : (
                          <p className="font-medium">{u.nombre_completo}</p>
                        )}
                        <p className="truncate text-xs text-muted-foreground">{u.correo}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex flex-wrap gap-1.5">
                      <Insignia clase={ESTILO_ROL[u.rol]}>{NOMBRE_ROL[u.rol]}</Insignia>
                      {u.suspendido && <InsigniaSuspendida />}
                      {esIncompleto(u) && (
                        <Link href={href('incompletos')}>
                          <Insignia clase="bg-neutral-500/10 text-neutral-600 ring-neutral-500/20 dark:text-neutral-300">
                            Incompleto
                          </Insignia>
                        </Link>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{fechaCorta(u.creado_en)}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {u.ultimo_ingreso ? hace(u.ultimo_ingreso) : 'Nunca'}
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
