import type { UsuarioNavbar } from '@/components/landing/navbar'
import { registroPendiente } from '@/lib/auth/destino'
import { createClient } from '@/lib/supabase/server'

/**
 * Sesión actual para las páginas públicas: el cliente de Supabase, el id del usuario
 * y lo que necesita el navbar (nombre, foto, rol y si le falta terminar el registro).
 */
export async function sesionActual() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const uid = auth?.claims?.sub ?? null

  const { data: perfil } = uid
    ? await supabase
        .from('perfiles')
        .select(
          'nombre_completo, avatar_url, rol, trabajadores!trabajadores_id_fkey(estado, solicitud_enviada_en)',
        )
        .eq('id', uid)
        .maybeSingle()
    : { data: null }

  const usuario: UsuarioNavbar =
    perfil && uid
      ? {
          id: uid,
          nombre_completo: perfil.nombre_completo,
          avatar_url: perfil.avatar_url,
          rol: perfil.rol,
          registroPendiente: perfil.rol === 'trabajador' && registroPendiente(perfil.trabajadores),
        }
      : null

  return { supabase, uid, usuario }
}
