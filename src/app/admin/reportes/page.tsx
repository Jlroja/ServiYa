import { ArrowRight, CheckCircle2, Eye, Flag, XCircle } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { gestionarReporte } from '@/app/admin/acciones'
import { BotonAccion } from '@/components/admin/boton-accion'
import { Avatar, Encabezado, InsigniaEstado, Pestanas, Vacio } from '@/components/admin/ui'
import { exigirAdmin } from '@/lib/admin'
import { fechaHora, hace } from '@/lib/fechas'
import type { Database } from '@/types/database.types'

export const metadata: Metadata = { title: 'Reportes' }

type Estado = Database['public']['Enums']['estado_reporte']
const ESTADOS: { valor: Estado; texto: string }[] = [
  { valor: 'abierto', texto: 'Abiertos' },
  { valor: 'en_revision', texto: 'En revisión' },
  { valor: 'resuelto', texto: 'Resueltos' },
  { valor: 'descartado', texto: 'Descartados' },
]

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export default async function Reportes({ searchParams }: PageProps<'/admin/reportes'>) {
  const pedido = primero((await searchParams).estado)
  const estado: Estado = ESTADOS.some((e) => e.valor === pedido) ? (pedido as Estado) : 'abierto'
  const { supabase } = await exigirAdmin()

  const [{ data }, ...conteos] = await Promise.all([
    supabase
      .from('reportes')
      .select(
        'id, motivo, created_at, resuelto_en, trabajador_id, autor:perfiles!reportes_reportado_por_fkey(nombre_completo, avatar_url), resolutor:perfiles!reportes_resuelto_por_fkey(nombre_completo), trabajador:trabajadores(estado, solicitud_enviada_en, perfil:perfiles!trabajadores_id_fkey(nombre_completo, avatar_url))',
      )
      .eq('estado', estado)
      .order('created_at', { ascending: estado === 'abierto' })
      .limit(100),
    ...ESTADOS.map((e) =>
      supabase.from('reportes').select('id', { count: 'exact', head: true }).eq('estado', e.valor),
    ),
  ])
  const reportes = data ?? []

  return (
    <>
      <Encabezado
        titulo="Reportes"
        descripcion="Perfiles que los usuarios marcaron como sospechosos o inapropiados."
      />
      <Pestanas
        activa={estado}
        items={ESTADOS.map((e, i) => ({
          valor: e.valor,
          texto: e.texto,
          href: `/admin/reportes?estado=${e.valor}`,
          cantidad: conteos[i].count ?? 0,
        }))}
      />

      {reportes.length === 0 ? (
        <Vacio icono={Flag} titulo="No hay reportes aquí" texto="Cuando alguien reporte un perfil, aparecerá en Abiertos." />
      ) : (
        <ul className="space-y-3">
          {reportes.map((r) => (
            <li key={r.id} className="rounded-xl border bg-card p-5">
              <div className="flex flex-wrap items-start gap-4">
                <Link
                  href={`/admin/trabajadores/${r.trabajador_id}`}
                  className="group flex min-w-0 items-center gap-3"
                >
                  <Avatar nombre={r.trabajador?.perfil?.nombre_completo ?? ''} url={r.trabajador?.perfil?.avatar_url} tamano="lg" />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1 font-semibold group-hover:underline">
                      {r.trabajador?.perfil?.nombre_completo}
                      <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
                    </span>
                    {r.trabajador && (
                      <span className="mt-1 block">
                        <InsigniaEstado
                          estado={
                            r.trabajador.estado === 'en_revision' && !r.trabajador.solicitud_enviada_en
                              ? 'incompleto'
                              : r.trabajador.estado
                          }
                        />
                      </span>
                    )}
                  </span>
                </Link>
                <div className="ml-auto text-right text-xs text-muted-foreground">
                  <p title={fechaHora(r.created_at)}>Reportado {hace(r.created_at)}</p>
                  <p>por {r.autor?.nombre_completo}</p>
                </div>
              </div>

              <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed">{r.motivo}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {(estado === 'abierto' || estado === 'en_revision') && (
                  <>
                    {estado === 'abierto' && (
                      <BotonAccion accion={gestionarReporte.bind(null, r.id, 'en_revision')}>
                        <Eye className="size-4" aria-hidden /> Tomar caso
                      </BotonAccion>
                    )}
                    <BotonAccion variante="primario" accion={gestionarReporte.bind(null, r.id, 'resuelto')}>
                      <CheckCircle2 className="size-4" aria-hidden /> Marcar resuelto
                    </BotonAccion>
                    <BotonAccion accion={gestionarReporte.bind(null, r.id, 'descartado')}>
                      <XCircle className="size-4" aria-hidden /> Descartar
                    </BotonAccion>
                    <span className="text-xs text-muted-foreground">
                      Para suspender el perfil, ábrelo y usa “Suspender”.
                    </span>
                  </>
                )}
                {(estado === 'resuelto' || estado === 'descartado') && (
                  <>
                    <span className="text-xs text-muted-foreground">
                      {estado === 'resuelto' ? 'Resuelto' : 'Descartado'}
                      {r.resolutor && ` por ${r.resolutor.nombre_completo}`}
                      {r.resuelto_en && ` ${hace(r.resuelto_en)}`}
                    </span>
                    <BotonAccion variante="fantasma" accion={gestionarReporte.bind(null, r.id, 'abierto')}>
                      Reabrir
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
