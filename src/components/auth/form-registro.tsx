'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Lock, Mail, MailCheck, Search, User, Wrench } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { RUTA_REGISTRO_TRABAJADOR } from '@/lib/auth/destino'
import { mensajeErrorAuth } from '@/lib/auth/errores'
import {
  esquemaRegistro,
  REGLAS_CONTRASENA,
  type DatosRegistro,
  type RolRegistro,
} from '@/lib/auth/esquemas'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { BotonGoogle } from './boton-google'
import { Campo } from './campo'
import { Aviso, BotonPrincipal, Separador } from './piezas'

const OPCIONES_ROL: {
  valor: RolRegistro
  titulo: string
  detalle: string
  icono: typeof Search
}[] = [
  { valor: 'cliente', titulo: 'Busco servicios', detalle: 'Soy cliente', icono: Search },
  { valor: 'trabajador', titulo: 'Ofrezco servicios', detalle: 'Soy trabajador', icono: Wrench },
]

type Props = {
  rolInicial: RolRegistro
  next: string
  onIrALogin: () => void
}

export function FormRegistro({ rolInicial, next, onIrALogin }: Props) {
  const router = useRouter()
  const [error, setError] = useState<string>()
  const [correoEnviado, setCorreoEnviado] = useState<string>()
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<DatosRegistro>({
    resolver: zodResolver(esquemaRegistro),
    defaultValues: { rol: rolInicial, nombre: '', correo: '', contrasena: '' },
  })

  const rol = useWatch({ control, name: 'rol' })
  const contrasena = useWatch({ control, name: 'contrasena' }) ?? ''

  // El trabajador sigue con su registro (datos, código del correo y documentos).
  const destino = rol === 'trabajador' ? RUTA_REGISTRO_TRABAJADOR : next

  async function registrar(datos: DatosRegistro) {
    setError(undefined)
    const destinoRegistro = datos.rol === 'trabajador' ? RUTA_REGISTRO_TRABAJADOR : next
    const { data, error } = await createClient().auth.signUp({
      email: datos.correo,
      password: datos.contrasena,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(destinoRegistro)}`,
        // El trigger crear_perfil_nuevo_usuario lee estos datos para crear el perfil.
        data: { nombre_completo: datos.nombre, rol: datos.rol },
      },
    })
    if (error) return setError(mensajeErrorAuth(error))

    // Con confirmación de correo activa, Supabase no revela si el correo ya existía:
    // devuelve un usuario sin identidades.
    if (data.user && data.user.identities?.length === 0) {
      return setError('Ya existe una cuenta con este correo. Inicia sesión.')
    }
    if (data.session) {
      router.replace(destinoRegistro)
      router.refresh()
      return
    }
    if (datos.rol === 'trabajador') {
      // Sin sesión todavía: el código del correo se escribe en el paso de verificación.
      router.push(`${RUTA_REGISTRO_TRABAJADOR}?correo=${encodeURIComponent(datos.correo)}`)
      return
    }
    setCorreoEnviado(datos.correo)
  }

  if (correoEnviado) {
    return (
      <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center sm:px-12 animate-in fade-in zoom-in-95 duration-500">
        <span className="grid size-16 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
          <MailCheck className="size-8" aria-hidden />
        </span>
        <h2 className="mt-6 text-2xl font-bold tracking-tight text-neutral-900">
          Revisa tu correo
        </h2>
        <p className="mt-2 max-w-sm text-[15px] text-neutral-500">
          Enviamos un enlace de confirmación a{' '}
          <strong className="font-semibold text-neutral-800">{correoEnviado}</strong>. Ábrelo para
          activar tu cuenta.
        </p>
        <p className="mt-4 text-[13px] text-neutral-400">¿No llega? Revisa la carpeta de spam.</p>
        <button
          type="button"
          onClick={onIrALogin}
          className="mt-8 text-sm font-semibold text-emerald-700 hover:text-emerald-600 hover:underline"
        >
          Ir a iniciar sesión
        </button>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col justify-center px-6 py-5 sm:px-9">
      <h2 className="text-xl font-bold tracking-tight text-neutral-900">Crea tu cuenta</h2>
      <p className="mt-0.5 text-[13px] text-neutral-500">
        {rol === 'trabajador'
          ? 'Luego completas tus datos y documentos, y un asesor aprueba tu perfil.'
          : 'Es gratis y toma menos de un minuto.'}
      </p>

      {/* Rol: cliente o trabajador */}
      <fieldset className="mt-3">
        <legend className="sr-only">¿Cómo vas a usar ServiYa?</legend>
        <div className="relative grid grid-cols-2 gap-1 rounded-2xl bg-neutral-100 p-1">
          <span
            aria-hidden
            className={cn(
              'absolute inset-y-1 left-1 w-[calc(50%-6px)] rounded-xl bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-300 ease-out',
              rol === 'trabajador' && 'translate-x-[calc(100%+4px)]',
            )}
          />
          {OPCIONES_ROL.map(({ valor, titulo, detalle, icono: Icono }) => (
            <label
              key={valor}
              className="relative z-10 flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-1.5 has-focus-visible:ring-2 has-focus-visible:ring-emerald-500"
            >
              <input
                type="radio"
                value={valor}
                className="sr-only"
                checked={rol === valor}
                onChange={() => setValue('rol', valor)}
              />
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-lg transition-colors',
                  rol === valor ? 'bg-emerald-600 text-white' : 'bg-white text-neutral-500',
                )}
              >
                <Icono className="size-4" aria-hidden />
              </span>
              <span className="min-w-0 leading-tight">
                <span
                  className={cn(
                    'block truncate text-[13.5px] font-semibold transition-colors',
                    rol === valor ? 'text-neutral-900' : 'text-neutral-500',
                  )}
                >
                  {titulo}
                </span>
                <span className="block text-xs text-neutral-400">{detalle}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-3">
        <BotonGoogle texto="Registrarme con Google" rol={rol} next={destino} onError={setError} />
      </div>
      <div className="my-2.5">
        <Separador />
      </div>

      <form onSubmit={handleSubmit(registrar)} noValidate className="space-y-2.5">
        {error && <Aviso>{error}</Aviso>}

        <Campo
          etiqueta="Nombre completo"
          icono={User}
          autoComplete="name"
          placeholder="Ej. Laura Gómez"
          error={errors.nombre?.message}
          {...register('nombre')}
        />
        <Campo
          etiqueta="Correo electrónico"
          icono={Mail}
          type="email"
          autoComplete="email"
          placeholder="tucorreo@ejemplo.com"
          error={errors.correo?.message}
          {...register('correo')}
        />
        <div>
          <Campo
            etiqueta="Contraseña"
            icono={Lock}
            type="password"
            autoComplete="new-password"
            placeholder="Crea una contraseña"
            error={errors.contrasena?.message}
            {...register('contrasena')}
          />
          <ul
            className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1"
            aria-label="Requisitos de la contraseña"
          >
            {REGLAS_CONTRASENA.map((regla) => {
              const ok = regla.cumple(contrasena)
              return (
                <li
                  key={regla.id}
                  className={cn(
                    'flex items-center gap-1.5 text-[12.5px] transition-colors',
                    ok ? 'text-emerald-700' : 'text-neutral-400',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-4 place-items-center rounded-full transition-colors',
                      ok ? 'bg-emerald-600 text-white' : 'bg-neutral-200 text-transparent',
                    )}
                  >
                    <Check className="size-3" strokeWidth={3} aria-hidden />
                  </span>
                  {regla.texto}
                  <span className="sr-only">{ok ? '(cumplido)' : '(pendiente)'}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="pt-1">
          <BotonPrincipal cargando={isSubmitting}>
            {rol === 'trabajador' ? 'Crear cuenta de trabajador' : 'Crear cuenta'}
          </BotonPrincipal>
        </div>
      </form>

      <p className="mt-3 text-center text-[13px] text-neutral-500">
        ¿Ya tienes cuenta?{' '}
        <button
          type="button"
          onClick={onIrALogin}
          className="font-semibold text-emerald-700 hover:text-emerald-600 hover:underline"
        >
          Inicia sesión
        </button>
      </p>
    </div>
  )
}
