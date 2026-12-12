'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import {
  ArrowRight,
  BadgeCheck,
  Check,
  Clock,
  IdCard,
  List,
  Mail,
  MapPin,
  Phone,
  Plus,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Campo } from '@/components/auth/campo'
import {
  esquemaDatosTrabajador,
  OTRO_OFICIO,
  TIPOS_DOCUMENTO,
  type DatosTrabajador,
} from '@/lib/trabajador/esquemas'
import { cn } from '@/lib/utils'
import { CampoSelect } from './campo-select'

type Props = {
  correo: string
  correoVerificado: boolean
  categorias: { id: number; nombre: string }[]
  datosIniciales?: DatosTrabajador
  /** Clave de localStorage donde se guarda el borrador mientras escribe. */
  claveBorrador: string
  onContinuar: (datos: DatosTrabajador) => void
}

const VACIO: DatosTrabajador = {
  categoriaId: '',
  oficioPropuesto: '',
  telefono: '',
  tipoDocumento: 'CC',
  numeroDocumento: '',
  direccion: '',
}

export function PasoDatos({
  correo,
  correoVerificado,
  categorias,
  datosIniciales,
  claveBorrador,
  onContinuar,
}: Props) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    subscribe,
    formState: { errors },
  } = useForm<DatosTrabajador>({
    resolver: zodResolver(esquemaDatosTrabajador),
    defaultValues: datosIniciales ?? VACIO,
  })
  const otroOficio = useWatch({ control, name: 'categoriaId' }) === OTRO_OFICIO

  // Si salió sin terminar, al volver recupera lo que ya había escrito.
  useEffect(() => {
    if (datosIniciales) return
    try {
      const guardado = localStorage.getItem(claveBorrador)
      if (guardado) reset({ ...VACIO, ...JSON.parse(guardado) })
    } catch {
      // borrador dañado: se ignora
    }
  }, [claveBorrador, datosIniciales, reset])

  useEffect(() => {
    return subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        try {
          localStorage.setItem(claveBorrador, JSON.stringify(values))
        } catch {
          // almacenamiento lleno o bloqueado: no pasa nada
        }
      },
    })
  }, [claveBorrador, subscribe])

  const usarOtroOficio = (si: boolean) => {
    setValue('categoriaId', si ? OTRO_OFICIO : '', { shouldValidate: false })
    if (!si) setValue('oficioPropuesto', '')
  }

  return (
    <form onSubmit={handleSubmit(onContinuar)} noValidate className="space-y-3.5">
      {/* Oficio: de la lista o escrito por el trabajador */}
      <div>
        {otroOficio ? (
          <div className="animate-in fade-in slide-in-from-top-1 duration-200">
            <Campo
              etiqueta="Pon tu oficio"
              icono={Sparkles}
              autoFocus
              maxLength={60}
              placeholder="Ej. Tapicero, vidriero, instalador de drywall…"
              error={errors.oficioPropuesto?.message}
              {...register('oficioPropuesto')}
            />
            <p className="mt-1.5 text-xs text-neutral-500">
              Nuestros asesores lo revisan y lo agregan a la lista de servicios.
            </p>
          </div>
        ) : (
          <CampoSelect
            etiqueta="¿Qué servicio ofreces?"
            icono={Wrench}
            placeholder="Elige tu oficio"
            opciones={[
              ...categorias.map((c) => ({ valor: String(c.id), nombre: c.nombre })),
              { valor: OTRO_OFICIO, nombre: '＋ Otro: pon tu oficio' },
            ]}
            error={errors.categoriaId?.message}
            {...register('categoriaId')}
          />
        )}
        <button
          type="button"
          onClick={() => usarOtroOficio(!otroOficio)}
          className="mt-2 flex items-center gap-1.5 text-[13px] font-semibold text-emerald-700 transition hover:text-emerald-600"
        >
          {otroOficio ? (
            <>
              <List className="size-4" aria-hidden /> Elegir de la lista
            </>
          ) : (
            <>
              <span className="grid size-5 place-items-center rounded-full bg-emerald-600 text-white">
                <Plus className="size-3.5" strokeWidth={3} aria-hidden />
              </span>
              ¿No está tu oficio? Pon tu oficio
            </>
          )}
        </button>
      </div>

      <Campo
        etiqueta="Celular (+57)"
        icono={Phone}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={10}
        placeholder="3001234567"
        error={errors.telefono?.message}
        {...register('telefono')}
      />

      <div className="grid gap-3.5 sm:grid-cols-[1.1fr_1fr]">
        <CampoSelect
          etiqueta="Tipo de identificación"
          icono={IdCard}
          opciones={TIPOS_DOCUMENTO.map((t) => ({ valor: t.valor, nombre: t.nombre }))}
          error={errors.tipoDocumento?.message}
          {...register('tipoDocumento')}
        />
        <Campo
          etiqueta="Número de identificación"
          icono={IdCard}
          autoComplete="off"
          maxLength={20}
          placeholder="Sin puntos ni espacios"
          error={errors.numeroDocumento?.message}
          {...register('numeroDocumento')}
        />
      </div>

      <Campo
        etiqueta="Dirección de residencia"
        icono={MapPin}
        autoComplete="street-address"
        placeholder="Ej. Calle 10 # 20-30, barrio, ciudad"
        error={errors.direccion?.message}
        {...register('direccion')}
      />

      {/* Correo: viene del registro, no se edita */}
      <div>
        <span className="mb-1 block text-xs font-medium text-neutral-700">Correo electrónico</span>
        <div className="flex h-9 items-center gap-2.5 rounded-xl border border-neutral-200 bg-neutral-100/70 pl-3.5 pr-2 text-sm text-neutral-600">
          <Mail className="size-4 shrink-0 text-neutral-400" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{correo}</span>
          <span
            className={cn(
              'flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-semibold',
              correoVerificado ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700',
            )}
          >
            {correoVerificado ? (
              <BadgeCheck className="size-3.5" aria-hidden />
            ) : (
              <Clock className="size-3.5" aria-hidden />
            )}
            {correoVerificado ? 'Verificado' : 'Por verificar'}
          </span>
        </div>
        <label className="mt-2 flex items-center gap-2 text-[13px] text-neutral-500">
          <span className="grid size-4 place-items-center rounded bg-emerald-600 text-white">
            <Check className="size-3" strokeWidth={3} aria-hidden />
          </span>
          <input type="checkbox" checked readOnly className="sr-only" />
          Es el correo con el que creaste tu cuenta
        </label>
      </div>

      <button
        type="submit"
        className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 active:translate-y-px"
      >
        Continuar
        <ArrowRight className="size-4" aria-hidden />
      </button>
    </form>
  )
}
