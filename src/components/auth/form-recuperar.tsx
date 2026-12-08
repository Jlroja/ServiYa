'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Mail } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { mensajeErrorAuth } from '@/lib/auth/errores'
import { esquemaRecuperar, type DatosRecuperar } from '@/lib/auth/esquemas'
import { createClient } from '@/lib/supabase/client'
import { Campo } from './campo'
import { Aviso, BotonPrincipal } from './piezas'

export function FormRecuperar({ errorInicial }: { errorInicial?: string }) {
  const [error, setError] = useState(errorInicial)
  const [enviadoA, setEnviadoA] = useState<string>()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DatosRecuperar>({ resolver: zodResolver(esquemaRecuperar) })

  async function enviar({ correo }: DatosRecuperar) {
    setError(undefined)
    const { error } = await createClient().auth.resetPasswordForEmail(correo, {
      redirectTo: `${window.location.origin}/auth/callback?next=/nueva-contrasena`,
    })
    if (error) return setError(mensajeErrorAuth(error))
    setEnviadoA(correo)
  }

  return (
    <>
      {enviadoA ? (
        <Aviso tipo="exito">
          Si existe una cuenta con <strong>{enviadoA}</strong>, te llegará un enlace en unos
          minutos. Ábrelo en este mismo navegador.
        </Aviso>
      ) : (
        <form onSubmit={handleSubmit(enviar)} noValidate className="space-y-4">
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
          <BotonPrincipal cargando={isSubmitting}>Enviar enlace</BotonPrincipal>
        </form>
      )}

      <Link
        href="/login"
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-600"
      >
        <ArrowLeft className="size-4" aria-hidden /> Volver a iniciar sesión
      </Link>
    </>
  )
}
