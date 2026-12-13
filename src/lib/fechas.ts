const ZONA = 'America/Bogota'

const formatoLargo = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: ZONA,
})
const formatoCorto = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: ZONA,
})
const formatoHora = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  timeZone: ZONA,
})
const relativo = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })

/** "sábado, 12 de diciembre de 2026" */
export const fechaLarga = (d: Date | string) => formatoLargo.format(new Date(d))
/** "12 dic 2026" */
export const fechaCorta = (d: Date | string) => formatoCorto.format(new Date(d))
/** "12 dic, 3:45 p. m." */
export const fechaHora = (d: Date | string) => formatoHora.format(new Date(d))

/** "hace 5 minutos", "hace 2 días" */
export function hace(d: Date | string) {
  const seg = (new Date(d).getTime() - Date.now()) / 1000
  const pasos: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unidad, s] of pasos) {
    if (Math.abs(seg) >= s) return relativo.format(Math.round(seg / s), unidad)
  }
  return 'ahora'
}

/** Saludo según la hora en Colombia. */
export function saludo(d = new Date()) {
  const hora = Number(
    new Intl.DateTimeFormat('es-CO', { hour: 'numeric', hourCycle: 'h23', timeZone: ZONA }).format(d),
  )
  if (hora < 12) return 'Buenos días'
  if (hora < 19) return 'Buenas tardes'
  return 'Buenas noches'
}

/** ¿La fecha cae dentro de los últimos `dias` días? */
export const enUltimosDias = (d: Date | string, dias: number) =>
  new Date(d).getTime() >= Date.now() - dias * 86_400_000
