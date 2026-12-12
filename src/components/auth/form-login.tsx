'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { destinoTrasLogin } from '@/lib/auth/destino'
import { mensajeErrorAuth } from '@/lib/auth/errores'
import { esquemaLogin, type DatosLogin } from '@/lib/auth/esquemas'
import { createClient } from '@/lib/supabase/client'
import { BotonGoogle } from './boton-google'
import { Campo } from './campo'
import { Aviso, BotonPrincipal, Separador } from './piezas'

type Props = {
  next: string
  errorInicial?: string
  onIrARegistro: () => void
}

export function FormLogin({ next, errorInicial, onIrARegistro }: Props) {
  const router = useRouter()
  const [error, setError] = useState(errorInicial)
  const [redirigiendo, setRedirigiendo] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DatosLogin>({ resolver: zodResolver(esquemaLogin) })

  async function entrar(datos: DatosLogin) {
    setError(undefined)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: datos.correo,
      password: datos.contrasena,
    })
    if (error) return setError(mensajeErrorAuth(error))
    setRedirigiendo(true)
    // Un trabajador con el registro a medias vuelve a completarlo.
    router.replace(await destinoTrasLogin(supabase, next))
    router.refresh()
  }

  return (
    <div className="flex h-full flex-col justify-center px-6 py-5 sm:px-9">
      <h2 className="text-xl font-bold tracking-tight text-neutral-900">Bienvenido de nuevo</h2>
      <p className="mt-0.5 text-[13px] text-neutral-500">
        Inicia sesión para continuar en ServiYa.
      </p>

      <form
        onSubmit={handleSubmit(entrar, () => setError(undefined))}
        noValidate
        className="mt-5 space-y-3.5"
      >
        {error && <Aviso>{error}</Aviso>}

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
            autoComplete="current-password"
            placeholder="Tu contraseña"
            error={errors.contrasena?.message}
            {...register('contrasena')}
          />
          <div className="mt-1.5 text-right">
            <Link
              href="/recuperar"
              className="text-[13px] font-medium text-emerald-700 hover:text-emerald-600 hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        <BotonPrincipal cargando={isSubmitting || redirigiendo}>Iniciar sesión</BotonPrincipal>
      </form>

      <div className="my-3.5">
        <Separador texto="o" />
      </div>
      <BotonGoogle texto="Continuar con Google" next={next} onError={setError} />

      <p className="mt-4 text-center text-[13px] text-neutral-500">
        ¿No tienes cuenta?{' '}
        <button
          type="button"
          onClick={onIrARegistro}
          className="font-semibold text-emerald-700 hover:text-emerald-600 hover:underline"
        >
          Regístrate gratis
        </button>
      </p>
    </div>
  )
}
