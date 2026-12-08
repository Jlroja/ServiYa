import type { AuthError } from '@supabase/supabase-js'

const POR_CODIGO: Record<string, string> = {
  invalid_credentials: 'Correo o contraseña incorrectos.',
  email_not_confirmed: 'Aún no confirmas tu correo. Revisa tu bandeja de entrada (y el spam).',
  user_already_exists: 'Ya existe una cuenta con este correo. Inicia sesión.',
  email_exists: 'Ya existe una cuenta con este correo. Inicia sesión.',
  weak_password: 'La contraseña es muy débil. Usa mínimo 8 caracteres y uno especial.',
  same_password: 'La nueva contraseña debe ser distinta a la anterior.',
  over_email_send_rate_limit: 'Enviamos demasiados correos. Espera unos minutos e inténtalo de nuevo.',
  over_request_rate_limit: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  email_address_invalid: 'Ese correo no es válido.',
  signup_disabled: 'El registro está desactivado en este momento.',
  provider_disabled: 'El inicio con Google aún no está activado.',
  validation_failed: 'Revisa los datos e inténtalo de nuevo.',
}

/** Traduce los errores de Supabase Auth a mensajes en español para el usuario. */
export function mensajeErrorAuth(error: AuthError | Error | null | undefined) {
  if (!error) return 'Algo salió mal. Inténtalo de nuevo.'
  const codigo = 'code' in error ? (error.code as string | undefined) : undefined
  if (codigo && POR_CODIGO[codigo]) return POR_CODIGO[codigo]
  if (/fetch|network/i.test(error.message)) return 'No hay conexión. Revisa tu internet.'
  return 'Algo salió mal. Inténtalo de nuevo.'
}

/** Mensajes para ?error= en la URL (vienen de /auth/callback). */
export const ERRORES_URL: Record<string, string> = {
  cancelado: 'Cancelaste el inicio con Google.',
  enlace:
    'El enlace expiró, ya se usó o se abrió en otro navegador. Ábrelo en el mismo navegador donde lo pediste o solicita uno nuevo.',
  oauth: 'No pudimos iniciar sesión con Google. Inténtalo de nuevo.',
}
