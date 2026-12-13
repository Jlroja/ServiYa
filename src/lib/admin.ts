import { notFound, redirect } from 'next/navigation'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'

/**
 * Asegura que quien entra al panel sea admin.
 * Sin sesión → login; con sesión pero sin rol admin → 404 (no se revela que el panel existe).
 * `cache`: layout y página comparten la misma consulta en una petición.
 */
export const exigirAdmin = cache(async () => {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const uid = auth?.claims?.sub
  if (!uid) redirect('/login?next=/admin')

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('id, nombre_completo, avatar_url, rol')
    .eq('id', uid)
    .maybeSingle()
  if (perfil?.rol !== 'admin') notFound()

  const { data: superAdmin } = await supabase
    .from('super_admins')
    .select('usuario_id')
    .eq('usuario_id', uid)
    .maybeSingle()

  return {
    supabase,
    admin: { ...perfil, correo: auth?.claims?.email ?? '', esSuperAdmin: !!superAdmin },
  }
})

/** Para Server Actions: igual que exigirAdmin pero devuelve null en vez de redirigir. */
export async function adminParaAccion() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const uid = auth?.claims?.sub
  if (!uid) return null
  const { data: perfil } = await supabase.from('perfiles').select('rol').eq('id', uid).maybeSingle()
  return perfil?.rol === 'admin' ? supabase : null
}
