'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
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

function fallo(contexto: string, error: { message: string }): { ok: false; error: string } {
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

const esquemaEdicionTrabajador = z
  .object({
    nombre: z.string().trim().min(2, 'El nombre debe tener mínimo 2 letras').max(120),
    telefono: z
      .string()
      .trim()
      .regex(/^3\d{9}$/, 'El celular debe tener 10 dígitos y empezar por 3'),
    categoriaId: z.number().int().positive().nullable(),
    descripcion: z.string().trim().max(2000, 'La descripción es demasiado larga'),
    anios: z.number().int().min(0, 'Años de experiencia no válidos').max(80, 'Años de experiencia no válidos'),
    zona: z.string().trim().max(120, 'La zona es demasiado larga'),
    tipoDocumento: z.enum(['CC', 'CE', 'PPT', 'PAS']),
    numeroDocumento: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9]{5,20}$/, 'Documento: solo letras y números, de 5 a 20'),
    direccion: z.string().trim().min(5, 'Escribe la dirección completa').max(200),
  })
  .refine((d) => d.tipoDocumento !== 'CC' || /^\d{6,10}$/.test(d.numeroDocumento), {
    message: 'La cédula debe tener entre 6 y 10 números',
  })
export type EdicionTrabajador = z.input<typeof esquemaEdicionTrabajador>

export async function editarTrabajador(trabajadorId: string, datos: EdicionTrabajador): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(trabajadorId).success) return SIN_PERMISO
  const v = esquemaEdicionTrabajador.safeParse(datos)
  if (!v.success) return { ok: false, error: v.error.issues[0].message }

  const { error } = await supabase.rpc('admin_editar_trabajador', {
    p_trabajador_id: trabajadorId,
    p_nombre: v.data.nombre,
    p_telefono: v.data.telefono,
    p_categoria_id: v.data.categoriaId,
    p_descripcion: v.data.descripcion,
    p_anios: v.data.anios,
    p_zona: v.data.zona,
    p_tipo_documento: v.data.tipoDocumento,
    p_numero_documento: v.data.numeroDocumento,
    p_direccion: v.data.direccion,
  })
  if (error?.code === '23505') return { ok: false, error: 'Ese documento ya está registrado en otra cuenta.' }
  return error ? fallo('editar trabajador', error) : listo()
}

/* -------------------- Cuentas (clientes y trabajadores) -------------------- */

export async function editarCliente(
  clienteId: string,
  datos: { nombre: string; quitarFoto: boolean },
): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(clienteId).success) return SIN_PERMISO
  const nombre = datos.nombre.trim()
  if (nombre.length < 2 || nombre.length > 120) {
    return { ok: false, error: 'El nombre debe tener entre 2 y 120 letras.' }
  }

  const { data, error } = await supabase
    .from('perfiles')
    .update({ nombre_completo: nombre, ...(datos.quitarFoto ? { avatar_url: null } : {}) })
    .eq('id', clienteId)
    .eq('rol', 'cliente')
    .select('id')
  if (error) return fallo('editar cliente', error)
  if (!data?.length) return { ok: false, error: 'No se encontró el cliente.' }

  if (datos.quitarFoto) await supabase.storage.from('avatares').remove([`${clienteId}/perfil.jpg`])
  return listo()
}

export async function suspenderCuenta(usuarioId: string, motivo: string): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(usuarioId).success) return SIN_PERMISO
  const texto = motivo.trim()
  if (texto.length < 5) return { ok: false, error: 'Escribe el motivo de la suspensión (mínimo 5 letras).' }

  const { error } = await supabase.rpc('admin_suspender_cuenta', {
    p_usuario: usuarioId,
    p_motivo: texto.slice(0, 500),
  })
  return error ? fallo('suspender cuenta', error) : listo()
}

export async function reactivarCuenta(usuarioId: string): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(usuarioId).success) return SIN_PERMISO
  const { error } = await supabase.rpc('admin_reactivar_cuenta', { p_usuario: usuarioId })
  return error ? fallo('reactivar cuenta', error) : listo()
}

/**
 * Borra la cuenta (todo en cascada) y después sus archivos en Storage.
 * Al terminar lleva a la lista, porque la página de detalle ya no existe.
 */
export async function eliminarCuenta(
  usuarioId: string,
  volverA: 'clientes' | 'trabajadores' | 'administradores',
): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(usuarioId).success) return SIN_PERMISO

  // Las rutas de la galería viven en la tabla: se leen antes de que el borrado las elimine.
  const { data: fotos } = await supabase
    .from('fotos_trabajo')
    .select('storage_path')
    .eq('trabajador_id', usuarioId)

  const { error } = await supabase.rpc('admin_eliminar_cuenta', { p_usuario: usuarioId })
  if (error) return fallo('eliminar cuenta', error)

  await borrarArchivos(supabase, [usuarioId], (fotos ?? []).map((f) => f.storage_path))

  revalidatePath('/admin', 'layout')
  redirect(`/admin/${volverA}`)
}

