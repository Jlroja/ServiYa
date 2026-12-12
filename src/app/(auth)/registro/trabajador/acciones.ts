'use server'

import { createClient as createSupabase } from '@supabase/supabase-js'
import { z } from 'zod'
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '@/lib/supabase/env'
import { createClient } from '@/lib/supabase/server'
import { codigoCorreo, esquemaDatosTrabajador, OTRO_OFICIO } from '@/lib/trabajador/esquemas'
import type { Database } from '@/types/database.types'

export type ResultadoVerificacion =
  | { ok: true }
  | { ok: false; error: string; campo?: 'codigo' | 'captcha' | 'numeroDocumento' }

/** Confirma con Google que el usuario resolvió el reCAPTCHA (cada token sirve una sola vez). */
async function captchaValido(token: string) {
  const secreto = process.env.RECAPTCHA_SECRET_KEY
  if (!secreto) throw new Error('Falta RECAPTCHA_SECRET_KEY en .env.local')
  if (!token) return false
  const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: secreto, response: token }),
    cache: 'no-store',
  })
  if (!res.ok) return false
  const datos = (await res.json()) as { success?: boolean }
  return datos.success === true
}

/**
 * Paso 2 del registro del trabajador:
 *  1. Verifica el reCAPTCHA.
 *  2. Si aún no hay sesión, confirma el correo con el código (eso inicia la sesión).
 *  3. Guarda los datos del paso 1 (teléfono, documento, dirección, servicio).
 */
export async function verificarYGuardarDatos(entrada: {
  datos: unknown
  captcha: string
  correo?: string
  codigo?: string
}): Promise<ResultadoVerificacion> {
  const datos = esquemaDatosTrabajador.safeParse(entrada.datos)
  if (!datos.success) return { ok: false, error: 'Revisa tus datos e inténtalo de nuevo.' }

  if (!(await captchaValido(entrada.captcha))) {
    return { ok: false, error: 'Confirma que no eres un robot.', campo: 'captcha' }
  }

  const supabase = await createClient()
  let db: typeof supabase | ReturnType<typeof createSupabase<Database>> = supabase

  const { data: auth } = await supabase.auth.getClaims()
  if (!auth?.claims) {
    const correo = z.email().safeParse(entrada.correo?.trim())
    const codigo = codigoCorreo.safeParse(entrada.codigo ?? '')
    if (!correo.success) return { ok: false, error: 'Vuelve a crear tu cuenta.' }
    if (!codigo.success) {
      return { ok: false, error: codigo.error.issues[0].message, campo: 'codigo' }
    }

    const { data, error } = await supabase.auth.verifyOtp({
      email: correo.data,
      token: codigo.data,
      type: 'email',
    })
    if (error || !data.session) {
      return {
        ok: false,
        campo: 'codigo',
        error:
          error?.code === 'over_request_rate_limit'
            ? 'Demasiados intentos. Espera un momento.'
            : 'El código no es correcto o ya venció. Revísalo o pide uno nuevo.',
      }
    }
    // La sesión ya quedó en las cookies; para esta misma petición usamos el token directamente.
    db = createSupabase<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: `Bearer ${data.session.access_token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }

  const d = datos.data
  const oficioNuevo = d.categoriaId === OTRO_OFICIO
  const { error } = await db.rpc('guardar_datos_trabajador', {
    p_categoria_id: oficioNuevo ? undefined : Number(d.categoriaId),
    p_oficio_propuesto: oficioNuevo ? d.oficioPropuesto : undefined,
    p_telefono: `+57 ${d.telefono}`,
    p_tipo_documento: d.tipoDocumento,
    p_numero_documento: d.numeroDocumento.toUpperCase(),
    p_direccion: d.direccion,
  })

  if (error) {
    if (error.code === '23505') {
      return {
        ok: false,
        campo: 'numeroDocumento',
        error: 'Ese documento ya está registrado con otra cuenta.',
      }
    }
    if (error.message.includes('ya fue enviada')) {
      return { ok: false, error: 'Tu solicitud ya fue enviada.' }
    }
    console.error('guardar_datos_trabajador', error)
    return { ok: false, error: 'No pudimos guardar tus datos. Inténtalo de nuevo.' }
  }

  return { ok: true }
}
