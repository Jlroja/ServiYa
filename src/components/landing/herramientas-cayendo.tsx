import {
  AirVent,
  Anvil,
  Axe,
  Battery,
  Bolt,
  BrickWall,
  Cable,
  CarFront,
  CircuitBoard,
  Cog,
  Construction,
  Drill,
  Droplet,
  Fan,
  Gauge,
  Hammer,
  HardHat,
  KeyRound,
  Lightbulb,
  Nut,
  PaintBucket,
  Paintbrush,
  PaintRoller,
  Pickaxe,
  Plug,
  PlugZap,
  Ruler,
  Screwdriver,
  Shovel,
  ShowerHead,
  SprayCan,
  Thermometer,
  Toolbox,
  TrafficCone,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { CSSProperties } from 'react'

// Herramientas de todos los oficios: construcción, electricidad, mecánica, plomería, pintura y A/A.
const HERRAMIENTAS: LucideIcon[] = [
  Hammer, Wrench, Drill, Screwdriver, Zap, PaintRoller, Pickaxe, Cog, Plug, Ruler,
  HardHat, Nut, Lightbulb, Shovel, Toolbox, Bolt, ShowerHead, Paintbrush, Cable, Axe,
  Gauge, PlugZap, BrickWall, Fan, SprayCan, Battery, CarFront, Droplet, TrafficCone,
  PaintBucket, CircuitBoard, Thermometer, Anvil, Construction, AirVent, KeyRound,
]

// Generador pseudoaleatorio con semilla: mismas posiciones en servidor y navegador
// (evita errores de hidratación y mantiene el diseño estable entre recargas).
function aleatorio(semilla: number) {
  return () => {
    semilla |= 0
    semilla = (semilla + 0x6d2b79f5) | 0
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Tres capas de profundidad: lejos (pequeñas, borrosas, lentas) → cerca (grandes, rápidas).
const CAPAS = [
  { cantidad: 14, tamano: [16, 24], opacidad: [0.08, 0.13], duracion: [24, 32], desenfoque: 1.5 },
  { cantidad: 14, tamano: [26, 38], opacidad: [0.13, 0.2], duracion: [16, 22], desenfoque: 0.5 },
  { cantidad: 8, tamano: [42, 58], opacidad: [0.18, 0.26], duracion: [11, 15], desenfoque: 0 },
]

type Pieza = {
  Icono: LucideIcon
  estilo: CSSProperties
  verde: boolean
  soloEscritorio: boolean
}

const PIEZAS: Pieza[] = (() => {
  const r = aleatorio(2026)
  const entre = ([min, max]: number[]) => min + r() * (max - min)
  const piezas: Pieza[] = []
  let i = 0
  for (const capa of CAPAS) {
    for (let n = 0; n < capa.cantidad; n++, i++) {
      const duracion = entre(capa.duracion)
      const giro = (r() < 0.5 ? -1 : 1) * entre([90, 300])
      piezas.push({
        Icono: HERRAMIENTAS[i % HERRAMIENTAS.length],
        verde: r() < 0.3,
        soloEscritorio: n % 2 === 1,
        estilo: {
          left: `${entre([0, 96]).toFixed(2)}%`,
          width: `${Math.round(entre(capa.tamano))}px`,
          height: 'auto',
          filter: capa.desenfoque ? `blur(${capa.desenfoque}px)` : undefined,
          animationDuration: `${duracion.toFixed(1)}s`,
          // Retraso negativo: al cargar, las herramientas ya están repartidas por la pantalla.
          animationDelay: `-${(r() * duracion).toFixed(1)}s`,
          ['--op' as string]: entre(capa.opacidad).toFixed(3),
          ['--giro-ini' as string]: `${Math.round(entre([-40, 40]))}deg`,
          ['--giro-fin' as string]: `${Math.round(giro)}deg`,
          ['--deriva' as string]: `${Math.round(entre([-60, 60]))}px`,
        },
      })
    }
  }
  return piezas
})()

/** Fondo decorativo: herramientas que caen girando detrás del hero. */
export function HerramientasCayendo() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
    >
      {PIEZAS.map(({ Icono, estilo, verde, soloEscritorio }, i) => (
        <span
          key={i}
          className={`herramienta-cae absolute -top-24 ${soloEscritorio ? 'hidden sm:block' : 'block'}`}
          style={estilo}
        >
          <Icono
            strokeWidth={1.5}
            className={`herramienta-mece size-full ${verde ? 'text-emerald-300' : 'text-white'}`}
            style={{ animationDuration: `${3 + (i % 4)}s` }}
          />
        </span>
      ))}
    </div>
  )
}
