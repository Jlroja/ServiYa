'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { esquemaBio, MAX_COMENTARIO_FOTO, type Bio } from '@/lib/trabajador/perfil'

export type Resultado = { ok: true } | { ok: false; error: string }

const SIN_SESION: Resultado = { ok: false, error: 'Tu sesión expiró. Inicia sesión de nuevo.' }

/** Cliente de Supabase y uid del trabajador con sesión (RLS hace el resto). */
async function trabajador() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const uid = data?.claims?.sub
  return uid ? { supabase, uid } : null
}

function listo(uid: string): Resultado {
  revalidatePath('/mi-perfil')
  revalidatePath(`/trabajadores/${uid}`)
  return { ok: true }
}

function fallo(contexto: string, error: { message: string }): Resultado {
  console.error(contexto, error)
  return { ok: false, error: 'No pudimos guardar los cambios. Inténtalo de nuevo.' }
}

export async function guardarBio(datos: Bio): Promise<Resultado> {
  const t = await trabajador()
  if (!t) return SIN_SESION
  const v = esquemaBio.safeParse(datos)
  if (!v.success) return { ok: false, error: v.error.issues[0].message }

  const { error } = await t.supabase
    .from('trabajadores')
    .update({
      titular: v.data.titular || null,
      descripcion: v.data.descripcion || null,
      zona_cobertura: v.data.zona || null,
      anios_experiencia: v.data.anios,
    })
    .eq('id', t.uid)
  return error ? fallo('guardar bio', error) : listo(t.uid)
}

export async function cambiarDisponible(disponible: boolean): Promise<Resultado> {
  const t = await trabajador()
  if (!t) return SIN_SESION
  const { error } = await t.supabase.from('trabajadores').update({ disponible }).eq('id', t.uid)
  return error ? fallo('disponible', error) : listo(t.uid)
}

/** Vuelve a pintar la página después de subir fotos o cambiar la foto de perfil desde el navegador. */
export async function refrescarPerfil(): Promise<Resultado> {
  const t = await trabajador()
  if (!t) return SIN_SESION
  return listo(t.uid)
}

export async function comentarFoto(fotoId: number, comentario: string): Promise<Resultado> {
  const t = await trabajador()
  if (!t || !Number.isInteger(fotoId)) return SIN_SESION
  const texto = comentario.trim().slice(0, MAX_COMENTARIO_FOTO)

  const { error } = await t.supabase
    .from('fotos_trabajo')
    .update({ descripcion: texto || null })
    .eq('id', fotoId)
    .eq('trabajador_id', t.uid)
  return error ? fallo('comentar foto', error) : listo(t.uid)
}

/** Guarda el orden de la galería (ids de la primera a la última). */
export async function ordenarFotos(ids: number[]): Promise<Resultado> {
  const t = await trabajador()
  const v = z.array(z.number().int().positive()).max(40).safeParse(ids)
  if (!t || !v.success) return SIN_SESION

  const resultados = await Promise.all(
    v.data.map((id, orden) =>
      t.supabase.from('fotos_trabajo').update({ orden }).eq('id', id).eq('trabajador_id', t.uid),
    ),
  )
  const error = resultados.find((r) => r.error)?.error
  return error ? fallo('ordenar fotos', error) : listo(t.uid)
}

export async function borrarFoto(fotoId: number): Promise<Resultado> {
  const t = await trabajador()
  if (!t || !Number.isInteger(fotoId)) return SIN_SESION

  const { data, error } = await t.supabase
    .from('fotos_trabajo')
    .delete()
    .eq('id', fotoId)
    .eq('trabajador_id', t.uid)
    .select('storage_path')
    .maybeSingle()
  if (error) return fallo('borrar foto', error)
  if (data) {
    const { error: e } = await t.supabase.storage.from('trabajos').remove([data.storage_path])
    if (e) console.error('borrar archivo de foto', e)
  }
  return listo(t.uid)
}
