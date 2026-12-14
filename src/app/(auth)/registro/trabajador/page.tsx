import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { AuthShell } from '@/components/auth/auth-shell'
import { Onboarding, type PasoOnboarding } from '@/components/trabajador/onboarding'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Registro de trabajador' }

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/**
 * Registro del trabajador en 3 pasos: datos → verificación (código + reCAPTCHA) → documentos.
 * Se entra justo después de crear la cuenta (?correo=, aún sin sesión) o al iniciar sesión
 * con el registro a medias.
 */
export default async function RegistroTrabajadorPage({
  searchParams,
}: PageProps<'/registro/trabajador'>) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: categorias } = await supabase
    .from('categorias')
    .select('id, nombre')
    .eq('activa', true)
    .order('nombre')

  const { data: auth } = await supabase.auth.getClaims()
  const claims = auth?.claims

  // Recién registrado: todavía no confirma el correo, así que no hay sesión.
  if (!claims) {
    const correo = z.email().safeParse(primero(params.correo)?.trim())
    if (!correo.success) redirect('/registro?rol=trabajador')
    return (
      <AuthShell>
        <Onboarding
          pasoInicial="datos"
          nombre=""
          correo={correo.data}
          correoVerificado={false}
          categorias={categorias ?? []}
        />
      </AuthShell>
    )
  }

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, nombre_completo, trabajadores!trabajadores_id_fkey(estado, solicitud_enviada_en, motivo_rechazo)')
    .eq('id', claims.sub)
    .maybeSingle()

  if (perfil?.rol !== 'trabajador') redirect('/')

  const t = perfil.trabajadores
  if (t?.estado === 'aprobado' || t?.estado === 'suspendido') redirect('/mi-perfil')

  let paso: PasoOnboarding = 'datos'
  if (t) {
    paso = t.solicitud_enviada_en && t.estado === 'en_revision' ? 'enviada' : 'documentos'
  }

  return (
    <AuthShell>
      <Onboarding
        pasoInicial={paso}
        nombre={perfil.nombre_completo}
        correo={claims.email ?? ''}
        correoVerificado
        categorias={categorias ?? []}
        motivoRechazo={t?.estado === 'rechazado' ? t.motivo_rechazo : null}
      />
    </AuthShell>
  )
}
