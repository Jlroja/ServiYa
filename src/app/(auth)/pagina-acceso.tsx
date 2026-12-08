import { redirect } from 'next/navigation'
import { AuthCard, type ModoAuth } from '@/components/auth/auth-card'
import { AuthShell } from '@/components/auth/auth-shell'
import { ERRORES_URL } from '@/lib/auth/errores'
import { rutaSegura } from '@/lib/auth/esquemas'
import { createClient } from '@/lib/supabase/server'

type Params = Record<string, string | string[] | undefined>

const primero = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

/** Lo comparten /login y /registro: misma tarjeta, distinto lado visible al entrar. */
export async function PaginaAcceso({
  modo,
  searchParams,
}: {
  modo: ModoAuth
  searchParams: Promise<Params>
}) {
  const params = await searchParams
  const next = rutaSegura(primero(params.next))

  // Si ya hay sesión, no tiene sentido mostrar el formulario.
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (data?.claims) redirect(next)

  const codigoError = primero(params.error)

  return (
    <AuthShell compacto>
      <AuthCard
        modoInicial={modo}
        rolInicial={primero(params.rol) === 'trabajador' ? 'trabajador' : 'cliente'}
        next={next}
        errorInicial={codigoError ? (ERRORES_URL[codigoError] ?? ERRORES_URL.oauth) : undefined}
      />
    </AuthShell>
  )
}