/** Borra los archivos que una cuenta pudo dejar en Storage (después de borrar la cuenta). */
async function borrarArchivos(
  supabase: NonNullable<Awaited<ReturnType<typeof adminParaAccion>>>,
  ids: string[],
  fotos: string[],
) {
  if (!ids.length) return
  const borrados = await Promise.all([
    supabase.storage.from('avatares').remove(ids.map((u) => `${u}/perfil.jpg`)),
    supabase.storage
      .from('documentos')
      .remove(ids.flatMap((u) => [`${u}/documento-frente.jpg`, `${u}/documento-reverso.jpg`])),
    fotos.length ? supabase.storage.from('trabajos').remove(fotos) : Promise.resolve({ error: null }),
  ])
  for (const b of borrados) if (b.error) console.error('eliminar archivos', b.error)
}

/**
 * Elimina cuentas que no terminaron de registrarse (cualquier admin).
 * La base de datos ignora las que ya están completas, son admin o son la propia.
 */
export async function eliminarIncompletos(
  ids: string[],
): Promise<{ ok: true; eliminados: number } | { ok: false; error: string }> {
  const supabase = await adminParaAccion()
  if (!supabase) return { ok: false, error: 'No tienes permiso para hacer esto.' }
  const v = z.array(id).min(1, 'Elige al menos una cuenta.').max(200, 'Máximo 200 cuentas a la vez.').safeParse(ids)
  if (!v.success) return { ok: false, error: v.error.issues[0].message }

  const { data: fotos } = await supabase
    .from('fotos_trabajo')
    .select('trabajador_id, storage_path')
    .in('trabajador_id', v.data)

  const { data, error } = await supabase.rpc('admin_eliminar_incompletos', { p_ids: v.data })
  if (error) return fallo('eliminar incompletos', error)

  const borrados = new Set((data ?? []).map((d) => d.id))
  await borrarArchivos(
    supabase,
    [...borrados],
    (fotos ?? []).filter((f) => borrados.has(f.trabajador_id)).map((f) => f.storage_path),
  )
  revalidatePath('/admin', 'layout')
  return { ok: true, eliminados: borrados.size }
}

/* ------------------- Administradores (super admin) ------------------- */
// La base de datos decide quién puede qué: un admin normal solo propone,
// el super admin nombra, acepta, edita, suspende, degrada y elimina.

export async function proponerAdmin(
  correo: string,
  motivo: string,
): Promise<{ ok: true; nombrado: boolean } | { ok: false; error: string }> {
  const supabase = await adminParaAccion()
  if (!supabase) return { ok: false, error: 'No tienes permiso para hacer esto.' }
  const c = z.email('Escribe un correo válido').safeParse(correo.trim())
  if (!c.success) return { ok: false, error: c.error.issues[0].message }

  const { data, error } = await supabase.rpc('admin_proponer_admin', {
    p_correo: c.data,
    p_motivo: motivo.trim().slice(0, 500) || undefined,
  })
  if (error) return fallo('proponer admin', error)
  revalidatePath('/admin', 'layout')
  return { ok: true, nombrado: data === 'nombrado' }
}

export async function resolverSolicitudAdmin(solicitudId: number, aceptar: boolean): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !Number.isInteger(solicitudId)) return SIN_PERMISO
  const { error } = await supabase.rpc('admin_resolver_solicitud_admin', {
    p_solicitud: solicitudId,
    p_aceptar: aceptar,
  })
  return error ? fallo('resolver solicitud admin', error) : listo()
}

export async function quitarAdmin(usuarioId: string): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(usuarioId).success) return SIN_PERMISO
  const { error } = await supabase.rpc('admin_quitar_admin', { p_usuario: usuarioId })
  return error ? fallo('quitar admin', error) : listo()
}

export async function editarAdmin(usuarioId: string, nombre: string): Promise<Resultado> {
  const supabase = await adminParaAccion()
  if (!supabase || !id.safeParse(usuarioId).success) return SIN_PERMISO
  const texto = nombre.trim()
  if (texto.length < 2 || texto.length > 120) return { ok: false, error: 'El nombre debe tener entre 2 y 120 letras.' }

  const { data, error } = await supabase
    .from('perfiles')
    .update({ nombre_completo: texto })
    .eq('id', usuarioId)
    .eq('rol', 'admin')
    .select('id')
  if (error) return fallo('editar admin', error)
  if (!data?.length) return { ok: false, error: 'No se encontró el administrador.' }
  return listo()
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
