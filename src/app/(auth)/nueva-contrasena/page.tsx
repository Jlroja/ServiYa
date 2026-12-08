import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell, TarjetaSimple } from '@/components/auth/auth-shell'
import { FormNuevaContrasena } from '@/components/auth/form-nueva-contrasena'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Nueva contraseña' }

export default async function NuevaContrasenaPage() {
  // Se llega desde el enlace del correo, que ya dejó una sesión activa en /auth/callback.
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/recuperar?error=enlace')

  return (
    <AuthShell>
      <TarjetaSimple
        titulo="Crea una nueva contraseña"
        descripcion="Úsala la próxima vez que inicies sesión."
      >
        <FormNuevaContrasena />
      </TarjetaSimple>
    </AuthShell>
  )
}
