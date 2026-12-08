import type { Metadata } from 'next'
import { AuthShell, TarjetaSimple } from '@/components/auth/auth-shell'
import { FormRecuperar } from '@/components/auth/form-recuperar'
import { ERRORES_URL } from '@/lib/auth/errores'

export const metadata: Metadata = { title: 'Recuperar contraseña' }

export default async function RecuperarPage({ searchParams }: PageProps<'/recuperar'>) {
  const { error } = await searchParams
  const codigo = Array.isArray(error) ? error[0] : error

  return (
    <AuthShell>
      <TarjetaSimple
        titulo="¿Olvidaste tu contraseña?"
        descripcion="Escribe tu correo y te enviaremos un enlace para crear una nueva."
      >
        <FormRecuperar
          errorInicial={codigo ? (ERRORES_URL[codigo] ?? ERRORES_URL.enlace) : undefined}
        />
      </TarjetaSimple>
    </AuthShell>
  )
}
