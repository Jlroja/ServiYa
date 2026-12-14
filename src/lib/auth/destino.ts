import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

export const RUTA_REGISTRO_TRABAJADOR = '/registro/trabajador'

type EstadoTrabajador = {
  estado: Database['public']['Enums']['estado_trabajador']
  solicitud_enviada_en: string | null
} | null

/** ¿El trabajador aún debe terminar (o corregir) su registro? */
export function registroPendiente(t: EstadoTrabajador) {
  return !t || !t.solicitud_enviada_en || t.estado === 'rechazado'
}

/**
 * A dónde mandar al usuario justo después de iniciar sesión.
 * Un trabajador que no ha terminado su registro (datos + documentos) vuelve al formulario,
 * y un admin va a su panel.
 */
export async function destinoTrasLogin(supabase: SupabaseClient<Database>, next: string) {
  const { data: auth } = await supabase.auth.getClaims()
  const uid = auth?.claims?.sub
  if (!uid) return next

  const { data: perfil } = await supabase
    .from('perfiles')
    .select('rol, trabajadores!trabajadores_id_fkey(estado, solicitud_enviada_en)')
    .eq('id', uid)
    .maybeSingle()
  // El admin entra directo a su panel (salvo que viniera de otra página).
  if (perfil?.rol === 'admin') return next === '/' ? '/admin' : next
  if (perfil?.rol !== 'trabajador') return next

  if (registroPendiente(perfil.trabajadores)) return RUTA_REGISTRO_TRABAJADOR
  // Trabajador aprobado: entra a su perfil (salvo que viniera de otra página).
  return next === '/' && perfil.trabajadores?.estado === 'aprobado' ? '/mi-perfil' : next
}
