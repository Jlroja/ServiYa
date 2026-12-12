'use client'

import {
  BadgeCheck,
  Bell,
  CheckCheck,
  ChevronRight,
  ClipboardPen,
  Hourglass,
  MessageCircle,
  Star,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { RUTA_REGISTRO_TRABAJADOR } from '@/lib/auth/destino'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

type Notificacion = {
  id: number
  tipo: string
  titulo: string
  cuerpo: string | null
  enlace: string | null
  leida: boolean
  created_at: string
}

const ESTILO_TIPO: Record<string, { icono: LucideIcon; color: string }> = {
  mensaje: { icono: MessageCircle, color: 'bg-sky-400/15 text-sky-300' },
  resena: { icono: Star, color: 'bg-amber-400/15 text-amber-300' },
  estado_aprobado: { icono: BadgeCheck, color: 'bg-emerald-400/15 text-emerald-300' },
  estado_rechazado: { icono: XCircle, color: 'bg-red-400/15 text-red-300' },
  estado_suspendido: { icono: XCircle, color: 'bg-red-400/15 text-red-300' },
  estado_en_revision: { icono: Hourglass, color: 'bg-amber-400/15 text-amber-300' },
  solicitud_enviada: { icono: Hourglass, color: 'bg-amber-400/15 text-amber-300' },
}
const ESTILO_DEFECTO = { icono: Bell, color: 'bg-white/10 text-white/70' }

const tiempo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
function hace(fecha: string) {
  const seg = (new Date(fecha).getTime() - Date.now()) / 1000
  const pasos: [Intl.RelativeTimeFormatUnit, number][] = [
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unidad, s] of pasos) {
    if (Math.abs(seg) >= s) return tiempo.format(Math.round(seg / s), unidad)
  }
  return 'ahora'
}

/**
 * Campana del navbar: notificaciones del usuario (mensajes, reseñas, estado de la cuenta)
 * y, si es un trabajador con el registro a medias, un recordatorio fijo para terminarlo.
 * Se actualiza en vivo con Supabase Realtime.
 */
