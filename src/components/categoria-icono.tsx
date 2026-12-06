import {
  AirVent,
  BrickWall,
  Droplets,
  Hammer,
  KeyRound,
  Laptop,
  Paintbrush,
  Sparkles,
  Trees,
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
}

export function CategoriaIcono({ nombre, className }: { nombre: string | null; className?: string }) {
  const Icono = (nombre && ICONOS[nombre]) || Wrench
  return <Icono className={className} aria-hidden />
}
