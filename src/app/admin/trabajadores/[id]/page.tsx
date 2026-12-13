import {
  ArrowLeft,
  CalendarDays,
  FileText,
  IdCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  UserRound,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AccionesTrabajador } from '@/components/admin/acciones-trabajador'
import { Avatar, Estrellas, estadoVisible, InsigniaEstado, Tarjeta } from '@/components/admin/ui'
import { VisorDocumentos } from '@/components/admin/visor-documentos'
import { exigirAdmin } from '@/lib/admin'
import { fechaCorta, fechaHora, hace } from '@/lib/fechas'
import { TIPOS_DOCUMENTO } from '@/lib/trabajador/esquemas'

export const metadata: Metadata = { title: 'Trabajador' }

export default async function DetalleTrabajador({ params }: PageProps<'/admin/trabajadores/[id]'>) {
  const { id } = await params
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound()
  const { supabase } = await exigirAdmin()

  const { data: t } = await supabase
    .from('trabajadores')
    .select(
      '*, categoria:categorias(id, nombre), perfil:perfiles!trabajadores_id_fkey(nombre_completo, avatar_url, created_at), revisor:perfiles!trabajadores_revisado_por_fkey(nombre_completo)',
    )
    .eq('id', id)
    .maybeSingle()
  if (!t) notFound()

  const [{ data: privado }, { data: usuarios }, { data: firmas }, { data: categorias }, { data: resenas }] =
    await Promise.all([
      supabase.from('trabajadores_privado').select('*').eq('trabajador_id', id).maybeSingle(),
      supabase.rpc('admin_usuarios'),
      supabase.storage
        .from('documentos')
        .createSignedUrls([`${id}/documento-frente.jpg`, `${id}/documento-reverso.jpg`], 60 * 10),
      supabase.from('categorias').select('id, nombre').eq('activa', true).order('nombre'),
      supabase
        .from('resenas')
        .select('id, calificacion, comentario, estado, created_at, cliente:perfiles!resenas_cliente_id_fkey(nombre_completo)')
        .eq('trabajador_id', id)
        .order('created_at', { ascending: false })
        .limit(5),
    ])

  const correo = usuarios?.find((u) => u.id === id)?.correo
  const firma = (i: number) => (firmas?.[i] && !firmas[i].error ? firmas[i].signedUrl : null)
  const nombre = t.perfil?.nombre_completo ?? 'Trabajador'
  const tipoDoc = TIPOS_DOCUMENTO.find((d) => d.valor === privado?.tipo_documento)?.nombre

  const datos = [
    { icono: IdCard, texto: 'Documento', valor: privado ? `${tipoDoc} · ${privado.numero_documento}` : '—' },
    { icono: Phone, texto: 'Celular', valor: t.telefono },
    { icono: Mail, texto: 'Correo', valor: correo ?? '—' },
    { icono: MapPin, texto: 'Dirección', valor: privado?.direccion ?? '—' },
    { icono: CalendarDays, texto: 'Cuenta creada', valor: t.perfil ? fechaCorta(t.perfil.created_at) : '—' },
    {
      icono: FileText,
      texto: 'Solicitud enviada',
      valor: t.solicitud_enviada_en ? fechaHora(t.solicitud_enviada_en) : 'Aún no',
    },
  ]

  return (
    <div className="space-y-6">
      <Link
        href="/admin/trabajadores"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden /> Trabajadores
      </Link>

      {/* Cabecera */}
      <div className="flex flex-wrap items-center gap-5 rounded-xl border bg-card p-5">
        <Avatar nombre={nombre} url={t.perfil?.avatar_url} tamano="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">{nombre}</h1>
            <InsigniaEstado estado={estadoVisible(t)} />
          </div>
          <p className="mt-1 text-muted-foreground">
            {t.categoria?.nombre ?? (
              <span className="text-violet-700 dark:text-violet-300">Propone: {t.oficio_propuesto}</span>
            )}
          </p>
          {t.revisor && t.revisado_en && (
            <p className="mt-1 text-xs text-muted-foreground">
              Revisado por {t.revisor.nombre_completo} {hace(t.revisado_en)}
            </p>
          )}
        </div>
        {t.total_resenas > 0 && (
          <div className="text-right">
            <p className="text-2xl font-bold tabular-nums">{Number(t.calificacion_promedio).toFixed(1)}</p>
            <Estrellas valor={Math.round(Number(t.calificacion_promedio))} />
            <p className="text-xs text-muted-foreground">{t.total_resenas} reseñas</p>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Tarjeta titulo="Datos personales" icono={UserRound}>
            <dl className="grid gap-4 sm:grid-cols-2">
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

          <Tarjeta titulo="Documentos" icono={FileText}>
            <VisorDocumentos
              documentos={[
                { titulo: 'Documento · frente', url: firma(0) },
                { titulo: 'Documento · reverso', url: firma(1) },
                { titulo: 'Foto de perfil', url: t.perfil?.avatar_url ?? null },
              ]}
            />
            <p className="mt-3 text-xs text-muted-foreground">
              Compara la foto de perfil con la del documento y revisa que el nombre y el número coincidan.
            </p>
          </Tarjeta>

          <Tarjeta titulo="Últimas reseñas" icono={Star}>
            {(resenas ?? []).length === 0 ? (
              <p className="text-sm text-muted-foreground">Todavía no tiene reseñas.</p>
            ) : (
              <ul className="divide-y">
                {resenas!.map((r) => (
                  <li key={r.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <Estrellas valor={r.calificacion} tamano="size-3.5" />
                      <span className="text-xs text-muted-foreground">
                        {r.estado !== 'aprobada' && `${r.estado === 'pendiente' ? 'Pendiente' : 'Rechazada'} · `}
                        {hace(r.created_at)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm">{r.comentario || 'Sin comentario'}</p>
                    <p className="text-xs text-muted-foreground">{r.cliente?.nombre_completo}</p>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>
        </div>

        <div>
          <Tarjeta titulo="Decisión" icono={ShieldCheck} className="lg:sticky lg:top-6">
            <AccionesTrabajador
              id={t.id}
              estado={t.estado}
              solicitudEnviada={!!t.solicitud_enviada_en}
              oficioPropuesto={t.oficio_propuesto}
              categoriaId={t.categoria_id}
              categorias={categorias ?? []}
              motivoRechazo={t.motivo_rechazo}
            />
          </Tarjeta>
        </div>
      </div>
    </div>
  )
}
