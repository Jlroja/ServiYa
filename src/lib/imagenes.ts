/**
 * Reduce una foto en el navegador antes de subirla (las del celular pesan 3-8 MB).
 * Devuelve un JPEG de máximo `ladoMax` px por su lado más largo.
 */
export async function comprimirImagen(archivo: File, ladoMax = 1600, calidad = 0.85): Promise<Blob> {
  if (!archivo.type.startsWith('image/')) {
    throw new Error('El archivo debe ser una imagen (JPG o PNG).')
  }

  let bitmap: ImageBitmap
  try {
    // 'from-image' respeta la orientación EXIF (fotos tomadas con el celular girado).
    bitmap = await createImageBitmap(archivo, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('No pudimos leer esa imagen. Usa una foto en JPG o PNG.')
  }

  const escala = Math.min(1, ladoMax / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * escala)
  canvas.height = Math.round(bitmap.height * escala)
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Tu navegador no pudo procesar la imagen.')
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('No pudimos procesar la imagen.'))),
      'image/jpeg',
      calidad,
    ),
  )
}
