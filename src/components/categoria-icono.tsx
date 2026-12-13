import {
  AirVent,
  BrickWall,
  Brush,
  Bug,
  Camera,
  Car,
  Droplets,
  Flame,
  Hammer,
  Hand,
  KeyRound,
  Laptop,
  Motorbike,
  Paintbrush,
  PawPrint,
  Scissors,
  Shirt,
  Sofa,
  Sparkles,
  Trees,
  Truck,
  WashingMachine,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'

// Mapea el campo `categorias.icono` (nombre de ícono lucide) al componente.
const ICONOS: Record<string, LucideIcon> = {
  zap: Zap,
  droplets: Droplets,
  wrench: Wrench,
  hammer: Hammer,
  paintbrush: Paintbrush,
  'key-round': KeyRound,
  'brick-wall': BrickWall,
  'washing-machine': WashingMachine,
  'air-vent': AirVent,
  laptop: Laptop,
  trees: Trees,
  sparkles: Sparkles,
  car: Car,
  motorbike: Motorbike,
  scissors: Scissors,
  shirt: Shirt,
  sofa: Sofa,
  camera: Camera,
  bug: Bug,
  hand: Hand,
  brush: Brush,
  'paw-print': PawPrint,
  truck: Truck,
  flame: Flame,
}

/** Nombres de ícono disponibles (para elegir en el panel admin). */
export const NOMBRES_ICONOS = Object.keys(ICONOS)

export function CategoriaIcono({ nombre, className }: { nombre: string | null; className?: string }) {
  const Icono = (nombre && ICONOS[nombre]) || Wrench
  return <Icono className={className} aria-hidden />
}
