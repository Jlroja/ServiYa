/**
 * Imágenes de la landing.
 *
 * TEMPORAL: se usan fotos de relleno de picsum.photos (siempre la misma foto por "seed").
 * Para poner fotos reales:
 *   1. Guarda las imágenes en `public/landing/` (ej. `public/landing/electricista.jpg`).
 *   2. Cambia `imagenCategoria` para devolver `/landing/${slug}.jpg`.
 *   3. Quita picsum de `images.remotePatterns` en `next.config.ts`.
 */
export function imagenCategoria(slug: string) {
  return `https://picsum.photos/seed/serviya-${slug}/800/600`
}

export function imagenTrabajador(n: number) {
  return `https://picsum.photos/seed/serviya-trabajador-${n}/160/160`
}
