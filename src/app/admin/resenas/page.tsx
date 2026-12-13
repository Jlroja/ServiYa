import { ArrowRight, Check, RotateCcw, Star, X } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { moderarResena } from '@/app/admin/acciones'
import { BotonAccion } from '@/components/admin/boton-accion'
import { Avatar, Encabezado, Estrellas, Insignia, Pestanas, Vacio } from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaHora, hace } from '@/lib/fechas'
import type { Database } from '@/types/database.types'

export const metadata: Metadata = { title: 'Reseñas' }

type Estado = Database['public']['Enums']['estado_resena']
const ESTADOS: { valor: Estado; texto: string }[] = [
  { valor: 'pendiente', texto: 'Por moderar' },
  { valor: 'aprobada', texto: 'Aprobadas' },
  { valor: 'rechazada', texto: 'Rechazadas' },
]

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function Resenas({ searchParams }: PageProps<'/admin/resenas'>) {
  const pedido = primero((await searchParams).estado)
  const estado: Estado = ESTADOS.some((e) => e.valor === pedido) ? (pedido as Estado) : 'pendiente'
  const { supabase } = await exigirAdmin()

  const [{ data }, ...conteos] = await Promise.all([
    supabase
      .from('resenas')
      .select(
        'id, calificacion, comentario, created_at, moderada_en, trabajador_id, cliente:perfiles!resenas_cliente_id_fkey(nombre_completo, avatar_url), trabajador:trabajadores(categoria:categorias(nombre), perfil:perfiles!trabajadores_id_fkey(nombre_completo))',
      )
      .eq('estado', estado)
      .order('created_at', { ascending: estado === 'pendiente' })
      .limit(100),
    ...ESTADOS.map((e) =>
      supabase.from('resenas').select('id', { count: 'exact', head: true }).eq('estado', e.valor),
    ),
  ])
  const resenas = data ?? []

  return (
    <>
      <Encabezado
        titulo="Reseñas"
        descripcion="Las reseñas solo se publican y cuentan en la calificación cuando las apruebas."
      />
      <Pestanas
        activa={estado}
        items={ESTADOS.map((e, i) => ({
          valor: e.valor,
          texto: e.texto,
          href: `/admin/resenas?estado=${e.valor}`,
          cantidad: conteos[i].count ?? 0,
        }))}
      />

      {resenas.length === 0 ? (
        <Vacio
          icono={Star}
          titulo={estado === 'pendiente' ? 'No hay reseñas por moderar' : 'No hay reseñas aquí'}
          texto={estado === 'pendiente' ? 'Cuando un cliente califique a un trabajador, aparecerá aquí.' : undefined}
        />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {resenas.map((r) => (
            <li key={r.id} className="flex flex-col rounded-xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar nombre={r.cliente?.nombre_completo ?? ''} url={r.cliente?.avatar_url} />
                  <div>
                    <p className="text-sm font-medium">{r.cliente?.nombre_completo}</p>
                    <p className="text-xs text-muted-foreground" title={fechaHora(r.created_at)}>
                      {hace(r.created_at)}
                    </p>
                  </div>
                </div>
                <Estrellas valor={r.calificacion} />
              </div>

              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed">
                {r.comentario ? `“${r.comentario}”` : <span className="text-muted-foreground">Sin comentario</span>}
              </blockquote>

              <Link
                href={`/admin/trabajadores/${r.trabajador_id}`}
                className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg bg-muted px-2.5 py-1.5 text-xs transition hover:bg-accent"
              >
                Para <span className="font-medium">{r.trabajador?.perfil?.nombre_completo}</span>
                {r.trabajador?.categoria && (
                  <span className="text-muted-foreground">· {r.trabajador.categoria.nombre}</span>
                )}
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
                {estado === 'pendiente' ? (
                  <>
                    <BotonAccion variante="primario" accion={moderarResena.bind(null, r.id, 'aprobada')}>
                      <Check className="size-4" aria-hidden /> Aprobar
                    </BotonAccion>
                    <BotonAccion accion={moderarResena.bind(null, r.id, 'rechazada')}>
                      <X className="size-4" aria-hidden /> Rechazar
                    </BotonAccion>
                  </>
                ) : (
                  <>
                    <Insignia
                      clase={
                        estado === 'aprobada'
                          ? 'bg-emerald-500/10 text-emerald-700 ring-emerald-600/20 dark:text-emerald-300'
                          : 'bg-red-500/10 text-red-700 ring-red-600/20 dark:text-red-300'
                      }
                      icono={estado === 'aprobada' ? Check : X}
                    >
                      {estado === 'aprobada' ? 'Aprobada' : 'Rechazada'}
                      {r.moderada_en && ` ${hace(r.moderada_en)}`}
                    </Insignia>
                    <BotonAccion
                      variante="fantasma"
                      accion={moderarResena.bind(null, r.id, estado === 'aprobada' ? 'rechazada' : 'aprobada')}
                    >
                      <RotateCcw className="size-3.5" aria-hidden />
                      {estado === 'aprobada' ? 'Ocultar' : 'Aprobar'}
                    </BotonAccion>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
