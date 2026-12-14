'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

export type Resultado = { ok: true } | { ok: false; error: string }

const esquema = z.object({
  trabajadorId: z.uuid(),
  calificacion: z.number().int().min(1, 'Elige de 1 a 5 estrellas').max(5),
  comentario: z.string().trim().max(1000, 'Tu reseña es de máximo 1.000 caracteres'),
  confirmo: z.literal(true, 'Confirma que este trabajador te prestó un servicio'),
})

/** Reseña de un cliente. Queda "por moderar" hasta que un admin la apruebe. */
export async function crearResena(datos: z.input<typeof esquema>): Promise<Resultado> {
  const v = esquema.safeParse(datos)
  if (!v.success) return { ok: false, error: v.error.issues[0].message }

  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const uid = auth?.claims?.sub
  if (!uid) return { ok: false, error: 'Inicia sesión para dejar tu reseña.' }

  const { error } = await supabase.from('resenas').insert({
    trabajador_id: v.data.trabajadorId,
    cliente_id: uid,
    calificacion: v.data.calificacion,
    comentario: v.data.comentario || null,
  })
  if (error?.code === '23505') return { ok: false, error: 'Ya calificaste a este trabajador.' }
  if (error?.code === '42501') return { ok: false, error: 'Solo las cuentas de cliente pueden dejar reseñas.' }
  if (error) {
    console.error('crear reseña', error)
    return { ok: false, error: 'No pudimos enviar tu reseña. Inténtalo de nuevo.' }
  }

  revalidatePath(`/trabajadores/${v.data.trabajadorId}`)
  revalidatePath('/admin', 'layout')
  return { ok: true }
}
