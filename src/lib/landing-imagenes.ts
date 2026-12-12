/**
 * Imágenes de la landing.
 *
 * Fotos de servicios: `public/servicios/<slug>.webp` (1200×900, WebP).
 * Para agregar una nueva, guarda la foto con el slug de la categoría y añade el slug a la lista.
 */
const FOTOS_SERVICIOS = new Set([
  'albanil',
  'aseo-limpieza',
  'barbero',
  'carpintero',
  'cerrajero',
  'costurera',
  'decoradora',
  'electricista',
  'fotografo',
  'fumigador',
  'jardinero',
  'manicurista',
  'maquilladora',
  'mecanico-carros',
  'mecanico-motos',
  'mudanzas',
  'paseador-mascotas',
  'pintor',
  'soldador',
  'tecnico-aire-acondicionado',
  'tecnico-computadores',
])

/** Foto del servicio, o `null` si aún no tiene (la tarjeta muestra su ícono en su lugar). */
export function imagenCategoria(slug: string): string | null {
  return FOTOS_SERVICIOS.has(slug) ? `/servicios/${slug}.webp` : null
}

// TEMPORAL: fotos de relleno de picsum.photos para los trabajadores de ejemplo.
export function imagenTrabajador(n: number) {
  return `https://picsum.photos/seed/serviya-trabajador-${n}/160/160`
}
