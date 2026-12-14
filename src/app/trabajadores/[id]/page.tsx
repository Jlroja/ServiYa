import { Camera, Clock, Eye, LogIn, PenLine, Quote, Star, UserRoundPen } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CompartirPerfil } from '@/components/perfil/copiar-enlace'
import { Cabecera } from '@/components/perfil/cabecera'
import { FormResena } from '@/components/perfil/form-resena'
import { GaleriaPublica } from '@/components/perfil/galeria-publica'
import { Pagina } from '@/components/perfil/pagina'
import { ListaResenas, ResumenResenas } from '@/components/perfil/resenas'
import { BOTON_VERDE, BOTON_VIDRIO, Estrellas, Panel } from '@/components/perfil/ui'
import { sesionActual } from '@/lib/sesion'
import { createClient } from '@/lib/supabase/server'
import { cargarPerfilTrabajador } from '@/lib/trabajador/cargar-perfil'

const esUuid = (id: string) => /^[0-9a-f-]{36}$/i.test(id)

export async function generateMetadata({ params }: PageProps<'/trabajadores/[id]'>): Promise<Metadata> {
  const { id } = await params
  if (!esUuid(id)) return {}
  const supabase = await createClient()
  const { data } = await supabase
    .from('trabajadores')
    .select('titular, categoria:categorias(nombre), perfil:perfiles!trabajadores_id_fkey(nombre_completo)')
    .eq('id', id)
    .maybeSingle()
  if (!data?.perfil) return {}
  const titulo = `${data.perfil.nombre_completo} · ${data.categoria?.nombre ?? 'Trabajador'}`
  return { title: titulo, description: data.titular ?? `${titulo} en ServiYa, verificado y calificado.` }
}

export default async function PerfilPublico({ params }: PageProps<'/trabajadores/[id]'>) {
  const { id } = await params
  if (!esUuid(id)) notFound()

  const { supabase, uid, usuario } = await sesionActual()
  const p = await cargarPerfilTrabajador(supabase, id)
  if (!p) notFound()

  const esDueno = uid === id
  const visible = p.estado === 'aprobado'
  // Solo el dueño (o un admin) llega a ver un perfil que no está aprobado.
  if (!visible && !esDueno && usuario?.rol !== 'admin') notFound()

  const miResena = uid ? p.todasLasResenas.find((r) => r.cliente_id === uid) : undefined
  const primerNombre = p.nombre.split(' ')[0]

  return (
    <Pagina usuario={usuario}>
      <div className="space-y-6">
        {esDueno && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-400/10 px-5 py-3 text-sm text-emerald-100 ring-1 ring-emerald-400/25">
            <span className="flex items-center gap-2">
              <Eye className="size-4" aria-hidden />
              {visible ? 'Así ven los clientes tu perfil.' : 'Tu perfil no es visible para los clientes en este momento.'}
            </span>
            <Link href="/mi-perfil" className="inline-flex items-center gap-1.5 font-semibold hover:underline">
              <UserRoundPen className="size-4" aria-hidden /> Editar mi perfil
            </Link>
          </div>
        )}

        <Cabecera p={p} acciones={<CompartirPerfil ruta={`/trabajadores/${id}`} nombre={p.nombre} />} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-6">
            <Panel titulo={`Sobre ${primerNombre}`} icono={Quote}>
              {p.descripcion ? (
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-white/80">{p.descripcion}</p>
              ) : (
                <p className="text-sm text-white/50">{primerNombre} todavía no ha escrito su presentación.</p>
              )}
            </Panel>

            <Panel
              titulo="Trabajos realizados"
              icono={Camera}
              accion={p.fotos.length > 0 && <span className="text-sm text-white/45">{p.fotos.length} fotos</span>}
            >
              {p.fotos.length ? (
                <GaleriaPublica fotos={p.fotos} nombre={p.nombre} />
              ) : (
                <p className="text-sm text-white/50">Aún no ha subido fotos de sus trabajos.</p>
              )}
            </Panel>
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <Panel titulo="Reseñas" icono={Star}>
              <ResumenResenas p={p} />
              <div className="mt-6 border-t border-white/10 pt-6">
                <ListaResenas resenas={p.resenas} limite={3} />
              </div>
              {p.resenas.length > 3 && (
                <a href="#resenas" className="mt-4 block text-center text-sm font-medium text-emerald-300 hover:underline">
                  Ver las {p.resenas.length} reseñas
                </a>
              )}
            </Panel>
          </div>
        </div>

        {/* Todas las reseñas + dejar la tuya */}
        <Panel id="resenas" titulo="Lo que dicen sus clientes" icono={PenLine}>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="order-2 lg:order-1">
              <ListaResenas resenas={p.resenas} />
            </div>
            <div className="order-1 lg:order-2">
              <div className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                {esDueno ? (
                  <p className="text-sm text-white/60">
                    Aquí tus clientes dejan sus reseñas. Comparte tu perfil con quienes ya atendiste para que te califiquen.
                  </p>
                ) : miResena ? (
                  <div className="space-y-2 text-sm">
                    <p className="flex items-center gap-2 font-semibold">
                      {miResena.estado === 'pendiente' ? (
                        <>
                          <Clock className="size-4 text-amber-300" aria-hidden /> Tu reseña está en revisión
                        </>
                      ) : miResena.estado === 'aprobada' ? (
                        'Ya calificaste a ' + primerNombre
                      ) : (
                        'Tu reseña no fue publicada'
                      )}
                    </p>
                    <Estrellas valor={miResena.calificacion} />
                    {miResena.comentario && <p className="text-white/70">{miResena.comentario}</p>}
                    {miResena.estado === 'pendiente' && (
                      <p className="text-xs text-white/45">La publicaremos en cuanto el equipo la revise.</p>
                    )}
                  </div>
                ) : !usuario ? (
                  <div className="space-y-3 text-center">
                    <p className="text-sm text-white/70">¿{primerNombre} te prestó un servicio? Cuéntales a otros cómo te fue.</p>
                    <Link href={`/login?next=/trabajadores/${id}`} className={BOTON_VERDE}>
                      <LogIn className="size-4" /> Inicia sesión para calificar
                    </Link>
                  </div>
                ) : usuario.rol === 'cliente' && visible ? (
                  <FormResena trabajadorId={id} nombre={primerNombre} />
                ) : (
                  <p className="text-sm text-white/60">Solo las cuentas de cliente pueden dejar reseñas.</p>
                )}
              </div>
              {!esDueno && (
                <Link href="/#servicios" className={`${BOTON_VIDRIO} mt-4 w-full`}>
                  Ver otros servicios
                </Link>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </Pagina>
  )
}
