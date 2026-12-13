'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { adminParaAccion } from '@/lib/admin'
import type { Database } from '@/types/database.types'

export type Resultado = { ok: true } | { ok: false; error: string }

const SIN_PERMISO: Resultado = { ok: false, error: 'No tienes permiso para hacer esto.' }
const id = z.uuid()

function listo(): Resultado {
  revalidatePath('/admin', 'layout')
  return { ok: true }
}

function fallo(contexto: string, error: { message: string }): Resultado {
  console.error(contexto, error)
  return { ok: false, error: error.message || 'Algo salió mal. Inténtalo de nuevo.' }
}

/* ---------------------------- Trabajadores ---------------------------- */

export async function aprobarTrabajador(
  trabajadorId: string,
  oficio: { categoriaId?: number; nuevaCategoria?: string },
): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(trabajadorId).success) return SIN_PERMISO

  const { error } = await supabase.rpc('admin_aprobar_trabajador', {
    p_trabajador_id: trabajadorId,
    p_categoria_id: oficio.categoriaId,
    p_nueva_categoria: oficio.nuevaCategoria?.trim() || undefined,
  })
  return error ? fallo('aprobar', error) : listo()
}

export async function rechazarTrabajador(trabajadorId: string, motivo: string): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(trabajadorId).success) return SIN_PERMISO
  const texto = motivo.trim()
  if (texto.length < 5) return { ok: false, error: 'Escribe el motivo del rechazo (mínimo 5 letras).' }

  const { error } = await supabase
    .from('trabajadores')
    .update({ estado: 'rechazado', motivo_rechazo: texto.slice(0, 500) })
    .eq('id', trabajadorId)
  return error ? fallo('rechazar', error) : listo()
}

export async function cambiarEstadoTrabajador(
  trabajadorId: string,
  estado: Extract<Database['public']['Enums']['estado_trabajador'], 'aprobado' | 'suspendido'>,
): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(trabajadorId).success) return SIN_PERMISO
  if (estado !== 'aprobado' && estado !== 'suspendido') return SIN_PERMISO

  const { error } = await supabase.from('trabajadores').update({ estado }).eq('id', trabajadorId)
  return error ? fallo('estado trabajador', error) : listo()
}

/* ------------------------------ Reseñas ------------------------------- */

export async function moderarResena(
  resenaId: number,
  estado: Database['public']['Enums']['estado_resena'],
): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !Number.isInteger(resenaId)) return SIN_PERMISO
  if (!['pendiente', 'aprobada', 'rechazada'].includes(estado)) return SIN_PERMISO

  const { error } = await supabase.from('resenas').update({ estado }).eq('id', resenaId)
  return error ? fallo('moderar reseña', error) : listo()
}

/* ------------------------------ Reportes ------------------------------ */

export async function gestionarReporte(
  reporteId: number,
  estado: Database['public']['Enums']['estado_reporte'],
): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !Number.isInteger(reporteId)) return SIN_PERMISO
  if (!['abierto', 'en_revision', 'resuelto', 'descartado'].includes(estado)) return SIN_PERMISO

  const { error } = await supabase.from('reportes').update({ estado }).eq('id', reporteId)
  return error ? fallo('reporte', error) : listo()
}

/* ------------------------------ Servicios ----------------------------- */

const esquemaServicio = z.object({
  nombre: z.string().trim().min(3, 'El nombre debe tener mínimo 3 letras').max(60),
  descripcion: z.string().trim().max(200),
  icono: z.string().trim().max(40),
})

function slug(texto: string) {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function guardarServicio(
  servicioId: number | null,
  datos: { nombre: string; descripcion: string; icono: string },
): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase) return SIN_PERMISO
  const v = esquemaServicio.safeParse(datos)
  if (!v.success) return { ok: false, error: v.error.issues[0].message }

  const fila = {
    nombre: v.data.nombre,
    descripcion: v.data.descripcion || null,
    icono: v.data.icono || 'wrench',
  }
  const { error } =
    servicioId === null
      ? await supabase.from('categorias').insert({ ...fila, slug: slug(v.data.nombre) })
      : await supabase.from('categorias').update(fila).eq('id', servicioId)

  if (error?.code === '23505') return { ok: false, error: 'Ya existe un servicio con ese nombre.' }
  return error ? fallo('servicio', error) : listo()
}

export async function activarServicio(servicioId: number, activa: boolean): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !Number.isInteger(servicioId)) return SIN_PERMISO
  const { error } = await supabase.from('categorias').update({ activa }).eq('id', servicioId)
  return error ? fallo('activar servicio', error) : listo()
}
