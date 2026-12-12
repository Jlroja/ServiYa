import { NextResponse, type NextRequest } from 'next/server'
import { destinoTrasLogin } from '@/lib/auth/destino'
import { rutaSegura } from '@/lib/auth/esquemas'
import { createClient } from '@/lib/supabase/server'

/**
 * Supabase vuelve aquí después de:
 *  - iniciar sesión / registrarse con Google,
 *  - abrir el enlace de confirmación del correo,
 *  - abrir el enlace para restablecer la contraseña.
 * Cambia el ?code= por una sesión (cookies) y redirige a ?next=.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const next = rutaSegura(searchParams.get('next'))
  const esRecuperacion = next === '/nueva-contrasena'
  const destinoError = (codigo: string) =>
    NextResponse.redirect(
      new URL(`${esRecuperacion ? '/recuperar' : '/login'}?error=${codigo}`, origin),
    )

  // Errores que manda Supabase en la URL:
  //  - error_code=otp_expired → el enlace del correo venció o ya se usó.
  //  - error=access_denied (sin otp) → el usuario canceló en la pantalla de Google.
  if (searchParams.get('error')) {
    const enlaceVencido = searchParams.get('error_code') === 'otp_expired'
    const cancelado = searchParams.get('error') === 'access_denied'
    return destinoError(enlaceVencido ? 'enlace' : cancelado ? 'cancelado' : 'oauth')
  }
  if (!code) return destinoError('enlace')

  const supabase = await createClient()
  const { error } = await supabase.auth.exchangeCodeForSession(code)
  // Falla si el código ya se usó o si el enlace se abre en otro navegador
  // (el verificador PKCE vive en las cookies del navegador donde empezó el flujo).
  if (error) return destinoError('enlace')

  // Registro con Google eligiendo "trabajador": OAuth no deja mandar el rol,
  // así que la cuenta nace como cliente y aquí se pasa a trabajador (solo si es nueva).
  if (searchParams.get('rol') === 'trabajador') {
    await supabase.rpc('elegir_rol_trabajador')
  }

  // Un trabajador con el registro a medias vuelve a completarlo.
  const destino = esRecuperacion ? next : await destinoTrasLogin(supabase, next)
  return NextResponse.redirect(new URL(destino, origin))
}
