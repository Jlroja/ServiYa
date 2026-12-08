'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Lock } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { mensajeErrorAuth } from '@/lib/auth/errores'
import { esquemaNuevaContrasena, type DatosNuevaContrasena } from '@/lib/auth/esquemas'
import { createClient } from '@/lib/supabase/client'
import { Campo } from './campo'
import { Aviso, BotonPrincipal } from './piezas'

export function FormNuevaContrasena() {
  const router = useRouter()
  const [error, setError] = useState<string>()
  const [listo, setListo] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DatosNuevaContrasena>({ resolver: zodResolver(esquemaNuevaContrasena) })

  async function guardar({ contrasena }: DatosNuevaContrasena) {
    setError(undefined)
    const { error } = await createClient().auth.updateUser({ password: contrasena })
    if (error) return setError(mensajeErrorAuth(error))
    setListo(true)
    router.replace('/')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(guardar)} noValidate className="space-y-4">
      {error && <Aviso>{error}</Aviso>}
      {listo && <Aviso tipo="exito">Contraseña actualizada. Te estamos llevando al inicio…</Aviso>}
      <Campo
        etiqueta="Nueva contraseña"
        icono={Lock}
        type="password"
        autoComplete="new-password"
        placeholder="Mínimo 8 caracteres y uno especial"
        error={errors.contrasena?.message}
        {...register('contrasena')}
      />
      <Campo
        etiqueta="Confirma la contraseña"
        icono={Lock}
        type="password"
        autoComplete="new-password"
        placeholder="Repite la contraseña"
        error={errors.confirmacion?.message}
        {...register('confirmacion')}
      />
      <BotonPrincipal cargando={isSubmitting || listo}>Guardar contraseña</BotonPrincipal>
    </form>
  )
}