export function Campana({ uid, registroPendiente }: { uid: string; registroPendiente: boolean }) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [abierta, setAbierta] = useState(false)
  const [items, setItems] = useState<Notificacion[]>([])
  const contenedor = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let activo = true
    const cargar = () =>
      supabase
        .from('notificaciones')
        .select('id, tipo, titulo, cuerpo, enlace, leida, created_at')
        .order('created_at', { ascending: false })
        .limit(20)
        .then(({ data }) => {
          if (activo && data) setItems(data)
        })

    void cargar()
    const canal = supabase
      .channel(`notificaciones-${uid}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notificaciones', filter: `usuario_id=eq.${uid}` },
        () => void cargar(),
      )
      .subscribe()
    return () => {
      activo = false
      void supabase.removeChannel(canal)
    }
  }, [supabase, uid])

  // Cerrar al hacer clic afuera o con Escape.
  useEffect(() => {
    if (!abierta) return
    const fuera = (e: PointerEvent) => {
      if (!contenedor.current?.contains(e.target as Node)) setAbierta(false)
    }
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setAbierta(false)
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', escape)
    }
  }, [abierta])

  const sinLeer = items.filter((n) => !n.leida).length + (registroPendiente ? 1 : 0)

  async function marcarLeidas(ids: number[]) {
    if (ids.length === 0) return
    setItems((lista) => lista.map((n) => (ids.includes(n.id) ? { ...n, leida: true } : n)))
    await supabase.from('notificaciones').update({ leida: true }).in('id', ids)
  }

  function abrir(n: Notificacion) {
    if (!n.leida) void marcarLeidas([n.id])
    if (n.enlace) {
      setAbierta(false)
      router.push(n.enlace)
    }
  }

  return (
    <div ref={contenedor} className="relative">
      <button
        type="button"
        onClick={() => setAbierta((v) => !v)}
        aria-expanded={abierta}
        aria-haspopup="dialog"
        aria-label={sinLeer ? `Notificaciones, ${sinLeer} sin leer` : 'Notificaciones'}
        className={cn(
          'relative grid size-10 place-items-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white',
          abierta && 'bg-white/10 text-white',
        )}
      >
        <Bell className={cn('size-5', sinLeer > 0 && 'campana-suena')} aria-hidden />
        {sinLeer > 0 && (
          <span className="absolute right-1 top-1 grid min-w-[18px] place-items-center rounded-full bg-red-500 px-1 text-[10.5px] font-bold leading-[18px] text-white ring-2 ring-[#07130f]">
            {sinLeer > 9 ? '9+' : sinLeer}
          </span>
        )}
      </button>

      {abierta && (
        <div
          role="dialog"
          aria-label="Notificaciones"
          className="fixed inset-x-4 top-[4.5rem] z-50 overflow-hidden rounded-2xl bg-[#0c1f19]/95 shadow-2xl shadow-black/50 ring-1 ring-white/10 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200 md:absolute md:inset-x-auto md:right-0 md:top-full md:mt-3 md:w-96"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <p className="font-semibold text-white">Notificaciones</p>
            {items.some((n) => !n.leida) && (
              <button
                type="button"
                onClick={() => marcarLeidas(items.filter((n) => !n.leida).map((n) => n.id))}
                className="flex items-center gap-1 text-xs font-medium text-emerald-300 hover:text-emerald-200"
              >
                <CheckCheck className="size-3.5" aria-hidden /> Marcar todas como leídas
              </button>
            )}
          </div>

          <div className="max-h-[min(28rem,calc(100dvh-8rem))] overflow-y-auto overscroll-contain p-2">
            {registroPendiente && (
              <Link
                href={RUTA_REGISTRO_TRABAJADOR}
                onClick={() => setAbierta(false)}
                className="group mb-1 flex items-center gap-3 rounded-xl bg-linear-to-r from-emerald-500/20 to-teal-500/10 p-3 ring-1 ring-emerald-400/30 transition hover:from-emerald-500/30"
              >
                <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-500 text-[#07130f]">
                  <ClipboardPen className="size-5" aria-hidden />
                  <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-red-500 ring-2 ring-[#0c1f19]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold leading-snug text-white">
                    Continúa con la creación de tu cuenta como trabajador
                  </span>
                  <span className="mt-0.5 block text-xs text-emerald-100/70">
                    Te falta poco: retoma justo donde quedaste.
                  </span>
                </span>
                <ChevronRight
                  className="size-4 shrink-0 text-emerald-200 transition group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            )}

            {items.length === 0 && !registroPendiente && (
              <div className="px-4 py-10 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-white/5">
                  <Bell className="size-5 text-white/40" aria-hidden />
                </span>
                <p className="mt-3 text-sm font-medium text-white/80">Todo al día</p>
                <p className="mt-0.5 text-xs text-white/50">
                  Aquí verás mensajes, reseñas y novedades de tu cuenta.
                </p>
              </div>
            )}

            <ul>
              {items.map((n) => {
                const { icono: Icono, color } = ESTILO_TIPO[n.tipo] ?? ESTILO_DEFECTO
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => abrir(n)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-xl p-3 text-left transition hover:bg-white/5',
                        !n.leida && 'bg-white/[0.03]',
                      )}
                    >
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', color)}>
                        <Icono className="size-[18px]" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            'block text-sm leading-snug',
                            n.leida ? 'text-white/70' : 'font-semibold text-white',
                          )}
                        >
                          {n.titulo}
                        </span>
                        {n.cuerpo && (
                          <span className="mt-0.5 line-clamp-2 block text-xs text-white/55">{n.cuerpo}</span>
                        )}
                        <span className="mt-1 block text-[11px] text-white/40">{hace(n.created_at)}</span>
                      </span>
                      {!n.leida && (
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-red-500" aria-label="Sin leer" />
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}
