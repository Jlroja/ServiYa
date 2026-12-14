import {
  Ban,
  Camera,
  CheckCircle2,
  Circle,
  ExternalLink,
  Images,
  MessageSquareQuote,
  Sparkles,
  Star,
  UserRoundPen,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Cabecera } from '@/components/perfil/cabecera'
import { CambiarFoto } from '@/components/perfil/cambiar-foto'
import { CompartirPerfil } from '@/components/perfil/copiar-enlace'
import { Disponibilidad } from '@/components/perfil/disponibilidad'
import { EditorBio } from '@/components/perfil/editor-bio'
import { GaleriaEditor } from '@/components/perfil/galeria-editor'
import { Pagina } from '@/components/perfil/pagina'
import { ListaResenas, ResumenResenas } from '@/components/perfil/resenas'
import { BOTON_VIDRIO, Panel } from '@/components/perfil/ui'
import { RUTA_REGISTRO_TRABAJADOR } from '@/lib/auth/destino'
import { saludo } from '@/lib/fechas'
import { sesionActual } from '@/lib/sesion'
import { cargarPerfilTrabajador } from '@/lib/trabajador/cargar-perfil'
import { cn } from '@/lib/utils'

export const metadata: Metadata = { title: 'Mi perfil', robots: { index: false } }

export default async function MiPerfil() {
  const { supabase, uid, usuario } = await sesionActual()
  if (!uid || !usuario) redirect('/login?next=/mi-perfil')
  if (usuario.rol !== 'trabajador') redirect('/')
  if (usuario.registroPendiente) redirect(RUTA_REGISTRO_TRABAJADOR)

  const p = await cargarPerfilTrabajador(supabase, uid)
  if (!p) redirect(RUTA_REGISTRO_TRABAJADOR)
  // Enviada pero aún sin aprobar: la pantalla de registro muestra "en revisión".
  if (p.estado === 'en_revision' || p.estado === 'rechazado') redirect(RUTA_REGISTRO_TRABAJADOR)

  const pasos = [
    { hecho: !!p.avatar, texto: 'Foto de perfil' },
    { hecho: !!p.titular, texto: 'Un titular que te presente' },
    { hecho: (p.descripcion?.length ?? 0) >= 80, texto: 'Tu presentación (mínimo 80 letras)' },
    { hecho: !!p.zona_cobertura, texto: 'Dónde trabajas' },
    { hecho: p.anios_experiencia > 0, texto: 'Años de experiencia' },
    { hecho: p.fotos.length >= 3, texto: 'Al menos 3 fotos de trabajos' },
  ]
  const hechos = pasos.filter((s) => s.hecho).length
  const porcentaje = Math.round((hechos / pasos.length) * 100)
  const ruta = `/trabajadores/${uid}`

  return (
    <Pagina usuario={usuario}>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-medium text-emerald-300">Tu espacio en ServiYa</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {saludo()}, {p.nombre.split(' ')[0]}
          </h1>
          <p className="mt-2 max-w-2xl text-white/60">
            Este es tu perfil profesional. Todo es opcional, pero mientras más completo esté, más confianza les das a
            los clientes.
          </p>
        </div>

        {p.estado === 'suspendido' && (
          <div className="flex gap-3 rounded-2xl bg-red-500/10 px-5 py-4 text-sm text-red-100 ring-1 ring-red-400/25">
            <Ban className="mt-0.5 size-4 shrink-0" aria-hidden />
            Tu perfil está suspendido y los clientes no lo ven. Escríbele al equipo de ServiYa para saber más.
          </div>
        )}

        <Cabecera
          p={p}
          foto={<CambiarFoto uid={uid} nombre={p.nombre} url={p.avatar} />}
          disponibilidad={<Disponibilidad disponible={p.disponible} />}
          acciones={
            <>
              <Link href={ruta} className={BOTON_VIDRIO}>
                <ExternalLink className="size-4" /> Ver como cliente
              </Link>
              <CompartirPerfil ruta={ruta} nombre={p.nombre} />
            </>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <Panel titulo="Sobre ti" icono={UserRoundPen}>
              <EditorBio
                servicio={p.servicio}
                inicial={{
                  titular: p.titular ?? '',
                  descripcion: p.descripcion ?? '',
                  zona: p.zona_cobertura ?? '',
                  anios: p.anios_experiencia,
                }}
              />
            </Panel>

            <Panel titulo="Tus trabajos" icono={Camera}>
              <p className="-mt-2 mb-5 text-sm text-white/55">
                Muestra lo que haces: antes y después, obras terminadas, detalles de los que te sientas orgulloso. La
                primera foto es la portada de tu perfil.
              </p>
              <GaleriaEditor uid={uid} fotos={p.fotos} />
            </Panel>
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <Panel titulo="Tu perfil" icono={Sparkles}>
              <div className="flex items-center gap-4">
                <Anillo porcentaje={porcentaje} />
                <p className="text-sm text-white/65">
                  {porcentaje === 100
                    ? '¡Perfil completo! Así generas más confianza.'
                    : `Te faltan ${pasos.length - hechos} ${pasos.length - hechos === 1 ? 'detalle' : 'detalles'} para completarlo.`}
                </p>
              </div>
              <ul className="mt-5 space-y-2.5">
                {pasos.map((s) => (
                  <li key={s.texto} className={cn('flex items-center gap-2.5 text-sm', s.hecho ? 'text-white/50' : 'text-white')}>
                    {s.hecho ? (
                      <CheckCircle2 className="size-4 shrink-0 text-emerald-400" aria-hidden />
                    ) : (
                      <Circle className="size-4 shrink-0 text-white/30" aria-hidden />
                    )}
                    <span className={cn(s.hecho && 'line-through decoration-white/25')}>{s.texto}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel>
              <dl className="grid grid-cols-3 divide-x divide-white/10 text-center">
                {[
                  { icono: Star, valor: p.total_resenas ? p.promedio.toFixed(1) : '—', texto: 'Calificación' },
                  { icono: MessageSquareQuote, valor: p.resenas.length, texto: 'Reseñas' },
                  { icono: Images, valor: p.fotos.length, texto: 'Fotos' },
                ].map((d) => (
                  <div key={d.texto} className="flex flex-col items-center px-2">
                    <d.icono className="size-4 text-emerald-300" aria-hidden />
                    <dt className="order-last text-xs text-white/50">{d.texto}</dt>
                    <dd className="mt-1.5 text-2xl font-bold tabular-nums">{d.valor}</dd>
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel titulo="Tus reseñas" icono={Star}>
              {p.resenas.length > 0 && (
                <div className="mb-6 border-b border-white/10 pb-6">
                  <ResumenResenas p={p} />
                </div>
              )}
              <ListaResenas resenas={p.resenas} limite={3} />
              {p.resenas.length === 0 && (
                <p className="text-center text-xs text-white/45">
                  Comparte tu perfil con los clientes que ya atendiste para que te califiquen.
                </p>
              )}
              {p.resenas.length > 3 && (
                <Link href={`${ruta}#resenas`} className="mt-4 block text-center text-sm font-medium text-emerald-300 hover:underline">
                  Ver todas
                </Link>
              )}
            </Panel>
          </div>
        </div>
      </div>
    </Pagina>
  )
}

/** Anillo de progreso del perfil. */
function Anillo({ porcentaje }: { porcentaje: number }) {
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <div className="relative size-16 shrink-0">
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-white/10" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - porcentaje / 100)}
          className="stroke-emerald-400 transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-bold tabular-nums">{porcentaje}%</span>
    </div>
  )
}
