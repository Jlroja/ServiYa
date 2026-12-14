import { z } from 'zod'
import { SUPABASE_URL } from '@/lib/supabase/env'

/** URL pública de una foto de la galería (bucket público "trabajos"). */
export const urlFotoTrabajo = (ruta: string) =>
  `${SUPABASE_URL}/storage/v1/object/public/trabajos/${ruta.split('/').map(encodeURIComponent).join('/')}`

export const MAX_FOTOS = 20
export const MAX_COMENTARIO_FOTO = 300

/** "Sobre ti" del trabajador: todo es opcional. */
export const esquemaBio = z.object({
  titular: z
    .string()
    .trim()
    .max(80, 'El titular es de máximo 80 caracteres')
    .refine((t) => t === '' || t.length >= 3, 'El titular debe tener al menos 3 caracteres'),
  descripcion: z.string().trim().max(1500, 'Tu descripción es de máximo 1.500 caracteres'),
  zona: z.string().trim().max(120, 'La zona es de máximo 120 caracteres'),
  anios: z.number().int().min(0, 'Años no válidos').max(80, 'Años no válidos'),
})
export type Bio = z.input<typeof esquemaBio>
