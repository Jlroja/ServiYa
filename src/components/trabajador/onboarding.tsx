'use client'

import {
  Bell,
  Check,
  FileText,
  Hourglass,
  ShieldCheck,
  Sparkles,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import type { DatosTrabajador } from '@/lib/trabajador/esquemas'
import { cn } from '@/lib/utils'
import { PasoDatos } from './paso-datos'
import { PasoDocumentos } from './paso-documentos'
import { PasoVerificacion } from './paso-verificacion'

export type PasoOnboarding = 'datos' | 'verificacion' | 'documentos' | 'enviada'

const PASOS: { id: Exclude<PasoOnboarding, 'enviada'>; titulo: string; icono: LucideIcon }[] = [
  { id: 'datos', titulo: 'Tus datos', icono: UserRound },
  { id: 'verificacion', titulo: 'Verificación', icono: ShieldCheck },
  { id: 'documentos', titulo: 'Documentos', icono: FileText },
]

const ENCABEZADOS: Record<PasoOnboarding, { titulo: string; texto: string }> = {
  datos: {
    titulo: 'Completa tu perfil de trabajador',
    texto: 'Necesitamos estos datos para verificar tu identidad. No se muestran a los clientes.',
  },
  verificacion: {
    titulo: 'Verifica tu correo',
    texto: 'Un último paso de seguridad antes de subir tus documentos.',
  },
  documentos: {
    titulo: 'Sube tus documentos',
    texto: 'Tu documento por ambas caras y una foto tuya para el perfil.',
  },
  enviada: { titulo: '', texto: '' },
}

type Props = {
  pasoInicial: PasoOnboarding
  nombre: string
  correo: string
  correoVerificado: boolean
  categorias: { id: number; nombre: string }[]
  motivoRechazo?: string | null
}

export function Onboarding({
  pasoInicial,
  nombre,
  correo,
  correoVerificado,
  categorias,
  motivoRechazo,
}: Props) {
  const router = useRouter()
  const [paso, setPaso] = useState<PasoOnboarding>(pasoInicial)
  const [datos, setDatos] = useState<DatosTrabajador>()
  const indice = PASOS.findIndex((p) => p.id === paso)
  const claveBorrador = `serviya:registro-trabajador:${correo}`

  if (paso === 'enviada') return <SolicitudEnviada nombre={nombre} />

  const { titulo, texto } = ENCABEZADOS[paso]

  return (
    <div className="w-full max-w-xl rounded-3xl bg-white text-neutral-900 shadow-2xl shadow-black/40 ring-1 ring-white/10 animate-in fade-in zoom-in-95 duration-500">
      {/* Pasos */}
      <ol className="flex items-center gap-2 border-b border-neutral-100 px-6 py-4 sm:px-8">
        {PASOS.map((p, i) => {
          const hecho = i < indice
          const actual = i === indice
          const Icono = p.icono
          return (
            <li key={p.id} className="flex flex-1 items-center gap-2 last:flex-none">
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold transition-all duration-500',
                  hecho && 'bg-emerald-600 text-white',
                  actual && 'bg-emerald-600 text-white ring-4 ring-emerald-100',
                  !hecho && !actual && 'bg-neutral-100 text-neutral-400',
                )}
                aria-current={actual ? 'step' : undefined}
              >
                {hecho ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <Icono className="size-4" aria-hidden />}
              </span>
              <span
                className={cn(
                  'hidden text-[13px] font-semibold sm:block',
                  actual ? 'text-neutral-900' : 'text-neutral-400',
                )}
              >
                {p.titulo}
                <span className="sr-only">{hecho ? ' (completado)' : actual ? ' (paso actual)' : ''}</span>
              </span>
              {i < PASOS.length - 1 && (
                <span className="relative mx-1 h-0.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
                  <span
                    className="absolute inset-y-0 left-0 bg-emerald-500 transition-all duration-700 ease-out"
                    style={{ width: hecho ? '100%' : '0%' }}
                  />
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <div className="px-6 pb-7 pt-5 sm:px-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          Paso {indice + 1} de {PASOS.length}
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">{titulo}</h1>
        <p className="mt-1 text-sm text-neutral-500">{texto}</p>

        <div key={paso} className="mt-5 animate-in fade-in slide-in-from-right-4 duration-300">
          {paso === 'datos' && (
            <PasoDatos
              claveBorrador={claveBorrador}
              correo={correo}
              correoVerificado={correoVerificado}
              categorias={categorias}
              datosIniciales={datos}
              onContinuar={(d) => {
                setDatos(d)
                setPaso('verificacion')
              }}
            />
          )}
          {paso === 'verificacion' && datos && (
            <PasoVerificacion
              correo={correo}
              correoVerificado={correoVerificado}
              datos={datos}
              onAtras={() => setPaso('datos')}
              onListo={() => {
                localStorage.removeItem(claveBorrador)
                setPaso('documentos')
                router.refresh()
              }}
              onRefrescar={() => router.refresh()}
            />
          )}
          {paso === 'documentos' && (
            <PasoDocumentos motivoRechazo={motivoRechazo} onEnviada={() => setPaso('enviada')} />
          )}
        </div>
      </div>
    </div>
  )
}

function SolicitudEnviada({ nombre }: { nombre: string }) {
  const linea: { texto: string; estado: 'hecho' | 'actual' | 'pendiente'; icono: LucideIcon }[] = [
    { texto: 'Cuenta creada y correo verificado', estado: 'hecho', icono: Check },
    { texto: 'Datos y documentos enviados', estado: 'hecho', icono: Check },
    { texto: 'Revisión de nuestros asesores', estado: 'actual', icono: Hourglass },
    { texto: 'Tu perfil queda visible para los clientes', estado: 'pendiente', icono: Sparkles },
  ]

  return (
    <div className="w-full max-w-lg rounded-3xl bg-white p-7 text-center text-neutral-900 shadow-2xl shadow-black/40 ring-1 ring-white/10 animate-in fade-in zoom-in-95 duration-500 sm:p-10">
      <div className="relative mx-auto grid size-20 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/30 [animation-iteration-count:2]" />
        <span className="relative grid size-20 place-items-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-600/30">
          <Check className="size-10" strokeWidth={3} aria-hidden />
        </span>
      </div>

      <h1 className="mt-6 text-2xl font-bold tracking-tight">
        ¡Solicitud enviada{nombre ? `, ${nombre.split(' ')[0]}` : ''}!
      </h1>
      <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-neutral-500">
        Tu perfil será revisado por nuestros asesores. Te notificaremos cuando sea aprobado.
      </p>

      <ol className="mx-auto mt-7 max-w-xs space-y-0 text-left">
        {linea.map((l, i) => {
          const Icono = l.icono
          return (
            <li
              key={l.texto}
              className="relative flex gap-3 pb-5 last:pb-0 animate-in fade-in slide-in-from-left-2 fill-mode-both"
              style={{ animationDelay: `${300 + i * 150}ms` }}
            >
              {i < linea.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    'absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5',
                    l.estado === 'hecho' ? 'bg-emerald-500' : 'bg-neutral-200',
                  )}
                />
              )}
              <span
                className={cn(
                  'relative grid size-7 shrink-0 place-items-center rounded-full',
                  l.estado === 'hecho' && 'bg-emerald-600 text-white',
                  l.estado === 'actual' && 'bg-amber-100 text-amber-700 ring-4 ring-amber-50',
                  l.estado === 'pendiente' && 'bg-neutral-100 text-neutral-400',
                )}
              >
                <Icono className="size-3.5" strokeWidth={2.5} aria-hidden />
              </span>
              <span
                className={cn(
                  'pt-1 text-sm',
                  l.estado === 'pendiente' ? 'text-neutral-400' : 'font-medium text-neutral-800',
                )}
              >
                {l.texto}
              </span>
            </li>
          )
        })}
      </ol>

      <p className="mt-7 flex items-center justify-center gap-1.5 text-[13px] text-neutral-500">
        <Bell className="size-4 text-emerald-600" aria-hidden />
        Verás el aviso en tus notificaciones de ServiYa.
      </p>

      <Link
        href="/"
        className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500"
      >
        Ir al inicio
      </Link>
    </div>
  )
}
