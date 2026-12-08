import { z } from 'zod'

/** Reglas de la contraseña, en el mismo orden en que se muestran en el registro. */
export const REGLAS_CONTRASENA = [
  { id: 'largo', texto: 'Mínimo 8 caracteres', cumple: (v: string) => v.length >= 8 },
  {
    id: 'especial',
    texto: 'Al menos un carácter especial (!@#$…)',
    cumple: (v: string) => /[^A-Za-z0-9\s]/.test(v),
  },
] as const

const correo = z
  .string()
  .trim()
  .min(1, 'Escribe tu correo')
  .pipe(z.email('Ese correo no parece válido'))

export const contrasenaSegura = z
  .string()
  .min(8, 'La contraseña debe tener mínimo 8 caracteres')
  .max(72, 'La contraseña es demasiado larga')
  .regex(/[^A-Za-z0-9\s]/, 'Incluye al menos un carácter especial')

export const esquemaLogin = z.object({
  correo,
  contrasena: z.string().min(1, 'Escribe tu contraseña'),
})
export type DatosLogin = z.infer<typeof esquemaLogin>

export const ROLES = ['cliente', 'trabajador'] as const
export type RolRegistro = (typeof ROLES)[number]

export const esquemaRegistro = z.object({
  rol: z.enum(ROLES),
  nombre: z
    .string()
    .trim()
    .min(2, 'Escribe tu nombre completo')
    .max(120, 'El nombre es demasiado largo'),
  correo,
  contrasena: contrasenaSegura,
})
export type DatosRegistro = z.infer<typeof esquemaRegistro>

export const esquemaRecuperar = z.object({ correo })
export type DatosRecuperar = z.infer<typeof esquemaRecuperar>

export const esquemaNuevaContrasena = z
  .object({ contrasena: contrasenaSegura, confirmacion: z.string() })
  .refine((d) => d.contrasena === d.confirmacion, {
    path: ['confirmacion'],
    message: 'Las contraseñas no coinciden',
  })
export type DatosNuevaContrasena = z.infer<typeof esquemaNuevaContrasena>

/** Solo rutas internas ("/algo"), para que ?next= no pueda mandar a otro sitio. */
export function rutaSegura(next: string | null | undefined, porDefecto = '/') {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return porDefecto
  }
  return next
}
