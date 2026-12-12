import { z } from 'zod'

export const TIPOS_DOCUMENTO = [
  { valor: 'CC', nombre: 'Cédula de ciudadanía' },
  { valor: 'CE', nombre: 'Cédula de extranjería' },
  { valor: 'PPT', nombre: 'Permiso por Protección Temporal (PPT)' },
  { valor: 'PAS', nombre: 'Pasaporte' },
] as const
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number]['valor']

const VALORES_DOCUMENTO = TIPOS_DOCUMENTO.map((t) => t.valor) as [TipoDocumento, ...TipoDocumento[]]

/** Valor de `categoriaId` cuando el trabajador escribe su propio oficio. */
export const OTRO_OFICIO = 'otro'

/** Paso 1 del registro del trabajador. Se valida igual en el navegador y en el servidor. */
export const esquemaDatosTrabajador = z
  .object({
    categoriaId: z.string(),
    oficioPropuesto: z.string().trim().max(60, 'Máximo 60 caracteres'),
    telefono: z
      .string()
      .trim()
      .regex(/^3\d{9}$/, 'Escribe tu celular de 10 dígitos (empieza por 3), sin espacios'),
    tipoDocumento: z.enum(VALORES_DOCUMENTO, 'Elige el tipo de documento'),
    numeroDocumento: z
      .string()
      .trim()
      .min(1, 'Escribe tu número de documento')
      .regex(/^[A-Za-z0-9]{5,20}$/, 'Solo letras y números, sin puntos ni espacios'),
    direccion: z
      .string()
      .trim()
      .min(5, 'Escribe tu dirección completa')
      .max(200, 'La dirección es demasiado larga'),
  })
  .superRefine((d, ctx) => {
    if (d.categoriaId === OTRO_OFICIO) {
      if (d.oficioPropuesto.length < 3) {
        ctx.addIssue({ code: 'custom', path: ['oficioPropuesto'], message: 'Escribe tu oficio' })
      }
    } else if (!/^\d+$/.test(d.categoriaId)) {
      ctx.addIssue({ code: 'custom', path: ['categoriaId'], message: 'Elige el servicio que ofreces' })
    }
    if (d.tipoDocumento === 'CC' && !/^\d{6,10}$/.test(d.numeroDocumento)) {
      ctx.addIssue({
        code: 'custom',
        path: ['numeroDocumento'],
        message: 'La cédula debe tener entre 6 y 10 números',
      })
    }
  })
export type DatosTrabajador = z.infer<typeof esquemaDatosTrabajador>

/** Código que llega al correo (Supabase lo manda de 6 a 8 dígitos según la configuración). */
export const codigoCorreo = z.string().trim().regex(/^\d{6,8}$/, 'Escribe el código que te llegó al correo')
