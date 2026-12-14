import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'
import { urlFotoTrabajo } from './perfil'

/**
 * Todo lo que muestra el perfil de un trabajador: datos, galería y reseñas aprobadas.
 * RLS decide qué se ve: el público solo ve trabajadores aprobados; el dueño y el admin, siempre.
 */
export async function cargarPerfilTrabajador(supabase: SupabaseClient<Database>, id: string) {
  const [{ data: t }, { data: fotos }, { data: resenas }] = await Promise.all([
    supabase
      .from('trabajadores')
      .select(
        'id, estado, titular, descripcion, zona_cobertura, anios_experiencia, disponible, calificacion_promedio, total_resenas, created_at, categoria:categorias(nombre, slug), perfil:perfiles!trabajadores_id_fkey(nombre_completo, avatar_url, created_at)',
      )
      .eq('id', id)
      .maybeSingle(),
    supabase
      .from('fotos_trabajo')
      .select('id, storage_path, descripcion')
      .eq('trabajador_id', id)
      .order('orden')
      .order('created_at'),
    supabase
      .from('resenas')
      .select(
        'id, calificacion, comentario, estado, created_at, cliente_id, cliente:perfiles!resenas_cliente_id_fkey(nombre_completo, avatar_url)',
      )
      .eq('trabajador_id', id)
      .order('created_at', { ascending: false }),
  ])
  if (!t?.perfil) return null

  return {
    ...t,
    nombre: t.perfil.nombre_completo,
    avatar: t.perfil.avatar_url,
    servicio: t.categoria?.nombre ?? 'Trabajador',
    promedio: Number(t.calificacion_promedio),
    fotos: (fotos ?? []).map((f) => ({ id: f.id, url: urlFotoTrabajo(f.storage_path), descripcion: f.descripcion })),
    // Las del público: solo aprobadas. (El autor también ve la suya pendiente; se separa aparte.)
    resenas: (resenas ?? []).filter((r) => r.estado === 'aprobada'),
    todasLasResenas: resenas ?? [],
  }
}

export type PerfilTrabajador = NonNullable<Awaited<ReturnType<typeof cargarPerfilTrabajador>>>
